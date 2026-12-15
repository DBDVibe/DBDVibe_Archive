/* DBDVibe — service worker (MV3)
 * Раз в 30 минут (alarm), при старте браузера и при заходе на страницу матчей
 * забирает последние 50 матчей и складывает их в chrome.storage.local.
 */

const API_BASE = "https://account-backend.bhvr.com";
const CLIENT_ID = "DBDStats";
const PROVIDER = "steam";
const HISTORY_LIMIT = 50;

const ALARM_NAME = "sync";
const SYNC_PERIOD_MIN = 30;       // раз в 30 минут
const VISIT_THROTTLE_MS = 5 * 60 * 1000;
/* Ручная синхронизация (открыли дашборд) может сама открыть вкладку истории
   матчей, если сессию нечем восстановить. Не чаще раза в 10 минут. */
const AUTO_OPEN_COOLDOWN_MS = 10 * 60 * 1000;
const TOKEN_SKEW_MS = 60 * 1000;
const FETCH_TIMEOUT_MS = 15000;
const FETCH_ATTEMPTS = 2;

/* Официальная статистика аккаунта. Обновляется на стороне Behaviour раз в
   сутки, поэтому чаще раза в час её не запрашиваем. */
const OFFICIAL_TTL_MS = 60 * 60 * 1000;
const OFFICIAL_ORDER = ["Regular", "Calamari", "ChocolateBox", "Firefly", "Cake"];
const OFFICIAL_VERSION = 2;

let syncing = false;
let lastVisitSync = 0;

/* ------------------------------- storage -------------------------------- */

async function getState() {
  const s = await chrome.storage.local.get([
    "auth",
    "authRequired",
    "matches",
    "lastSync",
    "lastError"
  ]);
  return {
    auth: s.auth || null,
    authRequired: !!s.authRequired,
    matches: Array.isArray(s.matches) ? s.matches : [],
    lastSync: s.lastSync || 0,
    lastError: s.lastError || null
  };
}

/* -------------------------------- badge --------------------------------- */

/* Service worker в MV3 засыпает через ~30 секунд без событий, поэтому
   setTimeout на минуту никогда не доживает до сброса: значок «+N» висел
   до следующей синхронизации. Сброс — будильник, он переживает засыпание. */
const BADGE_ALARM = "badge-clear";
const BADGE_TTL_MS = 60 * 1000;

async function setBadge(text, color = "#c62828") {
  try {
    await chrome.action.setBadgeBackgroundColor({ color });
    await chrome.action.setBadgeText({ text });
  } catch (_) {}
}

async function clearBadge() {
  await setBadge("");
  await chrome.alarms.clear(BADGE_ALARM);
  await chrome.storage.local.set({ badgeUntil: 0 });
}

async function flashBadge(text) {
  const until = Date.now() + BADGE_TTL_MS;
  /* Сначала срок и будильник, потом сам значок: если worker умрёт между
     шагами, значок либо не появится, либо его снимет будильник. */
  await chrome.storage.local.set({ badgeUntil: until });
  chrome.alarms.create(BADGE_ALARM, { when: until });
  await setBadge(text, "#2e7d32");
}

/* После перезапуска worker'а значок остаётся на месте, а будильник мог
   сработать без нас. Просроченный «+N» снимаем, свежий — дожидается срока. */
async function restoreBadge() {
  const { badgeUntil } = await chrome.storage.local.get(["badgeUntil"]);
  const until = Number(badgeUntil) || 0;
  if (!until) return;
  if (until <= Date.now()) {
    await clearBadge();
    return;
  }
  chrome.alarms.create(BADGE_ALARM, { when: until });
}

/* -------------------------------- tokens -------------------------------- */

function isFresh(auth) {
  if (!auth || !auth.accessToken) return false;
  // expirationDate сайт иногда не сохраняет — тогда пробуем токен как есть,
  // а протухший поймаем по 401 и обновим через refresh_token.
  if (!auth.accessExpires) return true;
  return auth.accessExpires - TOKEN_SKEW_MS > Date.now();
}

/* `rejected` — сайт явно отказал в обновлении токена. Сетевые ошибки и 5xx
   отказом не считаем: сессия на сайте в этот момент обычно жива, и достаточно
   открыть (или обновить) страницу матчей, чтобы токен подхватился заново. */
async function refreshAuthDetailed(auth) {
  if (!auth || !auth.refreshToken) return { auth: null, rejected: true };
  try {
    const res = await fetch(`${API_BASE}/sso/token`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        grant_type: "refresh_token",
        client_id: CLIENT_ID,
        refresh_token: auth.refreshToken
      })
    });
    if (!res.ok) {
      const rejected = [400, 401, 403].includes(res.status);
      return { auth: null, rejected };
    }
    const data = await res.json();
    if (!data || !data.access_token) return { auth: null, rejected: true };
    const refreshExpires = data.refresh_token_expire_date
      ? new Date(data.refresh_token_expire_date).getTime()
      : auth.refreshExpires || 0;
    return {
      auth: {
        accessToken: data.access_token,
        accessExpires: Date.now() + (Number(data.expires_in) || 3600) * 1000,
        refreshToken: data.refresh_token || auth.refreshToken,
        refreshExpires,
        updatedAt: Date.now()
      },
      rejected: false
    };
  } catch (_) {
    return { auth: null, rejected: false };
  }
}

async function refreshAuth(auth) {
  return (await refreshAuthShared(auth)).auth;
}

/* Обновление токена идёт строго по одному: параллельные запросы (alarm,
   ручная синхронизация, вкладка) иначе дважды меняют refresh-токен. */
let refreshTask = null;

function refreshAuthShared(auth) {
  if (!refreshTask) {
    refreshTask = refreshAuthDetailed(auth).finally(() => {
      refreshTask = null;
    });
  }
  return refreshTask;
}

async function ensureToken() {
  const { auth } = await getState();
  if (!auth || !auth.accessToken) return null;

  if (isFresh(auth)) return auth.accessToken;

  const { auth: fresh, rejected } = await refreshAuthShared(auth);
  if (!fresh) {
    if (rejected) {
      await chrome.storage.local.set({ authRequired: true, lastError: "auth" });
      await setBadge("!");
    } else {
      await chrome.storage.local.set({ lastError: "нет связи с сайтом" });
    }
    return null;
  }

  await chrome.storage.local.set({ auth: fresh, authRequired: false });
  return fresh.accessToken;
}

/* --------------------------------- history -------------------------------- */

/* Сеть без таймаута — зависший сервер держит service worker бесконечно.
   GET-запросы повторяем один раз, POST обмена кода — нет. */
async function fetchWithTimeout(url, options = {}, timeout = FETCH_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function fetchWithRetry(url, options = {}, timeout = FETCH_TIMEOUT_MS) {
  let lastError = null;
  for (let attempt = 0; attempt < FETCH_ATTEMPTS; attempt++) {
    try {
      const res = await fetchWithTimeout(url, options, timeout);
      if (res.status >= 500 && attempt < FETCH_ATTEMPTS - 1) continue;
      return res;
    } catch (e) {
      lastError = e;
      if (attempt === FETCH_ATTEMPTS - 1) throw e;
    }
  }
  throw lastError || new Error("fetch failed");
}

function fetchHistory(token, lang = "ru") {
  return fetchWithRetry(
    `${API_BASE}/player-stats/match-history/games/dbd/providers/${PROVIDER}` +
      `?lang=${encodeURIComponent(lang)}&limit=${HISTORY_LIMIT}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      }
    }
  );
}

/* --------------------------- entity names -------------------------------- */

/* Имена по языкам: одинаковый id, разное имя. Собираем их из ответов API
   для выбранных языков и храним отдельно от архива, чтобы запись матча
   не утяжелялась копиями имён. */
function collectEntityNames(raw, lang, patch) {
  const bucket = patch[lang] || (patch[lang] = {});
  const walk = (o) => {
    if (!o || typeof o !== "object") return;
    if (Array.isArray(o)) {
      for (const x of o) walk(x);
      return;
    }
    if (typeof o.id === "string" && typeof o.name === "string" && o.name) {
      bucket[o.id] = o.name;
    }
    for (const k of Object.keys(o)) walk(o[k]);
  };
  walk(raw);
}

async function mergeEntityNames(patch) {
  if (!patch || !Object.keys(patch).length) return;
  const { entityNames } = await chrome.storage.local.get(["entityNames"]);
  const merged = { ...(entityNames && typeof entityNames === "object" ? entityNames : {}) };
  for (const [lang, names] of Object.entries(patch)) {
    merged[lang] = { ...(merged[lang] || {}), ...names };
  }
  await chrome.storage.local.set({ entityNames: merged });
}

/* --------------------------- official account ---------------------------- */

/* Точно та же сводка, что показывает stats.deadbydaylight.com: один запрос
   без matchCategory отдаёт обзор по всем режимам, остальные — по режимам.
   Храним ответы как есть, чтобы дашборд сам решал, что и как показать. */
function fetchStats(token, category) {
  const params = new URLSearchParams({ lang: "ru" });
  if (category) params.set("matchCategory", category);
  return fetchWithRetry(
    `${API_BASE}/player-stats/games/dbd/providers/${PROVIDER}?${params.toString()}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      }
    }
  );
}

async function requestStats(category) {
  let token = await ensureToken();
  if (!token) {
    const { auth, authRequired } = await getState();
    const needAuth = authRequired || !auth || !auth.accessToken;
    throw Object.assign(new Error(needAuth ? "auth" : "нет связи с сайтом"), {
      code: needAuth ? "auth" : "offline"
    });
  }

  let res = await fetchStats(token, category);

  if (res.status === 401) {
    const fresh = await refreshAuth((await getState()).auth);
    if (fresh) {
      await chrome.storage.local.set({ auth: fresh, authRequired: false });
      token = fresh.accessToken;
      res = await fetchStats(token, category);
    }
  }

  if (res.status === 401 || res.status === 403) {
    throw Object.assign(new Error("auth"), { code: "auth" });
  }
  if (res.status === 404 || res.status === 400) {
    throw Object.assign(new Error("empty"), { code: "empty" });
  }
  if (!res.ok) throw new Error(`HTTP ${res.status}`);

  const body = await res.json();
  if (!body || typeof body !== "object" || !body.data) {
    throw Object.assign(new Error("empty stats"), { code: "empty" });
  }
  return body;
}

/* Режимы запрашиваем сами, не дожидаясь, пока пользователь откроет вкладку
   на сайте: сводка Total не всегда содержит готовые блоки режимов. */
function officialCategoriesFrom() {
  return [...OFFICIAL_ORDER];
}

let officialTask = null;

/* Один запрос сводки за раз: дашборд, ручная синхронизация и заход на сайт
   могут попросить её одновременно. */
function syncOfficial(force) {
  if (officialTask && !force) return officialTask;
  const task = runOfficial(force)
    .catch(() => null)
    .finally(() => {
      if (officialTask === task) officialTask = null;
    });
  officialTask = task;
  return task;
}

async function runOfficial(force) {
  const cached = (await chrome.storage.local.get(["official"])).official;
  const checkedAt = Number(cached && (cached.checkedAt || cached.fetchedAt)) || 0;
  const hasData = !!(cached && cached.categories && cached.categories.Total);
  const complete =
    hasData &&
    cached.version === OFFICIAL_VERSION &&
    !(cached.errors && Object.keys(cached.errors).length);

  if (!force && complete && Date.now() - checkedAt < OFFICIAL_TTL_MS) {
    return cached;
  }

  const previous = (cached && cached.categories) || {};

  let total;
  try {
    total = await requestStats();
  } catch (e) {
    const auth = e && e.code === "auth";
    await chrome.storage.local.set({
      official: {
        ...(cached || { categories: {} }),
        checkedAt: Date.now(),
        error: auth ? "auth" : String((e && e.message) || e)
      }
    });
    return null;
  }

  const categories = { Total: total };
  const errors = {};

  for (const name of officialCategoriesFrom()) {
    try {
      categories[name] = await requestStats(name);
    } catch (e) {
      if (e && e.code === "empty") continue;
      errors[name] = String((e && e.code) || (e && e.message) || e);
      if (previous[name]) categories[name] = previous[name];
    }
  }

  const payload = {
    version: OFFICIAL_VERSION,
    source: "stats.deadbydaylight.com",
    provider: PROVIDER,
    fetchedAt: Date.now(),
    checkedAt: Date.now(),
    updatedAt: total.updatedAt || null,
    ingestedAt: total.ingestedAt || null,
    categories,
    errors: Object.keys(errors).length ? errors : undefined,
    error: null
  };

  await chrome.storage.local.set({ official: payload });
  return payload;
}

function characterOf(person) {
  const c = (person && person.characterName) || {};
  return {
    id: c.id || null,
    name: c.name || "—",
    img: (c.image && c.image.path) || null
  };
}

function loadoutOf(person) {
  const l = person && person.characterLoadout;
  if (!l) return null;

  const entry = (x) =>
    x ? { id: x.id, name: x.name, img: (x.image && x.image.path) || null } : null;

  return {
    perks: (Array.isArray(l.perks) ? l.perks : []).map(entry),
    addons: (Array.isArray(l.addOns) ? l.addOns : []).map(entry),
    item: entry(l.power),
    offering: entry(l.offering)
  };
}

/* Прерванный матч: лобби развалилось из-за ошибки.
 * Признаки: выживших меньше, чем вмещает режим, нулевая длительность,
 * у всех 0 очков.
 */
function withVoid(record) {
  const expected =
    (record.mode || "Online") === "Calamari" ? 8 : 4;

  const survivorsTotal =
    record.role === "survivor"
      ? (Number(record.survivorCount) || 0) + 1
      : Number(record.survivorCount) || 0;

  let scores = Number(record.me && record.me.score) || 0;
  for (const t of record.teammates || []) scores += Number(t.score) || 0;
  if (record.role !== "killer" && record.killer) scores += Number(record.killer.score) || 0;

  const reasons = [];
  if (survivorsTotal > 0 && survivorsTotal < expected) reasons.push("short");
  if (!record.duration) reasons.push("duration");
  if (scores === 0) reasons.push("score");

  return {
    ...record,
    void: reasons.length > 0,
    voidReason: reasons[0] || null
  };
}

function trimRaw(item) {
  return {
    matchStat: item.matchStat,
    playerStat: item.playerStat,
    opponentStat: item.opponentStat || []
  };
}

function normalize(item) {
  if (!item || !item.matchStat) return null;
  const m = item.matchStat;
  const me = item.playerStat;
  if (!me) return null;

  const opponents = Array.isArray(item.opponentStat) ? item.opponentStat : [];
  const role = me.playerRole === "VE_Slasher" ? "killer" : "survivor";

  const mode = (m.gameType && m.gameType.id) || "Online";

  const myStatus = role === "killer"
    ? (me.killerMatchStatus && me.killerMatchStatus.id) || null
    : (me.playerStatus && me.playerStatus.id) || null;

  const myEntry = {
    ...characterOf(me),
    status: myStatus,
    score: Number(me.leaderboardScore) || 0,
    platform: me.platform || null
  };

  const players = [
    { ...myEntry, role, isMe: true, loadout: loadoutOf(me) },
    ...opponents.map((o) => ({
      ...characterOf(o),
      role: o.playerRole === "VE_Slasher" ? "killer" : "survivor",
      isMe: false,
      status:
        (o.playerStatus && o.playerStatus.id) ||
        (o.killerMatchStatus && o.killerMatchStatus.id) ||
        null,
      score: Number(o.leaderboardScore) || 0,
      platform: o.platform || null,
      loadout: loadoutOf(o)
    }))
  ];

  const teammates = players.filter((p) => p.role === "survivor" && !p.isMe);
  const killerList = players.filter((p) => p.role === "killer");

  const escapedCount = teammates.filter((p) => p.status === "VE_Escaped").length;

  const start = Number(m.matchStartTime) || 0;
  const mapId = (m.map && m.map.id) || m.mapName || "unknown";
  const key = `${start}_${mapId}_${myStatus || "?"}_${me.characterName ? me.characterName.id : "?"}`;

  const survivorsTotal =
    teammates.length + (role === "survivor" ? 1 : 0);

  return withVoid({
    key,
    raw: trimRaw(item),
    start,
    duration: Math.round(Number(m.matchDuration) || 0),
    mapId,
    mapName: (m.map && m.map.name) || m.mapName || "—",
    mapImage: (m.map && m.map.image && m.map.image.path) || null,
    gameType: mode,
    mode,
    specialEventId: m.specialEventId || null,
    custom: !!m.isCustomMatch,
    role,
    me: { ...myEntry, loadout: loadoutOf(me) },
    killer: killerList[0] || null,
    killers: killerList,
    teammates,
    players,
    survivorCount: teammates.length,
    survivorsTotal,
    escapedCount,
    kills: role === "killer" ? teammates.length - escapedCount : null
  });
}

/* --------------------------------- sync ---------------------------------- */

/* Кнопка входа на сайте: SSO без ввода данных, если сессия провайдера жива.
   Нажимаем её только когда расширение уже знает, что токен не работает:
   иначе расширение дёргало бы вход при каждом заходе на сайт. Кулдаун не
   даёт зациклиться, если SSO возвращает на тот же экран входа. */
const SITE_LOGIN_COOLDOWN_MS = 60 * 1000;
let lastSiteLoginAt = 0;

async function trySiteLogin(force) {
  if (!force && Date.now() - lastSiteLoginAt < SITE_LOGIN_COOLDOWN_MS) return "recent";

  const tabs = await chrome.tabs.query({ url: "https://stats.deadbydaylight.com/*" });

  for (const tab of tabs) {
    try {
      const result = await chrome.tabs.sendMessage(tab.id, { type: "siteLogin" });
      if (result && result.clicked) {
        lastSiteLoginAt = Date.now();
        return "clicked";
      }
    } catch (_) {}
  }

  return tabs.length ? "no-button" : "no-tab";
}

/* Токен живёт в localStorage сайта. Если вкладка матчей уже открыта, забираем
   его оттуда напрямую — без перезагрузки страницы и без участия человека. */
function parseAuthStore(raw) {
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw);
    const state = parsed && parsed.state ? parsed.state : parsed;
    if (!state) return null;

    const at = state.authToken || state.accessToken || state.token;
    const rt =
      state.refreshToken ||
      state.refresh_token ||
      state.authRefreshToken ||
      (state.auth && state.auth.refreshToken);
    const accessToken =
      at && (at.token || at.access_token || at.accessToken || (typeof at === "string" ? at : null));
    if (!accessToken) return null;

    return {
      accessToken,
      accessExpires: Number(at && (at.expirationDate || at.expiresAt)) || 0,
      refreshToken:
        (rt && (rt.token || rt.refresh_token || rt.accessToken || (typeof rt === "string" ? rt : null))) ||
        null,
      refreshExpires: Number(rt && (rt.expirationDate || rt.expiresAt)) || 0,
      updatedAt: Date.now()
    };
  } catch (_) {
    return null;
  }
}

async function pullTokenFromTabs() {
  const tabs = await chrome.tabs.query({ url: "https://stats.deadbydaylight.com/*" });

  for (const tab of tabs) {
    try {
      const out = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {
          try {
            return localStorage.getItem("auth-store");
          } catch (_) {
            return null;
          }
        }
      });
      const auth = parseAuthStore(out && out[0] && out[0].result);
      if (!auth) continue;

      const current = (await getState()).auth;
      const merged = {
        accessToken: auth.accessToken,
        accessExpires: auth.accessExpires || (current && current.accessExpires) || 0,
        refreshToken: auth.refreshToken || (current && current.refreshToken) || null,
        refreshExpires: auth.refreshExpires || (current && current.refreshExpires) || 0,
        updatedAt: Date.now()
      };
      if (
        !current ||
        current.accessToken !== merged.accessToken ||
        current.refreshToken !== merged.refreshToken
      ) {
        await chrome.storage.local.set({ auth: merged, authRequired: false, lastError: null });
      }
      return merged.accessToken;
    } catch (_) {}
  }

  return null;
}

/* Последняя мера: перезагрузить уже открытую вкладку матчей. После reload
   сайт обновляет токен сам. Не чаще раза в 5 минут, чтобы не устроить цикл. */
async function reloadStatsTab() {
  const { lastAutoReloadAt } = await chrome.storage.local.get(["lastAutoReloadAt"]);
  if (Date.now() - (Number(lastAutoReloadAt) || 0) < 5 * 60 * 1000) return null;

  const tabs = await chrome.tabs.query({ url: "https://stats.deadbydaylight.com/*" });
  if (!tabs.length) return null;

  const target = tabs.find((tab) => /match-history/.test(tab.url || "")) || tabs[0];
  await chrome.storage.local.set({ lastAutoReloadAt: Date.now() });
  try {
    await chrome.tabs.reload(target.id);
    return target.id;
  } catch (_) {
    return null;
  }
}

/* Если вкладки сайта нет вообще, открываем историю матчей сами — в фоне,
   чтобы не отбирать фокус. Именно это раньше приходилось делать руками.
   При первой установке (или явном ручном вводе) `visible` открывает вкладку
   на виду: пользователь должен увидеть сайт и войти, если сессия не жива. */
async function openStatsTab(visible) {
  const { lastAutoOpenAt } = await chrome.storage.local.get(["lastAutoOpenAt"]);
  if (Date.now() - (Number(lastAutoOpenAt) || 0) < AUTO_OPEN_COOLDOWN_MS) return null;

  const tabs = await chrome.tabs.query({ url: "https://stats.deadbydaylight.com/*" });
  if (tabs.length) return null;

  await chrome.storage.local.set({ lastAutoOpenAt: Date.now() });
  try {
    const tab = await chrome.tabs.create({
      url: "https://stats.deadbydaylight.com/match-history/",
      active: !!visible
    });
    return tab && tab.id ? tab.id : null;
  } catch (_) {
    return null;
  }
}

/* После перезагрузки/открытия вкладки сайт обновляет токен не мгновенно.
   Ждём новый токен, вместо того чтобы сразу показывать баннер. */
async function waitForFreshToken(previous, timeout = 20000) {
  const tabs = await chrome.tabs.query({ url: "https://stats.deadbydaylight.com/*" });
  if (!tabs.length) return null;

  const started = Date.now();
  while (Date.now() - started < timeout) {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    const fresh = await pullTokenFromTabs();
    if (fresh && fresh !== previous) return fresh;
  }

  return null;
}

async function sync(reason) {
  if (syncing) return { ok: false, reason: "busy" };
  syncing = true;
  const attemptAt = Date.now();
  let outcome = "error";

  /* Дашборд показывает этап в кнопке «Синхронизировать» и не мигает
     баннером, пока попытка восстановления не закончилась. */
  const phase = (name) =>
    chrome.storage.local.set({
      syncState: { running: true, reason, phase: name, at: attemptAt, updatedAt: Date.now() }
    });

  try {
    await chrome.storage.local.set({ lastAttempt: attemptAt });
    await phase("token");

    /* Прошлый «+N» не должен висеть, пока идёт новый опрос: его сменит
       свежий результат или пустой значок. */
    await clearBadge();

    let token = await ensureToken();
    if (!token) token = await pullTokenFromTabs();

    if (!token) {
      const { auth, authRequired, matches } = await getState();
      const needAuth = authRequired || !auth || !auth.accessToken;
      if (needAuth) await phase("auth");
      const autoLogin = needAuth ? await trySiteLogin() : "no-tab";
      let tabId = needAuth && autoLogin !== "clicked" ? await reloadStatsTab() : null;
      /* Ручной запуск (открыли дашборд) сам открывает историю матчей, если
         вкладки сайта нет. Фоновые будильники так не делают. */
      if (!tabId && needAuth && reason === "manual") tabId = await openStatsTab();
      const reloaded = !!tabId;

      if (needAuth) {
        await phase("wait");
        const fresh = await waitForFreshToken(null);
        if (fresh) token = fresh;
      }

      if (!token) {
        outcome = needAuth ? "auth" : "offline";
        await chrome.storage.local.set({
          syncReport: {
            at: attemptAt,
            reason,
            status: needAuth ? "auth" : "offline",
            fetched: 0,
            parsed: 0,
            skipped: 0,
            added: 0,
            total: matches.length,
            autoLogin,
            reloaded
          }
        });
        return { ok: false, reason: needAuth ? "auth" : "offline", autoLogin, reloaded };
      }
    }

    await phase("fetch");
    let res = await fetchHistory(token);

    if (res.status === 401) {
      const { auth } = await getState();
      const fresh = await refreshAuth(auth);
      if (fresh) {
        await chrome.storage.local.set({ auth: fresh });
        token = fresh.accessToken;
        res = await fetchHistory(token);
      }
    }

    if (res.status === 401 || res.status === 403) {
      /* Токен в открытой вкладке мог обновиться сам — забираем и пробуем
         ещё раз, прежде чем считать вход сломанным. */
      const pulled = await pullTokenFromTabs();
      if (pulled && pulled !== token) {
        token = pulled;
        res = await fetchHistory(token);
      }
    }

    if (res.status === 401 || res.status === 403) {
      await phase("auth");
      const autoLogin = await trySiteLogin();
      let tabId = autoLogin === "clicked" ? null : await reloadStatsTab();
      if (!tabId && reason === "manual") tabId = await openStatsTab();
      const reloaded = !!tabId;

      /* Сайт после перезагрузки/входа обновляет токен не мгновенно. Ждём
         новый токен и пробуем ещё раз, прежде чем показывать баннер. */
      await phase("wait");
      const fresh = await waitForFreshToken(token);
      if (fresh && fresh !== token) {
        token = fresh;
        res = await fetchHistory(token);
      }

      if (res.status === 401 || res.status === 403) {
        outcome = "auth";
        const { matches } = await getState();
        await chrome.storage.local.set({
          authRequired: true,
          lastError: "auth",
          syncReport: {
            at: attemptAt,
            reason,
            status: "auth",
            fetched: 0,
            parsed: 0,
            skipped: 0,
            added: 0,
            total: matches.length,
            autoLogin,
            reloaded
          }
        });
        await setBadge("!");
        return { ok: false, reason: "auth", autoLogin, reloaded };
      }
    }

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    /* Одна страница — 50 последних матчей, как было всегда. Если сайт
       вернул не массив, это пустой ответ, а не повод падать. */
    const raw = await res.json();
    const list = Array.isArray(raw) ? raw : [];
    const incoming = list.map(normalize).filter(Boolean);

    const { matches } = await getState();
    const byKey = new Map(matches.map((m) => [m.key, m]));
    let added = 0;
    let updated = 0;

    for (const m of incoming) {
      const found = byKey.get(m.key);
      if (found) {
        // Старые записи дополняем новыми полями (режим, перки, список убийц).
        byKey.set(m.key, { ...found, ...m });
        updated += 1;
      } else {
        byKey.set(m.key, m);
        added += 1;
      }
    }

    const merged = [...byKey.values()]
      .map(withVoid)
      .sort((a, b) => b.start - a.start);

    await chrome.storage.local.set({
      matches: merged,
      lastSync: Date.now(),
      lastError: null,
      authRequired: false,
      syncReport: {
        at: attemptAt,
        reason,
        status: "ok",
        fetched: list.length,
        parsed: incoming.length,
        skipped: list.length - incoming.length,
        added,
        updated,
        total: merged.length
      }
    });

    /* Языковые имена: RU-ответ уже под рукой, EN добираем отдельным
       запросом. Архив матчей при этом не меняется и не утяжеляется. */
    const namePatch = {};
    collectEntityNames(raw, "ru", namePatch);
    try {
      const enRes = await fetchHistory(token, "en");
      if (enRes.ok) {
        const enRaw = await enRes.json();
        if (Array.isArray(enRaw)) collectEntityNames(enRaw, "en", namePatch);
      }
    } catch (_) {}
    try {
      await mergeEntityNames(namePatch);
    } catch (_) {}

    /* Значок — сразу после записи матчей, до сводки Behaviour: сводка ходит
       в сеть и может затянуться, а worker в это время уже могут усыпить. */
    if (added) await flashBadge(`+${added}`);
    else await clearBadge();

    /* Сводка Behaviour не должна ломать сбор матчей: её ошибка живёт
       отдельно, в official.error. */
    let official = null;
    try {
      official = await syncOfficial(reason === "manual" || reason === "auth");
    } catch (_) {}

    outcome = "ok";
    return {
      ok: true,
      added,
      fetched: list.length,
      total: merged.length,
      official: !!official,
      reason
    };
  } catch (e) {
    outcome = "error";
    const message = String(e && e.message ? e.message : e);
    const { matches } = await getState();
    await chrome.storage.local.set({
      lastError: message,
      syncReport: {
        at: attemptAt,
        reason,
        status: "error",
        fetched: 0,
        parsed: 0,
        skipped: 0,
        added: 0,
        total: matches.length,
        error: message
      }
    });
    return { ok: false, reason: "error", error: message };
  } finally {
    syncing = false;
    try {
      await chrome.storage.local.set({
        syncState: {
          running: false,
          reason,
          phase: "done",
          at: attemptAt,
          finishedAt: Date.now(),
          result: outcome
        }
      });
    } catch (_) {}
  }
}

/* ------------------------- вход через провайдера ------------------------- */

/* Сайт обменивает одноразовый code на JWT в родительской вкладке, и если
   попап не донёс результат через postMessage, вход обрывается. Повторяем
   ровно тот же запрос, что делает app-*.js, но из service worker: он живёт
   дольше попапа и сам разложит токен по вкладке входа. */

const PROVIDER_TITLES = {
  twitch: "Twitch",
  steam: "Steam",
  egs: "Epic Games",
  psn: "PlayStation",
  xbl: "Xbox",
  discord: "Discord",
  nintendo: "Nintendo",
  google: "Google",
  facebook: "Facebook"
};

/* Провайдер приходит из URL страницы входа, но доверять ему нельзя:
   подставляем в путь только известные имена. */
const PROVIDER_IDS = new Set(Object.keys(PROVIDER_TITLES));

/* Токен имеет смысл только на этих origin: аккаунт BHVR и статистика. */
const TOKEN_ORIGINS = ["https://account.bhvr.com/", "https://stats.deadbydaylight.com/"];

function safeProvider(value) {
  const key = String(value || "").toLowerCase();
  return PROVIDER_IDS.has(key) ? key : null;
}

function isTrustedOrigin(url) {
  return TOKEN_ORIGINS.some((prefix) => String(url || "").startsWith(prefix));
}

function isTrustedSender(sender) {
  if (!sender || sender.id !== chrome.runtime.id) return false;
  const url = sender.url || (sender.tab && sender.tab.url) || "";
  return url.startsWith(`chrome-extension://${chrome.runtime.id}/`) || isTrustedOrigin(url);
}

async function exchangeProviderCode(provider, code, clientId) {
  const res = await fetch(`${API_BASE}/auth/${encodeURIComponent(provider)}`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-Client-Id": clientId || "bhvr-account"
    },
    body: JSON.stringify({ authenticationCode: code })
  });
  let data = null;
  try {
    data = await res.json();
  } catch (_) {}
  return {
    ok: res.ok && !!(data && data.token),
    status: res.status,
    data
  };
}

function authFixText(info) {
  const name = PROVIDER_TITLES[info.provider] || info.provider || "Провайдер";
  if (info.error === "access_denied") {
    return `${name}: вход отменён. Попробуйте ещё раз.`;
  }
  if (info.error) {
    return `${name}: ошибка авторизации (${info.error}).`;
  }
  const reason =
    (info.data && (info.data.message || info.data.code)) ||
    (info.status ? `HTTP ${info.status}` : "нет ответа");
  return `${name}: не удалось завершить вход — ${reason}.`;
}

/* Кладём токен в localStorage страницы аккаунта: сайт читает его оттуда
   (`token` + `expirationDate`) и сам продолжает вход, включая SSO. */
function applyAccountToken(tabId, token, expirationDate, url) {
  if (!isTrustedOrigin(url)) return Promise.resolve(false);
  return chrome.scripting
    .executeScript({
      target: { tabId },
      func: (value, expiresAt) => {
        try {
          localStorage.setItem("token", value);
          localStorage.setItem("expirationDate", String(expiresAt));
          Object.keys(localStorage)
            .filter((k) => k.startsWith("auth-") && k.endsWith("-state"))
            .forEach((k) => localStorage.removeItem(k));
        } catch (_) {}
      },
      args: [token, expirationDate]
    })
    .then(
      () => true,
      () => false
    );
}

function showAuthFixBanner(tabId, text) {
  return chrome.scripting
    .executeScript({
      target: { tabId },
      func: (message) => {
        const id = "dbd-auth-fix";
        const previous = document.getElementById(id);
        if (previous) previous.remove();
        const box = document.createElement("div");
        box.id = id;
        box.textContent = message;
        box.style.cssText = [
          "position:fixed",
          "left:50%",
          "top:16px",
          "transform:translateX(-50%)",
          "z-index:2147483647",
          "max-width:520px",
          "padding:10px 14px",
          "border-radius:8px",
          "background:#c62828",
          "color:#fff",
          "font:13px/1.4 system-ui,sans-serif",
          "box-shadow:0 6px 24px rgba(0,0,0,.35)"
        ].join(";");
        document.body.appendChild(box);
        setTimeout(() => box.remove(), 20000);
      },
      args: [text]
    })
    .catch(() => {});
}

async function authFix(msg, sender) {
  const provider = safeProvider(msg.provider);
  if (!provider) return { ok: false, status: 0, reason: "provider" };

  const tab = (sender && sender.tab) || {};
  const openerId = tab.openerTabId || null;
  const senderId = tab.id || null;
  const senderUrl = tab.url || (sender && sender.url) || "";

  let openerUrl = "";
  if (openerId) {
    try {
      openerUrl = ((await chrome.tabs.get(openerId)) || {}).url || "";
    } catch (_) {}
  }

  let result;
  try {
    result = await exchangeProviderCode(provider, msg.code, msg.clientId);
  } catch (e) {
    result = { ok: false, status: 0, data: { message: String(e) } };
  }

  if (!result.ok) {
    const target = isTrustedOrigin(openerUrl)
      ? openerId
      : isTrustedOrigin(senderUrl) ? senderId : null;
    if (target) await showAuthFixBanner(target, authFixText({ ...msg, provider, ...result }));
    console.info("[authFix] вход не завершён", provider, result.status);
    return { ok: false, status: result.status };
  }

  const expiresIn = Number(result.data.expiresIn) || 0;
  const expirationDate = Date.now() + expiresIn * 1000;

  /* Вкладка входа важнее попапа: перезагружаем её, и она сама продолжит
     сценарий — обычный вход или SSO на stats.deadbydaylight.com. */
  if (openerId && isTrustedOrigin(openerUrl) &&
      (await applyAccountToken(openerId, result.data.token, expirationDate, openerUrl))) {
    try {
      await chrome.tabs.reload(openerId);
    } catch (_) {}
    return { ok: true, tab: openerId };
  }

  if (senderId && isTrustedOrigin(senderUrl) &&
      (await applyAccountToken(senderId, result.data.token, expirationDate, senderUrl))) {
    try {
      await chrome.tabs.update(senderId, { url: "https://account.bhvr.com/account" });
    } catch (_) {}
    return { ok: true, tab: senderId };
  }

  /* Попап и вкладку входа уже закрыли — кладём токен в любую открытую
     вкладку аккаунта, он общий для всего origin. */
  const tabs = await chrome.tabs.query({ url: "https://account.bhvr.com/*" });
  for (const t of tabs) {
    if (await applyAccountToken(t.id, result.data.token, expirationDate, t.url)) {
      try {
        await chrome.tabs.reload(t.id);
      } catch (_) {}
      return { ok: true, tab: t.id };
    }
  }

  console.info("[authFix] токен получен, но вкладки аккаунта нет");
  return { ok: true, tab: null };
}

/* ------------------------------- lifecycle ------------------------------- */

async function ensureAlarm() {
  const existing = await chrome.alarms.get(ALARM_NAME);
  if (existing && Number(existing.periodInMinutes) === SYNC_PERIOD_MIN) return;
  if (existing) await chrome.alarms.clear(ALARM_NAME);
  chrome.alarms.create(ALARM_NAME, {
    delayInMinutes: 1,
    periodInMinutes: SYNC_PERIOD_MIN
  });
}

/* Проверяем будильник при каждом старте service worker: после обновления
   расширения старый период (3 часа) иначе остался бы в силе. */
ensureAlarm();
/* Значок «+N» живёт минуту; если worker перезапустился, срок проверяем сами. */
restoreBadge();

chrome.runtime.onInstalled.addListener(async (details) => {
  ensureAlarm();
  const reason =
    details && details.reason === "install"
      ? "install"
      : details && details.reason === "update"
        ? "update"
        : "startup";

  if (reason === "install") {
    /* Первая установка: дашборд покажет приветствие в баннере и подскажет
       войти на сайте, если автоматический вход сам не справился. */
    await chrome.storage.local.set({ firstInstallAt: Date.now() });
  } else if (reason === "update") {
    /* Обновление: одноразовое сообщение о новой версии внизу справа. */
    const installedVersion = chrome.runtime.getManifest().version;
    const { notifiedVersion } = await chrome.storage.local.get(["notifiedVersion"]);
    if (notifiedVersion !== installedVersion) {
      await chrome.storage.local.set({ updateNoticePending: true });
    }
  }

  sync(reason);
});

chrome.runtime.onStartup.addListener(() => {
  ensureAlarm();
  sync("startup");
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === ALARM_NAME) sync("alarm");
  else if (alarm.name === BADGE_ALARM) clearBadge();
});

chrome.action.onClicked.addListener(() => {
  chrome.tabs.create({ url: chrome.runtime.getURL("dashboard.html") });
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  (async () => {
    if (!msg || typeof msg !== "object") return sendResponse({ ok: false });

    if (msg.type === "authFix" && msg.provider && msg.code) {
      if (!isTrustedSender(sender)) return sendResponse({ ok: false, reason: "sender" });
      if (!safeProvider(msg.provider)) return sendResponse({ ok: false, reason: "provider" });
      const result = await authFix(msg, sender);
      return sendResponse(result);
    }

    if (msg.type === "authFixFail") {
      if (!isTrustedSender(sender)) return sendResponse({ ok: false, reason: "sender" });
      const tab = (sender && sender.tab) || {};
      const target = tab.openerTabId || tab.id;
      if (target) await showAuthFixBanner(target, authFixText(msg));
      console.info("[authFix] провайдер вернул ошибку", msg.provider, msg.error);
      return sendResponse({ ok: false });
    }

    if (msg.type === "auth" && msg.auth && msg.auth.accessToken) {
      if (!isTrustedSender(sender)) return sendResponse({ ok: false, reason: "sender" });
      const current = (await getState()).auth;
      /* Не теряем refresh-токен, если страница прислала только access:
         без него расширение не сможет обновиться через час. */
      const next = {
        accessToken: msg.auth.accessToken,
        accessExpires: Number(msg.auth.accessExpires) || (current && current.accessExpires) || 0,
        refreshToken: msg.auth.refreshToken || (current && current.refreshToken) || null,
        refreshExpires:
          Number(msg.auth.refreshExpires) || (current && current.refreshExpires) || 0,
        updatedAt: Date.now()
      };
      const changed =
        !current ||
        current.accessToken !== next.accessToken ||
        current.refreshToken !== next.refreshToken ||
        Number(current.accessExpires || 0) !== Number(next.accessExpires || 0);

      if (changed) {
        await chrome.storage.local.set({
          auth: next,
          authRequired: false,
          lastError: null
        });
      }

      const result = await sync("auth");
      return sendResponse(result);
    }

    /* Страница матчей сама сообщает, что показывает кнопку входа. Это
       важнее, чем ждать 401: сайт может разлогинить сессию, а сохранённый
       refresh-токен при этом ещё жив. */
    if (msg.type === "siteAuth") {
      if (!isTrustedSender(sender)) return sendResponse({ ok: false, reason: "sender" });
      const before = (await getState()).authRequired;

      if (!msg.required) {
        const { lastError } = await getState();
        /* Пустой первый рендер SPA тоже присылает «входа нет, кнопки нет».
           Снимаем ошибку только когда страница реально видит токен. */
        if (msg.hasToken && lastError === "site-login") {
          await chrome.storage.local.set({ authRequired: false, lastError: null });
        }
        return sendResponse({ ok: true });
      }

      /* Экран входа сам по себе — не ошибка: у расширения может быть рабочий
         токен. Баннер поднимает только реальный отказ API. Если ошибка уже
         есть, используем экран, чтобы нажать «Войти». */
      let autoLogin = "skipped";
      if (before) autoLogin = await trySiteLogin();

      await chrome.storage.local.set({ siteAutoLogin: autoLogin });
      return sendResponse({ ok: true, autoLogin });
    }

    /* Кнопка «Войти на сайте» в дашборде: находим вкладку со статистикой и
       нажимаем её кнопку входа; если вкладки нет — открываем страницу. */
    if (msg.type === "loginNow") {
      if (!isTrustedSender(sender)) return sendResponse({ ok: false, reason: "sender" });
      const tabs = await chrome.tabs.query({ url: "https://stats.deadbydaylight.com/*" });

      if (!tabs.length) {
        await chrome.storage.local.set({ authRequired: true, lastError: "site-login" });
        try {
          await chrome.tabs.create({ url: "https://stats.deadbydaylight.com/match-history/" });
        } catch (_) {}
        return sendResponse({ ok: true, opened: true });
      }

      await chrome.storage.local.set({ authRequired: true, lastError: "site-login" });
      const autoLogin = await trySiteLogin(true);
      return sendResponse({ ok: true, autoLogin });
    }

    if (msg.type === "pullAuth") {
      /* Токен живёт в localStorage сайта. Если вкладка истории матчей уже
         открыта, забираем его оттуда без перезагрузки страницы. */
      const tabs = await chrome.tabs.query({ url: "https://stats.deadbydaylight.com/*" });
      for (const tab of tabs) {
        try {
          await chrome.tabs.sendMessage(tab.id, { type: "pullAuth" });
        } catch (_) {}
      }
      return sendResponse({ ok: tabs.length > 0, tabs: tabs.length });
    }

    if (msg.type === "visit") {
      /* Если вход сломан, троттлинг не нужен: именно этот заход может
         починить токен. Иначе обычная навигация по SPA не должна дёргать
         синхронизацию чаще, чем раз в 5 минут. */
      const { authRequired, lastError } = await getState();
      const broken = authRequired || !!lastError;

      if (!broken && Date.now() - lastVisitSync < VISIT_THROTTLE_MS) {
        void syncOfficial(false);
        return sendResponse({ ok: true, reason: "throttled" });
      }

      lastVisitSync = Date.now();
      const result = await sync("visit");
      return sendResponse(result);
    }

    if (msg.type === "officialNow") {
      const result = await syncOfficial(!!msg.force);
      return sendResponse({ ok: !!result, official: !!result });
    }

    if (msg.type === "syncNow") {
      const result = await sync("manual");
      return sendResponse(result);
    }

    if (msg.type === "status") {
      const state = await getState();
      const extra = await chrome.storage.local.get(["syncReport", "lastAttempt", "siteAuthAt"]);
      return sendResponse({
        ok: true,
        authRequired: state.authRequired,
        hasAuth: !!state.auth,
        lastSync: state.lastSync,
        total: state.matches.length,
        lastError: state.lastError,
        report: extra.syncReport || null,
        lastAttempt: extra.lastAttempt || 0,
        siteAuthAt: extra.siteAuthAt || 0
      });
    }

    return sendResponse({ ok: false });
  })();

  return true; // async response
});
