/*! DBDVibe — dashboard bundle.
 *  Версия: 1.0.0.
 *  Сгенерировано из src/*.js скриптом dev/build.js. Не редактировать вручную.
 *  Исходники и порядок сборки — в src/ и dev/build.js.
 */

/* ==========================================================================
   Ядро: константы, состояние, форматирование, подсказки.
   Собирается в dashboard.js скриптом dev/build.js. Не редактировать бандл.
   ========================================================================== */
/* DBDVibe — dashboard */

const $ = (id) => document.getElementById(id);

const ASSETS = "https://assets.live.bhvraccount.com";

const MODES = [
  ["Online", "Обычный"],
  ["Calamari", "2 против 8"],
  ["ChocolateBox", "Хаотичное перемешивание"],
  ["Firefly", "Тушите свет"],
  ["Cake", "Мой маленький Они"]
];
const MODE_NAME = {
  ...Object.fromEntries(MODES),
  SeasonalEvent: "Сезонное событие"
};
const MODE_SHORT = {
  Online: "Обычный",
  Calamari: "2v8",
  ChocolateBox: "Хаос",
  Firefly: "Тушите свет",
  Cake: "Они",
  SeasonalEvent: "Сезонное событие"
};

/* Единое правило для всех блоков «превью + таблица»: показываем все строки
   до 10, остальные — под спойлером. Высота соседнего блока никогда не
   уменьшает число строк: пару выравнивает layout, а не обрезка данных. */
const PREVIEW_ROWS = 10;

const STATUS_RU = {
  VE_Escaped: "Сбежал",
  VE_Sacrificed: "Принесён в жертву",
  VE_Killed: "Мёртв",
  VE_BledOut: "Истёк кровью",
  VE_Dead: "Мёртв",
  VE_Disconnected: "Отключено соединение",
  VE_ManuallyLeftMatch: "Покинул матч",
  VE_SurrenderLoss: "Сдался (поражение)",
  VE_SurrenderDraw: "Сдался (ничья)",
  VE_SurrenderWin: "Победа досрочно"
};

// порядок при сортировке «Итога»: сначала смерти, в конце — сбежал
const STATUS_ORDER = {
  VE_Killed: 8,
  VE_BledOut: 7,
  VE_Sacrificed: 6,
  VE_Dead: 5,
  VE_Disconnected: 4,
  VE_ManuallyLeftMatch: 3,
  VE_SurrenderLoss: 2,
  VE_SurrenderDraw: 1,
  VE_Escaped: 0
};

const PERK_RU = {
  DecisiveStrike: "Воля к жизни",
  ObjectOfObsession: "Сковывающая одержимость"
};

function perkName(key, fallback) {
  const lang = window.dbdI18n && window.dbdI18n.getLang ? window.dbdI18n.getLang() : "ru";
  if (lang === "en") return fallback || key;
  return PERK_RU[key] || fallback || key;
}

const SECTION_FOR = {
  killers: "secKillers",
  survivors: "secSurvivors",
  survivorsFaced: "secSurvivorsFaced",
  teammates: "secTeammates",
  myKillers: "secMyKillers",
  maps: "secMaps",
  perkMine: "perkMine",
  perkMate: "perkMate",
  perkKiller: "perkKiller",
  perkMyKiller: "perkMyKiller",
  itemsMine: "itemsMine",
  itemsMineOnly: "itemsMineOnly",
  itemsTeam: "itemsTeam",
  itemsEnemy: "itemsEnemy",
  itemsTeamOnly: "itemsTeamOnly",
  itemsEnemyOnly: "itemsEnemyOnly"
};

/* Сколько матчей «История матчей» показывает изначально и после сбросов
   фильтра/периода. Одно место, чтобы значения не расходились. */
const RECENT_ROWS = 13;

const state = {
  matches: [],
  lastSync: 0,
  lastAttempt: 0,
  firstInstallAt: 0,
  authRequired: false,
  lastError: null,
  syncReport: null,
  syncState: null,
  syncPending: false,
  syncPendingAt: 0,
  syncFlash: null,
  official: null,
  officialOpen: {},
  officialChar: {},
  officialSort: {},
  filters: { days: 0, mode: "Online", role: "all", map: "", killer: "", showVoid: false, voidOnly: false, seasons: "combined", modeBeforeSeasons: null, from: "", to: "" },
  sort: {
    killers: { key: "matches", dir: -1 },
    maps: { key: "matches", dir: -1 },
    survivors: { key: "matches", dir: -1 },
    survivorsFaced: { key: "matches", dir: -1 },
    teammates: { key: "matches", dir: -1 },
    myKillers: { key: "matches", dir: -1 },
    recent: { key: "start", dir: -1 },
    perkMine: { key: "matches", dir: -1 },
    perkMate: { key: "matches", dir: -1 },
    perkKiller: { key: "matches", dir: -1 },
    perkMyKiller: { key: "matches", dir: -1 },
    itemsMine: { key: "matches", dir: -1 },
    itemsMineOnly: { key: "matches", dir: -1 },
    itemsTeam: { key: "matches", dir: -1 },
    itemsEnemy: { key: "matches", dir: -1 },
    itemsTeamOnly: { key: "matches", dir: -1 },
    itemsEnemyOnly: { key: "matches", dir: -1 }
  },
  recentLimit: RECENT_ROWS,
  expanded: {
    killers: false,
    maps: false,
    survivors: false,
    survivorsFaced: false,
    teammates: false,
    myKillers: false,
    perkMine: false,
    perkMate: false,
    perkKiller: false,
    perkMyKiller: false,
    itemsMine: false,
    itemsMineOnly: false,
    itemsTeam: false,
    itemsEnemy: false,
    itemsTeamOnly: false,
    itemsEnemyOnly: false
  },
  /* Блоки, свёрнутые вручную: после «Свернуть» добор строк их больше
     не возвращает, пока не нажмут «Показать все». */
  folded: {},
  /* «Показать ещё 5» в блоках по числу встреч: сколько раз уже нажали. */
  more: { killers: 0, survivorsFaced: 0, teammates: 0 }
};

/* Один раз за сессию дашборда запускаем восстановление связи, если расширение
   считает, что связи нет, или данные давно не обновлялись. */
let autoSyncTried = false;

/* ------------------------------- helpers -------------------------------- */

function esc(v) {
  return String(v == null ? "" : v)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const nf = new Intl.NumberFormat("ru-RU");

function num(v) {
  return nf.format(Number(v) || 0);
}

function pct(part, total) {
  if (!total) return "—";
  return (Math.round((part / total) * 1000) / 10).toLocaleString("ru-RU") + "%";
}

/* Рейтинг от 0 до 1: сглаженная доля успешных матчей. Прибавляем один
   успех и один промах, чтобы маленькая выборка не проваливалась в 0 или 10,
   а с ростом числа матчей оценка сходилась к реальной доле. */
function ratingValue(wins, total) {
  if (!total) return null;
  const success = Math.max(0, Math.min(total, Number(wins) || 0));
  return (success + 1) / (total + 2);
}

function ratingRows(rows, matchesOf, winsOf) {
  return rows.map((r) => {
    const matches = matchesOf(r);
    return { ...r, rating: matches ? ratingValue(winsOf(r), matches) : null };
  });
}

function ratingText(value) {
  if (value == null) return "—";
  return (value * 10).toFixed(1).replace(".", ",");
}

function ratingColumn(tip) {
  return {
    key: "rating",
    label: "Рейтинг",
    num: true,
    tip: tip || "От 0 до 10. Доля побегов с поправкой на число матчей.",
    render: (r) => `<span class="rating-value">${ratingText(r.rating)}</span>`
  };
}

const TIP_TEAMMATE_MATCHES = "Сколько раз этот выживший попадался вам в команде.";
const TIP_KILLER_MATCHES = "Сколько раз этот убийца попадался вам в матчах.";
const TIP_SURVIVOR_MATCHES = "Сколько раз этот выживший попадался вам в матчах.";
const TIP_MY_MATCHES = "Сколько матчей вы сыграли за этого персонажа.";
const TIP_MY_DEATHS = "Доля матчей, где этот тиммейт был с тобой, а ты умер.";
const TIP_RATING_ESCAPES = "От 0 до 10. Доля побегов с поправкой на число матчей.";

/* ==========================================================================
   Общие компоненты: превью, карточки, таблицы, даты, картинки.
   Собирается в dashboard.js скриптом dev/build.js. Не редактировать бандл.
   ========================================================================== */
const detailTables = new Map();

function previewCards(rows, opts = {}) {
  if (!rows.length) return "";

  return `<div class="top-list">` +
    rows
      .slice(0, opts.limit || 5)
      .map((r) => {
        const name = opts.name(r);
        const sub = opts.sub ? opts.sub(r) : "";
        const subHtml = opts.subHtml ? opts.subHtml(r) : (sub ? esc(sub) : "");
        const title = opts.title ? opts.title(r) : `${name}${sub ? ` — ${sub}` : ""}`;
        const visual = opts.icon
          ? opts.icon(r)
          : `<img data-fallback src="${esc((opts.img && opts.img(r)) || "")}" alt="${esc(name)}">`;
        const cardClass = opts.cardClass ? ` ${opts.cardClass}` : "";
        const attrs = opts.attr ? opts.attr(r) : "";
        /* data-tip — это стилизованная подсказка. Нативный title рядом с ней
           даёт вторую такую же подсказку, поэтому оставляем что-то одно. */
        const titleAttr = attrs.includes("data-tip=") ? "" : ` title="${esc(title)}"`;
        return (
          `<div class="top-card${cardClass}"${attrs ? ` ${attrs}` : ""}${titleAttr}>` +
          visual +
          `<div class="cap"><div class="nm">${esc(name)}</div>` +
          (opts.sub || opts.subHtml ? `<div class="st">${subHtml}</div>` : "") +
          `</div></div>`
        );
      })
      .join("") +
    `</div>`;
}

/* Компактная подпись превью повторяет числа из таблицы под спойлером.
   В карточке это плашки: у каждой свой смысл и подсказка, чтобы «м2»
   и «р0,9» не приходилось расшифровывать. */
function cardStats(r, opts = {}) {
  const matches = opts.matches != null ? opts.matches : r.matches;
  const decided = r.decided != null ? r.decided : matches;
  const matchesText = `${num(matches)} ${plural(matches, ["матч", "матча", "матчей"])}`;
  const plain = [matchesText];
  const chips = [
    `<span class="st-chip st-matches" data-tip="Матчей: ${num(matches)}">${matchesText}</span>`
  ];

  if (opts.kills != null) {
    const kills = `${fmtAvg(opts.kills)} убийств`;
    plain.push(kills);
    chips.push(`<span class="st-chip st-kills" data-tip="Среднее число убийств за матч">${kills}</span>`);
  } else {
    const wins = opts.wins != null ? opts.wins : r.escapes;
    const total = opts.total != null ? opts.total : r.matches;
    const rate = pct(wins, total);
    const icon = opts.escapeIcon === false
      ? ""
      : statusIcon("VE_Escaped", "Побег", "resicon-sm");
    plain.push(rate);
    chips.push(`<span class="st-chip st-rate">${rate}${icon ? ` ${icon}` : ""}</span>`);
  }

  let rating = opts.noRating ? null : (opts.rating !== undefined ? opts.rating : r.rating);
  if (!opts.noRating && !opts.noRatingFallback && rating == null && r.escapes != null && decided) {
    rating = ratingValue(r.escapes, decided);
  }
  if (rating != null) {
    plain.push(`рейтинг ${ratingText(rating)}`);
    chips.push(
      `<span class="st-chip st-rating" data-tip="От 0 до 10. Доля успешных матчей с поправкой на число матчей">` +
        `<span class="st-star">★</span>${ratingText(rating)}</span>`
    );
  }

  return {
    text: plain.join(" · "),
    html: `<span class="st-chips">${chips.join("")}</span>`
  };
}

function personCards(rows, kind, attr) {
  return previewCards(rows, {
    attr,
    img: (r) => playerImg(r, kind),
    name: (r) => r.name,
    sub: (r) => cardStats(r).text,
    subHtml: (r) => cardStats(r).html
  });
}

function perkCards(rows, source, who, side, matchCtx) {
  const opts = { escapeIcon: source !== "myKiller" };
  return previewCards((rows || []).slice().sort(byMatches), {
    attr: (r) =>
      matchCtx && Array.isArray(r.keys) && r.keys.length
        ? matchEntityAttr(matchCtx, perkEntityOf(r), r.keys, `${r.name} · матчи`, "матчи с перком")
        : `data-perk="${esc(r.key)}" data-perk-src="${esc(source)}"` +
          `${who ? ` data-perk-who="${esc(who)}"` : ""}${side ? ` data-perk-side="${esc(side)}"` : ""}`,
    img: (r) => assetFor("perk", r.key, r.img),
    name: (r) => r.name,
    sub: (r) => cardStats(r, opts).text,
    subHtml: (r) => cardStats(r, opts).html
  });
}

function previewTable(key, rows, columns, opts = {}) {
  detailTables.set(key, {
    rows,
    columns,
    limit: opts.limit || 5,
    sort: opts.sort || { key: "matches", dir: -1 },
    expanded: false,
    more: opts.more !== false,
    empty: opts.empty || "Нет данных."
  });
  return `<div class="dt" id="dt-${key}"></div><div class="more-wrap" id="dtm-${key}"></div>`;
}

/* Превью и его таблица — один блок: таблица живёт под спойлером, а карточки
   остаются на виду. Внутри таблицы сразу все строки: «Показать все» — это и
   есть спойлер, второй кнопки не нужно. */
function previewFold(cardsHtml, tableKey, tableHtml) {
  const st = detailTables.get(tableKey);
  if (st) {
    st.expanded = true;
    st.more = false;
  }

  const total = st ? st.rows.length : 0;
  const label = total > 5 ? `Показать все (${num(total)})` : "Подробнее";

  return cardsHtml +
    `<details class="preview-fold">` +
    `<summary class="more-btn"><span class="more-label">${label}</span><i class="more-chev"></i></summary>` +
    tableHtml +
    `</details>`;
}

function renderPreviewTable(key) {
  const st = detailTables.get(key);
  if (!st) return;

  const el = document.getElementById(`dt-${key}`);
  const moreEl = document.getElementById(`dtm-${key}`);
  if (!el) return;

  if (!st.rows.length) {
    el.innerHTML = `<div class="empty">${esc(st.empty)}</div>`;
    if (moreEl) moreEl.innerHTML = "";
    return;
  }

  const sorted = sortRows(st.rows, st.sort);
  const visible = st.expanded ? sorted : sorted.slice(0, st.limit);

  const head = st.columns
    .map((c) => {
      const ind = st.sort.key === c.key
        ? `<span class="sort-ind">${st.sort.dir === -1 ? "↓" : "↑"}</span>`
        : "";
      return `<th scope="col" tabindex="0" aria-sort="${st.sort.key === c.key ? (st.sort.dir === 1 ? "ascending" : "descending") : "none"}" class="${c.num ? "num" : ""}" data-dt-key="${key}" data-dt-sort="${c.key}"${c.tip ? ` data-tip="${esc(c.tip)}"` : ""}>` +
        `<span class="th-text">${ind}${esc(c.label)}</span></th>`;
    })
    .join("");

  const body = visible
    .map(
      (r) =>
        `<tr ${r.__attr || ""}>${st.columns
          .map((c) => `<td class="${c.num ? "num" : ""}${c.wide ? " wide" : ""}">${c.render(r)}</td>`)
          .join("")}</tr>`
    )
    .join("");

  el.innerHTML = `<table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
  if (moreEl) {
    moreEl.innerHTML = st.more === false
      ? ""
      : st.rows.length > st.limit
        ? `<button class="more-btn${st.expanded ? " open" : ""}" data-dt-expand="${key}">` +
          `<span class="more-label">${st.expanded ? "Свернуть" : `Показать все (${st.rows.length})`}</span><i class="more-chev"></i></button>`
        : "";
  }
  fixImages(el);
}

function mountPreviewTables() {
  for (const key of detailTables.keys()) renderPreviewTable(key);
}

function plural(n, forms) {
  const abs = Math.abs(Number(n) || 0) % 100;
  const last = abs % 10;
  if (abs > 10 && abs < 20) return forms[2];
  if (last > 1 && last < 5) return forms[1];
  if (last === 1) return forms[0];
  return forms[2];
}

function recordHtml(wins, losses, caption, extra) {
  return `<div class="record"><span class="rec-win">${num(wins)}</span>` +
    `<span class="rec-sep">–</span><span class="rec-loss">${num(losses)}</span></div>` +
    `<div class="rec-cap">${esc(caption)}</div>` +
    (extra ? `<div class="rec-extra">${extra}</div>` : "");
}

/* Убийца: 3+ убийства — победа, 2 убийства — ничья, 0–1 — поражение. */
const KILLER_RECORD_TIP = "3+ убийства — победа, 2 убийства — ничья, 0–1 — поражение";

function killerRecordHtml(wins, draws, losses, caption, extra, tip) {
  return (
    `<div class="record"${tip ? ` data-tip="${esc(tip)}"` : ""}><span class="rec-win">${num(wins)}</span>` +
    `<span class="rec-sep">–</span><span class="rec-draw">${num(draws)}</span>` +
    `<span class="rec-sep">–</span><span class="rec-loss">${num(losses)}</span></div>` +
    `<div class="rec-cap">${esc(caption)}</div>` +
    (extra ? `<div class="rec-extra">${extra}</div>` : "")
  );
}

function detailCards(items) {
  return `<div class="cards detail-cards">` +
    items
      .map(
        ([k, v, s, tip]) =>
          `<div class="card"${tip ? ` data-tip="${esc(tip)}"` : ""}>` +
          `<div class="k">${esc(k)}</div><div class="v">${esc(v)}</div>` +
          (s ? `<div class="s">${esc(s)}</div>` : "") +
          `</div>`
      )
      .join("") +
    `</div>`;
}

function sequenceChart(rows, getClass, getTip, isKiller = (m) => m.role === "killer") {
  const list = rows
    .slice()
    .sort((a, b) => a.start - b.start)
    .slice(-60);

  if (!list.length) return '<div class="empty">Нет матчей.</div>';

  const days = [];
  for (const m of list) {
    const key = dayKey(m.start);
    const day = days[days.length - 1];
    if (day && day.key === key) {
      day.rows.push(m);
    } else {
      days.push({ key, rows: [m] });
    }
  }

  return `<div class="seq">` +
    days
      .map(
        (d) =>
          `<div class="seq-day" style="--n:${d.rows.length}">` +
          `<div class="seq-bars">` +
          d.rows
            .map(
              (m) =>
                `<div class="seq-bar ${getClass(m)}${isKiller(m) ? " killer" : ""}" data-match="${esc(m.key)}"` +
                ` data-tip="${esc(getTip(m))}"></div>`
            )
            .join("") +
          `</div>` +
          `<div class="seq-daylbl" data-tip="${esc(`${dayLabel(d.key)}\nМатчей: ${d.rows.length}`)}">` +
          `${esc(d.rows.length > 1 ? `${dayShort(d.key)} · ${d.rows.length}` : dayShort(d.key))}</div>` +
          `</div>`
      )
      .join("") +
    `</div>`;
}

function sideTabs(kind, id, options, active, opts = {}) {
  if (options.length < 2) return "";

  /* sideLinks: false — страница сама обрабатывает клик (перк, предмет), и
     общий обработчик [data-side] не должен перехватывать вкладку. attr
     добавляет data-атрибуты конкретного экрана к кнопке. */
  const links = opts.sideLinks !== false;
  const extra = (o) => (o.attr ? ` ${o.attr}` : "");
  const ariaLabel = opts.ariaLabel ? ` aria-label="${esc(opts.ariaLabel)}"` : "";

  if (options.length === 3) {
    const idx = Math.max(0, options.findIndex((o) => o.value === active));
    const role = options[idx].role;
    return `<div class="role-switch side-switch" data-role="${role}" role="tablist"${ariaLabel || ` aria-label="Сторона"`}>` +
      options
        .map((o) => {
          const sideRole = o.role;
          const sideAttrs = links
            ? ` data-side="${o.value}" data-side-role="${sideRole}" data-side-kind="${kind}" data-side-id="${esc(id)}"`
            : ` data-side-role="${sideRole}"`;
          return `<button type="button" class="role-option${o.value === active ? " is-active" : ""}" role="tab" aria-selected="${o.value === active}"` +
            `${sideAttrs}${extra(o)}>` +
            `<span class="role-dot"></span>${esc(o.label)} (${num(o.count)})</button>`;
        })
        .join("") +
      `<span class="role-thumb" aria-hidden="true"></span>` +
      `</div>`;
  }

  return `<div class="side-tabs">` +
    options
      .map(
        (o) =>
          `<button class="side-tab${o.value === active ? " active" : ""}"` +
          `${links ? ` data-side="${o.value}" data-side-kind="${kind}" data-side-id="${esc(id)}"` : ""}${extra(o)}>` +
          `${esc(o.label)} (${num(o.count)})</button>`
      )
      .join("") +
    `</div>`;
}

function noDataMessage(kind, value) {
  if (kind === "killer") {
    if (value === "mine") return "За этого убийцу матчей нет.";
    if (value === "enemy") return "Против этого убийцы матчей нет.";
    return "Матчей нет.";
  }
  if (kind === "survivor") {
    if (value === "mate") return "В роли тиммейта матчей нет.";
    if (value === "me") return "Моих матчей нет.";
    if (value === "enemy") return "В роли соперника матчей нет.";
  }
  return "Для этой позиции матчей нет.";
}

/* Единый вызов «нет данных»: не пересобирает страницу, а блюрит уже
   показанные блоки и кладёт сообщение внутрь «Истории матчей». */
function showNoDataState(message) {
  const body = document.getElementById("modalBody");
  if (!body) return;
  pendingMinHeight = null;
  pendingModalScroll = null;
  body.classList.add("no-data");
  const history = [...body.querySelectorAll("details.detail-block")].find(
    (block) => (block.querySelector("summary span") || {}).textContent?.trim() === "История матчей"
  );
  if (!history) return;
  history.classList.add("no-data-host");
  const content = history.querySelector(".detail-body");
  if (!content) return;
  if (!content.dataset.noDataHeight) {
    content.dataset.noDataHeight = String(Math.round(content.getBoundingClientRect().height));
  }
  content.style.height = `${content.dataset.noDataHeight}px`;
  content.style.overflow = "hidden";
  content.innerHTML =
    `<div class="no-data-line"><strong>Нет данных</strong><span>${esc(message)}</span></div>`;
}

function detailBlock(title, content, opts = {}) {
  const extra = [opts.class, opts.wide ? "detail-wide" : ""].filter(Boolean).join(" ");
  return `<details class="detail-block${extra ? ` ${extra}` : ""}"${opts.open === false ? "" : " open"}>` +
    `<summary><span>${esc(title)}</span>` +
    (opts.note ? `<span class="db-note">${esc(opts.note)}</span>` : "") +
    `<span class="chev">▾</span></summary>` +
    `<div class="detail-body">${content}</div></details>`;
}

/* «Чаще всего»: срез — это топ-3 с долей от выборки.
   Раньше в срезе была одна крупная карточка лидера, а остальные прятались
   в подсказке: сравнить варианты и увидеть перевес было нельзя. Теперь
   каждый ряд кликабелен, ведёт в свои матчи и показывает N матчей + долю. */
function previewCategory(label, rows, opts) {
  const all = (rows || []).filter(Boolean);
  const list = all.slice(0, 3);
  if (!list.length) return "";

  const total = Number(opts.total) || 0;
  const tipName = opts.tipName || opts.name;
  const shareOf = (r) => {
    const n = Number(r.matches) || 0;
    if (!total) return 0;
    return Math.max(0, Math.min(100, Math.round((n / total) * 100)));
  };

  const body = list
    .map((r, i) => {
      const share = shareOf(r);
      const art = opts.icon
        ? opts.icon(r)
        : `<img data-fallback src="${esc((opts.img && opts.img(r)) || "")}" alt="">`;
      const attr = [
        opts.attr ? opts.attr(r) : "",
        `data-tip="${esc(`${tipName(r)} · ${num(r.matches)} из ${num(total)} (${share}%)`)}"`
      ].filter(Boolean).join(" ");

      return `<div class="often-row${opts.icon ? " often-row-combo" : ""}"${attr ? ` ${attr}` : ""}>` +
        `<span class="often-rank">${i + 1}</span>` +
        `<span class="often-art${opts.icon ? " often-art-combo" : ""}">${art}</span>` +
        `<span class="often-main">` +
          `<span class="often-name">${esc(opts.name(r))}</span>` +
          `<span class="often-bar" aria-hidden="true"><i style="width:${share}%"></i></span>` +
        `</span>` +
        `<span class="often-val">${num(r.matches)}<em>${share}%</em></span>` +
      `</div>`;
    })
    .join("");

  /* Справа в шапке — сколько всего разных сущностей в срезе: сразу видно,
     «5 убийц» это или «28 убийц». opts.unit — строка или формы для plural. */
  const unitText = opts.unit
    ? Array.isArray(opts.unit) ? plural(all.length, opts.unit) : opts.unit
    : "";
  const sub = unitText ? `${num(all.length)} ${unitText}` : "";

  return `<section class="often-group">` +
    `<div class="often-cap">` +
      `<span class="often-label">${esc(label)}</span>` +
      (sub ? `<span class="often-sub">${esc(sub)}</span>` : "") +
    `</div>` +
    `<div class="often-rows">${body}</div>` +
  `</section>`;
}

function previewBlock(rows) {
  const body = (rows || []).filter(Boolean).join("");
  if (!body) return "";
  return detailBlock("Чаще всего", `<div class="often-grid">${body}</div>`, {
    class: "often-block",
    note: "топ-3 · матчи и доля · клик открывает матчи"
  });
}

function itemComboName(row) {
  const addons = (row.addons || []).map((a) => a && a.name).filter(Boolean);
  return [row.item && row.item.name, ...addons].filter(Boolean).join(" + ");
}

function itemComboIcon(row) {
  const src = assetFor("item", idOf(row.item), row.item && row.item.img);
  const addons = (row.addons || []).slice(0, 2);
  const slots =
    addons.map((a) => {
      const addonSrc = assetFor("addon", idOf(a), a && a.img);
      return `<span class="slot filled"><img class="addon" data-fallback src="${esc(addonSrc || "")}" alt="${esc((a && a.name) || "")}"></span>`;
    }).join("") +
    `<span class="slot"></span>`.repeat(2 - addons.length);

  return `<span class="art combo-art">` +
    `<img class="item-art" data-fallback src="${esc(src || "")}" alt="${esc((row.item && row.item.name) || "")}">` +
    `<span class="slots">${slots}</span></span>`;
}

/* Плитка обычного предмета: та же арт-зона и те же слоты, но пустые. */
function itemTileIcon(row) {
  const key = idOf(row) || row.key;
  const src = assetFor("item", key, row.img);
  return `<span class="art">` +
    `<img class="item-art" data-fallback src="${esc(src || "")}" alt="${esc((row && row.name) || "")}">` +
    `<span class="slots"><span class="slot"></span><span class="slot"></span></span></span>`;
}

function matchListAttr(keys, title, subtitle, ctx) {
  if (!keys || !keys.length) return "";

  return `data-match-list="${esc(keys.join("|"))}"` +
    `${title ? ` data-match-list-title="${esc(title)}"` : ""}` +
    `${subtitle ? ` data-match-list-sub="${esc(subtitle)}"` : ""}` +
    `${ctx ? ` data-match-list-ctx="${esc(JSON.stringify(ctx))}"` : ""}`;
}

function countEntityLink(kind, id, count, opts = {}) {
  if (!id) return num(count);
  const side = opts.side ? (kind === "killer" ? ` data-killer-side="${opts.side}"` : ` data-surv-side="${opts.side}"`) : "";
  const attr =
    kind === "killer" ? `data-killer="${esc(id)}"${side}` :
    kind === "survivor" ? `data-survivor="${esc(id)}"${side}` :
    kind === "map" ? `data-map="${esc(id)}"` :
    kind === "item" ? `data-item="${esc(id)}"${opts.source ? ` data-item-src="${esc(opts.source)}"` : ""}` :
    `data-perk="${esc(id)}"`;
  return `<span class="link match-link" ${attr}>${num(count)}</span>`;
}

function matchCountLink(row, title, subtitle, ctx) {
  if (!row.keys || !row.keys.length) return num(row.matches);

  return `<span class="link match-link" ${matchListAttr(row.keys, title, subtitle, ctx)}>${num(row.matches)}</span>`;
}

function dur(sec) {
  const s = Math.max(0, Math.round(Number(sec) || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function statusRu(id) {
  return STATUS_RU[id] || id || "—";
}

/* ------------------------------- outcome --------------------------------- */

const STRONG_KILLS = 3;
const MID_KILLS = 2;
const MONTHS_SHORT = ["янв", "фев", "мар", "апр", "май", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];

function killsOf(m) {
  return Number(m && m.kills) || 0;
}

/* Убийства убийцы в любом матче: за убийцу — из данных, против него —
   по числу выживших, которые не сбежали. */
function killerKillsInMatch(m) {
  if (!m) return 0;
  if (m.role === "killer") return killsOf(m);
  const survivors = [m.me, ...(m.teammates || [])].filter((p) => p && p.role !== "killer");
  if (!survivors.length) return 0;
  return survivors.filter((p) => !escaped(p)).length;
}

function myCharacterName(m) {
  return (m && m.me && (m.me.name || m.me.id)) || "—";
}

function escaped(p) {
  return !!p && p.status === "VE_Escaped";
}

function isEscape(m) {
  return escaped(m && m.me);
}

/* Сдача-ничья (Abandon, когда остальные — боты) не меняет рейтинг:
   матч показываем, но в долю побед и поражений он не идёт. */
function isDrawFor(player) {
  return !!player && player.status === "VE_SurrenderDraw";
}

function isDraw(m) {
  return !!m && m.role !== "killer" && isDrawFor(m.me);
}

/* Досрочная победа: убийца завершил матч (End Trial), исход засчитан
   победой — сам код статуса заканчивается на Win. */
function isEarlyWin(m) {
  return !!m && !!m.me && m.me.status === "VE_SurrenderWin";
}

function isStrongMatch(m) {
  return killsOf(m) >= STRONG_KILLS;
}

function killerOutcome(m) {
  const kills = killsOf(m);
  return kills >= STRONG_KILLS ? "win" : kills >= MID_KILLS ? "mid" : "loss";
}

function matchOutcome(m) {
  if (m.role === "killer") return killerOutcome(m);
  if (isEarlyWin(m) || isEscape(m)) return "win";
  if (isDraw(m)) return "draw";
  return "loss";
}

function matchWon(m) {
  return matchOutcome(m) === "win";
}

function dateShort(ts) {
  if (!ts) return "—";
  const d = new Date(ts * 1000);
  const now = new Date();
  const opts = {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit"
  };
  if (d.getFullYear() !== now.getFullYear()) opts.year = "numeric";
  return d.toLocaleString("ru-RU", opts);
}

/* Компактная дата для объединённой ячейки истории: 09.11 23:14. */
function dateNumeric(ts) {
  if (!ts) return "—";
  const d = new Date(ts * 1000);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const mi = String(d.getMinutes()).padStart(2, "0");
  return `${dd}.${mm} ${hh}:${mi}`;
}

function dateFull(ts) {
  if (!ts) return "—";
  return new Date(ts * 1000).toLocaleString("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function dayKeyFromDate(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function dayFromKey(key) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function dayKey(ts) {
  return dayKeyFromDate(new Date(ts * 1000));
}

function dayLabel(key) {
  const [y, m, d] = key.split("-");
  return `${Number(d)}.${Number(m)}.${y.slice(2)}`;
}

function dayShort(key) {
  const [, m, d] = key.split("-");
  return `${Number(d)}.${Number(m)}`;
}

function modeOf(m) {
  const id = String(m.mode || m.gameType || "Online");
  /* Map Showcase (ивент «Демонстрация карты») в результатах сайта попадает
     в обычные матчи и влияет на MMR, поэтому отдельного режима нет.
     Сравнение без регистра: API может отдать Mapshowcase, MapShowcase и т.п. */
  return /showcase/i.test(id) ? "Online" : id;
}

function modeName(id) {
  return MODE_NAME[id] || MODE_SHORT[id] || id || "—";
}

function modeTitle() {
  return state.filters.mode === "all" ? "все режимы" : modeName(state.filters.mode);
}

function killerList(m) {
  if (Array.isArray(m.killers) && m.killers.length) return m.killers;
  if (m.killer) return [m.killer];
  return [];
}

function killerKey(k) {
  return (k && (k.id || k.name)) || "";
}

function matchPlayers(m) {
  if (Array.isArray(m.players) && m.players.length) return m.players;

  const out = [];
  if (m.me) out.push({ ...m.me, role: m.role === "killer" ? "killer" : "survivor", isMe: true });
  for (const t of m.teammates || []) out.push({ ...t, role: "survivor", isMe: false });
  for (const k of killerList(m)) {
    if (m.role === "killer" && k.id === (m.me && m.me.id)) continue;
    out.push({ ...k, role: "killer", isMe: false });
  }
  return out;
}

function statusIcon(status, title, cls) {
  if (!status || !String(status).startsWith("VE_")) return "";
  const src =
    status === "VE_SurrenderLoss"
      ? "/img/surrender-loss.png"
      : `${ASSETS}/stats/${esc(status)}.png`;
  return `<img class="resicon${cls ? ` ${cls}` : ""}" data-fallback src="${src}"` +
    ` data-tip="${esc(title || statusRu(status))}" alt="${esc(statusRu(status))}">`;
}

function statWithIcon(text, status, title) {
  const icon = statusIcon(status, title, "resicon-sm");
  return `<span class="cell-stat">${text}${icon ? ` ${icon}` : ""}</span>`;
}

function isVoid(m) {
  if (typeof m.void === "boolean") return m.void;

  const expected = modeOf(m) === "Calamari" ? 8 : 4;
  const survivors =
    m.role === "survivor"
      ? (Number(m.survivorCount) || 0) + 1
      : Number(m.survivorCount) || 0;

  let scores = Number(m.me && m.me.score) || 0;
  for (const t of m.teammates || []) scores += Number(t.score) || 0;
  for (const k of killerList(m)) scores += Number(k.score) || 0;

  if (survivors > 0 && survivors < expected) return true;
  if (!m.duration) return true;
  return scores === 0;
}

function avg(list, fn) {
  if (!list.length) return 0;
  return list.reduce((a, m) => a + fn(m), 0) / list.length;
}

function sortValue(row, key) {
  if (key === "escapeRate") return row.matches ? row.escapes / row.matches : null;
  if (key === "survivorEscapeRate") return row.survivorMatches ? row.escapes / row.survivorMatches : null;
  if (key === "avgKillsRate") return row.matches ? (Number(row.kills) || 0) / row.matches : null;
  if (key === "winsRate") return row.matches ? (Number(row.wins) || 0) / row.matches : null;
  return row[key];
}

function sortRows(rows, sort) {
  return rows.slice().sort((a, b) => {
    const va = sortValue(a, sort.key);
    const vb = sortValue(b, sort.key);
    if (va == null && vb == null) return 0;
    if (va == null) return 1;
    if (vb == null) return -1;
    if (typeof va === "number" && typeof vb === "number") return (va - vb) * sort.dir;
    return String(va).localeCompare(String(vb), "ru") * sort.dir;
  });
}

function assetUrl(path) {
  if (!path) return null;
  const value = String(path);
  /* Абсолютные URL принимаем только со своего CDN, data — только картинки.
     Иначе поле `img` из API могло подсунуть трекинг или CSS-инъекцию. */
  if (/^data:image\//i.test(value)) return value;
  if (/^https:\/\/assets\.live\.bhvraccount\.com\//i.test(value)) return value;
  if (/^[a-z][a-z0-9+.-]*:/i.test(value) || value.startsWith("//")) return null;
  return `${ASSETS}/${value.replace(/^\/+/, "")}`;
}

const ASSET_FOLDER = {
  perk: "perks",
  addon: "add-ons",
  item: "items",
  offering: "offerings"
};

function assetFor(kind, id, img) {
  if (img) return assetUrl(img);
  const folder = ASSET_FOLDER[kind];
  return id && folder ? `${ASSETS}/${folder}/${id}.png` : null;
}

function mapArt(id, img) {
  return assetUrl(img) || (id ? `${ASSETS}/maps/${id}.png` : null);
}

function mapImg(m) {
  return mapArt(m.mapId || m.mapName, m.mapImage);
}

function mapTitle(name) {
  return name === "Игра" ? "Мясокомбинат «Гидеон»" : name || "—";
}

function mapCell(name, src, mapId, attr) {
  const linkAttr = attr ? ` ${attr}` : mapId ? ` data-map="${esc(mapId)}"` : "";
  const label = linkAttr
    ? `<span class="link"${linkAttr}>${esc(name)}</span>`
    : `<span>${esc(name)}</span>`;
  return `<span class="mapcell"${linkAttr}><img class="thumb" data-fallback src="${esc(src || "")}" alt="">${label}</span>`;
}

function charImg(id, kind) {
  if (!id) return null;
  return `${ASSETS}/characters/${kind === "killer" ? "killers" : "survivors"}/${id}.png`;
}

function playerImg(p, kind) {
  return assetUrl(p && p.img) || charImg(p && (p.id || p.key), kind);
}

function fixImages(root = document) {
  root.querySelectorAll("img[data-fallback]").forEach((img) => {
    if (img.dataset.bound) return;
    img.dataset.bound = "1";

    img.addEventListener("error", () => {
      if (!img.dataset.retried) {
        img.dataset.retried = "1";
        const src = img.getAttribute("src") || "";
        setTimeout(() => {
          img.src = src + (src.includes("?") ? "&" : "?") + "r=" + Date.now();
        }, 250);
        return;
      }

      if (img.dataset.failed) return;
      img.dataset.failed = "1";

      const name = (img.getAttribute("alt") || "").trim();
      if (!name) {
        img.style.visibility = "hidden";
        return;
      }

      const ch = (name[0] || "?").toUpperCase();
      const plain = img.dataset.fallback === "plain";
      const svg = plain
        ? `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64">` +
          `<text x="32" y="42" font-size="30" font-family="Arial" fill="#7d7d7d" text-anchor="middle">${ch}</text>` +
          `</svg>`
        : `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64">` +
          `<rect width="64" height="64" rx="8" fill="#2a2a2a"/>` +
          `<text x="32" y="40" font-size="26" font-family="Arial" fill="#8a8a8a" text-anchor="middle">${ch}</text>` +
          `</svg>`;

      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    });
  });
}

/* ==========================================================================
   Данные: загрузка хранилища, фильтры, полный рендер.
   Собирается в dashboard.js скриптом dev/build.js. Не редактировать бандл.
   ========================================================================== */
/* -------------------------------- data ---------------------------------- */

async function load() {
  const s = await chrome.storage.local.get([
    "matches",
    "entityNames",
    "lastSync",
    "lastAttempt",
    "firstInstallAt",
    "authRequired",
    "lastError",
    "syncReport",
    "syncState",
    "official"
  ]);
  state.matches = Array.isArray(s.matches) ? s.matches : [];
  /* Языковые имена живут отдельно от архива: карта id -> имя на язык.
     Архив в хранилище не меняется, правится только копия в памяти. */
  setRuntimeEntityNames(s.entityNames);
  const uiLang = window.dbdI18n && window.dbdI18n.getLang ? window.dbdI18n.getLang() : "ru";
  localizeMatches(state.matches, uiLang);
  state.lastSync = s.lastSync || 0;
  state.lastAttempt = s.lastAttempt || 0;
  state.firstInstallAt = s.firstInstallAt || 0;
  state.authRequired = !!s.authRequired;
  state.lastError = s.lastError || null;
  state.syncReport = s.syncReport && typeof s.syncReport === "object" ? s.syncReport : null;
  state.syncState = s.syncState && typeof s.syncState === "object" ? s.syncState : null;
  state.official = s.official && typeof s.official === "object" ? s.official : null;
  localizeOfficial(state.official, uiLang);

  /* Открыли дашборд — не ждём будильника: если связи нет или данные старше
     30 минут, запускаем обычную синхронизацию. Она сама обновит токен,
     подхватит его из вкладки сайта или откроет её в фоне.
     Пока попытка идёт, баннер «откройте сайт» не показываем: иначе он
     мигает на старте и исчезает, как только токен восстановился. */
  const stale = !state.lastSync || Date.now() - state.lastSync > 30 * 60 * 1000;
  const auto = !autoSyncTried && (state.authRequired || stale);
  if (auto) {
    autoSyncTried = true;
    if (state.authRequired) {
      state.syncPending = true;
      state.syncPendingAt = Date.now();
    }
  }

  if (state.syncState && state.syncState.running) state.syncPending = false;
  if (state.syncPending && state.syncReport && state.syncReport.at >= state.syncPendingAt) {
    state.syncPending = false;
  }
  if (state.syncPending && Date.now() - state.syncPendingAt > 2 * 60 * 1000) {
    state.syncPending = false;
  }

  fillSelects();
  render();

  if (auto) {
    try {
      chrome.runtime.sendMessage({ type: "syncNow" }, () => {
        if (chrome.runtime.lastError) {
          state.syncPending = false;
          renderSyncButton();
        }
      });
    } catch (_) {}
  }
}

function fillSelects() {
  const maps = new Map();

  for (const m of state.matches) {
    const name = mapTitle(m.mapName || m.mapId);
    if (m.mapId && name && name !== "—") maps.set(m.mapId, name);
  }

  const modeSel = $("fMode");
  const seasons = state.filters.seasons || "combined";
  const keepMode = state.filters.mode || modeSel.value;
  const knownModes = new Set(MODES.map(([id]) => id));
  const extraModes = [...new Set(state.matches.map(modeOf))]
    .filter((id) => id && !knownModes.has(id))
    .sort((a, b) => String(modeName(a)).localeCompare(String(modeName(b)), "ru"));
  /* «Врозь» и «только»: в списке режимов появляются сами события. */
  const periods =
    seasons !== "combined" && typeof seasonPeriods === "function"
      ? seasonPeriods().slice().reverse()
      : [];
  const eventOption = (p) =>
    `<option value="season:${esc(p.key)}">${esc(
      p.name || seasonFallbackName(p.start)
    )}</option>`;
  const eventGroup = periods.length
    ? '<option value="" disabled>— Сезонные события —</option>' + periods.map(eventOption).join("")
    : "";

  if (seasons === "only") {
    /* Только сезонные: обычных режимов в списке нет, только события. */
    modeSel.innerHTML = '<option value="all">Все сезонные</option>' + eventGroup;
  } else {
    modeSel.innerHTML =
      '<option value="all">все режимы</option>' +
      MODES.map(([id, name]) => `<option value="${esc(id)}">${esc(name)}</option>`).join("") +
      extraModes.map((id) => `<option value="${esc(id)}">${esc(modeName(id))}</option>`).join("") +
      (seasons === "split" ? eventGroup : "");
  }
  modeSel.value = [...modeSel.options].some((o) => o.value === keepMode) ? keepMode : "all";
  state.filters.mode = modeSel.value;

  /* «Врозь»: белая обводка и подсказка, что список пополнился событиями. */
  const modeField = modeSel.closest(".field");
  if (modeField) {
    modeField.classList.toggle("is-events", seasons === "split");
    if (seasons === "split") modeField.setAttribute("title", "В списке появились отдельные события");
    else modeField.removeAttribute("title");
  }

  const mapSel = $("fMap");
  const keepMap = mapSel.value;

  mapSel.innerHTML =
    '<option value="">все</option>' +
    [...maps.entries()]
      .sort((a, b) => String(a[1]).localeCompare(String(b[1]), "ru"))
      .map(([id, name]) => `<option value="${esc(id)}">${esc(name)}</option>`)
      .join("");

  mapSel.value = maps.has(keepMap) ? keepMap : "";
  state.filters.map = mapSel.value;

  refreshKillerFilter();
}

function filtered(opts = {}) {
  const f = state.filters;
  const from = f.days ? Date.now() / 1000 - f.days * 86400 : 0;
  const fromDate = f.from ? new Date(`${f.from}T00:00:00`).getTime() / 1000 : 0;
  const toDate = f.to ? new Date(`${f.to}T23:59:59`).getTime() / 1000 : Infinity;

  return state.matches.filter((m) => {
    if (m.start < from) return false;
    if (m.start < fromDate || m.start > toDate) return false;
    if (!f.showVoid && isVoid(m)) return false;
    if (f.showVoid && f.voidOnly && !isVoid(m)) return false;
    /* Ничьи не выбрасываем из истории: матч существует и имеет статистику.
       withDraws включает их в выборку, а проценты ниже считаются от решённых. */
    if (opts.stats && !opts.withDraws && isDraw(m)) return false;
    const seasonalOnly = (f.seasons || "combined") === "only";
    if (seasonalOnly && modeOf(m) !== "SeasonalEvent") return false;
    if (f.mode !== "all") {
      const modeKey = String(f.mode);
      if (modeKey.indexOf("season:") === 0) {
        const period = seasonOf(m);
        if (!period || period.key !== modeKey.slice(7)) return false;
      } else if (!seasonalOnly && modeOf(m) !== modeKey) {
        return false;
      }
    }
    if (!opts.ignoreRole && f.role !== "all" && m.role !== f.role) return false;
    if (f.map && m.mapId !== f.map) return false;
    if (f.killer && !opts.ignoreKiller) {
      if (m.role === "survivor") {
        if (!killerList(m).some((k) => sameId(killerKey(k), f.killer))) return false;
      } else if (m.role === "killer") {
        if (!sameId(idOf(m.me), f.killer)) return false;
      } else {
        return false;
      }
    }
    return true;
  });
}

/* ------------------------------- rendering ------------------------------- */

function render() {
  previewFills = [];
  applyRoleLayout();
  const list = filtered();
  const stats = filtered({ stats: true, withDraws: true });
  renderStatus();
  renderVoidSwitch();
  renderSeasonSwitch();
  renderPeriodPicker();
  renderRoleStats(stats);
  renderKillerTable(stats);
  renderSurvivorsFacedTable(stats);
  renderMapTable(stats);
  renderSurvivorTable(stats);
  renderTeammates(stats);
  renderPerks(stats);
  renderMyKillers(stats);
  renderTimeline(stats);
  renderRecent(list);
  renderGeneral();
  expandPreviewFills();
  fixImages();
  refreshCustomSelects();
  refreshCustomDates();
}

/* ==========================================================================
   Раскладка ролей и статус подключения.
   Собирается в dashboard.js скриптом dev/build.js. Не редактировать бандл.
   ========================================================================== */
const KILLER_HIDDEN_IDS = [
  "secKillers",
  "perkKillerBlock",
  "itemsMineBlock",
  "itemsMineOnlyBlock",
  "itemsTeamBlock",
  "itemsTeamOnlyBlock"
];

/* В режиме «выживший» в выборке нет матчей за убийцу, поэтому блоки
   «против меня» (предметы выживших в моих матчах за убийцу) пусты.
   В «общей» и «убийце» они остаются. */
const SURVIVOR_HIDDEN_IDS = ["itemsEnemyBlock", "itemsEnemyOnlyBlock"];

/* В режиме «убийца» блоки, которые физически не могут содержать данные
   (матчи против убийц, тиммейты, перки и предметы выживших), убираются
   целиком — даже свёрнутые. Возвращаются при «все» и «выживший». */
let roleLayoutRole = null;

function applyRoleLayout() {
  const role = state.filters.role;
  const killer = role === "killer";

  document.body.classList.toggle("role-killer", killer);
  document.body.classList.toggle("role-survivor", role === "survivor");

  for (const id of KILLER_HIDDEN_IDS) {
    const el = $(id);
    if (el) el.hidden = killer;
  }

  for (const id of SURVIVOR_HIDDEN_IDS) {
    const el = $(id);
    if (el) el.hidden = role === "survivor";
  }

  const survSection = $("secSurvivors");
  if (survSection) survSection.hidden = killer;

  const matesSection = $("secTeammates");
  if (matesSection) matesSection.hidden = role !== "survivor";

  const pairGrid = $("survivorGrid");
  const perksGrid = document.querySelector("#secPerks .perk-grid");
  const myKillersSection = $("secMyKillers");
  const minePerks = $("perkMineBlock");
  const myKillerPerks = $("perkMyKillerBlock");
  const matePerks = $("perkMateBlock");
  const killerPerks = $("perkKillerBlock");
  const mineTitle = $("perkMineTitle");
  const mateTitle = $("perkMateTitle");
  if (pairGrid && perksGrid && roleLayoutRole !== role) {
    const place = (grid, list) => {
      for (const el of list) if (el) grid.appendChild(el);
    };

    if (killer) {
      /* Пара наверху, как «Мои выжившие» у выжившего: слева перки за
         убийцу, справа «Мои убийцы». В «Перках» — выжившие против меня
         и перки моих выживших, как «тиммейты / убийцы» в роли выжившего. */
      place(pairGrid, [myKillerPerks, myKillersSection]);
      place(perksGrid, [minePerks, matePerks]);
      pairGrid.hidden = false;
      if (survSection) survSection.hidden = true;
      if (myKillersSection) myKillersSection.hidden = false;
      if (myKillerPerks) myKillerPerks.hidden = false;
      if (minePerks) minePerks.hidden = false;
      if (matePerks) matePerks.hidden = false;
      if (mineTitle) mineTitle.textContent = "Перки моих выживших";
      if (mateTitle) mateTitle.textContent = "Перки выживших против меня";
    } else if (role === "survivor") {
      /* Справа от «Моих выживших» — «Мои перки за выжившего». */
      place(pairGrid, [survSection, minePerks]);
      place(perksGrid, [matePerks, killerPerks]);
      pairGrid.hidden = false;
      if (survSection) survSection.hidden = false;
      if (myKillersSection) myKillersSection.hidden = true;
      if (myKillerPerks) myKillerPerks.hidden = true;
      if (minePerks) minePerks.hidden = false;
      if (matePerks) matePerks.hidden = false;
      if (mineTitle) mineTitle.textContent = "Мои перки за выжившего";
      if (mateTitle) mateTitle.textContent = "Перки тиммейтов";
    } else {
      place(pairGrid, [survSection, myKillersSection]);
      place(perksGrid, [minePerks, myKillerPerks, matePerks, killerPerks]);
      pairGrid.hidden = false;
      if (survSection) survSection.hidden = false;
      if (myKillersSection) myKillersSection.hidden = false;
      if (myKillerPerks) myKillerPerks.hidden = false;
      if (minePerks) minePerks.hidden = false;
      if (matePerks) matePerks.hidden = false;
      if (mineTitle) mineTitle.textContent = "Мои перки за выжившего";
      if (mateTitle) mateTitle.textContent = "Перки тиммейтов";
    }
    /* Порядок блоков зависит только от роли: без её смены DOM не трогаем,
       иначе фокус и порядок чтения страдают на каждом рендере. */
    roleLayoutRole = role;
  }

  const faced = $("secSurvivorsFaced");
  if (faced) faced.hidden = !killer;

  /* Фокусный блок зависит от роли: «все» — убийцы, «убийца» — выжившие
     против меня, «выживший» — мои тиммейты. */
  const killerSection = $("secKillers");
  if (killerSection) killerSection.hidden = role !== "all";

  const railKillers = document.querySelector('.rail button[data-goto="secKillers"]');
  if (railKillers) railKillers.hidden = role !== "all";

  /* Две закладки вместо одной: пара «мои выжившие / мои убийцы» и
     отдельно тиммейты (у выжившего) или выжившие против меня (у убийцы). */
  const railMine = $("railMine");
  if (railMine) {
    railMine.hidden = false;
    railMine.dataset.goto = "survivorGrid";
    if (killer) {
      railMine.textContent = "Мои убийцы";
      railMine.title = "Мои убийцы";
    } else if (role === "survivor") {
      railMine.textContent = "Мои выжившие";
      railMine.title = "Мои выжившие";
    } else {
      /* Длинная подпись в узкой закладке — три строки, иначе не влезает. */
      railMine.innerHTML = "Мои<br>Выжившие<br>Убийцы";
      railMine.title = "Мои выжившие и мои убийцы";
    }
  }

  const railSurvivors = $("railSurvivors");
  if (railSurvivors) {
    const label = killer ? "Выжившие" : "Тиммейты";
    railSurvivors.hidden = role === "all";
    railSurvivors.dataset.goto = killer ? "secSurvivorsFaced" : "secTeammates";
    railSurvivors.textContent = label;
    railSurvivors.title = label;
  }

  const hint = $("perksHint");
  if (hint) {
    hint.textContent = killer
      ? "перки и убийцы — клик открывает статистику"
      : "клик по перку открывает его статистику";
  }

  syncRoleSwitch();
  refreshKillerFilter();
}

function syncRoleSwitch() {
  const sw = document.querySelector(".role-switch");
  if (!sw) return;

  const role = state.filters.role;
  sw.dataset.role = role;

  sw.querySelectorAll(".role-option").forEach((btn) => {
    const active = btn.getAttribute("data-role") === role;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-selected", String(active));
  });
}

/* Фильтр по убийце зависит от роли: в режиме выжившего это противник,
   в режиме убийцы — мой персонаж. В общей статистике фильтр скрыт,
   чтобы не смешивать две разные сущности. */
function refreshKillerFilter() {
  const field = $("killerField");
  const label = $("killerLabel");
  const select = $("fKiller");
  if (!field || !label || !select) return;

  const role = state.filters.role;

  if (role === "all") {
    field.hidden = false;
    field.classList.add("is-empty");
    state.filters.killer = "";
    select.innerHTML = '<option value="">все</option>';
    select.value = "";
    return;
  }

  const map = new Map();
  for (const m of state.matches) {
    if (role === "survivor" && m.role === "survivor") {
      for (const k of killerList(m)) if (k.name) map.set(killerKey(k), k.name);
    } else if (role === "killer" && m.role === "killer" && m.me) {
      const key = idOf(m.me);
      if (key && m.me.name) map.set(key, m.me.name);
    }
  }

  label.textContent = "Убийца";
  field.hidden = false;
  field.classList.remove("is-empty");

  const keep = state.filters.killer;
  select.innerHTML =
    '<option value="">все</option>' +
    [...map.entries()]
      .sort((a, b) => String(a[1]).localeCompare(String(b[1]), "ru"))
      .map(([id, name]) => `<option value="${esc(id)}">${esc(name)}</option>`)
      .join("");
  select.value = map.has(keep) ? keep : "";
  state.filters.killer = select.value;
}

function statusWhen(ts) {
  if (!ts) return "";
  return new Date(ts).toLocaleString("ru-RU", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit"
  });
}

/* Из отчёта показываем только то, что просили: записи, которые не удалось
   разобрать. Никаких сообщений про вход — расширение чинит его само. */
function syncNotes() {
  const report = state.syncReport;
  if (!report || report.status !== "ok" || !(report.skipped > 0)) return [];
  return [
    `<span class="status-warn">${num(report.skipped)} записей сайта не удалось разобрать</span>`
  ];
}

/* Пока идёт синхронизация — ручная или автоматическая — кнопка показывает
   этап, а баннер «откройте сайт» скрыт. Иначе при восстановлении токена
   баннер успевает мигнуть и тут же пропадает. */
function syncRunning() {
  if (state.syncPending) return true;
  const s = state.syncState;
  if (!s || !s.running) return false;
  const at = Number(s.at) || 0;
  return !at || Date.now() - at < 2 * 60 * 1000;
}

/* Вход нужен, если фон об этом сообщил: authRequired ставится только в
   части ответов 401/403, а при отсутствии токена фон пишет об этом в
   syncReport.status «auth». Учитываем оба, чтобы кнопка и баннер были
   честными сразу после автоматической попытки. */
function loginNeeded() {
  return !!state.authRequired || !!(state.syncReport && state.syncReport.status === "auth");
}

function syncText() {
  if (!syncRunning()) {
    if (state.syncFlash) return state.syncFlash;
    if (loginNeeded()) return "Нужен вход на сайте";
    return "Синхронизировать";
  }

  const phase = state.syncState && state.syncState.running ? state.syncState.phase : "";
  if (phase === "auth") return "Проверяю вход…";
  if (phase === "wait") return "Жду токен…";
  if (phase === "fetch") return "Загружаю матчи…";
  if (state.syncPending && state.authRequired) return "Проверяю вход…";
  return "Синхронизация…";
}

function renderSyncButton() {
  const btn = $("sync");
  if (!btn) return;

  const running = syncRunning();
  btn.disabled = running;
  btn.classList.toggle("is-busy", running);
  btn.setAttribute("aria-busy", running ? "true" : "false");
  btn.innerHTML = running
    ? `<span class="sync-spinner" aria-hidden="true"></span><span class="sync-label">${esc(syncText())}</span>`
    : esc(syncText());
}

/* Прерванные матчи: три состояния — скрыты, вместе с обычными, только они.
   Кнопка показывает текущее состояние и циклична по клику. */
const VOID_STATE_TEXT = { none: "скрыты", all: "вместе", only: "только" };

function voidFilterState() {
  if (!state.filters.showVoid) return "none";
  return state.filters.voidOnly ? "only" : "all";
}

function renderVoidSwitch() {
  const btn = $("fVoid");
  if (!btn) return;

  const st = voidFilterState();
  const text = VOID_STATE_TEXT[st];
  btn.dataset.state = st;
  const label = btn.querySelector(".void-state");
  if (label) label.textContent = text;
  btn.setAttribute(
    "data-tip",
    st === "none"
      ? "Прерванные матчи: скрыты. Нажмите, чтобы показать вместе с обычными."
      : st === "all"
        ? "Прерванные матчи: вместе с обычными. Нажмите, чтобы показать только прерванные."
        : "Прерванные матчи: только прерванные. Нажмите, чтобы скрыть."
  );
  btn.setAttribute("aria-label", `Прерванные матчи: ${text}`);
}

/* Сезонные матчи в фильтре: объединены в один режим, разделены по событиям
   или показаны только они. Кнопка показывает состояние и циклится по клику. */
const SEASON_STATE_TEXT = { combined: "вместе", split: "врозь", only: "только" };

function renderSeasonSwitch() {
  const btn = $("fSeason");
  if (!btn) return;
  const st = SEASON_STATE_TEXT[state.filters.seasons] ? state.filters.seasons : "combined";
  btn.dataset.state = st;
  const label = btn.querySelector(".void-state");
  if (label) label.textContent = SEASON_STATE_TEXT[st];
  btn.setAttribute(
    "data-tip",
    st === "split"
      ? "Сезонные матчи: разделены по событиям. Нажмите, чтобы показывать только сезонные."
      : st === "only"
        ? "Сезонные матчи: только они. Нажмите, чтобы снова объединить в один режим."
        : "Сезонные матчи: объединены в один режим. Нажмите, чтобы разделить по событиям."
  );
  btn.setAttribute("aria-label", `Сезонные матчи: ${SEASON_STATE_TEXT[st]}`);
}

/* Красный баннер — единственное место, где говорится про вход и связь.
   Первая установка: приветствие → «получаю доступ» → при неудаче подсказка
   нажать кнопку и войти на сайте. У остальных — сообщение об обрыве связи. */
function renderBanner() {
  const banner = $("banner");
  const textEl = $("bannerText");
  const btn = $("openSite");
  if (!banner || !textEl || !btn) return;

  const connectionText =
    "<b>Подключение к сайту прервалось.</b> <span>Откройте историю матчей на сайте и обновите страницу при необходимости.</span>";
  const firstInstall = !!state.firstInstallAt && !state.lastSync;

  if (firstInstall) {
    banner.classList.add("show");
    /* Пока вход не понадобился — ждём. Как только фон сообщил, что нужен
       вход, объяснение и кнопка держатся и во время повторных попыток:
       прятать кнопку от человека незачем. */
    if (loginNeeded()) {
      textEl.innerHTML =
        "<b>Нужно войти на сайте.</b> <span>Нажмите «Выполнить вход» и войдите на официальном сайте — матчи синхронизируются сами.</span>";
      btn.hidden = false;
    } else {
      textEl.textContent = "Ожидаю доступ к сайту и матчам…";
      btn.hidden = true;
    }
    return;
  }

  textEl.innerHTML = connectionText;
  btn.hidden = false;
  banner.classList.toggle("show", state.authRequired && !syncRunning());
}

function renderStatus() {
  const el = $("status");
  renderSyncButton();
  renderBanner();

  const notes = syncNotes();

  if (!state.matches.length) {
    el.innerHTML = "Пока нет данных." + notes.map((n) => ` ${n}`).join("");
    return;
  }

  const when = state.lastSync ? statusWhen(state.lastSync) : "ещё не было";
  const voids = state.matches.filter(isVoid).length;
  const draws = state.matches.filter(isDraw).length;

  /* Ошибки входа (auth/site-login) показывает красный баннер выше;
     в статусе их не дублируем, прочие ошибки оставляем как есть. */
  const shownError =
    state.lastError && state.lastError !== "auth" && state.lastError !== "site-login"
      ? state.lastError
      : "";

  el.innerHTML =
    `Матчей в архиве: <b>${num(state.matches.length)}</b> · ` +
    `последняя синхронизация: <b>${esc(when)}</b>` +
    (voids ? ` · прерванных: <b>${num(voids)}</b>` : "") +
    (draws ? ` · ничьих: <b>${num(draws)}</b>` : "") +
    (shownError ? ` · <span style="color:#f9a825">${esc(shownError)}</span>` : "") +
    notes.map((n) => ` · ${n}`).join("");
}

/* ==========================================================================
   Официальная сводка: разбор и агрегация ответов API.
   Собирается в dashboard.js скриптом dev/build.js. Не редактировать бандл.
   ========================================================================== */
/* ------------------------- официальная статистика ------------------------ */

/* Живая сводка Behaviour. Service worker складывает в chrome.storage.local
   ответы stats.deadbydaylight.com: обзор (Total) и каждый режим отдельно.
   Блок стоит сразу под статистикой архива и повторяет её язык: выживший
   слева, убийца справа, роль берётся из общего переключателя. С архивом
   матчей официальные числа не смешиваются. */

const OFF_TIME = [
  ["all-time", "всё время"],
  ["30-days", "30 дней"]
];

const OFF_CAT_NAME = {
  Total: "Обзор",
  Regular: "Обычные матчи",
  Calamari: "2 против 8",
  ChocolateBox: "Хаотичное перемешивание",
  Firefly: "Тушите свет",
  Cake: "Мой маленький Они"
};

/* Так же, как сайт: у каждого качества свой номер в адресе картинки
   (4 — радужный, 3 — золото, 2 — серебро, 1 — бронза, 0 — нет). */
const OFF_QUALITY = {
  Iridescent: { label: "Радужный", num: "4" },
  Gold: { label: "Золото", num: "3" },
  Silver: { label: "Серебро", num: "2" },
  Bronze: { label: "Бронзовый", num: "1" },
  None: { label: "Нет", num: "0" }
};

/* Названия эмблем приходят двумя видами: коротким ключом категории
   (`Objective`) или полным идентификатором (`Emblem_Survivor_Lightbringer`).
   Держим словарь по короткому ключу и отдельно чистим префикс. */
const OFF_EMBLEM_KEY = {
  // выживший — ровно как в русской локализации сайта
  lightbringer: "Светоч",
  benevolent: "Доброжелательный",
  evader: "Беглец",
  escape: "Беглец",
  unbroken: "Несломленный",
  survival: "Выживание",
  objective: "Цели",
  objectives: "Цели",
  altruism: "Альтруизм",
  // убийца
  chaser: "Погоня",
  gatekeeper: "Привратник",
  devout: "Истовый",
  malicious: "Злобный",
  sacrifice: "Жертвоприношение"
};

function generalEmblemLabel(id) {
  if (!id) return "";
  const raw = String(id).trim();
  const short = raw
    .replace(/^Emblem_(?:Survivor|Killer)_/i, "")
    .replace(/[\s-]+/g, "_")
    .toLowerCase();
  if (OFF_EMBLEM_KEY[short]) return OFF_EMBLEM_KEY[short];
  if (OFF_EMBLEM_KEY[raw.toLowerCase()]) return OFF_EMBLEM_KEY[raw.toLowerCase()];
  // Неизвестная категория: убираем служебный префикс и разбиваем CamelCase.
  return (
    raw
      .replace(/^Emblem_(?:Survivor|Killer)_/i, "")
      .replace(/[_-]+/g, " ")
      .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
      .trim() || raw
  );
}

const OFF_STAT = {
  totalMatchesPlayed: { label: "Матчи", kind: "num" },
  totalKills: { label: "Убийства", kind: "num" },
  avgKillRate: { label: "Доля убийств", kind: "rate" },
  totalHooks: { label: "Крюки", kind: "num" },
  avgHooks: { label: "Крюков за матч", kind: "dec" },
  bpEarnedThroughMatch: { label: "Очки крови", kind: "bp" },
  avgBPEarnedPerMatch: { label: "Очков крови за матч", kind: "dec" },
  totalHits: { label: "Попадания", kind: "num" },
  totalChasesWon: { label: "Победы в погонях", kind: "num" },
  totalGenKicked: { label: "Генераторов ударено", kind: "num" },
  totalPalletsDestroyed: { label: "Досок сломано", kind: "num" },
  totalWallsBroken: { label: "Стен сломано", kind: "num" },
  matchesEscaped: { label: "Побеги", kind: "num" },
  escapeRate: { label: "Доля побегов", kind: "rate" },
  survivorSuccessfullyHealed: { label: "Вылечено выживших", kind: "num" },
  survivorTimesHooked: { label: "На крюке", kind: "num" },
  avgTimesHooked: { label: "Крюков за матч", kind: "dec" },
  survivorChasesWon: { label: "Победы в погонях", kind: "num" },
  survivorLongestChaseTimeInSeconds: { label: "Самая долгая погоня", kind: "dur" }
};

function hoursText(value) {
  const n = Number(value) || 0;
  return `${n.toLocaleString("ru-RU", { maximumFractionDigits: 1 })} ч`;
}

function bpText(value) {
  const n = Number(value) || 0;
  if (n >= 1e9) return `${(n / 1e9).toLocaleString("ru-RU", { maximumFractionDigits: 1 })} млрд`;
  if (n >= 1e6) return `${(n / 1e6).toLocaleString("ru-RU", { maximumFractionDigits: 1 })} млн`;
  if (n >= 1e3) return `${(n / 1e3).toLocaleString("ru-RU", { maximumFractionDigits: 0 })} тыс.`;
  return num(n);
}

function snapshotDate(value) {
  if (value === null || value === undefined || value === "") return "—";
  const raw = String(value);
  if (typeof value === "number" || /^\d{10,}$/.test(raw)) {
    let n = Number(value);
    if (n < 1e12) n *= 1000;
    const d = new Date(n);
    return Number.isFinite(d.getTime()) ? d.toLocaleDateString("ru-RU") : "—";
  }
  const m = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[3]}.${m[2]}.${m[1]}` : raw;
}

function fetchedText(ms) {
  const t = Number(ms) || 0;
  if (!t) return "—";
  return new Date(t).toLocaleString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function generalRate(value) {
  const n = (Number(value) || 0) * 100;
  return `${n.toLocaleString("ru-RU", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}%`;
}

function generalDecimal(value) {
  return (Number(value) || 0).toLocaleString("ru-RU", { maximumFractionDigits: 2 });
}

function generalDuration(value) {
  return dur(value);
}

function generalFormat(kind, value) {
  switch (kind) {
    case "rate":
      return generalRate(value);
    case "dec":
      return generalDecimal(value);
    case "bp":
      return bpText(value);
    case "dur":
      return generalDuration(value);
    case "hours":
      return hoursText(value);
    default:
      return num(value);
  }
}

function generalPresent(obj, id) {
  return (
    !!obj &&
    Object.prototype.hasOwnProperty.call(obj, id) &&
    obj[id] !== null &&
    obj[id] !== undefined
  );
}

function generalValue(value, category) {
  if (value == null) return 0;
  if (typeof value === "number") return value;
  if (typeof value === "object") {
    const chosen = category && value[category] != null ? value[category] : value.All;
    return Number(chosen) || 0;
  }
  return Number(value) || 0;
}

/* Значение поля в ответе режима. Если пришёл объект только с `All`, значит
   каждый режим отдаёт уже общий итог — такие значения нельзя складывать,
   иначе персонажи и эмблемы умножаются на число режимов. */
function generalPart(value, category) {
  if (value == null) return { value: 0, cumulative: false, present: false };
  if (typeof value === "number") {
    return { value, cumulative: false, present: true };
  }
  if (typeof value !== "object") {
    return { value: Number(value) || 0, cumulative: false, present: true };
  }

  const keys = Object.keys(value);
  if (keys.length === 1 && keys[0] === "All") {
    return { value: Number(value.All) || 0, cumulative: true, present: true };
  }
  if (category && value[category] != null) {
    return { value: Number(value[category]) || 0, cumulative: false, present: true };
  }
  // Объект с разбивкой по режимам, но без текущего режима — вклад нулевой.
  return { value: 0, cumulative: false, present: value.All != null };
}

function generalCategoryLabel(name) {
  return OFF_CAT_NAME[name] || MODE_NAME[name] || name;
}

function generalTimeLabel(name) {
  const item = OFF_TIME.find(([id]) => id === name);
  return item ? item[1] : name;
}

function generalStatLabel(id, category) {
  if (category === "Calamari") {
    if (["totalHooks", "survivorTimesHooked", "killer_hooks", "survivor_times_hooked"].includes(id)) {
      return "Поимки в клетку";
    }
    if (
      ["avgHooks", "avgTimesHooked", "killer_avg_hooks_per_match", "survivor_avg_times_hooked_per_match"].includes(id)
    ) {
      return "Поимок в клетку за матч";
    }
    if (["avgKillRate", "kill_rate", "team_kill_rate"].includes(id)) {
      return "Доля командных убийств";
    }
  }
  return (OFF_STAT[id] && OFF_STAT[id].label) || id;
}

function generalRoot() {
  const root = state.official;
  if (!root || !root.categories || !root.categories.Total) return null;
  return root;
}

function generalInner(root, name) {
  const body = root && root.categories && root.categories[name];
  const d = body && body.data;
  if (!d) return null;
  if (d["match-categories"] || d["all-time"] || d["30-days"]) return d;
  const provider = (root && root.provider) || "steam";
  return d[provider] && typeof d[provider] === "object" ? d[provider] : d;
}

function generalFrame(root, name, timeframe) {
  const d = generalInner(root, name);
  if (!d) return null;
  /* Период не подменяем: если выбран «30 дней», а раздела нет, показываем
     пустое состояние, а не «всё время» под чужой подписью. */
  const frame = d[timeframe];
  return frame && typeof frame === "object" ? frame : null;
}

const OFF_ORDER = ["Regular", "Calamari", "ChocolateBox", "Firefly", "Cake"];

function generalCategoryList(root) {
  return ["Total", ...OFF_ORDER].filter(
    (name) => name === "Total" || (root.categories && !!root.categories[name])
  );
}

function generalRoleKey(role) {
  return role === "survivor" ? "survivors" : "killers";
}

/* Сортировка таблиц аккаунта — та же логика, что у таблиц главной. */
function generalSortState(table, key = "hours", dir = -1) {
  if (!state.officialSort[table]) state.officialSort[table] = { key, dir };
  return state.officialSort[table];
}

function generalSortRows(rows, sort, getValue) {
  return rows.slice().sort((a, b) => {
    const va = getValue(a, sort.key);
    const vb = getValue(b, sort.key);
    if (va == null && vb == null) return 0;
    if (va == null) return 1;
    if (vb == null) return -1;
    if (typeof va === "number" && typeof vb === "number") return (va - vb) * sort.dir;
    return String(va).localeCompare(String(vb), "ru") * sort.dir;
  });
}

function generalHeadCell(table, sort, h) {
  const sortable = !!(table && h.key);
  const active = sortable && sort.key === h.key;
  const ind = active
    ? `<span class="sort-ind">${sort.dir === -1 ? "↓" : "↑"}</span>`
    : "";
  const aria = active ? (sort.dir === 1 ? "ascending" : "descending") : "none";
  return (
    `<th scope="col" class="${h.num ? "num" : ""}${sortable ? " general-sortable" : ""}"` +
    (sortable ? ` tabindex="0" aria-sort="${aria}" data-general-sort="${esc(table)}:${esc(h.key)}"` : "") +
    `><span class="th-text">${ind}${esc(h.label)}</span></th>`
  );
}

function generalTable(headers, rows, className, openKey, sortTable, sort) {
  if (!rows.length) return '<div class="general-empty">Нет данных.</div>';
  const open = !!(openKey && state.officialOpen[openKey]);
  const body = rows
    .map(
      (row, index) =>
        `<tr${!open && index >= PREVIEW_ROWS ? ' class="general-extra"' : ""}>${row.join("")}</tr>`
    )
    .join("");

  const table =
    `<div class="general-table-wrap"><table class="general-table${className ? ` ${className}` : ""}"><thead><tr>` +
    headers.map((h) => generalHeadCell(sortTable, sort, h)).join("") +
    `</tr></thead><tbody>${body}</tbody></table></div>`;

  if (!openKey || rows.length <= PREVIEW_ROWS) return table;

  return (
    table +
    `<div class="more-wrap general-more-wrap">` +
    `<button type="button" class="more-btn${open ? " open" : ""}" data-general-more="${esc(openKey)}">` +
    `<span class="more-label">${open ? "Свернуть" : `Показать все (${num(rows.length)})`}</span>` +
    `<i class="more-chev"></i></button></div>`
  );
}

function generalCard(k, v, s, tip) {
  return (
    `<div class="card"${tip ? ` data-tip="${esc(tip)}"` : ""}>` +
    `<div class="k">${esc(k)}</div>` +
    `<div class="v">${esc(v)}</div>` +
    (s ? `<div class="s">${esc(s)}</div>` : "") +
    `</div>`
  );
}

function generalPerMatch(total, matches) {
  return matches ? generalDecimal(total / matches) : "—";
}

function generalRoleCardsData(totals, roleKey, category, chars) {
  if (!totals) return [];
  const isSurvivor = roleKey === "survivors";
  const matches = generalValue(totals.totalMatchesPlayed, category);
  const cards = [];

  /* В общем обзоре сайт отдаёт только часы, матчи и очки крови; детальные
     поля приходят нулями. Не показываем их как настоящие нули. */
  const totalBasic =
    category === "Total" &&
    generalValue(totals.matchesEscaped, null) <= 0 &&
    generalValue(totals.totalKills, null) <= 0;
  if (totalBasic) {
    const hours = generalValue(totals.totalHoursPlayed, category);
    const bp = generalValue(totals.bpEarnedThroughMatch, category);
    const avgBp = generalValue(totals.avgBPEarnedPerMatch, category);
    if (generalPresent(totals, "totalMatchesPlayed")) {
      cards.push(["Матчи", num(matches), ""]);
    }
    if (generalPresent(totals, "totalHoursPlayed")) {
      cards.push(["Часы", hoursText(hours), "в матчах"]);
    }
    if (generalPresent(totals, "bpEarnedThroughMatch")) {
      cards.push([
        "Очки крови",
        bpText(bp),
        generalPresent(totals, "avgBPEarnedPerMatch") ? `${generalDecimal(avgBp)} за матч` : "",
        `${num(bp)} очков крови`
      ]);
    }
    return cards;
  }

  if (isSurvivor) {
    const escapes = generalValue(totals.matchesEscaped, category);
    const rate = generalValue(totals.escapeRate, category);
    const hours = generalValue(totals.totalHoursPlayed, category);
    const bp = generalValue(totals.bpEarnedThroughMatch, category);
    const avgBp = generalValue(totals.avgBPEarnedPerMatch, category);
    const healed = generalValue(totals.survivorSuccessfullyHealed, category);
    const hooked = generalValue(totals.survivorTimesHooked, category);
    const avgHooked = generalValue(totals.avgTimesHooked, category);
    const chases = generalValue(totals.survivorChasesWon, category);
    const longest = generalValue(totals.survivorLongestChaseTimeInSeconds, category);

    if (generalPresent(totals, "totalMatchesPlayed")) {
      cards.push(["Матчи", num(matches), `${num(escapes)} ${plural(escapes, ["побег", "побега", "побегов"])}`]);
    }
    if (generalPresent(totals, "escapeRate")) {
      cards.push(["Побег", generalRate(rate), `${num(escapes)} из ${num(matches)}`]);
    }
    if (generalPresent(totals, "totalHoursPlayed")) {
      cards.push(["Часы", hoursText(hours), "в матчах"]);
    }
    if (generalPresent(totals, "bpEarnedThroughMatch")) {
      cards.push(["Очки крови", bpText(bp), `${generalDecimal(avgBp)} за матч`, `${num(bp)} очков крови`]);
    }
    if (generalPresent(totals, "survivorSuccessfullyHealed")) {
      cards.push(["Вылечено", num(healed), `${generalPerMatch(healed, matches)} за матч`]);
    }
    if (generalPresent(totals, "survivorTimesHooked")) {
      cards.push([
        generalStatLabel("survivorTimesHooked", category),
        num(hooked),
        `${generalDecimal(avgHooked)} за матч`
      ]);
    }
    if (generalPresent(totals, "survivorChasesWon")) {
      cards.push(["Погони", num(chases), `лучшая ${dur(longest)}`]);
    }
  } else {
    const kills = generalValue(totals.totalKills, category);
    const rate = generalValue(totals.avgKillRate, category);
    const hours = generalValue(totals.totalHoursPlayed, category);
    const bp = generalValue(totals.bpEarnedThroughMatch, category);
    const avgBp = generalValue(totals.avgBPEarnedPerMatch, category);
    const hooks = generalValue(totals.totalHooks, category);
    const avgHooks = generalValue(totals.avgHooks, category);
    const hits = generalValue(totals.totalHits, category);
    const chases = generalValue(totals.totalChasesWon, category);
    const gens = generalValue(totals.totalGenKicked, category);
    const pallets = generalValue(totals.totalPalletsDestroyed, category);
    const walls = generalValue(totals.totalWallsBroken, category);

    if (generalPresent(totals, "totalMatchesPlayed")) {
      cards.push(["Матчи", num(matches), `${num(kills)} убийств`]);
    }
    if (generalPresent(totals, "totalKills")) {
      cards.push(["Убийства", num(kills), `${generalPerMatch(kills, matches)} за матч`]);
    }
    if (generalPresent(totals, "avgKillRate")) {
      cards.push([generalStatLabel("avgKillRate", category), generalRate(rate), "по всем матчам"]);
    }
    if (generalPresent(totals, "totalHoursPlayed")) {
      cards.push(["Часы", hoursText(hours), "в матчах"]);
    }
    if (generalPresent(totals, "bpEarnedThroughMatch")) {
      cards.push(["Очки крови", bpText(bp), `${generalDecimal(avgBp)} за матч`, `${num(bp)} очков крови`]);
    }
    if (generalPresent(totals, "totalHooks")) {
      cards.push([generalStatLabel("totalHooks", category), num(hooks), `${generalDecimal(avgHooks)} за матч`]);
    }
    if (generalPresent(totals, "totalHits")) {
      cards.push(["Попадания", num(hits), `${generalPerMatch(hits, matches)} за матч`]);
    }
    if (generalPresent(totals, "totalChasesWon")) {
      cards.push(["Погони", num(chases), `${generalPerMatch(chases, matches)} за матч`]);
    }
    if (generalPresent(totals, "totalGenKicked")) {
      cards.push(["Генераторы", num(gens), `${generalPerMatch(gens, matches)} за матч`]);
    }
    if (generalPresent(totals, "totalPalletsDestroyed")) {
      cards.push(["Доски", num(pallets), `${generalPerMatch(pallets, matches)} за матч`]);
    }
    if (generalPresent(totals, "totalWallsBroken")) {
      cards.push(["Стены", num(walls), `${generalPerMatch(walls, matches)} за матч`]);
    }
  }

  const top = chars[0];
  if (top && generalPresent(top, "hours_played_in_match")) {
    cards.push([
      "Чаще за",
      top.character_name || "—",
      `${hoursText(generalValue(top.hours_played_in_match, category))} · ${generalRate(
        generalValue(top.pick_rate, category)
      )}`
    ]);
  }

  return cards;
}

function generalRoleCards(totals, roleKey, category, chars) {
  return generalRoleCardsData(totals, roleKey, category, chars)
    .map(([k, v, s, tip]) => generalCard(k, v, s, tip))
    .join("");
}

function generalCharacterDetailCards(item, roleKey, category) {
  const isSurvivor = roleKey === "survivors";
  const calmari = category === "Calamari";
  const defs = isSurvivor
    ? [
        ["matches_played", "Сыграны матчи", "num"],
        ["matches_escaped", "Всего побегов", "num"],
        ["escape_rate", "Доля побегов", "rate"],
        ["survivor_successfully_healed", "Всего вылечено", "num"],
        [
          "survivor_times_hooked",
          calmari ? "Всего поимок в клетку" : "Всего крюков",
          "num"
        ],
        [
          "survivor_avg_times_hooked_per_match",
          calmari ? "В среднем поимок" : "В среднем крюков",
          "dec"
        ],
        ["bp_earned_through_match", "Всего очков крови", "exact"],
        ["avg_bp_earned_per_match", "В среднем очков крови", "dec"],
        ["survivor_chases_won", "Всего успешных погонь", "num"],
        ["survivor_longest_chase_time_in_seconds", "Самая долгая погоня", "dur"],
        ["hours_played_in_match", "Часы в игре", "hours"],
        ["pick_rate", "Доля выбора", "rate"]
      ]
    : [
        ["matches_played", "Сыграны матчи", "num"],
        ["survivors_killed", "Всего убийств", "num"],
        [
          "kill_rate",
          calmari ? "Доля командных убийств" : "Доля убийств",
          "rate"
        ],
        ["killer_hooks", calmari ? "Всего поимок в клетку" : "Всего крюков", "num"],
        [
          "killer_avg_hooks_per_match",
          calmari ? "В среднем поимок" : "В среднем крюков",
          "dec"
        ],
        ["bp_earned_through_match", "Всего очков крови", "exact"],
        ["avg_bp_earned_per_match", "В среднем очков крови", "dec"],
        ["killer_hits_any", "Всего ударов", "num"],
        ["killer_chases_won", "Всего успешных погонь", "num"],
        ["killer_generators_kicked", "Всего пинков по генераторам", "num"],
        ["killer_pallets_destroyed", "Всего сломано досок", "num"],
        ["killer_walls_broken", "Всего пробито стен", "num"],
        ["hours_played_in_match", "Часы в игре", "hours"],
        ["pick_rate", "Доля выбора", "rate"]
      ];

  return defs
    .filter(([id]) => generalPresent(item, id))
    .map(([id, label, kind]) => {
      const value = generalValue(item[id], category);
      const text =
        kind === "exact"
          ? num(value)
          : generalFormat(kind, value);
      return generalCard(label, text, "");
    })
    .join("");
}

function generalCharacterEmblems(item) {
  const list = item && item.emblems;
  if (!list) return "";
  const html = generalEmblems({ emblems: list });
  if (!html) return "";
  return (
    `<div class="general-detail-sub">Эмблемы · за матчи персонажа</div>` +
    `<div class="general-detail-emblems">${html}</div>`
  );
}

function generalCharacterDetail(item, roleKey, category) {
  const cards = generalCharacterDetailCards(item, roleKey, category);
  const emblems = generalCharacterEmblems(item);
  if (!cards && !emblems) return '<div class="general-empty">Нет подробных данных.</div>';
  return (
    `<div class="general-char-detail-body">` +
    (cards ? `<div class="general-detail-cards">${cards}</div>` : "") +
    emblems +
    `</div>`
  );
}

function generalCharactersTable(chars, roleKey, category) {
  const isSurvivor = roleKey === "survivors";
  const rateId = isSurvivor ? "escape_rate" : "kill_rate";
  const countId = isSurvivor ? "matches_escaped" : "survivors_killed";
  const listKey = `${roleKey}-chars`;
  const listOpen = !!state.officialOpen[listKey];
  const sortTable = `${roleKey}-chars`;
  const sort = generalSortState(sortTable, "hours", -1);

  const headers = [
    { label: "#", num: false },
    { label: isSurvivor ? "Выживший" : "Убийца", key: "name" },
    { label: "Часы", key: "hours", num: true },
    { label: "Выбор, %", key: "pick", num: true },
    { label: isSurvivor ? "Побеги, %" : "Убийства, %", key: "rate", num: true },
    { label: "Матчи", key: "matches", num: true },
    { label: isSurvivor ? "Побеги" : "Убийства", key: "count", num: true }
  ];

  const cell = (item, id, kind) =>
    `<td class="num">${generalPresent(item, id) ? generalFormat(kind, generalValue(item[id], category)) : "—"}</td>`;

  const sortedChars = generalSortRows(chars, sort, (item, key) => {
    switch (key) {
      case "name":
        return item.character_name || "";
      case "hours":
        return generalValue(item.hours_played_in_match, category);
      case "pick":
        return generalValue(item.pick_rate, category);
      case "rate":
        return generalValue(item[rateId], category);
      case "matches":
        return generalValue(item.matches_played, category);
      case "count":
        return generalValue(item[countId], category);
      default:
        return 0;
    }
  });

  const body = sortedChars
    .map((item, index) => {
      const key = `${roleKey}:${item.character_id || item.character_name || index}`;
      const open = !!state.officialChar[key];
      const hidden = !listOpen && index >= PREVIEW_ROWS;

      const row =
        `<tr class="general-char-row${open ? " is-open" : ""}${
          hidden ? " general-extra" : ""
        }" data-general-char="${esc(key)}">` +
        `<td class="general-char-toggle"><span class="general-chev">${
          open ? "▾" : "▸"
        }</span>${index + 1}</td>` +
        `<td class="general-name-cell" data-tip="${esc(
          item.character_name || ""
        )}">${esc(item.character_name || "—")}</td>` +
        cell(item, "hours_played_in_match", "hours") +
        cell(item, "pick_rate", "rate") +
        cell(item, rateId, "rate") +
        cell(item, "matches_played", "num") +
        cell(item, countId, "num") +
        `</tr>`;

      const detail = open
        ? `<tr class="general-char-detail${hidden ? " general-extra" : ""}">` +
          `<td colspan="${headers.length}">${generalCharacterDetail(
            item,
            roleKey,
            category
          )}</td></tr>`
        : "";

      return row + detail;
    })
    .join("");

  const table =
    `<div class="general-table-wrap"><table class="general-table general-chars"><thead><tr>` +
    headers.map((h) => generalHeadCell(sortTable, sort, h)).join("") +
    `</tr></thead><tbody>${body}</tbody></table></div>`;

  if (sortedChars.length <= PREVIEW_ROWS) return table;

  return (
    table +
    `<div class="more-wrap general-more-wrap">` +
    `<button type="button" class="more-btn${listOpen ? " open" : ""}" data-general-more="${esc(
      listKey
    )}">` +
    `<span class="more-label">${
      listOpen ? "Свернуть" : `Показать все (${num(sortedChars.length)})`
    }</span>` +
    `<i class="more-chev"></i></button></div>`
  );
}

function generalPerksTable(perks, roleKey, category) {
  if (!perks.length) return "";
  const isSurvivor = roleKey === "survivors";
  const hasClass = perks.some((item) => item.loadout_class);
  const hasPerk = perks.some((item) => item.loadout_perk_name);
  const rateId = isSurvivor ? "escape_rate" : "kill_rate";
  const title =
    hasClass && hasPerk ? "Перки и классы" : hasClass ? "Классы" : "Перки";

  const sortTable = `${roleKey}-perks`;
  const sort = generalSortState(sortTable, "pick", -1);

  const headers = [
    { label: "#", num: true },
    { label: title, key: "name" },
    { label: "Выбор, %", key: "pick", num: true },
    { label: isSurvivor ? "Побеги, %" : "Убийства, %", key: "rate", num: true }
  ];

  const sorted = generalSortRows(perks, sort, (item, key) => {
    switch (key) {
      case "name":
        return item.loadout_class || item.loadout_perk_name || "";
      case "pick":
        return generalValue(item.pick_rate, category);
      case "rate":
        return generalValue(item[rateId], category);
      default:
        return 0;
    }
  });

  const rows = sorted.map((item, index) => {
    const name = item.loadout_class || item.loadout_perk_name || "—";
    const icon =
      item.image && item.image.path ? assetUrl(item.image.path) : "";
    return [
      `<td class="num">${index + 1}</td>`,
      `<td class="general-name-cell" data-tip="${esc(name)}"><span class="general-perk-name">` +
        (icon
          ? `<span class="perk general-perk-diamond"><img src="${esc(
              icon
            )}" alt="${esc(name)}" data-fallback></span>`
          : "") +
        `<span class="general-perk-text">${esc(name)}</span></span></td>`,
      `<td class="num">${
        generalPresent(item, "pick_rate")
          ? generalRate(generalValue(item.pick_rate, category))
          : "—"
      }</td>`,
      `<td class="num">${
        generalPresent(item, rateId) ? generalRate(generalValue(item[rateId], category)) : "—"
      }</td>`
    ];
  });

  return generalTable(
    headers,
    rows,
    "general-perks",
    `${roleKey}-perks`,
    sortTable,
    sort
  );
}

const OFF_QUALITY_ORDER = ["Iridescent", "Gold", "Silver", "Bronze"];

/* Иконка эмблемы, как на сайте: берём лучшее достигнутое качество
   (радужный → золото → серебро → бронза) и его номер в адресе. */
function generalEmblemArt(id, q) {
  const best = OFF_QUALITY_ORDER.find((quality) => Number(q[quality]) > 0) || "None";
  const n = OFF_QUALITY[best].num;
  return {
    best,
    icon: `${ASSETS}/emblems/${id}_${n}.png`,
    bg: `${ASSETS}/display/emblem_quality_${n}_bg.png`
  };
}

function generalEmblems(g) {
  let emblems = g && g.emblems;

  // У персонажа эмблемы приходят массивом записей по качествам.
  if (Array.isArray(emblems)) {
    const obj = {};
    for (const entry of emblems) {
      if (!entry) continue;
      const id = entry.emblem_category || entry.id;
      if (!id) continue;
      const quality = entry.emblem_quality || "None";
      const value = Number(
        entry.emblems_earned !== undefined ? entry.emblems_earned : entry.value
      ) || 0;
      obj[id] = obj[id] || {};
      obj[id][quality] = (obj[id][quality] || 0) + value;
    }
    emblems = obj;
  }

  if (!emblems || typeof emblems !== "object") return "";

  const cards = Object.entries(emblems)
    .map(([id, qualities]) => {
      const q = qualities && typeof qualities === "object" ? qualities : {};
      const qualityTotal = OFF_QUALITY_ORDER.reduce(
        (sum, quality) => sum + (Number(q[quality]) || 0),
        0
      );
      const numeric =
        q.__total != null
          ? Number(q.__total) || 0
          : q.All != null && !qualityTotal
            ? Number(q.All) || 0
            : 0;
      const total = qualityTotal || numeric;
      if (!total) return "";

      const name = generalEmblemLabel(id);
      const art = qualityTotal
        ? generalEmblemArt(id, q)
        : {
            icon: `${ASSETS}/emblems/${id}_0.png`,
            bg: `${ASSETS}/display/emblem_quality_0_bg.png`
          };
      const breakdown = OFF_QUALITY_ORDER.filter(
        (quality) => Number(q[quality]) > 0
      )
        .map((quality) => {
          const value = Number(q[quality]) || 0;
          const share = total ? Math.round((value / total) * 100) : 0;
          return `${OFF_QUALITY[quality].label} ${num(value)} (${share}%)`;
        })
        .join(" · ");
      // Название — первой строкой, разбивка с процентами — второй.
      const tip = breakdown ? `${name}\n${breakdown}` : name;
      const bar = OFF_QUALITY_ORDER.map((quality) => {
        const value = Number(q[quality]) || 0;
        if (!value) return "";
        const width = total ? (value / total) * 100 : 0;
        return `<i class="general-qb-${quality.toLowerCase()}" style="width:${width.toFixed(
          2
        )}%"></i>`;
      }).join("");

      return (
        `<div class="general-emblem" data-tip="${esc(tip)}">` +
        `<span class="general-emblem-main">` +
        `<span class="general-emblem-name">${esc(name)}</span>` +
        `<b class="general-emblem-value">${num(total)}</b>` +
        (bar ? `<span class="general-emblem-bar" aria-hidden="true">${bar}</span>` : "") +
        `</span>` +
        `<span class="general-emblem-art" style="background-image:url('${esc(
          art.bg
        )}')">` +
        `<img src="${esc(art.icon)}" alt="${esc(name)}" loading="lazy" data-fallback>` +
        `</span>` +
        `</div>`
      );
    })
    .filter(Boolean);

  if (!cards.length) return "";
  return `<div class="general-emblems">${cards.join("")}</div>`;
}

/* Общий обзор сайта (Total) не содержит деталей: в нём только часы, матчи и
   очки крови. Для полной статистики «всех режимов» собираем её из ответов
   каждого режима: суммы, проценты, персонажи, перки и эмблемы. */
const OFF_CHAR_SUM = {
  survivors: [
    "hours_played_in_match",
    "matches_played",
    "matches_escaped",
    "bp_earned_through_match",
    "survivor_successfully_healed",
    "survivor_times_hooked",
    "survivor_chases_won"
  ],
  killers: [
    "hours_played_in_match",
    "matches_played",
    "survivors_killed",
    "bp_earned_through_match",
    "killer_hooks",
    "killer_hits_any",
    "killer_chases_won",
    "killer_generators_kicked",
    "killer_pallets_destroyed",
    "killer_walls_broken"
  ]
};

function generalTotalIsDetailed(frame) {
  if (!frame) return false;
  const chars = frame.characters || {};
  const hasChars =
    ((chars.survivors && chars.survivors.length) || 0) +
      ((chars.killers && chars.killers.length) || 0) >
    0;
  const s = frame.global && frame.global.survivors;
  const k = frame.global && frame.global.killers;
  const hasDetails =
    (s && generalValue(s.matchesEscaped, null) > 0) ||
    (k && generalValue(k.totalKills, null) > 0);
  return hasChars && hasDetails;
}

function generalModeSurvivorsPerMatch(kTotals, name) {
  const matches = generalValue(kTotals && kTotals.totalMatchesPlayed, name);
  const kills = generalValue(kTotals && kTotals.totalKills, name);
  const rate = generalValue(kTotals && kTotals.avgKillRate, name);
  if (matches > 0 && kills > 0 && rate > 0) {
    const per = kills / (matches * rate);
    if (per >= 3 && per <= 10) return Math.round(per);
  }
  return name === "Calamari" ? 8 : 4;
}

/* Глубокая копия: иначе объединение режимов мутирует объект из Total
   и при следующей перерисовке значения накапливаются. */
function generalCloneEmblems(source) {
  const out = {};
  if (!source || typeof source !== "object" || Array.isArray(source)) return out;
  for (const [id, qualities] of Object.entries(source)) {
    if (qualities == null) continue;
    if (typeof qualities === "number") {
      out[id] = { __total: qualities };
    } else if (typeof qualities === "object") {
      out[id] = {};
      for (const [quality, value] of Object.entries(qualities)) {
        out[id][quality] = Number(value) || 0;
      }
    }
  }
  return out;
}

function generalMergeEmblemObject(target, source, modeName) {
  if (!source || typeof source !== "object" || Array.isArray(source)) return target;
  for (const [category, qualities] of Object.entries(source)) {
    if (qualities == null) continue;
    if (typeof qualities === "number") {
      target[category] = target[category] || {};
      target[category].__total =
        (Number(target[category].__total) || 0) + qualities;
      continue;
    }
    if (typeof qualities !== "object") continue;
    target[category] = target[category] || {};
    for (const [quality, value] of Object.entries(qualities)) {
      const part = generalPart(value, modeName);
      if (part.cumulative) {
        target[category][quality] = Math.max(
          Number(target[category][quality]) || 0,
          part.value
        );
      } else {
        target[category][quality] =
          (Number(target[category][quality]) || 0) + part.value;
      }
    }
  }
  return target;
}

function generalMergeCharEmblems(target, list) {
  if (!Array.isArray(list)) return target;
  for (const entry of list) {
    if (!entry) continue;
    const category = entry.emblem_category || entry.id;
    if (!category) continue;
    const quality = entry.emblem_quality || "None";
    const value = Number(
      entry.emblems_earned !== undefined ? entry.emblems_earned : entry.value
    ) || 0;
    let row = target.find(
      (item) =>
        item.emblem_category === category && item.emblem_quality === quality
    );
    if (!row) {
      row = {
        emblem_category: category,
        emblem_quality: quality,
        emblem_name: generalEmblemLabel(entry.emblem_name || category),
        emblems_earned: 0
      };
      target.push(row);
    }
    row.emblems_earned += value;
  }
  return target;
}

function generalHasRows(frame, section, roleKey) {
  const part = frame && frame[section] && frame[section][roleKey];
  return Array.isArray(part) && part.length > 0;
}

/* ==========================================================================
   Официальная сводка: таблицы, эмблемы и рендер.
   Собирается в dashboard.js скриптом dev/build.js. Не редактировать бандл.
   ========================================================================== */
function generalAggregateFrame(root, timeframe) {
  const total = generalFrame(root, "Total", timeframe);
  if (!total) return null;
  if (generalTotalIsDetailed(total)) return total;

  const modes = OFF_ORDER.map((name) => ({ name, frame: generalFrame(root, name, timeframe) }))
    .filter((item) => item.frame);
  if (!modes.length) return total;

  const metas = modes.map(({ name, frame }) => {
    const survivors = frame.global && frame.global.survivors;
    const killers = frame.global && frame.global.killers;
    return {
      name,
      frame,
      survivors,
      killers,
      survivorMatches: survivors ? generalValue(survivors.totalMatchesPlayed, name) : 0,
      killerMatches: killers ? generalValue(killers.totalMatchesPlayed, name) : 0,
      survivorsPerMatch: generalModeSurvivorsPerMatch(killers, name)
    };
  });

  const sum = (roleKey, id) =>
    metas.reduce((acc, meta) => {
      const source = roleKey === "survivors" ? meta.survivors : meta.killers;
      return acc + (source && generalPresent(source, id) ? generalValue(source[id], meta.name) : 0);
    }, 0);

  const totalRole = (roleKey) =>
    (total.global && total.global[roleKey]) || null;
  const totalSurvivors = totalRole("survivors");
  const totalKillers = totalRole("killers");
  const survivorMatches =
    (totalSurvivors && generalValue(totalSurvivors.totalMatchesPlayed, null)) ||
    metas.reduce((acc, meta) => acc + meta.survivorMatches, 0);
  const killerMatches =
    (totalKillers && generalValue(totalKillers.totalMatchesPlayed, null)) ||
    metas.reduce((acc, meta) => acc + meta.killerMatches, 0);

  const survivorHours =
    (totalSurvivors && generalValue(totalSurvivors.totalHoursPlayed, null)) ||
    metas.reduce(
      (acc, meta) =>
        acc +
        (meta.survivors && generalPresent(meta.survivors, "totalHoursPlayed")
          ? generalValue(meta.survivors.totalHoursPlayed, meta.name)
          : 0),
      0
    );
  const survivorBp =
    (totalSurvivors && generalValue(totalSurvivors.bpEarnedThroughMatch, null)) ||
    sum("survivors", "bpEarnedThroughMatch");
  const killerHours =
    (totalKillers && generalValue(totalKillers.totalHoursPlayed, null)) ||
    metas.reduce(
      (acc, meta) =>
        acc +
        (meta.killers && generalPresent(meta.killers, "totalHoursPlayed")
          ? generalValue(meta.killers.totalHoursPlayed, meta.name)
          : 0),
      0
    );
  const killerBp =
    (totalKillers && generalValue(totalKillers.bpEarnedThroughMatch, null)) ||
    sum("killers", "bpEarnedThroughMatch");

  const longest = metas.reduce(
    (max, meta) =>
      Math.max(
        max,
        meta.survivors
          ? generalValue(meta.survivors.survivorLongestChaseTimeInSeconds, meta.name)
          : 0
      ),
    0
  );

  /* Если обзор уже отдал эмблемы, берём их как есть. Складывать с режимами
     нельзя: обзор содержит те же данные, и получается двойной счёт. */
  const survivorEmblems = generalCloneEmblems(
    totalSurvivors && totalSurvivors.emblems
  );
  const killerEmblems = generalCloneEmblems(totalKillers && totalKillers.emblems);
  if (!Object.keys(survivorEmblems).length) {
    for (const meta of metas) {
      generalMergeEmblemObject(
        survivorEmblems,
        meta.survivors && meta.survivors.emblems,
        meta.name
      );
    }
  }
  if (!Object.keys(killerEmblems).length) {
    for (const meta of metas) {
      generalMergeEmblemObject(
        killerEmblems,
        meta.killers && meta.killers.emblems,
        meta.name
      );
    }
  }

  const survivors = {
    ...(totalSurvivors || {}),
    totalMatchesPlayed: survivorMatches,
    totalHoursPlayed: survivorHours,
    bpEarnedThroughMatch: survivorBp,
    matchesEscaped: sum("survivors", "matchesEscaped"),
    survivorSuccessfullyHealed: sum("survivors", "survivorSuccessfullyHealed"),
    survivorTimesHooked: sum("survivors", "survivorTimesHooked"),
    survivorChasesWon: sum("survivors", "survivorChasesWon"),
    survivorLongestChaseTimeInSeconds: longest
  };
  survivors.escapeRate = survivorMatches
    ? survivors.matchesEscaped / survivorMatches
    : 0;
  survivors.avgTimesHooked = survivorMatches
    ? survivors.survivorTimesHooked / survivorMatches
    : 0;
  survivors.avgBPEarnedPerMatch = survivorMatches
    ? survivorBp / survivorMatches
    : 0;
  if (Object.keys(survivorEmblems).length) survivors.emblems = survivorEmblems;

  const killerKills = sum("killers", "totalKills");
  const killerDenominator = metas.reduce(
    (acc, meta) => acc + meta.killerMatches * meta.survivorsPerMatch,
    0
  );
  const killers = {
    ...(totalKillers || {}),
    totalMatchesPlayed: killerMatches,
    totalHoursPlayed: killerHours,
    bpEarnedThroughMatch: killerBp,
    totalKills: killerKills,
    totalHooks: sum("killers", "totalHooks"),
    totalHits: sum("killers", "totalHits"),
    totalChasesWon: sum("killers", "totalChasesWon"),
    totalGenKicked: sum("killers", "totalGenKicked"),
    totalPalletsDestroyed: sum("killers", "totalPalletsDestroyed"),
    totalWallsBroken: sum("killers", "totalWallsBroken")
  };
  killers.avgKillRate = killerDenominator
    ? killerKills / killerDenominator
    : 0;
  killers.avgHooks = killerMatches ? killers.totalHooks / killerMatches : 0;
  killers.avgBPEarnedPerMatch = killerMatches ? killerBp / killerMatches : 0;
  if (Object.keys(killerEmblems).length) killers.emblems = killerEmblems;

  const general =
    (total.global && total.global.general) || {
      totalHoursPlayed: survivorHours + killerHours,
      totalMatchesPlayed: survivorMatches + killerMatches,
      bpEarnedThroughMatch: survivorBp + killerBp
    };

  const mergeCharacters = (roleKey, roleMatches) => {
    const map = new Map();
    for (const meta of metas) {
      const list = (meta.frame.characters && meta.frame.characters[roleKey]) || [];
      for (const item of list) {
        const id = item.character_id || item.character_name;
        if (!id) continue;
        let row = map.get(id);
        if (!row) {
          row = {
            ...item,
            character_id: id,
            emblems: [],
            __kills: 0,
            __killDenominator: 0,
            __cumulative: {}
          };
          // Поля суммы начинаем с нуля: иначе первый режим прибавится
          // к самому себе и таблица покажет завышенные матчи.
          for (const field of OFF_CHAR_SUM[roleKey] || []) {
            if (generalPresent(row, field)) row[field] = 0;
          }
        }

        for (const field of OFF_CHAR_SUM[roleKey] || []) {
          if (!generalPresent(item, field)) continue;
          const part = generalPart(item[field], meta.name);
          if (!part.present) continue;
          if (part.cumulative) {
            row[field] = Math.max(Number(row[field]) || 0, part.value);
            row.__cumulative[field] = true;
          } else if (!row.__cumulative[field]) {
            row[field] = (Number(row[field]) || 0) + part.value;
          }
        }

        const longest = generalPart(
          item.survivor_longest_chase_time_in_seconds,
          meta.name
        );
        row.survivor_longest_chase_time_in_seconds = Math.max(
          Number(row.survivor_longest_chase_time_in_seconds) || 0,
          longest.value
        );

        const kills = generalPart(item.survivors_killed, meta.name);
        const played = generalPart(item.matches_played, meta.name);
        if (kills.cumulative) {
          row.__kills = Math.max(row.__kills, kills.value);
        } else if (!row.__cumulative.survivors_killed) {
          row.__kills += kills.value;
        }
        const denominator = played.value * meta.survivorsPerMatch;
        if (played.cumulative) {
          row.__killDenominator = Math.max(row.__killDenominator, denominator);
        } else if (!row.__cumulative.matches_played) {
          row.__killDenominator += denominator;
        }

        generalMergeCharEmblems(row.emblems, item.emblems);
        map.set(id, row);
      }
    }

    return [...map.values()]
      .map((row) => {
        const matches = generalValue(row.matches_played, null);
        row.pick_rate = roleMatches ? matches / roleMatches : 0;
        row.escape_rate = matches
          ? generalValue(row.matches_escaped, null) / matches
          : 0;
        row.kill_rate = row.__killDenominator
          ? row.__kills / row.__killDenominator
          : 0;
        row.avg_bp_earned_per_match = matches
          ? generalValue(row.bp_earned_through_match, null) / matches
          : 0;
        row.survivor_avg_times_hooked_per_match = matches
          ? generalValue(row.survivor_times_hooked, null) / matches
          : 0;
        delete row.__kills;
        delete row.__killDenominator;
        delete row.__cumulative;
        return row;
      })
      .sort(
        (a, b) =>
          generalValue(b.hours_played_in_match, null) -
          generalValue(a.hours_played_in_match, null)
      );
  };

  const mergePerks = (roleKey, roleMatches) => {
    const map = new Map();
    for (const meta of metas) {
      const list = (meta.frame.perks && meta.frame.perks[roleKey]) || [];
      const modeMatches =
        roleKey === "survivors" ? meta.survivorMatches : meta.killerMatches;
      for (const item of list) {
        const key =
          item.loadout_class ||
          item.loadout_perk_id ||
          item.loadout_perk_name;
        if (!key) continue;
        const pickPart = generalPart(item.pick_rate, meta.name);
        const ratePart = generalPart(
          roleKey === "survivors" ? item.escape_rate : item.kill_rate,
          meta.name
        );
        // Если сайт отдал общий процент, считаем его один раз от всех
        // матчей роли, а не от каждого режима.
        const uses = pickPart.value * (pickPart.cumulative ? roleMatches : modeMatches);
        const success = ratePart.value * uses;
        const row = map.get(key) || { ...item, __uses: 0, __success: 0 };
        if (pickPart.cumulative) {
          row.__uses = Math.max(row.__uses, uses);
          row.__success = Math.max(row.__success, success);
        } else {
          row.__uses += uses;
          row.__success += success;
        }
        map.set(key, row);
      }
    }

    return [...map.values()]
      .map((row) => {
        row.pick_rate = roleMatches ? row.__uses / roleMatches : 0;
        const rate = row.__uses ? row.__success / row.__uses : 0;
        if (roleKey === "survivors") row.escape_rate = rate;
        else row.kill_rate = rate;
        delete row.__uses;
        delete row.__success;
        return row;
      })
      .sort(
        (a, b) => generalValue(b.pick_rate, null) - generalValue(a.pick_rate, null)
      );
  };

  return {
    characters: {
      survivors: generalHasRows(total, "characters", "survivors")
        ? total.characters.survivors
        : mergeCharacters("survivors", survivorMatches),
      killers: generalHasRows(total, "characters", "killers")
        ? total.characters.killers
        : mergeCharacters("killers", killerMatches)
    },
    perks: {
      survivors: generalHasRows(total, "perks", "survivors")
        ? total.perks.survivors
        : mergePerks("survivors", survivorMatches),
      killers: generalHasRows(total, "perks", "killers")
        ? total.perks.killers
        : mergePerks("killers", killerMatches)
    },
    global: { general, survivors, killers }
  };
}

function generalSummaryBlock(role, frame, category) {
  const roleKey = generalRoleKey(role);
  const totals = frame.global && frame.global[roleKey];
  const chars = [...((frame.characters && frame.characters[roleKey]) || [])].sort(
    (a, b) =>
      generalValue(b.hours_played_in_match, category) -
      generalValue(a.hours_played_in_match, category)
  );

  if (!totals && !chars.length) return "";

  const matches = totals ? generalValue(totals.totalMatchesPlayed, category) : chars.length;
  const cards = generalRoleCards(totals, roleKey, category, chars);
  if (!cards) return "";

  return (
    `<section class="role-block general-role" data-role="${role}">` +
    `<div class="role-head"><h3>${role === "survivor" ? "Выживший" : "Убийца"}</h3>` +
    `<span>${num(matches)} ${plural(matches, ["матч", "матча", "матчей"])}</span></div>` +
    `<div class="cards role-cards">${cards}</div>` +
    `</section>`
  );
}

function generalGroup(title, subtitle, content, single, gridClass) {
  if (!content) return "";
  const grid = gridClass || "general-pair";
  return (
    `<div class="general-group">` +
    `<div class="general-group-head"><h3>${esc(title)}</h3>` +
    (subtitle ? `<small>${esc(subtitle)}</small>` : "") +
    `</div>` +
    `<div class="${grid}${single ? " single" : ""}">${content}</div>` +
    `</div>`
  );
}

/* Блок одной роли внутри раздела. Геометрия контейнера общая с .perk-block,
   но таблицы у официальной статистики свои: тянуть .perk-block целиком
   нельзя, иначе его table-layout ломает официальные таблицы. */
function generalSubBlock(label, count, content, role) {
  return (
    `<section class="general-subblock${role ? ` general-subblock-${role}` : ""}">` +
    `<div class="general-subblock-head"><h4>${esc(label)}</h4>` +
    (count !== null && count !== undefined && count !== ""
      ? `<span>${esc(String(count))}</span>`
      : "") +
    `</div>` +
    `<div class="general-subblock-body">${
      content || '<div class="general-empty">Нет данных.</div>'
    }</div>` +
    `</section>`
  );
}

/* Роли внутри блока следуют верхнему фильтру: «выживший» — только он,
   «убийца» — только он, «общая» — обе. */
function generalRolesFor(role) {
  if (role === "survivor") return ["survivor"];
  if (role === "killer") return ["killer"];
  return ["survivor", "killer"];
}

/* Верхняя строка блока — не «простыня» текста, а те же карточки, что и в
   остальном дашборде. Числа тоже зависят от роли. */
function generalTotals(frame, category, role) {
  let g;
  if (role === "survivor" || role === "killer") {
    g = frame.global && frame.global[generalRoleKey(role)];
  } else {
    g = generalMetrics(frame, category);
  }
  if (!g || !generalPresent(g, "totalMatchesPlayed")) return "";
  const hours = generalValue(g.totalHoursPlayed, category);
  const matches = generalValue(g.totalMatchesPlayed, category);
  const bp = generalValue(g.bpEarnedThroughMatch, category);
  const roleLabel =
    role === "survivor" ? "выжившего" : role === "killer" ? "убийцы" : "аккаунта";

  return (
    `<div class="cards general-totals">` +
    `<div class="card"><div class="k">Всего часов</div>` +
    `<div class="v">${hoursText(hours)}</div></div>` +
    `<div class="card"><div class="k">Матчей</div>` +
    `<div class="v">${num(matches)}</div>` +
    `<div class="s">по всей истории ${roleLabel}</div></div>` +
    `<div class="card"><div class="k">Очков крови</div>` +
    `<div class="v" data-tip="${esc(`${num(bp)} очков крови`)}">${bpText(
      bp
    )}</div></div>` +
    `</div>`
  );
}

function generalSummaryGroup(frame, category, role) {
  const roleBlocks = generalRolesFor(role)
    .map((item) => generalSummaryBlock(item, frame, category))
    .filter(Boolean);
  if (!roleBlocks.length) return "";
  return generalGroup("Итоги", "по роли", roleBlocks.join(""), roleBlocks.length === 1);
}

function generalCharactersGroup(frame, category, role) {
  const roles = generalRolesFor(role);
  const roleBlocks = roles
    .map((role) => {
      const roleKey = generalRoleKey(role);
      const chars = [...((frame.characters && frame.characters[roleKey]) || [])].sort(
        (a, b) =>
          generalValue(b.hours_played_in_match, category) -
          generalValue(a.hours_played_in_match, category)
      );
      if (!chars.length) return "";
      return generalSubBlock(
        role === "survivor" ? "Выживший" : "Убийца",
        num(chars.length),
        generalCharactersTable(chars, roleKey, category),
        role
      );
    })
    .filter(Boolean);

  if (!roleBlocks.length) return "";
  return generalGroup(
    "Персонажи",
    "по часам в игре",
    roleBlocks.join(""),
    roleBlocks.length === 1
  );
}

function generalPerksGroup(frame, category, role) {
  const roles = generalRolesFor(role);
  const blocks = roles
    .map((role) => {
      const roleKey = generalRoleKey(role);
      const perks = [...((frame.perks && frame.perks[roleKey]) || [])];
      if (!perks.length) return "";
      const hasClass = perks.some((item) => item.loadout_class);
      const hasPerk = perks.some((item) => item.loadout_perk_name);
      const kind =
        hasClass && hasPerk ? "перки и классы" : hasClass ? "классы" : "перки";
      const label = `${role === "survivor" ? "Выживший" : "Убийца"} · ${kind}`;
      return (
        `<div class="perk-block general-subblock-${role}">` +
        `<h3>${esc(label)}<small>${num(perks.length)}</small></h3>` +
        generalPerksTable(perks, roleKey, category) +
        `</div>`
      );
    })
    .filter(Boolean);

  if (!blocks.length) return "";

  return generalGroup(
    "Перки и классы",
    "доля выбора и побегов или убийств",
    blocks.join(""),
    blocks.length === 1,
    "perk-grid"
  );
}

function generalEmblemsGroup(frame, role) {
  const roles = generalRolesFor(role);
  const has = (emblems) => {
    if (!emblems) return false;
    if (Array.isArray(emblems)) return emblems.length > 0;
    return Object.values(emblems).some(
      (qualities) =>
        qualities &&
        typeof qualities === "object" &&
        Object.values(qualities).some((value) => Number(value) > 0)
    );
  };
  const roleBlocks = roles
    .map((role) => {
      const emblems =
        frame.global &&
        frame.global[generalRoleKey(role)] &&
        frame.global[generalRoleKey(role)].emblems;
      if (!has(emblems)) return "";
      return generalSubBlock(
        role === "survivor" ? "Выживший" : "Убийца",
        "",
        generalEmblems({ emblems }),
        role
      );
    })
    .filter(Boolean);

  if (!roleBlocks.length) return "";
  return generalGroup(
    "Эмблемы",
    "за выбранный период",
    roleBlocks.join(""),
    roleBlocks.length === 1
  );
}

function generalMetrics(frame, category) {
  const g = frame.global && frame.global.general;
  if (g && generalPresent(g, "totalMatchesPlayed")) return g;

  const s = frame.global && frame.global.survivors;
  const k = frame.global && frame.global.killers;
  if (!s && !k) return null;

  const sum = (id) =>
    (s ? generalValue(s[id], category) : 0) + (k ? generalValue(k[id], category) : 0);

  return {
    totalHoursPlayed: sum("totalHoursPlayed"),
    totalMatchesPlayed: sum("totalMatchesPlayed"),
    bpEarnedThroughMatch: sum("bpEarnedThroughMatch")
  };
}

/* Официальные числа идут вслед за основными фильтрами: отдельного ряда
   периодов и режимов нет. API отдаёт только «всё время» и «30 дней». */
const GENERAL_MODE = {
  all: "Total",
  Online: "Regular",
  Calamari: "Calamari",
  ChocolateBox: "ChocolateBox",
  Firefly: "Firefly",
  Cake: "Cake"
};

function officialSelection() {
  const f = state.filters;
  let timeframe = null;
  let fallback = false;
  if (!f.from && !f.to) {
    if (!f.days) timeframe = "all-time";
    else if (Number(f.days) === 30) timeframe = "30-days";
  }
  /* Сайт отдаёт итоги только за «всё время» и последние 30 дней. Для
     7/90 дней и произвольных дат показываем последние 30 дней и подписываем
     это в интерфейсе, чтобы данные не пропадали. */
  if (!timeframe) {
    timeframe = "30-days";
    fallback = true;
  }
  return { timeframe, category: GENERAL_MODE[f.mode] || "Total", fallback };
}

/* Пересобираем разметку только при изменении данных или фильтров: так
   открытый список не закрывается от перерисовки. */
let officialHtml = "";

function requestOfficial(force) {
  try {
    chrome.runtime.sendMessage(
      { type: "officialNow", force: !!force },
      () => void chrome.runtime.lastError
    );
  } catch (_) {
    /* расширение перезагружено — молча выходим */
  }
}

/* Если выбранного режима ещё нет в кэше, просим сводку принудительно:
   пользователю не нужно открывать этот режим на сайте. */
function requestOfficialForFilter() {
  if (!state.official) return;
  const selection = officialSelection();
  const has =
    state.official.categories && state.official.categories[selection.category];
  if (!has) requestOfficial(true);
}

function renderGeneral() {
  const sec = $("secGeneral");
  const el = $("generalBody");
  const coverHead = $("generalCoverHead");
  if (!sec || !el) return;
  if (coverHead) coverHead.innerHTML = "";

  const root = generalRoot();

  if (!root) {
    sec.hidden = false;
    const html =
      `<div class="general-head">` +
      `<span class="general-updated">данные ещё не загружены</span>` +
      `</div>` +
      `<div class="general-empty general-empty-live">` +
      `Сводка подтянется сама после открытия stats.deadbydaylight.com. ` +
      `Если она не нужна — нажмите «Синхронизировать» вверху.` +
      `</div>`;
    if (html !== officialHtml) {
      el.innerHTML = html;
      officialHtml = html;
    }
    return;
  }

  sec.hidden = false;

  const selection = officialSelection();
  const timeframe = selection.timeframe;
  const timeframeLabel = selection.fallback ? "последние 30 дней" : generalTimeLabel(timeframe);
  const category = selection.category;
  const role = state.filters.role;
  const categories = generalCategoryList(root);
  const body = root.categories[category] || root.categories.Total;
  const updated = (body && body.updatedAt) || root.updatedAt;
  const fetched = root.fetchedAt || root.checkedAt;
  const failedModes = root.errors ? Object.keys(root.errors) : [];
  const errorText =
    root.error === "auth"
      ? "нет связи: обновите страницу stats.deadbydaylight.com"
      : root.error
        ? String(root.error)
        : failedModes.length
          ? `не обновились режимы: ${failedModes.map(generalCategoryLabel).join(", ")}`
          : "";
  const warnLabel = root.error === "auth" ? "нет связи" : "обновление не удалось";

  const roleLabel =
    role === "survivor" ? "выживший" : role === "killer" ? "убийца" : "";
  const scopeText = [
    generalCategoryLabel(category),
    timeframeLabel,
    roleLabel
  ]
    .filter(Boolean)
    .join(" · ");
  const head =
    `<div class="general-head">` +
    `<span class="general-updated" data-tip="${esc(`получено ${fetchedText(fetched)}`)}">обновлено ${snapshotDate(
      updated
    )}</span>` +
    `<span class="general-scope">${esc(scopeText)}</span>` +
    (errorText
      ? `<span class="general-warn" data-tip="${esc(errorText)}">${warnLabel}</span>`
      : "") +
    `</div>`;

  let notice = "";
  if (category !== "Total" && !categories.includes(category)) {
    notice = `Для режима «${generalCategoryLabel(category)}» на сайте нет статистики за этот период.`;
  }

  let frame = notice
    ? null
    : category === "Total"
      ? generalAggregateFrame(root, timeframe)
      : generalFrame(root, category, timeframe);
  if (!notice && !frame) {
    notice = `Для режима «${generalCategoryLabel(category)}» нет данных за «${timeframeLabel}».`;
  }

  if (notice) {
    const html =
      head +
      `<div class="general-empty general-empty-live">${esc(notice)}</div>`;
    if (html !== officialHtml) {
      el.innerHTML = html;
      officialHtml = html;
    }
    return;
  }

  const archived = state.matches.filter(
    (m) => !isVoid(m) && (role === "all" || m.role === role)
  );
  const earliest = archived.reduce((min, m) => {
    const t = Number(m.start) || 0;
    if (!t) return min;
    return min && min <= t ? min : t;
  }, 0);

  const overall = generalFrame(root, "Total", "all-time");
  const generalTotal = generalMetrics(overall, "all-time");
  const roleTotal =
    role === "survivor" || role === "killer"
      ? overall &&
        overall.global &&
        overall.global[generalRoleKey(role)]
      : null;
  const officialMatches = generalValue(
    (roleTotal || generalTotal || {}).totalMatchesPlayed,
    null
  );
  const share = officialMatches
    ? Math.min(100, (archived.length / officialMatches) * 100)
    : 0;

  const coverage =
    archived.length && officialMatches
      ? `<div class="general-cover">` +
        `<div class="general-cover-text" data-tip="${esc(
          `Архив собирает матчи только после установки расширения. Числа сайта — по всей истории аккаунта. Поэтому доля приблизительная.`
        )}">В архиве <b>${num(archived.length)}</b>` +
        ` ${plural(archived.length, ["матч", "матча", "матчей"])} — <b>${pct(
          archived.length,
          officialMatches
        )}</b> от всех матчей аккаунта` +
        `${
          earliest ? ` · с ${esc(new Date(earliest * 1000).toLocaleDateString("ru-RU"))}` : ""
        }</div>` +
        `<span class="general-bar" aria-hidden="true"><i style="width:${share.toFixed(1)}%"></i></span>` +
        `</div>`
      : "";

  const detailNote =
    category === "Total" ? " Данные собраны по всем доступным режимам." : "";
  const fallbackNote = selection.fallback
    ? " За выбранный период сайт статистику не отдаёт — показаны последние 30 дней."
    : "";
  const note =
    `<p class="general-note">Период и режим берутся из фильтров сверху. ` +
    `Сайт обновляет статистику раз в сутки; с архивными процентами и счётчиками эти числа не смешиваются.${detailNote}${fallbackNote}</p>`;

  const content =
    generalSummaryGroup(frame, category, role) +
    generalCharactersGroup(frame, category, role) +
    generalPerksGroup(frame, category, role) +
    generalEmblemsGroup(frame, role);

  const html =
    head +
    generalTotals(frame, category, role) +
    (content || '<div class="general-empty general-empty-live">Нет данных за выбранный режим и период.</div>') +
    note +
    coverage;

  // В свёрнутом виде покрытие архива видно прямо в шапке блока.
  if (coverHead) coverHead.innerHTML = coverage;

  if (html !== officialHtml) {
    el.innerHTML = html;
    officialHtml = html;
  }
}

/* ==========================================================================
   Статистика по ролям на главной.
   Собирается в dashboard.js скриптом dev/build.js. Не редактировать бандл.
   ========================================================================== */
function renderRoleStats(list) {
  const el = $("roleStats");
  const roleFilter = state.filters.role;

  const single = roleFilter === "survivor" || roleFilter === "killer";
  el.classList.toggle("single", single);

  const surv = list.filter((m) => m.role === "survivor");
  const kills = list.filter((m) => m.role === "killer");
  const escapes = surv.filter(isEscape).length;
  const draws = surv.filter(isDraw).length;
  const decided = surv.length - draws;
  const deaths = surv.length - escapes - draws;
  const drawText = draws ? `${num(draws)} ${plural(draws, ["ничья", "ничьи", "ничьих"])}` : "";

  const rangeTip = (values, format) => {
    if (!values.length) return "";
    return `${format(Math.max(...values))} / ${format(Math.min(...values))}\nмакс / мин`;
  };

  const durations = surv.map((m) => Number(m.duration) || 0);
  const scores = surv
    .map((m) => Number(m.me && m.me.score) || 0)
    .filter((v) => v > 0);

  const killers = new Map();
  for (const m of surv) {
    for (const k of killerList(m)) {
      const key = killerKey(k);
      if (!key) continue;
      const row = killers.get(key) || { id: key, name: k.name || key, img: k.img || null, count: 0 };
      row.count += 1;
      killers.set(key, row);
    }
  }
  const topKiller = [...killers.values()].sort((a, b) => b.count - a.count)[0];

  const recent = [...surv].sort((a, b) => b.start - a.start).slice(0, 50);
  const played = new Map();
  for (const m of recent) {
    const key = idOf(m.me) || (m.me && m.me.name);
    if (!key) continue;
    const row = played.get(key) || {
      id: key,
      name: (m.me && m.me.name) || key,
      img: (m.me && m.me.img) || null,
      count: 0,
      last: 0
    };
    row.count += 1;
    row.last = Math.max(row.last, Number(m.start) || 0);
    played.set(key, row);
  }
  const topPlayed = [...played.values()].sort((a, b) => b.count - a.count || b.last - a.last)[0];

  const recentKills = [...kills].sort((a, b) => b.start - a.start).slice(0, 50);
  const myKillers = new Map();
  for (const m of recentKills) {
    const key = idOf(m.me) || (m.me && m.me.name);
    if (!key) continue;
    const row = myKillers.get(key) || {
      id: key,
      name: (m.me && m.me.name) || key,
      img: (m.me && m.me.img) || null,
      count: 0,
      last: 0
    };
    row.count += 1;
    row.last = Math.max(row.last, Number(m.start) || 0);
    myKillers.set(key, row);
  }
  const topMyKiller = [...myKillers.values()].sort((a, b) => b.count - a.count || b.last - a.last)[0];

  const opponents = new Map();
  for (const m of kills) {
    for (const t of m.teammates || []) {
      const key = idOf(t) || (t && t.name);
      if (!key) continue;
      const row = opponents.get(key) || {
        id: key,
        name: (t && t.name) || key,
        img: (t && t.img) || null,
        count: 0
      };
      row.count += 1;
      opponents.set(key, row);
    }
  }
  const topOpponent = [...opponents.values()].sort((a, b) => b.count - a.count)[0];

  const totalKills = kills.reduce((sum, m) => sum + killsOf(m), 0);

  const survCards = [
    {
      k: "Матчей",
      v: surv.length ? num(surv.length) : "—",
      s: surv.length
        ? `${num(escapes)} / ${num(deaths)}${draws ? ` · ${drawText}` : ""}`
        : "нет матчей",
      tip: surv.length
        ? `${num(escapes)} / ${num(deaths)}\n${pct(escapes, decided)} побед${draws ? `\n${drawText} не в счёт` : ""}`
        : ""
    },
    {
      k: "Побег",
      v: decided ? pct(escapes, decided) : "—",
      s: decided ? `${num(escapes)} из ${num(decided)}` : "нет решённых матчей"
    },
    {
      k: "Ср. счёт",
      v: surv.length ? num(Math.round(avg(surv, (m) => Number(m.me && m.me.score) || 0))) : "—",
      s: surv.length ? "по матчам" : "нет матчей",
      tip: rangeTip(scores, num)
    },
    {
      k: "Ср. время",
      v: surv.length ? dur(avg(surv, (m) => m.duration)) : "—",
      s: surv.length ? "по матчам" : "нет матчей",
      tip: rangeTip(durations, dur)
    },
    {
      k: "Чаще за",
      v: topPlayed ? topPlayed.name : "—",
      s: topPlayed ? `${num(topPlayed.count)} из ${num(recent.length)} последних` : "нет матчей",
      tip: topPlayed ? `Последние ${num(recent.length)} матчей за выжившего` : "",
      bg: topPlayed,
      kind: "survivor"
    },
    {
      k: "Чаще против",
      v: topKiller ? topKiller.name : "—",
      s: topKiller
        ? `${num(topKiller.count)} ${plural(topKiller.count, ["матч", "матча", "матчей"])}`
        : "нет матчей",
      tip: topKiller ? `Убийц встречено\n${num(killers.size)}` : "",
      bg: topKiller,
      kind: "killer"
    }
  ];

  const killCards = [
    {
      k: "Матчей",
      v: kills.length ? num(kills.length) : "—",
      s: kills.length ? `убийств: ${num(totalKills)}` : "нет матчей"
    },
    {
      k: "Ср. убийств",
      v: kills.length ? fmtAvg(totalKills / kills.length) : "—",
      s: kills.length ? "за матч" : "нет матчей"
    },
    {
      k: "Ср. счёт",
      v: kills.length ? num(Math.round(avg(kills, (m) => Number(m.me && m.me.score) || 0))) : "—",
      s: kills.length ? "по матчам" : "нет матчей"
    },
    {
      k: "Ср. время",
      v: kills.length ? dur(avg(kills, (m) => m.duration)) : "—",
      s: kills.length ? "по матчам" : "нет матчей"
    },
    {
      k: "Чаще против",
      v: topOpponent ? topOpponent.name : "—",
      s: topOpponent
        ? `${num(topOpponent.count)} ${plural(topOpponent.count, ["матч", "матча", "матчей"])}`
        : "нет матчей",
      bg: topOpponent,
      kind: "survivor"
    },
    {
      k: "Чаще за",
      v: topMyKiller ? topMyKiller.name : "—",
      s: topMyKiller ? `${num(topMyKiller.count)} из ${num(recentKills.length)} последних` : "нет матчей",
      bg: topMyKiller,
      kind: "killer"
    }
  ];

  const card = ({ k, v, s, tip, bg, kind, plain, wide }) => {
    const name = !plain && (k === "Чаще против" || k === "Чаще за");
    const bgUrl = name && bg && bg.name ? playerImg(bg, kind) : null;
    const bgRole = bgUrl && kind ? ` bg-${kind}` : "";
    return `<div class="card${name ? " namecard" : ""}${wide ? " wide" : ""}${bgUrl ? ` has-bg${bgRole}` : ""}"${tip ? ` data-tip="${esc(tip)}"` : ""}>` +
      (bgUrl
        ? `<span class="card-bg" aria-hidden="true" style="background-image:url(&quot;${esc(bgUrl)}&quot;)"></span>`
        : "") +
      `<div class="k">${esc(k)}</div><div class="v">${esc(v)}</div><div class="s">${esc(s)}</div></div>`;
  };

  const roleBlock = (title, rows, cards, note, cls) =>
    `<section class="role-block${cls ? ` ${cls}` : ""}">
      <div class="role-head"><h3>${esc(title)}</h3><span>${num(rows)} ${plural(rows, ["матч", "матча", "матчей"])}${note ? ` · ${esc(note)}` : ""}</span></div>
      <div class="cards role-cards">${cards.map(card).join("")}</div>
    </section>`;

  /* Если архив не содержит матчей за эту роль (например, включён фильтр
     «Выживший»), не оставляем блок пустым: показываем итоги роли с сайта
     за тот же режим. Для 7/90/произвольных дат сайт данных не отдаёт —
     показываем последние 30 дней и подписываем это в шапке блоки. */
  const officialFallback = (role) => {
    const root = generalRoot();
    if (!root) return null;
    const selection = officialSelection();
    const fallbackNote = selection.fallback
      ? `Последние 30 дней ${role === "survivor" ? "выжившего" : "убийцы"}`
      : "";
    const frame =
      selection.category === "Total"
        ? generalAggregateFrame(root, selection.timeframe)
        : generalFrame(root, selection.category, selection.timeframe);
    if (!frame) return null;

    const roleKey = generalRoleKey(role);
    const totals = frame.global && frame.global[roleKey];
    if (!totals) return null;

    const chars = [...((frame.characters && frame.characters[roleKey]) || [])].sort(
      (a, b) =>
        generalValue(b.hours_played_in_match, selection.category) -
        generalValue(a.hours_played_in_match, selection.category)
    );
    const matches = generalValue(totals.totalMatchesPlayed, selection.category);
    const top = chars[0];
    const topCard = top
      ? {
          k: "Чаще за",
          v: top.character_name || "—",
          s: `${hoursText(generalValue(top.hours_played_in_match, selection.category))} · ${generalRate(
            generalValue(top.pick_rate, selection.category)
          )}`,
          bg: {
            name: top.character_name || "—",
            img: assetUrl(top.image && top.image.path)
          },
          kind: role
        }
      : null;

    const cards = [];
    if (roleKey === "survivors") {
      const escapes = generalValue(totals.matchesEscaped, selection.category);
      const hours = generalValue(totals.totalHoursPlayed, selection.category);
      const healed = generalValue(totals.survivorSuccessfullyHealed, selection.category);
      const hooked = generalValue(totals.survivorTimesHooked, selection.category);
      const avgHooked = generalValue(totals.avgTimesHooked, selection.category);
      const chases = generalValue(totals.survivorChasesWon, selection.category);
      const longest = generalValue(
        totals.survivorLongestChaseTimeInSeconds,
        selection.category
      );

      cards.push(
        { k: "Матчи", v: num(matches), s: `${num(escapes)} побегов` },
        {
          k: "Побег",
          v: generalRate(generalValue(totals.escapeRate, selection.category)),
          s: `${num(escapes)} из ${num(matches)}`
        },
        { k: "Часы", v: hoursText(hours), s: "в матчах" },
        {
          k: "Погони",
          v: num(chases),
          s: `лучшая ${dur(longest)}`
        },
        {
          k: "Вылечено",
          v: num(healed),
          s: `${generalPerMatch(healed, matches)} за матч`
        },
        {
          k: "На крюке",
          v: num(hooked),
          s: `${generalDecimal(avgHooked)} за матч`
        }
      );
    } else {
      const kills = generalValue(totals.totalKills, selection.category);
      const hours = generalValue(totals.totalHoursPlayed, selection.category);
      const hooks = generalValue(totals.totalHooks, selection.category);
      const avgHooks = generalValue(totals.avgHooks, selection.category);
      const hits = generalValue(totals.totalHits, selection.category);

      cards.push(
        { k: "Матчи", v: num(matches), s: `${num(kills)} убийств` },
        {
          k: "Убийства",
          v: num(kills),
          s: `${generalPerMatch(kills, matches)} за матч`
        },
        {
          k: generalStatLabel("avgKillRate", selection.category),
          v: generalRate(generalValue(totals.avgKillRate, selection.category)),
          s: "по всем матчам"
        },
        { k: "Часы", v: hoursText(hours), s: "в матчах" },
        {
          k: "Крюки",
          v: num(hooks),
          s: `${generalDecimal(avgHooks)} за матч`
        },
        {
          k: "Попадания",
          v: num(hits),
          s: `${generalPerMatch(hits, matches)} за матч`
        }
      );
    }

    if (topCard) cards.push(topCard);
    if (!cards.length) return null;

    return {
      rows: matches,
      cards,
      note: fallbackNote
    };
  };

  const generalRoleBlock = (role) => {
    const data = officialFallback(role);
    if (!data) return "";
    return roleBlock("Итоги по роли", data.rows, data.cards, data.note);
  };

  const roleBlocks = [];

  if (roleFilter === "survivor") {
    roleBlocks.push(
      roleBlock("Я — выживший", surv.length, survCards, drawText, "role-survivor")
    );
    const official = generalRoleBlock("survivor");
    if (official) roleBlocks.push(official);
  } else if (roleFilter === "killer") {
    const official = generalRoleBlock("killer");
    if (official) roleBlocks.push(official);
    roleBlocks.push(roleBlock("Я — убийца", kills.length, killCards, "", "role-killer"));
  } else {
    /* В «Общей» всегда две стороны: их блоки не заменяются официальными
       итогами. Пустая сторона показывает нули, а не чужой блок. */
    roleBlocks.push(
      roleBlock("Я — выживший", surv.length, survCards, drawText, "role-survivor")
    );
    roleBlocks.push(
      roleBlock("Я — убийца", kills.length, killCards, "", "role-killer")
    );
  }

  el.dataset.role = roleFilter;
  el.classList.toggle("single", roleBlocks.length === 1);
  el.innerHTML = roleBlocks.join("");
}

/* ==========================================================================
   Таблицы главной: убийцы, выжившие, карты, тиммейты, перки.
   Собирается в dashboard.js скриптом dev/build.js. Не редактировать бандл.
   ========================================================================== */
/* Блоки «превью + таблица» после раскладки добирают строки в свободное место.
   Только вверх: базовые 10 строк никогда не уменьшаются, поэтому данные не
   прячутся ради высоты соседа. */
let previewFills = [];

/* Пара «Мои выжившие / Мои убийцы» показывает по три строки: столько же,
   сколько карточек в топ-3. Остальное — под спойлером, чтобы блоки пары
   оставались одной высоты. */
const PAIR_ROWS = 3;

/* Встречи включают ничьи; рядом показываем, сколько из них ничейных. */
function withDraws(html, draws) {
  return draws ? `${html} <span class="muted">(${num(draws)} н.)</span>` : html;
}

function registerPreviewFill(blockEl, tableEl, moreEl, total, limit, paint) {
  if (!blockEl || !tableEl || !moreEl) return;
  previewFills.push({ blockEl, tableEl, moreEl, total, limit, paint });
}

function fitRowsInBlock(blockEl, tableEl, moreEl, total, limit) {
  const tableElNode = tableEl.querySelector("table");
  if (!tableElNode) return limit;
  const rowEl = tableElNode.querySelector("tbody tr");
  const headEl = tableElNode.querySelector("thead");
  if (!rowEl || !headEl) return limit;

  const blockRect = blockEl.getBoundingClientRect();
  const tableRect = tableEl.getBoundingClientRect();
  const style = getComputedStyle(blockEl);
  const padTop = parseFloat(style.paddingTop) || 0;
  const padBottom = parseFloat(style.paddingBottom) || 0;
  const rowH = rowEl.getBoundingClientRect().height;
  const headH = headEl.getBoundingClientRect().height;
  const moreH = moreEl.getBoundingClientRect().height;
  if (!rowH) return limit;

  const above = tableRect.top - blockRect.top - padTop;
  const room = blockRect.height - padTop - padBottom - above - headH;
  /* Сначала проверяем, помещаются ли все строки без спойлера: тогда кнопка
     исчезнет и освободит своё место. Раньше это сравнение шло уже с вычетом
     высоты кнопки, и одна помещающаяся строка ошибочно пряталась под ней. */
  const fitAll = Math.floor(room / rowH);
  if (fitAll >= total) return total;
  const fit = Math.floor((room - moreH) / rowH);
  return Math.max(limit, Math.min(total, fit));
}

function expandPreviewFills() {
  /* Две-три прохода нужны, когда добор строк в одном блоке увеличивает
     высоту всей пары и освобождает место соседу. */
  for (let pass = 0; pass < 3; pass++) {
    let changed = false;
    for (const item of previewFills) {
      const fit = fitRowsInBlock(item.blockEl, item.tableEl, item.moreEl, item.total, item.limit);
      if (fit > item.limit) {
        item.limit = fit;
        item.paint(fit);
        changed = true;
      }
    }
    if (!changed) break;
  }
  previewFills = [];
}

/* Блоки «по числу встреч» («Убийцы», «Выжившие против меня», «Тиммейты»):
   число строк по умолчанию — из настройки homeTableRows (10),
   шаг добора — из настройки homeTableStep (по умолчанию 5). */
function homeRows() {
  const v = Number(window.dbdSettings && window.dbdSettings.get("homeTableRows"));
  return Number.isFinite(v) ? Math.max(1, Math.min(50, Math.floor(v))) : 10;
}

function homeStep() {
  const v = Number(window.dbdSettings && window.dbdSettings.get("homeTableStep"));
  return Number.isFinite(v) ? Math.max(1, Math.min(50, Math.floor(v))) : 5;
}

function moreRowsButton(key) {
  const step = homeStep();
  return `<button class="more-btn" data-more="${key}" title="Добавить ещё ${step}">` +
    `<span class="more-label">Добавить ещё ${step}</span></button>`;
}

/* Спойлер блока «превью + таблица». Показывается, только когда строк больше
   базы (3 в паре, 10 у перков и предметов). Если всё уже показано — добором
   или раскрытием — раскрывать нечего, и кнопка подписана «Свернуть». */
function spoilerButton(total, shown, key, base) {
  if (total <= base) return "";
  const open = shown >= total;
  const label = open ? "Свернуть" : `Показать все (${total})`;
  return `<button class="more-btn${open ? " open" : ""}" data-expand="${key}" data-fold="${open ? 1 : 0}" title="${esc(label)}">` +
    `<span class="more-label">${esc(label)}</span><i class="more-chev"></i></button>`;
}

function table(el, columns, rows, sort, onSort) {
  if (!rows.length) {
    el.innerHTML = '<div class="empty">Нет данных.</div>';
    return;
  }

  const head = columns
    .map((c) => {
      const ind = sort.key === c.key ? `<span class="sort-ind">${sort.dir === -1 ? "↓" : "↑"}</span>` : "";
      const aria = sort.key === c.key ? (sort.dir === 1 ? "ascending" : "descending") : "none";
      return `<th scope="col" tabindex="0" aria-sort="${aria}" class="${c.num ? "num" : ""}" data-key="${c.key}"${c.tip ? ` data-tip="${esc(c.tip)}"` : ""}><span class="th-text">${ind}${esc(c.label)}</span></th>`;
    })
    .join("");

  const body = sortRows(rows, sort)
    .map(
      (r) =>
        `<tr ${r.__attr || ""}>${columns
          .filter((c) => c.body !== false)
          .map((c) => {
            const cls = `${c.num ? "num" : ""}${c.wide ? " wide" : ""}${c.tdClass ? ` ${c.tdClass}` : ""}`.trim();
            const span = c.colSpan ? ` colspan="${c.colSpan}"` : "";
            const style = c.tdStyle ? ` style="${esc(c.tdStyle(r))}"` : "";
            return `<td class="${cls}"${span}${style}>${c.render(r)}</td>`;
          })
          .join("")}</tr>`
    )
    .join("");

  const colgroup = columns.some((c) => c.w)
    ? `<colgroup>${columns.map((c) => `<col${c.w ? ` style="width:${c.w}%"` : ""}>`).join("")}</colgroup>`
    : "";

  el.innerHTML = `<table>${colgroup}<thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;

  el.querySelectorAll("th[data-key]").forEach((th) => {
    const activate = () => {
      const key = th.getAttribute("data-key");
      if (sort.key === key) sort.dir *= -1;
      else {
        sort.key = key;
        sort.dir = key === "name" ? 1 : -1;
      }
      onSort();
    };
    th.addEventListener("click", activate);
    th.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      activate();
    });
  });
  fixImages(el);
}

/* Подпись блока «по числу встреч»: сколько матчей легло в основу расчёта.
   Склонение — общее, как везде в проекте: 1 матч, 2 матча, 11 матчей. */
function setMatchCount(id, n) {
  const el = $(id);
  if (el) el.textContent = `${num(n)} ${plural(n, ["матч", "матча", "матчей"])}`;
}

function renderKillerTable(list) {
  const surv = list.filter((m) => m.role === "survivor");
  const map = new Map();
  const noteEl = $("killerNote");
  setMatchCount("killerMatchesCount", surv.length);

  let noteSlots = 0;
  let noteKilled = 0;
  const escapedKills = [];
  const diedKills = [];

  for (const m of surv) {
    const team = [m.me, ...(m.teammates || [])].filter((p) => p && p.name);
    const matchKills = team.filter((p) => !escaped(p)).length;
    const slots = team.length;
    noteSlots += slots;
    noteKilled += matchKills;
    if (!isDraw(m)) (isEscape(m) ? escapedKills : diedKills).push(matchKills);

    for (const k of killerList(m)) {
      const key = killerKey(k);
      const row = map.get(key) || {
        id: key,
        name: k.name,
        img: k.img || null,
        matches: 0,
        escapes: 0,
        draws: 0,
        kills: 0,
        strong: 0,
        duration: 0,
        keys: []
      };
      row.matches += 1;
      row.escapes += isEscape(m) ? 1 : 0;
      row.draws += isDraw(m) ? 1 : 0;
      row.kills += matchKills;
      row.strong += matchKills >= STRONG_KILLS ? 1 : 0;
      row.duration += Number(m.duration) || 0;
      row.keys.push(m.key);
      map.set(key, row);
    }
  }

  if (!surv.length) {
    if (noteEl) noteEl.textContent = "";
    $("killerTable").innerHTML = '<div class="empty">Нет матчей за выжившего.</div>';
    $("killerMore").innerHTML = "";
    return;
  }

  if (noteEl) {
    const avgEscaped = escapedKills.length ? avg(escapedKills, (v) => v) : null;
    const avgDied = diedKills.length ? avg(diedKills, (v) => v) : null;
    noteEl.innerHTML =
      `Убийц: <b>${num(map.size)}</b> · убили <b>${num(noteKilled)}</b> из <b>${num(noteSlots)}</b> выживших (${pct(noteKilled, noteSlots)})<br>` +
      `Убийств за матч: <b>${fmtNum(noteKilled / surv.length, 2)}</b> из ${(noteSlots / surv.length).toFixed(0)} · ` +
      `если я сбежал: <b>${avgEscaped == null ? "—" : fmtNum(avgEscaped, 2)}</b> · ` +
      `если я умер: <b>${avgDied == null ? "—" : fmtNum(avgDied, 2)}</b>`;
  }

  const rows = [...map.values()].map((r) => ({
    ...r,
    decided: r.matches - r.draws,
    deaths: r.matches - r.escapes - r.draws,
    avgKills: r.matches ? r.kills / r.matches : 0,
    winsRate: r.matches ? r.strong / r.matches : 0,
    avgDur: r.matches ? r.duration / r.matches : 0,
    __attr: `data-killer="${esc(r.id)}"`
  }));
  const rated = ratingRows(rows, (r) => r.decided, (r) => r.escapes);

  const base = homeRows() + (state.more.killers || 0) * homeStep();
  const sorted = sortRows(rated, state.sort.killers);
  const visible = state.expanded.killers ? sorted : sorted.slice(0, base);
  const maxMatches = rated.reduce((a, r) => Math.max(a, r.matches), 0);

  table(
    $("killerTable"),
    [
      {
        key: "name",
        label: "Убийца",
        render: (r) =>
          `<span class="charbadge"><img data-fallback src="${esc(playerImg(r, "killer") || "")}" alt="">` +
          `<span class="link" data-killer="${esc(r.id)}">${esc(r.name)}</span></span>`
      },
      {
        key: "matches",
        label: "Встречи",
        num: true,
        tip: TIP_KILLER_MATCHES,
        render: (r) =>
          `<span class="killer-meet"><span class="bar"><i style="width:${
            maxMatches ? Math.round((r.matches / maxMatches) * 100) : 0
          }%"></i></span><span class="n">${withDraws(
            countEntityLink("killer", r.id, r.matches, { side: "all" }),
            r.draws
          )}</span></span>`
      },
      {
        key: "avgKills",
        label: "Ср. убийств",
        num: true,
        tip: "Среднее число убийств за матч. В 2v8 убийства общие на сторону.",
        render: (r) => fmtAvg(r.avgKills)
      },
      {
        key: "winsRate",
        label: "Победы",
        num: true,
        tip: "Доля матчей, где убийца сделал 3+ убийства.",
        render: (r) => pct(r.strong, r.matches)
      },
      { key: "escapeRate", label: "Мой побег", num: true, render: (r) => pct(r.escapes, r.decided) },
      { key: "deaths", label: "Мои смерти", num: true, render: (r) => num(r.deaths) },
      { ...ratingColumn(TIP_RATING_ESCAPES), label: "Мой рейтинг" },
      { key: "avgDur", label: "Ср. время", num: true, render: (r) => dur(r.avgDur) }
    ],
    visible,
    state.sort.killers,
    render
  );

  $("killerMore").innerHTML =
    (base < rated.length && !state.expanded.killers ? moreRowsButton("killers") : "") +
    spoilerButton(rated.length, visible.length, "killers", base);
}

function renderSurvivorsFacedTable(list) {
  const killerMatches = list.filter((m) => m.role === "killer");
  const noteEl = $("survivorFacedNote");
  setMatchCount("facedMatchesCount", killerMatches.length);

  let noteSlots = 0;
  let noteEscapes = 0;
  const byKills = { four: [], three: [], less: [] };

  for (const m of killerMatches) {
    const team = (m.teammates || []).filter((t) => t && t.name);
    const escapes = team.filter(escaped).length;
    noteSlots += team.length;
    noteEscapes += escapes;
    const kills = killsOf(m);
    const bucket = kills >= 4 ? byKills.four : kills === 3 ? byKills.three : byKills.less;
    bucket.push(escapes);
  }

  if (!killerMatches.length) {
    if (noteEl) noteEl.textContent = "";
    $("survivorsFacedTable").innerHTML = '<div class="empty">Нет матчей за убийцу.</div>';
    $("survivorsFacedMore").innerHTML = "";
    return;
  }

  if (noteEl) {
    const avgOf = (arr) => (arr.length ? fmtNum(avg(arr, (v) => v), 2) : "—");
    noteEl.innerHTML =
      `Выживших: <b>${num(noteSlots)}</b> · сбежало <b>${num(noteEscapes)}</b> (${pct(noteEscapes, noteSlots)})<br>` +
      `Сбегает за матч: <b>${fmtNum(noteEscapes / killerMatches.length, 2)}</b> ` +
      `из ${(noteSlots / killerMatches.length).toFixed(0)} · ` +
      `когда убил 4+: <b>${avgOf(byKills.four)}</b> · ` +
      `когда убил 3: <b>${avgOf(byKills.three)}</b> · ` +
      `когда меньше: <b>${avgOf(byKills.less)}</b>`;
  }

  const rows = groupTeammates(killerMatches).map((r) => ({
    ...r,
    deaths: r.matches - r.escapes,
    rate: r.matches ? r.escapes / r.matches : 0,
    __attr: `data-survivor="${esc(r.id)}" data-surv-side="enemy"`
  }));

  const base = homeRows() + (state.more.survivorsFaced || 0) * homeStep();
  const sorted = sortRows(rows, state.sort.survivorsFaced);
  const visible = state.expanded.survivorsFaced ? sorted : sorted.slice(0, base);
  const maxMatches = rows.reduce((a, r) => Math.max(a, r.matches), 0);

  table(
    $("survivorsFacedTable"),
    [
      {
        key: "name",
        label: "Выживший",
        render: (r) =>
          `<span class="charbadge"><img data-fallback src="${esc(playerImg(r, "survivor") || "")}" alt="">` +
          `<span class="link" data-survivor="${esc(r.id)}" data-surv-side="enemy">${esc(r.name)}</span></span>`
      },
      {
        key: "matches",
        label: "Встречи",
        num: true,
        tip: TIP_SURVIVOR_MATCHES,
        render: (r) =>
          `<span class="killer-meet"><span class="bar"><i style="width:${
            maxMatches ? Math.round((r.matches / maxMatches) * 100) : 0
          }%"></i></span><span class="n">${countEntityLink("survivor", r.id, r.matches, { side: "enemy" })}</span></span>`
      },
      { key: "rate", label: "Их побег", num: true, render: (r) => pct(r.escapes, r.matches) },
      { key: "deaths", label: "Смерти", num: true, render: (r) => `<span class="stat-loss">${num(r.deaths)}</span>` },
      { key: "avgDur", label: "Ср. время", num: true, render: (r) => dur(r.avgDur) }
    ],
    visible,
    state.sort.survivorsFaced,
    render
  );

  $("survivorsFacedMore").innerHTML =
    (base < rows.length && !state.expanded.survivorsFaced ? moreRowsButton("survivorsFaced") : "") +
    spoilerButton(rows.length, visible.length, "survivorsFaced", base);
}

function renderMapTable(list) {
  const map = new Map();

  for (const m of list) {
    const key = m.mapId || m.mapName;
    const row = map.get(key) || {
      id: key,
      name: mapTitle(m.mapName),
      matches: 0,
      survivorMatches: 0,
      escapes: 0,
      draws: 0,
      duration: 0,
      keys: []
    };
    row.matches += 1;
    row.keys.push(m.key);
    row.duration += m.duration;
    if (m.role === "survivor") {
      row.survivorMatches += 1;
      row.escapes += isEscape(m) ? 1 : 0;
      row.draws += isDraw(m) ? 1 : 0;
    }
    map.set(key, row);
  }

  const rows = [...map.values()].map((r) => ({
    ...r,
    decided: r.survivorMatches - r.draws,
    avgDur: r.matches ? r.duration / r.matches : 0,
    __attr: `data-map="${esc(r.id)}"`
  }));
  const rated = ratingRows(rows, (r) => r.decided, (r) => r.escapes);

  const el = $("mapTable");
  if (!rated.length) {
    el.innerHTML = '<div class="empty">Нет данных.</div>';
    $("mapMore").innerHTML = "";
    return;
  }

  const wasOpen = !!el.querySelector(".preview-fold")?.open;
  const topRows = rated
    .slice()
    .sort((a, b) => b.matches - a.matches)
    .slice(0, 5);
  const cards = previewCards(topRows, {
    attr: (r) => `data-map="${esc(r.id)}"`,
    img: (r) => mapArt(r.id),
    name: (r) => r.name,
    sub: (r) =>
      cardStats(r, {
        wins: r.escapes,
        total: r.decided,
        rating: r.rating,
        noRatingFallback: true
      }).text,
    subHtml: (r) =>
      cardStats(r, {
        wins: r.escapes,
        total: r.decided,
        rating: r.rating,
        noRatingFallback: true
      }).html
  });

  const total = rated.length;
  const label = total > 5 ? `Показать все (${num(total)})` : "Подробнее";

  el.innerHTML =
    cards +
    `<details class="preview-fold"${wasOpen ? " open" : ""}>` +
    `<summary class="more-btn"><span class="more-label">${label}</span><i class="more-chev"></i></summary>` +
    `<div id="homeMapTable"></div>` +
    `</details>`;

  table(
    $("homeMapTable"),
    [
      {
        key: "name",
        label: "Карта",
        render: (r) => mapCell(r.name, mapArt(r.id), r.id)
      },
      {
        key: "matches",
        label: "Матчи",
        num: true,
        render: (r) => withDraws(countEntityLink("map", r.id, r.matches), r.draws)
      },
      {
        key: "survivorEscapeRate",
        label: "Побег",
        num: true,
        render: (r) => (r.decided ? pct(r.escapes, r.decided) : "—")
      },
      ratingColumn(),
      { key: "avgDur", label: "Ср. время", num: true, render: (r) => dur(r.avgDur) }
    ],
    rated,
    state.sort.maps,
    () => renderMapTable(list)
  );

  $("mapMore").innerHTML = "";
  fixImages(el);
}

function renderSurvivorTable(list) {
  const surv = list.filter((m) => m.role === "survivor");
  const map = new Map();

  for (const m of surv) {
    const key = (m.me && (m.me.id || m.me.name)) || "?";
    const row = map.get(key) || {
      id: (m.me && m.me.id) || key,
      name: (m.me && m.me.name) || "—",
      img: (m.me && m.me.img) || null,
      matches: 0,
      escapes: 0,
      draws: 0,
      score: 0,
      keys: []
    };
    row.matches += 1;
    row.escapes += isEscape(m) ? 1 : 0;
    row.draws += isDraw(m) ? 1 : 0;
    row.score += (m.me && m.me.score) || 0;
    row.keys.push(m.key);
    map.set(key, row);
  }

  const rows = [...map.values()].map((r) => {
    const decided = r.matches - r.draws;
    return {
      ...r,
      decided,
      deaths: r.matches - r.escapes - r.draws,
      rate: decided ? r.escapes / decided : 0,
      rating: ratingValue(r.escapes, decided),
      avgScore: r.matches ? r.score / r.matches : 0,
      __attr: `data-survivor="${esc(r.id)}" data-surv-side="me"`
    };
  });

  const ranked = rows.slice().sort((a, b) => b.rate - a.rate);
  const note = $("survivorNote");
  if (note) {
    if (ranked.length >= 2) {
      const best = ranked[0];
      const worst = ranked[ranked.length - 1];
      note.textContent =
        `Лучший: ${best.name} — ${pct(best.escapes, best.decided)} · ` +
        `Худший: ${worst.name} — ${pct(worst.escapes, worst.decided)}`;
    } else if (ranked.length === 1) {
      const best = ranked[0];
      note.textContent = `Лучший: ${best.name} — ${pct(best.escapes, best.decided)}`;
    } else {
      note.textContent = "";
    }
  }

  const topRows = rows
    .slice()
    .sort((a, b) => b.matches - a.matches)
    .slice(0, 3);

  const cards = previewCards(topRows, {
    attr: (r) => `data-survivor="${esc(r.id)}" data-surv-side="me"`,
    img: (r) => playerImg(r, "survivor"),
    name: (r) => r.name,
    sub: (r) => cardStats(r, { wins: r.escapes, total: r.decided, noRating: true }).text,
    subHtml: (r) => cardStats(r, { wins: r.escapes, total: r.decided, noRating: true }).html,
    title: (r) =>
      `${r.name} — всего ${num(r.matches)}, выжил ${num(r.escapes)}, ` +
      `умер ${num(r.deaths)}, ничьих ${num(r.draws)}, побег ${pct(r.escapes, r.decided)}, ` +
      `рейтинг ${ratingText(r.rating)}`
  });

  const limit = Math.min(PAIR_ROWS, rows.length);
  const host = $("survivorTable");
  host.innerHTML =
    cards +
    `<div id="survivorStats"></div>` +
    `<div id="survivorMore" class="more-wrap"></div>`;

  const columns = [
    {
      key: "name",
      label: "Выживший",
      render: (r) =>
        `<span class="charbadge"><img data-fallback src="${esc(playerImg(r, "survivor") || "")}" alt="">` +
        `<span class="link" data-survivor="${esc(r.id)}" data-surv-side="me">${esc(r.name)}</span></span>`
    },
    {
      key: "matches",
      label: "Всего",
      num: true,
      tip: TIP_MY_MATCHES,
      render: (r) => withDraws(countEntityLink("survivor", r.id, r.matches, { side: "me" }), r.draws)
    },
    { key: "escapes", label: "Выжил", num: true, render: (r) => `<span class="stat-win">${num(r.escapes)}</span>` },
    { key: "deaths", label: "Умер", num: true, render: (r) => `<span class="stat-loss">${num(r.deaths)}</span>` },
    { key: "rate", label: "Побег", num: true, render: (r) => pct(r.escapes, r.decided) },
    ratingColumn()
  ];

  const paint = (n) => {
    const sorted = sortRows(rows, state.sort.survivors);
    /* Добор показывает столько строк, сколько помещается, вплоть до всех:
       если место есть, блок не должен держать строки под спойлером. */
    const visible = state.expanded.survivors
      ? sorted
      : sorted.slice(0, state.folded.survivors ? PAIR_ROWS : n);
    table($("survivorStats"), columns, visible, state.sort.survivors, render);
    $("survivorMore").innerHTML = spoilerButton(rows.length, visible.length, "survivors", PAIR_ROWS);
  };

  paint(limit);
  if (!state.expanded.survivors && !state.folded.survivors) {
    registerPreviewFill($("secSurvivors"), $("survivorStats"), $("survivorMore"), rows.length, limit, paint);
  }

  fixImages(host);
}

function renderTeammates(list) {
  const surv = list.filter((m) => m.role === "survivor");
  const tableEl = $("teammatesTable");
  const noteEl = $("teamNote");
  setMatchCount("teammatesMatchesCount", surv.length);

  if (!surv.length) {
    noteEl.textContent = "";
    tableEl.innerHTML = '<div class="empty">Нет матчей за выжившего.</div>';
    $("teammatesMore").innerHTML = "";
    return;
  }

  let slots = 0;
  let escapedCount = 0;
  const died = [];
  const ran = [];
  const map = new Map();

  for (const m of surv) {
    const team = Array.isArray(m.teammates) ? m.teammates : [];
    const deathCounted = new Set();
    let count = 0;

    for (const t of team) {
      if (!t || !t.name) continue;
      slots += 1;
      if (escaped(t)) count += 1;

      const key = t.id || t.name;
      const row = map.get(key) || {
        id: key,
        name: t.name,
        img: t.img || null,
        matches: 0,
        escapes: 0,
        draws: 0,
        myDraws: 0,
        myDeaths: 0,
        duration: 0,
        keys: []
      };
      row.matches += 1;
      if (escaped(t)) row.escapes += 1;
      if (isDrawFor(t)) row.draws += 1;
      if (isDraw(m)) row.myDraws += 1;
      if (!isEscape(m) && !isDraw(m) && !deathCounted.has(key)) {
        row.myDeaths += 1;
        deathCounted.add(key);
      }
      row.duration += Number(m.duration) || 0;
      row.keys.push(m.key);
      map.set(key, row);
    }

    escapedCount += count;
    if (isEscape(m)) ran.push(count);
    else if (!isDraw(m)) died.push(count);
  }

  const avgDied = died.length ? fmtNum(avg(died, (v) => v), 2) : "—";
  const avgRan = ran.length ? fmtNum(avg(ran, (v) => v), 2) : "—";

  noteEl.innerHTML =
    `Тиммейтов: <b>${num(slots)}</b> · выжило <b>${num(escapedCount)}</b> (${pct(escapedCount, slots)})<br>` +
    `Выживает за матч: <b>${fmtNum(escapedCount / surv.length, 2)}</b> из ${(slots / surv.length).toFixed(0)} · ` +
    `если я умер: <b>${avgDied}</b> · если сбежал: <b>${avgRan}</b>`;

  const rows = [...map.values()].map((r) => {
    const decided = r.matches - r.draws;
    const myDecided = r.matches - r.myDraws;
    return {
      ...r,
      decided,
      myDecided,
      rate: decided ? r.escapes / decided : 0,
      myDeathRate: myDecided ? r.myDeaths / myDecided : 0,
      rating: ratingValue(r.escapes, decided),
      avgDur: r.matches ? r.duration / r.matches : 0,
      __attr: `data-survivor="${esc(r.id)}" data-surv-side="mate"`
    };
  });

  const base = homeRows() + (state.more.teammates || 0) * homeStep();
  const sorted = sortRows(rows, state.sort.teammates);
  const visible = state.expanded.teammates ? sorted : sorted.slice(0, base);
  const maxMatches = rows.reduce((a, r) => Math.max(a, r.matches), 0);

  table(
    tableEl,
    [
      {
        key: "name",
        label: "Выживший",
        w: 18,
        render: (r) =>
          `<span class="charbadge"><img data-fallback src="${esc(playerImg(r, "survivor") || "")}" alt="">` +
          `<span class="link" data-survivor="${esc(r.id)}" data-surv-side="mate">${esc(r.name)}</span></span>`
      },
      {
        key: "matches",
        label: "Встречи",
        num: true,
        tip: TIP_TEAMMATE_MATCHES,
        w: 32,
        render: (r) =>
          `<span class="killer-meet"><span class="bar"><i style="width:${
            maxMatches ? Math.round((r.matches / maxMatches) * 100) : 0
          }%"></i></span><span class="n">${withDraws(
            countEntityLink("survivor", r.id, r.matches, { side: "mate" }),
            r.draws
          )}</span></span>`
      },
      { key: "rate", label: "Их побег", num: true, w: 12, render: (r) => statWithIcon(pct(r.escapes, r.decided), "VE_Escaped", "Побег") },
      { key: "myDeaths", label: "Мои смерти", num: true, w: 12, tip: "Матчи, где этот тиммейт был с тобой, а ты умер.", render: (r) => `<span class="stat-loss">${num(r.myDeaths)}</span>` },
      { key: "myDeathRate", label: "%", num: true, w: 8, tip: TIP_MY_DEATHS, render: (r) => statWithIcon(pct(r.myDeaths, r.myDecided), "VE_Sacrificed", "Смерть") },
      { ...ratingColumn(TIP_RATING_ESCAPES), w: 10 },
      { key: "avgDur", label: "Ср. время", num: true, w: 8, render: (r) => dur(r.avgDur) }
    ],
    visible,
    state.sort.teammates,
    render
  );

  $("teammatesMore").innerHTML =
    (base < rows.length && !state.expanded.teammates ? moreRowsButton("teammates") : "") +
    spoilerButton(rows.length, visible.length, "teammates", base);
}

/* ------------------------------- my killers ------------------------------ */

function myKillerRows(list) {
  const map = new Map();

  for (const m of list) {
    if (m.role !== "killer") continue;
    const key = (m.me && (m.me.id || m.me.name)) || "?";
    const row = map.get(key) || {
      id: (m.me && m.me.id) || key,
      name: (m.me && m.me.name) || "—",
      img: (m.me && m.me.img) || null,
      matches: 0,
      kills: 0,
      escapes: 0,
      strong: 0,
      keys: []
    };

    row.matches += 1;
    row.kills += killsOf(m);
    row.strong += isStrongMatch(m) ? 1 : 0;
    row.keys.push(m.key);

    const survivorCount = Number(m.survivorCount) || (m.teammates || []).length;
    row.escapes += Math.max(0, survivorCount - killsOf(m));

    map.set(key, row);
  }

  return [...map.values()].map((r) => ({
    ...r,
    avgKills: r.matches ? r.kills / r.matches : 0,
    rating: ratingValue(r.strong, r.matches),
    __attr: `data-killer="${esc(r.id)}" data-killer-side="all"`
  }));
}

function myKillerNote(rows) {
  const ranked = rows.slice().sort((a, b) => b.avgKills - a.avgKills);

  if (ranked.length >= 2) {
    const best = ranked[0];
    const worst = ranked[ranked.length - 1];
    return `Лучший: ${best.name} — ${fmtAvg(best.avgKills)} · ` +
      `Худший: ${worst.name} — ${fmtAvg(worst.avgKills)} убийств/матч`;
  }

  if (ranked.length === 1) {
    const best = ranked[0];
    return `Лучший: ${best.name} — ${fmtAvg(best.avgKills)} убийств/матч`;
  }

  return "";
}

function renderMyKillers(list) {
  const host = $("myKillers");
  if (!host) return;

  const rows = myKillerRows(list);
  if (!rows.length) {
    host.innerHTML = '<div class="empty">Нет матчей за убийцу.</div>';
    return;
  }

  const top = rows
    .slice()
    .sort((a, b) => b.matches - a.matches || b.kills - a.kills)
    .slice(0, 3);

  const cards = previewCards(top, {
    attr: (r) => `data-killer="${esc(r.id)}" data-killer-side="all"`,
    img: (r) => playerImg(r, "killer"),
    name: (r) => r.name,
    sub: (r) => cardStats(r, { kills: r.avgKills, noRating: true }).text,
    subHtml: (r) => cardStats(r, { kills: r.avgKills, noRating: true }).html,
    title: (r) =>
      `${r.name} — всего ${num(r.matches)}, убил ${num(r.kills)}, ` +
      `сбежали ${num(r.escapes)}, в среднем ${fmtAvg(r.avgKills)} убийств`
  });

  const columns = [
    {
      key: "name",
      label: "Убийца",
      render: (r) =>
        `<span class="charbadge"><img data-fallback src="${esc(playerImg(r, "killer") || "")}" alt="">` +
        `<span class="link" data-killer="${esc(r.id)}" data-killer-side="all">${esc(r.name)}</span></span>`
    },
    {
      key: "matches",
      label: "Всего",
      num: true,
      w: 14,
      tip: TIP_MY_MATCHES,
      render: (r) => countEntityLink("killer", r.id, r.matches, { side: "all" })
    },
    { key: "kills", label: "Убил", num: true, w: 10, render: (r) => `<span class="stat-win">${num(r.kills)}</span>` },
    { key: "escapes", label: "Сбежали", num: true, w: 14, render: (r) => `<span class="stat-loss">${num(r.escapes)}</span>` },
    { key: "avgKills", label: "Ср. убийств", num: true, w: 18, render: (r) => fmtAvg(r.avgKills) },
    { ...ratingColumn("От 0 до 10. Доля побед (3+ убийства) с поправкой на число матчей."), w: 14 }
  ];

  host.innerHTML =
    `<div class="muted my-killer-note">${esc(myKillerNote(rows))}</div>` +
    cards +
    `<div id="homeMyKillerTable"></div>` +
    `<div id="myKillersMore" class="more-wrap"></div>`;

  const limit = Math.min(PAIR_ROWS, rows.length);

  const paint = (n) => {
    const sorted = sortRows(rows, state.sort.myKillers);
    const visible = state.expanded.myKillers
      ? sorted
      : sorted.slice(0, state.folded.myKillers ? PAIR_ROWS : n);
    table($("homeMyKillerTable"), columns, visible, state.sort.myKillers, render);
    $("myKillersMore").innerHTML = spoilerButton(rows.length, visible.length, "myKillers", PAIR_ROWS);
  };

  paint(limit);
  if (!state.expanded.myKillers && !state.folded.myKillers) {
    registerPreviewFill(
      $("secMyKillers"),
      $("homeMyKillerTable"),
      $("myKillersMore"),
      rows.length,
      limit,
      paint
    );
  }

  fixImages(host);
}

/* ==========================================================================
   Лоадауты: перки, предметы, аддоны, частоты.
   Собирается в dashboard.js скриптом dev/build.js. Не редактировать бандл.
   ========================================================================== */
/* --------------------------------- perks --------------------------------- */

function collectLoadout(list, pick, field, opts = {}) {
  const map = new Map();

  for (const m of list) {
    /* list может содержать и матчи, и записи вида { m, loadout } (страницы
       сущностей). Ключ матча берём из того или другого, иначе ссылки на
       матчи получают пустой data-match-list. */
    const matchKey = m.key || (m.m && m.m.key);
    const players = (pick(m) || []).filter(Boolean);
    if (!players.length) continue;

    const seen = new Map();

    for (const p of players) {
      const l = (p && p.loadout) || {};
      const entries =
        field === "item" ? (l.item ? [l.item] : []) :
        field === "addons" ? (l.addons || []) :
        field === "offering" ? (l.offering ? [l.offering] : []) :
        (l.perks || []);

      for (const x of entries) {
        const key = idOf(x);
        if (!key) continue;
        const name = field === "perks" ? perkName(key, x.name) : (x.name || key);
        const item = seen.get(key) || { name, img: x.img || null, escaped: false, draw: false };
        if (!item.escaped && opts.escaped && opts.escaped(p, m)) item.escaped = true;
        if (!item.draw && opts.draw && opts.draw(p, m)) item.draw = true;
        seen.set(key, item);
      }
    }

    for (const [key, item] of seen) {
      const row = map.get(key) || { key, name: item.name, img: item.img, matches: 0, escapes: 0, draws: 0, keys: [], winKeys: [] };
      row.matches += 1;
      if (item.escaped) {
        row.escapes += 1;
        row.winKeys.push(matchKey);
      }
      if (item.draw) row.draws += 1;
      if (!row.img && item.img) row.img = item.img;
      row.keys.push(matchKey);
      map.set(key, row);
    }
  }

  return [...map.values()].map((r) => ({ ...r, decided: r.matches - r.draws }));
}

function byMatches(a, b) {
  return b.matches - a.matches;
}

function collectItemCombos(list, pick, opts = {}) {
  const map = new Map();

  for (const m of list) {
    const matchKey = m.key || (m.m && m.m.key);
    const seen = new Map();

    for (const p of pick(m) || []) {
      const l = (p && p.loadout) || {};
      if (!l.item) continue;

      const addons = (l.addons || []).filter(Boolean);
      /* «Комбинация» — это предмет вместе с аддонами. Предмет без аддонов
         (например, лимитированный Канделябр) относится только к списку
         предметов, а не к комбинациям. */
      if (!addons.length) continue;

      const key = [idOf(l.item), ...addons.map(idOf).sort()].join("|");
      const row = seen.get(key) || { key, item: l.item, addons, escaped: false, draw: false };
      if (!row.escaped && opts.escaped && opts.escaped(p, m)) row.escaped = true;
      if (!row.draw && opts.draw && opts.draw(p, m)) row.draw = true;
      seen.set(key, row);
    }

    for (const [key, row] of seen) {
      const stat = map.get(key) || { ...row, matches: 0, escapes: 0, draws: 0, keys: [], winKeys: [] };
      stat.matches += 1;
      if (row.escaped) {
        stat.escapes += 1;
        stat.winKeys.push(matchKey);
      }
      if (row.draw) stat.draws += 1;
      stat.keys.push(matchKey);
      map.set(key, stat);
    }
  }

  return [...map.values()].map((r) => ({ ...r, decided: r.matches - r.draws }));
}

function loadoutFrequency(list, pick) {
  const freq = { perks: new Map(), addons: new Map(), items: new Map(), offerings: new Map(), total: 0, label: "" };

  for (const m of list) {
    const players = (pick(m) || []).filter((p) => p && p.loadout);
    if (!players.length) continue;
    freq.total += 1;

    const seen = { perks: new Set(), addons: new Set(), items: new Set(), offerings: new Set() };

    for (const p of players) {
      const l = p.loadout;
      for (const x of l.perks || []) seen.perks.add(idOf(x));
      for (const x of l.addons || []) seen.addons.add(idOf(x));
      if (l.item) seen.items.add(idOf(l.item));
      if (l.offering) seen.offerings.add(idOf(l.offering));
    }

    for (const key of Object.keys(seen)) {
      for (const id of seen[key]) freq[key].set(id, (freq[key].get(id) || 0) + 1);
    }
  }

  return freq;
}

function loadoutIcon(entry, kind, source, total, who, side, diamond) {
  const key = entry.key;
  const src = assetFor(kind === "perk" ? "perk" : kind, key, entry.img);
  const tip = `${entry.name}${total ? `\nв ${pct(entry.matches, total)} матчей (${entry.matches}/${total})` : ""}`;

  if (kind !== "perk" || !source) {
    return `<img class="loadicon" data-fallback src="${esc(src)}" data-tip="${esc(tip)}" alt="">`;
  }

  const cls = diamond ? "perklink perk" : "perklink";
  const img = diamond ? `<img data-fallback src="${esc(src)}" alt="">` : `<img class="tableicon" data-fallback src="${esc(src)}" alt="">`;

  return `<span class="${cls}" data-perk="${esc(key)}" data-perk-src="${esc(source)}"` +
    `${who ? ` data-perk-who="${esc(who)}"` : ""}${side ? ` data-perk-side="${esc(side)}"` : ""}` +
    ` data-tip="${esc(tip)}">${img}</span>`;
}

function itemLabel(row, total, source) {
  const attrs = `data-item="${esc(row.key)}"${source ? ` data-item-src="${esc(source)}"` : ""}`;
  /* Та же обёртка, что у «предмет + аддоны»: одна флекс-строка иконки и
     названия. Иначе одиночный предмет рисуется инлайновой картинкой и строка
     выходит на 1 px ниже соседней combo-таблицы. */
  const icon = `<span class="link" ${attrs}>${loadoutIcon(row, "item", source, total)}</span>`;
  return `<span class="combo"><span class="icons">${icon}</span>` +
    `<span class="link" ${attrs}>${esc(row.name)}</span></span>`;
}

function comboLabel(row, total, source, linkAttr) {
  const icon = (entry, kind) => {
    const key = idOf(entry);
    const src = assetFor(kind, key, entry.img);
    const tip = `${entry.name || key}\nв ${pct(row.matches, total)} матчей (${row.matches}/${total})`;
    return `<img class="loadicon" data-fallback src="${esc(src)}" data-tip="${esc(tip)}" alt="${esc(entry.name || key)}">`;
  };

  const names = [row.item.name, ...row.addons.map((a) => a.name)].filter(Boolean).join(" + ");
  const addons = row.addons.length
    ? '<span class="plus">+</span>' + row.addons.map((a) => icon(a, "addon")).join('<span class="plus">+</span>')
    : "";

  const itemKey = idOf(row.item);
  const attrs = linkAttr || (`data-item="${esc(itemKey)}" data-item-combo="${esc(row.key)}"` +
    `${source ? ` data-item-src="${esc(source)}"` : ""}`);
  const itemIcon = `<span class="link" ${attrs} data-tip="${esc(names)}">${icon(row.item, "item")}</span>`;
  const link = `<span class="link" ${attrs} data-tip="${esc(names)}">${esc(row.item.name || itemKey)}</span>`;

  return `<span class="combo"><span class="icons">${itemIcon}${addons}</span>${link}</span>`;
}

function renderPerkBlock(key, rows, opts) {
  const el = $(key);
  const moreEl = $(`${key}More`);
  if (!el || !moreEl) return;

  const sort = state.sort[key];
  const expanded = state.expanded[key];
  const limit = opts.limit || PREVIEW_ROWS;
  const rated = ratingRows(rows, (r) => r.decided, (r) => r.escapes);
  const sorted = sortRows(rated, sort);
  const listCtx =
    opts.source === "myKiller" ? { role: "killer", side: "me" } :
    opts.source === "killer" ? { role: "killer" } :
    opts.source === "mate" ? { role: "survivor", side: "mate" } :
    opts.source === "enemy" ? { role: "survivor", side: "enemy" } :
    null;

  const paint = (n) => {
    const visible = state.expanded[key]
      ? sorted
      : sorted.slice(0, state.folded[key] ? limit : n);

    table(
      el,
      [
        {
          key: "name",
          label: opts.nameLabel,
          tip: opts.nameTip,
          render: (r) =>
            opts.renderName
              ? opts.renderName(r, opts)
              : loadoutIcon(r, r.kind || opts.kind || "perk", opts.source, opts.total, opts.who, opts.side, true) +
                esc(r.name)
        },
        {
          key: "matches",
          label: "Матчи",
          num: true,
          render: (r) =>
            matchCountLink(
              r,
              r.name,
              opts.nameLabel || "Перки",
              listCtx && r.winKeys ? { ...listCtx, wins: r.winKeys } : listCtx
            )
        },
        { key: "escapeRate", label: opts.escapeLabel, num: true, render: (r) => pct(r.escapes, r.decided) },
        ratingColumn()
      ],
      visible,
      sort,
      render
    );

    moreEl.innerHTML = spoilerButton(rows.length, visible.length, key, limit);
  };

  paint(limit);
  /* Раскрытый или вручную свёрнутый блок не добирает строки: иначе кнопка
     «Свернуть» исчезает, а свёрнутый блок тут же раскрывается обратно. */
  if (!state.expanded[key] && !state.folded[key]) {
    registerPreviewFill(el.closest(".perk-block"), el, moreEl, rows.length, limit, paint);
  }
}

function renderPerks(list) {
  const role = state.filters.role;
  const survivorMatches = list.filter((m) => m.role === "survivor");
  const killerMatches = list.filter((m) => m.role === "killer");

  /* «Перки моих выживших» видны и в роли убийцы: это тот же блок, что
     «Мои перки за выжившего», поэтому данные берём из матчей за выжившего
     в текущем периоде и режиме, не глядя на роль и фильтр убийцы. */
  const minePool =
    role === "killer"
      ? filtered({ stats: true, withDraws: true, ignoreRole: true, ignoreKiller: true }).filter(
          (m) => m.role === "survivor"
        )
      : survivorMatches;

  const mine = collectLoadout(minePool, (m) => [m.me], "perks", {
    escaped: (p) => escaped(p),
    draw: (p, m) => isDraw(m)
  });

  const mates = collectLoadout(survivorMatches, (m) => m.teammates, "perks", {
    escaped: (p) => escaped(p),
    draw: (p) => isDrawFor(p)
  });

  const killers = collectLoadout(survivorMatches, (m) => killerList(m), "perks", {
    escaped: (p, m) => isEscape(m),
    draw: (p, m) => isDraw(m)
  });

  const myKiller = collectLoadout(killerMatches, (m) => [m.me], "perks", {
    escaped: (p, m) => isStrongMatch(m)
  });

  /* Перки выживших против меня: матчи за убийцу, выжившие в команде. */
  const faced = collectLoadout(killerMatches, (m) => m.teammates || [], "perks", {
    escaped: (p) => escaped(p),
    draw: (p) => isDrawFor(p)
  });

  const teamPick = (m) => m.teammates || [];
  const enemyPick = (m) => m.teammates;

  const itemsMine = collectItemCombos(survivorMatches, (m) => [m.me], {
    escaped: (p) => escaped(p),
    draw: (p, m) => isDraw(m)
  });
  const itemsMineOnly = collectLoadout(survivorMatches, (m) => [m.me], "item", {
    escaped: (p) => escaped(p),
    draw: (p, m) => isDraw(m)
  });

  const itemsTeam = collectItemCombos(survivorMatches, teamPick, {
    escaped: (p) => escaped(p),
    draw: (p) => isDrawFor(p)
  });
  const itemsTeamOnly = collectLoadout(survivorMatches, teamPick, "item", {
    escaped: (p) => escaped(p),
    draw: (p) => isDrawFor(p)
  });

  const itemsEnemy = collectItemCombos(killerMatches, enemyPick, {
    escaped: (p) => escaped(p),
    draw: (p) => isDrawFor(p)
  });
  const itemsEnemyOnly = collectLoadout(killerMatches, enemyPick, "item", {
    escaped: (p) => escaped(p),
    draw: (p) => isDrawFor(p)
  });

  renderPerkBlock("perkMine", mine, {
    nameLabel: "Перк",
    escapeLabel: "Мой побег",
    source: "me",
    total: minePool.length
  });

  renderPerkBlock("perkMate", role === "killer" ? faced : mates, {
    nameLabel: "Перк",
    escapeLabel: "Их побег",
    source: role === "killer" ? "enemy" : "mate",
    total: role === "killer" ? killerMatches.length : survivorMatches.length
  });

  renderPerkBlock("perkKiller", killers, {
    nameLabel: "Перк",
    escapeLabel: "Мой побег",
    source: "killer",
    total: survivorMatches.length
  });

  renderPerkBlock("perkMyKiller", myKiller, {
    nameLabel: "Перк",
    escapeLabel: "Победы",
    source: "myKiller",
    total: killerMatches.length
  });

  renderPerkBlock("itemsMine", itemsMine, {
    nameLabel: "Предмет и аддоны",
    escapeLabel: "Мой побег",
    source: "mine",
    total: survivorMatches.length,
    renderName: (r, o) => comboLabel(r, o.total, o.source)
  });
  renderPerkBlock("itemsMineOnly", itemsMineOnly, {
    nameLabel: "Предмет",
    escapeLabel: "Мой побег",
    source: "mine",
    total: survivorMatches.length,
    kind: "item",
    renderName: (r, o) => itemLabel(r, o.total, o.source)
  });

  renderPerkBlock("itemsTeam", itemsTeam, {
    nameLabel: "Предмет и аддоны",
    escapeLabel: "Их побег",
    source: "mate",
    total: survivorMatches.length,
    renderName: (r, o) => comboLabel(r, o.total, o.source)
  });
  renderPerkBlock("itemsTeamOnly", itemsTeamOnly, {
    nameLabel: "Предмет",
    escapeLabel: "Их побег",
    source: "mate",
    total: survivorMatches.length,
    kind: "item",
    renderName: (r, o) => itemLabel(r, o.total, o.source)
  });

  renderPerkBlock("itemsEnemy", itemsEnemy, {
    nameLabel: "Предмет и аддоны",
    escapeLabel: "Их побег",
    source: "enemy",
    total: killerMatches.length,
    renderName: (r, o) => comboLabel(r, o.total, o.source)
  });
  renderPerkBlock("itemsEnemyOnly", itemsEnemyOnly, {
    nameLabel: "Предмет",
    escapeLabel: "Их побег",
    source: "enemy",
    total: killerMatches.length,
    kind: "item",
    renderName: (r, o) => itemLabel(r, o.total, o.source)
  });
}

/* ==========================================================================
   Активность: календарь матчей.
   Собирается в dashboard.js скриптом dev/build.js. Не редактировать бандл.
   ========================================================================== */
/* -------------------------------- timeline ------------------------------- */

function renderTimeline(list) {
  const el = $("timeline");
  const box = el.querySelector(".timeline-scroll") || el;
  el.classList.remove("is-open");
  const days = new Map();

  for (const m of list) {
    const key = dayKey(m.start);
    const row = days.get(key) || { key, matches: 0, survivor: 0, escapes: 0, strong: 0, won: 0, draws: 0, duration: 0, marks: [] };
    row.matches += 1;
    row.duration += m.duration;
    if (m.role === "survivor") {
      row.survivor += 1;
      row.escapes += isEscape(m) ? 1 : 0;
    } else if (isStrongMatch(m)) {
      row.strong += 1;
    }
    const won = matchWon(m);
    const draw = isDraw(m);
    if (won) row.won += 1;
    if (draw) row.draws += 1;
    row.marks.push(`${draw ? "mid" : won ? "win" : "loss"}${m.role === "killer" ? " killer" : ""}`);
    days.set(key, row);
  }

  const keys = [...days.keys()].sort();
  const today = dayFromKey(dayKey(Date.now() / 1000));
  const f = state.filters;
  el.classList.toggle("is-all-time", !f.from && !f.to && !Number(f.days));

  /* Для выбранного периода показываем все его дни, даже пустые. Для
     «всё время» оставляем обзорное окно до 45 дней. */
  let start;
  let end;
  if (f.from || f.to) {
    start = f.from ? dayFromKey(f.from) : keys.length ? dayFromKey(keys[0]) : today;
    end = f.to ? dayFromKey(f.to) : today;
  } else if (Number(f.days) > 0) {
    end = today;
    start = new Date(end);
    start.setDate(start.getDate() - (Number(f.days) - 1));
  } else {
    if (!keys.length) {
      box.innerHTML = '<div class="empty">Нет данных.</div>';
      return;
    }
    const last = dayFromKey(keys[keys.length - 1]);
    const first = dayFromKey(keys[0]);
    const span = Math.min(45, Math.round((last - first) / 86400000) + 1);
    start = new Date(last);
    start.setDate(start.getDate() - (span - 1));
    end = last;
  }

  if (end < start) [start, end] = [end, start];

  const rows = [];
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const key = dayKeyFromDate(d);
    rows.push(days.get(key) || {
      key,
      matches: 0,
      survivor: 0,
      escapes: 0,
      strong: 0,
      won: 0,
      draws: 0,
      duration: 0
    });
  }

  const max = Math.max(...rows.map((r) => r.matches));
  /* Целые толщина и зазор: дробный gap браузер округляет по-разному,
     из-за чего расстояния между полосами скачут. */
  const stripeH = max > 0 ? Math.max(1, Math.min(2, Math.floor(128 / max) - 1)) : 2;
  const stripeGap = 1;
  /* Равномерное растяжение до полной высоты: шаг остаётся одинаковым у всех
     полос, а не округляется по отдельности. */
  const stripeK = max > 0 ? 128 / (stripeH * max + stripeGap * (max - 1)) : 1;
  const dense = rows.length > 30;

  box.innerHTML = `<div class="timeline${dense ? " dense" : ""}">${rows
    .map((r, i) => {
      const h = r.matches ? Math.max(2, Math.round((r.matches / max) * 100)) : 0;
      const good = r.matches - r.draws ? r.won / (r.matches - r.draws) >= 0.5 : false;
      const killer = r.matches - r.survivor;
      const lost = r.matches - r.won - r.draws;
      const tip = r.matches
        ? `${dayLabel(r.key)}\n` +
          `Матчей: ${r.matches}\n` +
          `За выжившего: ${r.survivor}\n` +
          `За убийцу: ${killer}${killer ? ` (${pct(killer, r.matches)})` : ""}\n` +
          `Итог: ${r.won}–${lost}${r.draws ? ` · ничьих ${r.draws}` : ""}\n` +
          (r.survivor
            ? `Побег: ${pct(r.escapes, r.survivor - r.draws)} (${r.escapes}/${r.survivor - r.draws})\n`
            : "") +
          (r.strong ? `Матчей с 3+ убийствами: ${r.strong} из ${killer}\n` : "") +
          `Ср. время: ${dur(r.duration / r.matches)}`
        : `${dayLabel(r.key)}\nНет матчей`;
      const bars = r.matches
        ? `<span class="stack" style="height:${h}%">` +
          (killer ? `<i class="killer${good ? " good" : ""}" style="flex:${killer}"></i>` : "") +
          (r.survivor ? `<i class="survivor${good ? " good" : ""}" style="flex:${r.survivor}"></i>` : "") +
          `</span>`
        : `<i class="zero"></i>`;
      /* Альтернативный вид: каждый матч — своя горизонтальная полоса.
         Победы снизу, поражения сверху; матчи за убийцу — штриховкой. */
      const rank = { loss: 0, mid: 1, win: 2 };
      const marks = (r.marks || [])
        .slice()
        .sort((a, b) => rank[a.split(" ")[0]] - rank[b.split(" ")[0]]);
      const stripes = r.matches
        ? `<span class="stripes" style="--stripe-h:${stripeH}px;--stripe-gap:${stripeGap}px;--stripe-k:${stripeK}">` +
          `<span class="stripes-inner">` +
          marks.map((c) => `<i class="${c}"></i>`).join("") +
          `</span></span>`
        : "";
      const [, mm, dd] = r.key.split("-").map(Number);
      const monthChanged = i === 0 || rows[i - 1].key.slice(5, 7) !== r.key.slice(5, 7);
      const label = dense
        ? `<b>${dd}</b><span>${monthChanged ? MONTHS_SHORT[mm - 1] : ""}</span>`
        : esc(dayShort(r.key));
      return `<div class="day${r.matches ? "" : " is-empty"}"${r.matches ? ` data-day="${esc(r.key)}"` : ""} data-tip="${esc(tip)}">
        <div class="bars">${bars}${stripes}</div>
        <div class="lbl">${label}</div>
      </div>`;
    })
    .join("")}</div>`;

  syncTimelineClip(el);
}

/* Переполнение блока по ширине: последний (актуальный) день держим у
   правого края, слева прячем скроллбар и показываем кнопку «N дн. скрыто».
   Клик по ней (22-bind.js) только включает прокрутку — без перемотки. */
function syncTimelineClip(wrap) {
  if (!wrap) return;
  const box = wrap.querySelector(".timeline-scroll") || wrap;
  const sec = wrap.closest("section");

  const old = wrap.querySelector("[data-timeline-more]");
  if (old) old.remove();
  /* Пока прокрутка открыта, резерв и измерение не трогаем: высота уже
     стабильна, а пересчёт сжал бы блок под скроллбаром. */
  if (wrap.classList.contains("is-open")) return;
  if (sec) sec.classList.remove("has-more");

  /* Ряд шире блока: программно прокручиваем в конец, чтобы на экране был
     свежий день, а история уходила влево. */
  box.scrollLeft = box.scrollWidth;
  if (box.scrollWidth - box.clientWidth <= 1) return;

  /* Кнопка закрывает левый край: считаем дни, которые под ней и левее. */
  const strip = 44;
  const edge = box.getBoundingClientRect().left + strip;
  const cut = Math.max(
    1,
    [...box.querySelectorAll(".day")].filter(
      (d) => d.getBoundingClientRect().right < edge + 1
    ).length
  );

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "timeline-more";
  btn.setAttribute("data-timeline-more", "");
  btn.setAttribute("aria-label", `Показать ещё ${cut} ${plural(cut, ["день", "дня", "дней"])}`);
  btn.innerHTML = `◀<br>${cut} дн.<br>скрыто`;
  wrap.appendChild(btn);

  /* Высоту скроллбара меряем в этом же кадре: включаем прокрутку, читаем
     разницу, возвращаем. Резерв отдаём CSS через переменные. */
  const tl = box.querySelector(".timeline");
  const prevOverflow = box.style.overflowX;
  box.style.overflowX = "scroll";
  const bar = box.offsetHeight - box.clientHeight;
  box.style.overflowX = prevOverflow;

  if (sec && tl && bar > 0) {
    sec.style.setProperty("--tl-bar", `${bar}px`);
    sec.style.setProperty("--tl-h", `${tl.offsetHeight}px`);
    sec.classList.add("has-more");
  }
}

/* ==========================================================================
   История матчей: модель строк, таблица, лимиты.
   Собирается в dashboard.js скриптом dev/build.js. Не редактировать бандл.
   ========================================================================== */
/* --------------------------------- recent -------------------------------- */

function syncLimitSelect() {
  const sel = $("fLimit");
  const val = state.recentLimit === Infinity ? "all" : String(state.recentLimit);
  /* Список «Показывать» — фиксированный. «Добавить ещё 50» увеличивает
     только видимое число строк и не должен добавлять в него новые пункты. */
  if ([...sel.options].some((o) => o.value === val)) sel.value = val;
}

/* Итог для сортировки: у убийцы — по числу убийств, у выжившего — по
   статусу конкретного игрока (а не всегда по «мне»). */
function matchOutcomeValue(m, subject, kind) {
  if (kind === "killer") {
    const kills = killerKillsInMatch(m);
    const tier = kills >= STRONG_KILLS ? 2 : kills >= MID_KILLS ? 1 : 0;
    return tier * 10 + kills;
  }
  if (subject && subject.status === "VE_Escaped") return 20;
  if (subject && subject.status === "VE_SurrenderWin") return 19;
  if (subject && subject.status === "VE_SurrenderDraw") return 10;
  return (STATUS_ORDER[subject && subject.status] || 0) / 10;
}

/* Общая модель строки для «Истории матчей» и блока «Матчи» на страницах
   сущностей. Субъект — тот, от чьего лица показан матч: на главной это я,
   на странице выжившего — сам выживший. */
function buildMatchRecords(list, opts = {}) {
  const subjectOf = opts.subjectOf || ((m) => m.me);
  const kindOf = opts.kindOf || ((m) => (m.role === "killer" ? "killer" : "survivor"));
  const subjectSide = opts.subjectSide || "";

  return list.map((m) => {
    const subject = subjectOf(m) || (m.me || {});
    const kind = kindOf(m, subject);
    const isKiller = kind === "killer";
    const opponents = isKiller
      ? (m.teammates || []).filter((t) => t && t.name)
      : killerList(m);

    return {
      m,
      start: m.start,
      mapName: mapTitle(m.mapName),
      mode: modeOf(m),
      opponents,
      kind,
      isKiller,
      subject,
      subjectSide,
      killerName: opponents.map((p) => p.name).join(" + "),
      meName: subject.name || "—",
      outcome: matchOutcomeValue(m, subject, kind),
      duration: m.duration,
      score: Number(subject.score) || 0,
      __attr: `data-match="${esc(m.key)}" data-mode="${esc(modeOf(m))}" title="${esc(dateFull(m.start))}"`
    };
  });
}

/* Сетка одинаковая в истории и в блоке «Матчи»: «Режим» всегда в шапке
   между «Когда» и «Карта», «Итог» — узкая колонка под иконку.
   Освободившееся место забирает «Противник». */
function matchColumns(subjectLabel = "Я") {
  const modeW = 8;
  const opponentW = 26;
  const meW = 23;
  const outcomeW = 5;
  const scoreW = 8;
  const mapW = 100 - 10 - modeW - opponentW - meW - outcomeW - 6 - scoreW;

  return [
    {
      key: "start",
      label: "Когда",
      w: 10,
      colSpan: 3,
      tdClass: "recent-when-map",
      tdStyle: (r) => {
        const art = mapImg(r.m);
        return art
          ? `background-image:url("${art}");background-size:138% auto;background-position:center;background-color:#1b1b1b;`
          : "";
      },
      render: (r) => {
        const mapId = r.m.mapId || r.m.mapName;
        return `<span class="recent-map-shade" aria-hidden="true"></span>` +
          `<span class="recent-map-mode">${esc(seasonLabel(r.m) || MODE_SHORT[r.mode] || r.mode)}</span>` +
          `<span class="recent-map-foot">` +
          `<span class="recent-map-date">${esc(dateNumeric(r.start))}</span>` +
          `<span class="recent-map-name">` +
          `<span class="link" data-map="${esc(mapId)}">${esc(r.mapName)}</span>` +
          `</span>` +
          `</span>`;
      }
    },
    { key: "mode", label: "Режим", w: modeW, body: false },
    { key: "mapName", label: "Карта", w: mapW, body: false },
    {
      key: "killerName",
      label: "Противник",
      w: opponentW,
      render: (r) => {
        if (!r.isKiller) {
          const ks = r.opponents;
          if (!ks.length) return "—";
          return ks
            .map(
              (k) =>
                `<span class="charbadge"><img data-fallback src="${esc(playerImg(k, "killer") || "")}" alt="">` +
                `<span class="link" data-killer="${esc(killerKey(k))}">${esc(k.name)}</span></span>`
            )
            .join(" + ");
        }

        const survivors = r.opponents;
        if (!survivors.length) return "—";

        /* В обычном матче 4 выживших — показываем все портреты. В 2v8
           оставляем 3 портрета и «+N», чтобы ячейка не разъезжалась. */
        const maxSlots = survivors.length > 4 ? 3 : 4;
        const shown = survivors.slice(0, maxSlots);
        const extra = survivors.length - shown.length;
        const allNames = survivors.map((t) => t.name).join(", ");
        const restNames = survivors.slice(maxSlots).map((t) => t.name).join(", ");

        return `<span class="recent-opponents" data-tip="${esc(`Выжившие: ${allNames}`)}">` +
          shown
            .map((t) => {
              const status = t.status ? statusRu(t.status) : "";
              const tip = `${t.name}${status ? ` — ${status}` : ""}`;
              return `<img data-fallback="plain" src="${esc(playerImg(t, "survivor") || "")}"` +
                ` alt="${esc(t.name)}" data-tip="${esc(tip)}">`;
            })
            .join("") +
          (extra
            ? `<span class="recent-opponents-more" data-tip="${esc(`Ещё: ${restNames}`)}">+${num(extra)}</span>`
            : "") +
          `</span>`;
      }
    },
    {
      key: "meName",
      label: subjectLabel,
      w: meW,
      render: (r) => {
        const subject = r.subject || {};
        const name = subject.name || "—";
        const inner = r.isKiller
          ? esc(name)
          : `<span class="link" data-survivor="${esc(subject.id || subject.name || "")}"` +
            `${r.subjectSide ? ` data-surv-side="${esc(r.subjectSide)}"` : ""}>${esc(name)}</span>`;
        return `<span class="charbadge"><img data-fallback src="${esc(playerImg(subject, r.isKiller ? "killer" : "survivor") || "")}" alt="">${inner}</span>`;
      }
    },
    {
      key: "outcome",
      label: "Итог",
      w: outcomeW,
      tdClass: "recent-outcome",
      render: (r) => {
        /* У убийцы итог — тот же значок жертвоприношения, что на сайте,
           с числом убийств в подсказке. Текст «убийств: N» больше не нужен. */
        if (r.isKiller) {
          const kills = killerKillsInMatch(r.m);
          const title = `Убийств: ${kills}`;
          return `<img class="resicon sacrificed" data-fallback src="/img/sacrificed.png"` +
            ` data-tip="${esc(title)}" alt="${esc(title)}">`;
        }
        const icon = statusIcon(r.subject && r.subject.status);
        return isVoid(r.m)
          ? `<span data-tip="Матч прерван">${icon}</span>`
          : icon;
      }
    },
    { key: "duration", label: "Время", num: true, w: 6, render: (r) => dur(r.duration) },
    { key: "score", label: "Счёт", num: true, w: scoreW, render: (r) => num(r.score) }
  ];
}

function renderRecent(list) {
  syncLimitSelect();

  const limit = state.recentLimit === Infinity ? list.length : state.recentLimit;
  /* Сначала готовим строки для всей выборки и только потом обрезаем по
     лимиту: иначе сортировка по «Итогу» или «Режиму» видела лишь последние
     N матчей и не находила лучшие/худшие по всей выборке. */
  const records = buildMatchRecords(list, { subjectSide: "me" });
  const rows = sortRows(records, state.sort.recent).slice(0, limit);

  table($("recent"), matchColumns("Я"), rows, state.sort.recent, render);

  $("recentCount").textContent = `показано ${Math.min(limit, list.length)} из ${list.length}`;
  $("more").disabled = state.recentLimit === Infinity || limit >= list.length;
  syncModeHint();
}

/* Если сортировка по режиму включена, а в видимой части таблицы все матчи
   одного режима, подсвечиваем контролы, которыми можно расширить выборку:
   иначе сортировка выглядит «сломанной». */
function syncModeHint() {
  const active = state.sort.recent.key === "mode";
  const rows = [...document.querySelectorAll("#recent tbody tr[data-match]")];
  /* Смотрим первый экран, а не весь лимит: если в начале таблицы один
     режим, пользователь не видит, что ниже есть другие. */
  const visible = new Set(rows.slice(0, 10).map((tr) => tr.getAttribute("data-mode")));
  const on = active && visible.size > 0 && visible.size < 2;

  const more = $("more");
  const limit = $("fLimit");
  const limitControl = limit && (limit.closest(".cselect") || limit);
  if (more) more.classList.toggle("mode-hint", on);
  if (limitControl) limitControl.classList.toggle("mode-hint", on);
}

/* --------------------------- match block (detail) ------------------------- */
/* Блок «Матчи» на страницах сущностей — тот же компонент, что «История
   матчей»: общие колонки, сортировка и контролы. */

const matchListRegistry = new Map();
let matchListSeq = 0;

function matchLimitOptions() {
  return ["15", "25", "50", "100", "all"]
    .map(
      (value) =>
        `<option value="${value}"${value === "50" ? " selected" : ""}>` +
        `${value === "all" ? "все" : value}</option>`
    )
    .join("");
}

function matchesTable(rows, opts = {}) {
  if (!rows.length) return '<div class="empty">Нет матчей.</div>';

  const id = `mt${++matchListSeq}`;
  matchListRegistry.set(id, { id, rows, opts, limit: 50, sort: { key: "start", dir: -1 } });

  return `<div class="match-list" data-mt="${id}">
      <div class="recent-controls">
        <label>Показывать
          <select data-mt-limit>${matchLimitOptions()}</select>
        </label>
        <button type="button" class="match-more" data-mt-more>Добавить ещё 50</button>
        <span class="muted" data-mt-count></span>
      </div>
      <div class="match-table" data-mt-host id="${id}-table"></div>
    </div>`;
}

function renderMatchList(wrap) {
  const st = matchListRegistry.get(wrap.getAttribute("data-mt"));
  if (!st) return;

  const host = wrap.querySelector("[data-mt-host]");
  const count = wrap.querySelector("[data-mt-count]");
  const more = wrap.querySelector("[data-mt-more]");
  const total = st.rows.length;
  const limit = st.limit === Infinity ? total : Math.min(st.limit, total);
  const records = buildMatchRecords(st.rows, st.opts);
  const rows = sortRows(records, st.sort).slice(0, limit);

  table(host, matchColumns(st.opts.subjectLabel || "Я"), rows, st.sort, () => renderMatchList(wrap));

  if (count) count.textContent = `показано ${limit} из ${total}`;
  if (more) more.disabled = st.limit === Infinity || limit >= total;
  syncMatchModeHint(wrap, st);
}

function syncMatchModeHint(wrap, st) {
  const active = st.sort.key === "mode";
  const rows = [...wrap.querySelectorAll("tbody tr[data-match]")];
  const visible = new Set(rows.slice(0, 10).map((tr) => tr.getAttribute("data-mode")));
  const on = active && visible.size > 0 && visible.size < 2;

  const limit = wrap.querySelector("[data-mt-limit]");
  const limitControl = limit && (limit.closest(".cselect") || limit);
  const more = wrap.querySelector("[data-mt-more]");
  if (more) more.classList.toggle("mode-hint", on);
  if (limitControl) limitControl.classList.toggle("mode-hint", on);
}

function mountMatchLists(root) {
  if (!root) return;
  const alive = new Set();

  root.querySelectorAll("[data-mt]").forEach((wrap) => {
    const id = wrap.getAttribute("data-mt");
    alive.add(id);
    if (!matchListRegistry.has(id)) return;

    if (!wrap.dataset.mounted) {
      wrap.dataset.mounted = "1";
      const limit = wrap.querySelector("[data-mt-limit]");
      const more = wrap.querySelector("[data-mt-more]");

      limit?.addEventListener("change", (e) => {
        const st = matchListRegistry.get(id);
        if (!st) return;
        st.limit = e.target.value === "all" ? Infinity : Number(e.target.value);
        renderMatchList(wrap);
      });

      more?.addEventListener("click", () => {
        const st = matchListRegistry.get(id);
        if (!st || st.limit === Infinity) return;
        st.limit += 50;
        renderMatchList(wrap);
      });
    }

    renderMatchList(wrap);
  });

  for (const id of matchListRegistry.keys()) {
    if (!alive.has(id)) matchListRegistry.delete(id);
  }
}

/* ==========================================================================
   Модальные окна, стек навигации, экран матча.
   Собирается в dashboard.js скриптом dev/build.js. Не редактировать бандл.
   ========================================================================== */
/* --------------------------------- modal --------------------------------- */

let modalCurrent = null;
let modalStack = [];
let suppressPush = false;
let currentDescriptor = null;
let pendingModalScroll = null;
let pendingMinHeight = null;


function sameDetailDescriptor(a, b) {
  if (!a || !b || a.kind !== b.kind) return false;
  const whoA = a.who == null ? "" : String(a.who);
  const whoB = b.who == null ? "" : String(b.who);

  if (a.kind === "perk") {
    return sameId(a.key, b.key) &&
      a.source === b.source &&
      whoA === whoB &&
      (a.side || null) === (b.side || null) &&
      !!a.all === !!b.all;
  }

  if (a.kind === "item") {
    const comboA = a.combo == null ? "" : String(a.combo);
    const comboB = b.combo == null ? "" : String(b.combo);
    return sameId(a.key, b.key) &&
      comboA === comboB &&
      a.source === b.source &&
      whoA === whoB &&
      (a.side || null) === (b.side || null) &&
      !!a.all === !!b.all;
  }

  return JSON.stringify(a) === JSON.stringify(b);
}

/* Единая точка входа на страницу-модалку. Возвращает false, если эта же
   страница уже открыта. Заглушка «нет данных» — это состояние страницы,
   а не другая страница: пока она показана, тот же descriptor обязан
   перерисоваться, иначе содержимое останется под чужой вкладкой. */
function beginDetailPage(descriptor) {
  const body = document.getElementById("modalBody");
  const noData = !!(body && body.classList.contains("no-data"));
  if (sameDetailDescriptor(currentDescriptor, descriptor) && !noData) return false;
  detailTables.clear();
  currentDescriptor = descriptor;
  return true;
}

/* Переключение стороны: содержимое меняется сразу, плашка догоняет его
   CSS-переходом от старой позиции (FLIP). Таймера нет — переключение
   не ждёт анимацию. */
function switchSideAnimated(btn, event, open) {
  const sw = btn.closest(".role-switch.side-switch");
  const role = btn.getAttribute("data-side-role");
  const card = $("modal").querySelector(".modal-card");
  pendingModalScroll = card ? card.scrollTop : 0;
  pendingMinHeight = card ? card.getBoundingClientRect().height : null;
  const thumb = sw && sw.querySelector(".role-thumb");
  const from = thumb ? getComputedStyle(thumb).transform : "";
  if (sw && role) {
    sw.dataset.role = role;
    const options = [...sw.querySelectorAll(".role-option")];
    options.forEach((b) => b.classList.toggle("is-active", b === btn));
  }
  if (!sw || !role || !event || !event.isTrusted) {
    open();
    return;
  }
  open();
  const nextSw = $("modal").querySelector(".role-switch.side-switch");
  const nextThumb = nextSw && nextSw.querySelector(".role-thumb");
  if (nextThumb && from && from !== "none") {
    nextThumb.style.transition = "none";
    nextThumb.style.transform = from;
    void nextThumb.getBoundingClientRect();
    nextThumb.style.transition = "";
    nextThumb.style.transform = "";
  }
}

function modalOpen(html) {
  const desc = currentDescriptor;

  if (!suppressPush) {
    if (modalCurrent) modalStack.push(modalCurrent);
    modalCurrent = desc || null;
  } else {
    modalCurrent = desc || null;
  }

  $("modalBody").innerHTML = html;
  $("modalBody").classList.remove("no-data");
  $("modal").hidden = false;
  document.body.style.overflow = "hidden";

  /* В модалке блок «Матчи» — тот же компонент, что «История матчей»:
     сначала оборачиваем его списки, затем рисуем таблицы. */
  initCustomSelects($("modalBody"));
  mountMatchLists($("modalBody"));

  /* Новый экран начинается сверху: иначе после перехода с прокрученной
     страницы видно только середину и непонятно, что экран сменился. */
  const card = $("modal").querySelector(".modal-card");
  if (card) {
    card.scrollTop = pendingModalScroll == null ? 0 : pendingModalScroll;
    card.style.minHeight = pendingMinHeight ? `${Math.round(pendingMinHeight)}px` : "";
  }
  pendingModalScroll = null;
  pendingMinHeight = null;

  const backBtn = $("modalBack");
  if (backBtn) backBtn.hidden = modalStack.length === 0;

  fixImages($("modalBody"));
  mountPreviewTables();
}

function modalBack() {
  if (!modalStack.length) return;

  const prev = modalStack.pop();
  suppressPush = true;
  try {
    renderDescriptor(prev);
  } finally {
    suppressPush = false;
  }
}

function modalClose() {
  modalStack = [];
  $("modal").hidden = true;
  $("modalBody").innerHTML = "";
  $("modalBody").classList.remove("no-data");
  document.body.style.overflow = "";
  modalCurrent = null;
  currentDescriptor = null;
  const backBtn = $("modalBack");
  if (backBtn) backBtn.hidden = true;
  const tip = $("tip");
  if (tip) tip.hidden = true;
}

/* Модалка поддержки проекта. Открывается кликом по коту в тосте.
   Обычное окно-карточка, как у страниц сущностей, но без вкладок и «назад»:
   заголовок, текст, плитка-кнопка на Boosty, закрытие. */
function openDonate() {
  modalOpen(`
    <div class="donate">
      <div class="donate-head">
        <span class="donate-title">Поддержать проект</span>
      </div>
      <p class="donate-text">Кот сторожит архив. Если он помогает — можешь его угостить.</p>
      <button class="donate-cta" data-donate-boosty type="button">
        Поддержать на Boosty
      </button>
    </div>
  `);
}

/* Реестр экранов: единственное место, где перечислены все страницы-модалки.
   Новый экран — это новый файл src/NN-page-*.js и одна строка ниже; больше
   нигде вид экрана не регистрируется. dev/check-ui.js сверяет реестр с
   вызовами beginDetailPage({ kind }) и падает, если страница заведена в
   обход реестра или вид потерян. */
const DETAIL_PAGES = [
  { kind: "match", label: "Матч", module: "11-modal.js", open: (d) => openMatch(d.key) },
  { kind: "killer", label: "Убийца", module: "12-page-killer.js", open: (d) => openKiller(d.id, d.side, true) },
  { kind: "map", label: "Карта", module: "13-page-map.js", open: (d) => openMap(d.id, d.side, true) },
  { kind: "survivor", label: "Выживший", module: "15-page-survivor.js", open: (d) => openSurvivor(d.id, d.side, true) },
  { kind: "perk", label: "Перк", module: "16-page-perk.js", open: (d) => openPerk(d.key, d.source, d.who, d.side, d.all, true) },
  { kind: "item", label: "Предмет", module: "17-page-item.js", open: (d) => openItem(d.key, d.combo, d.source, d.side, d.who, d.all, true) },
  { kind: "matchlist", label: "Список матчей", module: "18-page-match-list.js", open: (d) => openMatchList(d.title, d.keys, d.subtitle, d.ctx) },
  { kind: "day", label: "День активности", module: "19-page-day.js", open: (d) => openDay(d.key) }
];
const DETAIL_PAGE_BY_KIND = new Map(DETAIL_PAGES.map((page) => [page.kind, page]));

function detailPageFor(kind) {
  return DETAIL_PAGE_BY_KIND.get(kind) || null;
}

function renderDescriptor(desc) {
  if (!desc) return;
  const page = detailPageFor(desc.kind);
  if (!page) {
    /* Раньше неизвестный вид молча ничего не делал. Исход тот же, но теперь
       опечатка в kind видна в консоли и в dev/check-ui.js. */
    console.warn(`[dashboard] неизвестный экран: ${desc.kind}`);
    return;
  }
  page.open(desc);
}

/* ----------------------------- match details ----------------------------- */

function idOf(x) {
  return x && (x.id || x.name);
}

function sameId(a, b) {
  if (a == null || b == null || a === "" || b === "") return false;
  return String(a) === String(b);
}

function playerFrequency(player, list) {
  const pid = idOf(player);
  const isKiller = player.role === "killer";
  const freq = {
    perks: new Map(),
    addons: new Map(),
    items: new Map(),
    offerings: new Map(),
    total: 0,
    label: player.name || ""
  };

  const bump = (map, x) => {
    if (!x) return;
    const id = idOf(x);
    map.set(id, (map.get(id) || 0) + 1);
  };

  for (const m of list) {
    let loadout = null;

    if (isKiller) {
      const k = killerList(m).find((k) => sameId(idOf(k), pid));
      loadout = k && k.loadout;
    } else {
      const t = matchPlayers(m).find(
        (p) => !p.isMe && p.role === "survivor" && sameId(idOf(p), pid)
      );
      loadout = t && t.loadout;
    }

    if (!loadout) continue;
    freq.total += 1;

    for (const p of loadout.perks || []) bump(freq.perks, p);
    for (const a of loadout.addons || []) bump(freq.addons, a);
    if (loadout.item) bump(freq.items, loadout.item);
    if (loadout.offering) bump(freq.offerings, loadout.offering);
  }

  return freq;
}

function iconHtml(entry, kind, freq, source) {
  if (!entry) return "";
  const id = entry.id || entry.name;

  let tip = kind === "perk" ? perkName(id, entry.name) : (entry.name || id);
  if (freq && freq.total) {
    const table =
      kind === "perk" ? freq.perks :
      kind === "addon" ? freq.addons :
      kind === "item" ? freq.items : freq.offerings;
    const count = (table && table.get(id)) || 0;
    const total = freq.total;
    tip += `\n${freq.label ? freq.label + ": " : ""}в ${pct(count, total)} матчей (${count}/${total})`;
  }

  const src = assetFor(kind, id, entry.img);

  if (kind === "perk") {
    return `<span class="perk" data-tip="${esc(tip)}"` +
      `${source ? ` data-perk="${esc(id)}" data-perk-src="${esc(source)}"` : ""}>` +
      `<img data-fallback src="${esc(src)}" alt="${esc(kind === "perk" ? perkName(id, entry.name) : (entry.name || id))}"></span>`;
  }

  return `<img class="loadicon" data-fallback src="${esc(src)}"` +
    `${kind === "item" && source ? ` data-item="${esc(id)}" data-item-src="${esc(source)}"` : ""}` +
    ` data-tip="${esc(tip)}" alt="${esc(entry.name || id)}">`;
}

/* ------------------------------ match page ------------------------------- */

const MATCH_EMBLEM_CAT = {
  Benevolent: { key: "Altruism", label: "Альтруизм" },
  Evader: { key: "Boldness", label: "Храбрость" },
  Lightbringer: { key: "Objectives", label: "Цели" },
  Unbroken: { key: "Survival", label: "Выживание" },
  Malicious: { key: "Brutality", label: "Жестокость" },
  Devout: { key: "Deviousness", label: "Коварство" },
  Chaser: { key: "Hunter", label: "Охота" },
  Gatekeeper: { key: "Sacrifice", label: "Жертва" }
};

const MATCH_PLATFORM = {
  steam: "Steam", epic: "Epic Games", psn: "PlayStation", xbox: "Xbox", xbl: "Xbox",
  switch: "Switch", stadia: "Stadia"
};

function matchUiLang() {
  return (window.dbdI18n && window.dbdI18n.getLang && window.dbdI18n.getLang()) || "ru";
}

function matchEntityName(id, fallback) {
  const name = typeof entityNameById === "function" ? entityNameById(id, matchUiLang()) : null;
  return name || fallback || id || "—";
}

function matchPlayerRaw(m, p) {
  const raw = m && m.raw;
  if (!raw) return null;
  if (p.isMe) return raw.playerStat || null;
  const list = Array.isArray(raw.opponentStat) ? raw.opponentStat : [];
  const role = p.role === "killer" ? "VE_Slasher" : "VE_Camper";
  const pid = p.id || p.key;
  return list.find((s) => {
    if (!s || s.playerRole !== role) return false;
    const c = s.characterName || {};
    if (pid && c.id) return c.id === pid;
    return !!(p.name && c.name === p.name);
  }) || null;
}

function matchCatValue(stat, key) {
  const pg = (stat && stat.postGameStat) || null;
  if (!pg) return null;
  const found = Object.keys(pg).find((k) => k.endsWith("_" + key));
  return found ? Number(pg[found]) || 0 : null;
}

function matchOutcomeCls(id) {
  if (id === "VE_Escaped" || id === "VE_SurrenderWin") return "match-win";
  if (id === "VE_Sacrificed" || id === "VE_Killed" || id === "VE_BledOut" || id === "VE_Dead" || id === "VE_SurrenderLoss") return "match-loss";
  return "match-neutral";
}

function matchScoreCls(p) {
  if (p.role === "killer") return "match-accent";
  return matchOutcomeCls(p.status);
}

function matchEmblems(stat) {
  return stat && Array.isArray(stat.emblems) ? stat.emblems.filter(Boolean) : [];
}

function matchEmblemArt(e) {
  const qual = e && typeof OFF_QUALITY !== "undefined" && OFF_QUALITY[e.emblem_quality] ? e.emblem_quality : "None";
  const q = (typeof OFF_QUALITY !== "undefined" && OFF_QUALITY[qual]) || { label: "Нет", num: "0" };
  return {
    qual,
    label: q.label,
    bg: `${ASSETS}/display/emblem_quality_${q.num}_bg.png`,
    icon: `${ASSETS}/emblems/${e.emblem_id || ""}_${q.num}.png`
  };
}

function matchRingHtml(stat) {
  if (!stat || (stat.prestigeLevel == null && stat.characterLevel == null)) return "";
  const pr = stat.prestigeLevel != null ? stat.prestigeLevel : "—";
  const lv = stat.characterLevel != null ? stat.characterLevel : "—";
  return `<span class="match-ring" data-tip="${esc(`Престиж ${pr} · уровень ${lv}`)}">` +
    `<span class="match-ring-pr">${esc(pr)}</span><span class="match-ring-lvl">${esc(lv)}</span></span>`;
}

function matchEntityLinkAttrs(m, pool, p, kind, entry) {
  const role = p.role === "killer" ? "killer" : "survivor";
  const side = p.isMe ? "me" : role === "killer" ? "enemy" : m.role === "killer" ? "enemy" : "mate";
  const key = idOf(entry);
  if (!key) return "";
  const keys = [];
  for (const x of pool) {
    const hit = matchPlayers(x).some((pl) => {
      if (pl.role !== role) return false;
      const l = pl.loadout || {};
      const list = kind === "offering" ? (l.offering ? [l.offering] : []) : (l.addons || []);
      return list.some((e) => sameId(idOf(e), key));
    });
    if (hit) keys.push(x.key);
  }
  if (!keys.length) keys.push(m.key);
  const entity = { kind, key, name: entry.name || key, img: assetFor(kind, key, entry.img) };
  return matchListAttr(
    keys,
    entry.name || key,
    kind === "addon" ? "аддон" : "подношение",
    singleEntityCtx(role, side, entity)
  );
}

function matchLoadoutHtml(p, freq, source, m, pool) {
  const l = p && p.loadout;
  if (!l) return '<div class="match-loadout"><span class="muted">Данных нет.</span></div>';

  const perks = (l.perks || []).map((x) => iconHtml(x, "perk", freq, source)).join("");
  const addons = Array.isArray(l.addons) ? l.addons : [];
  const item = l.item
    ? iconHtml(l.item, "item", freq, source)
    : '<span class="match-slot empty" data-tip="Нет предмета">+</span>';
  const slots = [0, 1].map((i) => {
    const a = addons[i];
    if (!a) return '<span class="match-slot empty" data-tip="Аддон не выбран">+</span>';
    const attrs = matchEntityLinkAttrs(m, pool, p, "addon", a);
    return `<span class="match-slot filled" ${attrs}>${iconHtml(a, "addon", freq, source)}</span>`;
  }).join("");
  const offering = l.offering
    ? `<span class="match-entity-link" ${matchEntityLinkAttrs(m, pool, p, "offering", l.offering)}>${iconHtml(l.offering, "offering", freq, source)}</span>`
    : "";

  return `<div class="match-loadout">
      <div class="match-perks">${perks || '<span class="muted">перки не сохранены</span>'}</div>
      <span class="match-sep"></span>
      <div class="match-items">${item}<span class="match-plus">+</span>${slots}${offering ? `<span class="match-sep"></span>${offering}` : ""}</div>
    </div>`;
}

function matchEmblemsCellHtml(stat) {
  const list = matchEmblems(stat);
  if (!list.length) {
    return '<div class="match-emblems"><span class="match-emb none" data-tip="Эмблемы не записаны">—</span></div>';
  }
  return `<div class="match-emblems">${list.map((e) => {
    const art = matchEmblemArt(e);
    const nm = matchEntityName(e.emblem_id, e.emblem_name);
    return `<span class="match-emb" style="background-image:url('${esc(art.bg)}')" ` +
      `data-tip="${esc(`${nm} · ${art.label}`)}"><img src="${esc(art.icon)}" alt=""></span>`;
  }).join("")}</div>`;
}

function matchResultCellHtml(m, p, stat) {
  const time = stat && stat.playerTimeInMatch != null ? dur(stat.playerTimeInMatch) : "—";
  const timeHtml = `<span class="match-time">${esc(time)}</span>`;
  if (p.role === "killer") {
    const kills = killerKillsInMatch(m);
    return `<div class="match-result">${timeHtml}<img class="resicon sacrificed" data-fallback src="/img/sacrificed.png" data-tip="${esc(`Убийств: ${kills}`)}" alt="${esc(`Убийств: ${kills}`)}"></div>`;
  }
  const icon = statusIcon(p.status);
  return `<div class="match-result">${timeHtml}${icon}</div>`;
}

function matchPlayerRow(m, p, freq, source, pool) {
  const kind = p.role === "killer" ? "killer" : "survivor";
  const stat = matchPlayerRaw(m, p);
  const name =
    p.role === "killer"
      ? p.isMe
        ? esc(p.name || "—")
        : `<span class="link" data-killer="${esc(p.id || p.name)}">${esc(p.name || "—")}</span>`
      : `<span class="link" data-survivor="${esc(p.id || p.name)}">${esc(p.name || "—")}</span>`;
  const killer = p.role === "killer";
  const statusText = killer ? `Убийств: ${num(killerKillsInMatch(m))}` : statusRu(p.status);
  const statusCls = killer ? "match-neutral" : matchOutcomeCls(p.status);
  const blood = stat && stat.bloodpointsEarned != null
    ? `<div class="match-blood">${num(stat.bloodpointsEarned)} <span>крови</span></div>`
    : '<div class="match-blood">—</div>';

  return `<div class="match-row${killer ? " is-killer" : ""}${p.isMe ? " is-me" : ""}">
      <img class="portrait" data-fallback src="${esc(playerImg(p, kind) || "")}" alt="">
      ${matchRingHtml(stat)}
      <div class="match-who">
        <div class="match-name">${name}${p.isMe ? ' <span class="match-me-tag">я</span>' : ""}</div>
        <div class="match-status ${statusCls}">${esc(statusText)}</div>
      </div>
      ${matchLoadoutHtml(p, freq, source, m, pool)}
      ${matchResultCellHtml(m, p, stat)}
      ${matchEmblemsCellHtml(stat)}
      <div class="match-right">
        <div class="match-score ${matchScoreCls(p)}">${num(p.score)}</div>
        ${blood}
      </div>
    </div>`;
}

function matchEmblemDetailHtml(p, stat, e, catMax) {
  const art = matchEmblemArt(e);
  const short = String(e.emblem_id || "").replace(/^Emblem_(?:Survivor|Killer)_/i, "");
  const cat = MATCH_EMBLEM_CAT[short];
  const val = cat ? matchCatValue(stat, cat.key) : null;
  const max = cat && catMax ? catMax[cat.key] : null;
  const width = val != null && max ? Math.round((val / max) * 100) : 0;
  const nm = matchEntityName(e.emblem_id, e.emblem_name);

  return `<div class="match-detail-emb">
      <span class="match-emb46" style="background-image:url('${esc(art.bg)}')"><img src="${esc(art.icon)}" alt=""></span>
      <div class="match-emb-info">
        <div class="match-emb-top"><span class="match-emb-name">${esc(nm)}</span><span class="match-emb-state q-${esc(art.qual.toLowerCase())}">${esc(art.label)}</span></div>
        ${cat ? `<div class="match-emb-cat"><span>${esc(cat.label)}</span><b>${num(val)}</b></div><div class="bar"><i style="width:${width}%"></i></div>` : ""}
      </div>
    </div>`;
}

function matchPlayerDetailHtml(m, p, catMax) {
  const stat = matchPlayerRaw(m, p);
  const kind = p.role === "killer" ? "killer" : "survivor";
  const isKiller = p.role === "killer";
  const embs = matchEmblems(stat);
  const ratingId = isKiller ? ((stat && stat.killerMatchStatus && stat.killerMatchStatus.id) || p.status) : null;

  const meta = [];
  if (stat) {
    if (stat.characterLevel != null) meta.push(`<span>уровень <b>${esc(stat.characterLevel)}</b></span>`);
    if (stat.prestigeLevel != null) meta.push(`<span>престиж <b>${esc(stat.prestigeLevel)}</b></span>`);
  }
  meta.push(`<span>счёт <b>${num(p.score)}</b></span>`);
  if (stat && stat.bloodpointsEarned != null) meta.push(`<span>кровь <b>${num(stat.bloodpointsEarned)}</b></span>`);
  if (stat && stat.playerTimeInMatch != null) meta.push(`<span>в матче <b>${esc(dur(stat.playerTimeInMatch))}</b></span>`);
  if (stat && stat.platform) meta.push(`<span>платформа <b>${esc(MATCH_PLATFORM[stat.platform] || stat.platform)}</b></span>`);

  const statusLine = isKiller
    ? ""
    : `<div class="match-detail-status ${matchOutcomeCls(p.status)}">${esc(statusRu(p.status))}</div>`;

  return `<div class="match-detail-player${isKiller ? " is-killer" : ""}${p.isMe ? " is-me" : ""}">
      <div class="match-detail-head">
        <img class="match-detail-portrait" data-fallback src="${esc(playerImg(p, kind) || "")}" alt="">
        <div class="match-detail-who">
          <div class="match-detail-name">${esc(p.name || "—")} <span class="match-detail-role">${isKiller ? "убийца" : "выживший"}</span>${p.isMe ? ' <span class="match-me-tag">я</span>' : ""}</div>
          ${statusLine}
        </div>
        ${isKiller && ratingId ? `<div class="match-detail-rating">${esc(matchEntityName(ratingId))}</div>` : ""}
      </div>
      ${embs.length ? `<div class="match-detail-emblems">${embs.map((e) => matchEmblemDetailHtml(p, stat, e, catMax)).join("")}</div>` : '<div class="match-detail-none">Эмблемы не записаны</div>'}
      <div class="match-detail-meta">${meta.join(" · ")}</div>
    </div>`;
}

function openMatch(key) {
  const m = state.matches.find((x) => x.key === key);
  if (!m) return;

  if (!beginDetailPage({ kind: "match", key })) return;

  const pool = filtered({ stats: true, withDraws: true });
  const survivorFreq = loadoutFrequency(
    pool,
    (m) => matchPlayers(m).filter((p) => !p.isMe && p.role === "survivor")
  );
  const myFreq = loadoutFrequency(
    pool.filter((x) => x.role === m.role),
    (x) => [x.me]
  );
  const sourceFor = (p) =>
    p.isMe
      ? (m.role === "killer" ? "myKiller" : "me")
      : p.role === "killer"
        ? "killer"
        : m.role === "killer" ? "enemy" : "mate";
  const freqFor = (p) => {
    if (p.isMe) return myFreq;
    return p.role === "killer" ? playerFrequency(p, pool) : survivorFreq;
  };

  const players = matchPlayers(m);
  const survivors = players.filter((p) => p.role === "survivor");
  const killers = players.filter((p) => p.role === "killer");
  const mePlayer = players.find((p) => p.isMe) ||
    { ...(m.me || {}), role: m.role === "killer" ? "killer" : "survivor", isMe: true };
  const meStat = m.raw && m.raw.playerStat ? m.raw.playerStat : null;

  const catMax = {};
  for (const p of players) {
    const st = matchPlayerRaw(m, p);
    const pg = (st && st.postGameStat) || null;
    if (!pg) continue;
    for (const k of Object.keys(pg)) {
      const short = k.replace(/^DBD_(?:Camper|Slasher)ScoreCat_/, "");
      const v = Number(pg[k]) || 0;
      if (!(short in catMax) || v > catMax[short]) catMax[short] = v;
    }
  }

  const meIsKiller = m.role === "killer";
  const kills = killerKillsInMatch(m);
  const meOutcomeCls = meIsKiller ? "match-accent" : matchOutcomeCls(mePlayer.status);
  const meOutcomeText = meIsKiller ? `Убийств: ${num(kills)}` : statusRu(mePlayer.status);
  const meOutcomeIcon = meIsKiller
    ? `<img class="resicon sacrificed" data-fallback src="/img/sacrificed.png" data-tip="${esc(`Убийств: ${kills}`)}" alt="">`
    : statusIcon(mePlayer.status);
  const escaped = survivors.filter((p) => p.status === "VE_Escaped").length;
  const totalSurv = survivors.length;
  const cards = detailCards([
    ["Сбежало", `${escaped} из ${totalSurv}`, "выживших"],
    ["Убито", `${kills} из ${totalSurv}`, "выживших"],
    ["Моя кровь", meStat && meStat.bloodpointsEarned != null ? num(meStat.bloodpointsEarned) : "—", "за матч"],
    ["Мои эмблемы", String(matchEmblems(meStat).length), "за матч"]
  ]);
  const mapLink = `<span class="link" data-map="${esc(m.mapId)}">${esc(mapTitle(m.mapName))}</span>`;

  modalOpen(`
    <div class="match-page">
      <h2 class="match-title">${esc(mapTitle(m.mapName))}</h2>

      <div class="match-hero match-hero-big">
        <img class="mapbig" data-fallback src="${esc(mapImg(m) || "")}" alt="">
        <div class="match-hero-top">${esc(dateShort(m.start))} · ${esc(modeName(modeOf(m)))}</div>
        <div class="match-hero-bottom">
          <span class="match-hero-outcome ${meOutcomeCls}">${meOutcomeIcon}${esc(meOutcomeText)}</span>
          <span class="match-hero-map">${mapLink} · ${dur(m.duration)}</span>
        </div>
      </div>

      ${cards}

      <div class="match-details-bar">
        <span class="match-details-cap">Подробности матча</span>
        <button type="button" class="match-details-toggle" data-match-details aria-expanded="false">Развернуть <span class="chev">▾</span></button>
      </div>

      <div class="match-block">
        <div class="match-block-head">Выжившие</div>
        ${survivors.map((p) => matchPlayerRow(m, p, freqFor(p), sourceFor(p), pool)).join("") || '<div class="empty">Нет данных.</div>'}
      </div>
      <div class="match-block">
        <div class="match-block-head">${killers.length > 1 ? "Убийцы" : "Убийца"}</div>
        ${killers.map((p) => matchPlayerRow(m, p, freqFor(p), sourceFor(p), pool)).join("") || '<div class="empty">Нет данных.</div>'}
      </div>

      <div class="match-details">
        <div class="match-details-title">Подробности: эмблемы, очки, состояние</div>
        ${survivors.concat(killers).map((p) => matchPlayerDetailHtml(m, p, catMax)).join("")}
      </div>
    </div>
  `);
}

/* ==========================================================================
   Страница убийцы.
   Собирается в dashboard.js скриптом dev/build.js. Не редактировать бандл.
   ========================================================================== */
function openKiller(key, side, fromTab) {
  const enemy = [];
  const mine = [];

  for (const m of filtered({ ignoreRole: true, stats: true, withDraws: true })) {
    if (m.role === "survivor" && killerList(m).some((k) => sameId(killerKey(k), key))) enemy.push(m);
    else if (m.role === "killer" && m.me && sameId(m.me.id || m.me.name, key)) mine.push(m);
  }

  const total = enemy.length + mine.length;
  if (!total) return;

  const wanted = startSide(side, subjectSpec({ role: "killer" }), fromTab);
  let active = wanted === "me" ? "mine" : wanted;
  const validSide = active === "enemy" || active === "mine" || active === "all";
  if (!validSide) active = "all";

  if (!beginDetailPage({ kind: "killer", id: key, side: active })) return;

  const killer =
    [...enemy, ...mine].flatMap((m) => killerList(m)).find((k) => sameId(killerKey(k), key)) ||
    (mine.find((m) => m.me) || {}).me ||
    { name: key };
  const portrait = killer.img || null;

  const rows = active === "enemy" ? enemy : active === "mine" ? mine : [...enemy, ...mine];
  const escapes = enemy.filter(isEscape).length;
  const surrenderDraws = enemy.filter(isDraw).length;
  const enemyDecided = enemy.length - surrenderDraws;
  const strong = mine.filter(isStrongMatch).length;
  const draws = mine.filter((m) => killsOf(m) === MID_KILLS).length;
  const losses = Math.max(0, mine.length - strong - draws);
  const totalKills = mine.reduce((a, m) => a + killsOf(m), 0);
  const avgKills = mine.length ? totalKills / mine.length : 0;

  const allKills = rows.map((m) => killerKillsInMatch(m));
  const allKillSum = allKills.reduce((a, k) => a + k, 0);
  const allAvgKills = rows.length ? allKillSum / rows.length : 0;
  const allWins = allKills.filter((k) => k >= STRONG_KILLS).length;
  const allDraws = allKills.filter((k) => k === MID_KILLS).length;
  const allLosses = rows.length - allWins - allDraws;

  /* «Самое популярное» в «Общей» берём с одной стороны, чтобы блок не
     разрастался и не сжимал текст шапки. */
  const cornerSide =
    active === "enemy" || (active === "all" && enemy.length >= mine.length) ? "enemy" : "mine";
  const cornerRows = cornerSide === "enemy" ? enemy : mine;
  const killerPlayers = cornerRows.flatMap((m) =>
    cornerSide === "enemy"
      ? killerList(m).filter((k) => sameId(killerKey(k), key))
      : m.me
      ? [m.me]
      : []
  );

  const offeringMap = new Map();
  const killerPerkMap = new Map();
  const addonComboMap = new Map();

  for (const p of killerPlayers) {
    const l = (p && p.loadout) || {};

    const o = l.offering;
    if (o) {
      const ok = idOf(o);
      if (ok) {
        const row = offeringMap.get(ok) || { key: ok, name: o.name || ok, img: o.img || null, matches: 0 };
        row.matches += 1;
        if (!row.img && o.img) row.img = o.img;
        offeringMap.set(ok, row);
      }
    }

    for (const perk of l.perks || []) {
      const pk = idOf(perk);
      if (!pk) continue;
      const row = killerPerkMap.get(pk) || { key: pk, name: perkName(pk, perk.name), img: perk.img || null, matches: 0 };
      row.matches += 1;
      if (!row.img && perk.img) row.img = perk.img;
      killerPerkMap.set(pk, row);
    }

    const addons = (l.addons || []).filter(Boolean);
    if (addons.length) {
      const ak = addons.map(idOf).sort().join("|");
      const row = addonComboMap.get(ak) || { key: ak, addons, matches: 0 };
      row.matches += 1;
      addonComboMap.set(ak, row);
    }
  }

  const topOfferingRows = [...offeringMap.values()]
    .sort((a, b) => b.matches - a.matches || a.name.localeCompare(b.name, "ru"))
    .slice(0, 3);
  const topKillerPerks = [...killerPerkMap.values()]
    .sort((a, b) => b.matches - a.matches)
    .slice(0, 4);
  const topAddonCombo = [...addonComboMap.values()].sort((a, b) => b.matches - a.matches)[0];

  const perkIcons = topKillerPerks.map((p) => cornerIcon(p, "perk")).join("");
  const addonIcons = topAddonCombo
    ? topAddonCombo.addons.map((a) => cornerIcon(a, "addon")).join("")
    : "";
  const killerCorner = charCorner(topOfferingRows, { perks: perkIcons, extras: addonIcons });

  const sideModel = sideSpec("killer");
  const tabs = sideTabs(
    "killer",
    key,
    [
      { value: "enemy", label: sideModel.labels.enemy, count: enemy.length, role: sideModel.roles.enemy },
      { value: "all", label: sideModel.labels.all, count: total, role: sideModel.roles.all },
      { value: "mine", label: sideModel.labels.me, count: mine.length, role: sideModel.roles.me }
    ],
    active
  );

  const mapAgg = new Map();
  for (const m of rows) {
    const id = m.mapId || m.mapName || "?";
    const r = mapAgg.get(id) || { id, name: mapTitle(m.mapName || m.mapId), matches: 0, escapes: 0, draws: 0, duration: 0, kills: 0, strong: 0, keys: [] };
    r.matches += 1;
    r.keys.push(m.key);
    r.duration += m.duration;
    if (m.role === "survivor") {
      if (isEscape(m)) r.escapes += 1;
      if (isDraw(m)) r.draws += 1;
    } else {
      r.kills += killsOf(m);
      if (isStrongMatch(m)) r.strong += 1;
    }
    mapAgg.set(id, r);
  }

  const mapRows = [...mapAgg.values()]
    .sort((a, b) => b.matches - a.matches)
    .map((r) => ({
      ...r,
      decided: r.matches - r.draws,
      avgDur: r.matches ? r.duration / r.matches : 0,
      __attr: `data-map="${esc(r.id)}"`
    }));

  const ratedMapRows =
    active === "enemy"
      ? ratingRows(mapRows, (r) => r.decided, (r) => r.escapes)
      : active === "mine"
      ? mapRows.map((r) => ({ ...r, rating: ratingValue(r.strong, r.matches) }))
      : mapRows;

  /* Карточки и счётчики на странице убийцы показывают статистику встреч,
     поэтому ведут в матчи этой выборки, а не на общие страницы. */
  const killerEntity = {
    kind: "killer",
    id: key,
    name: killer.name,
    img: playerImg({ id: key, img: portrait }, "killer")
  };
  const killerSubject = { kind: "killer", key, role: "killer" };
  const enemyBaseCtx = { role: "killer", side: "enemy", subject: killerSubject, combo: [killerEntity] };
  const mineBaseCtx = { role: "killer", side: "me", subject: killerSubject, combo: [killerEntity] };
  const mapListCtx = (r) => ({
    ...(active === "enemy" ? { role: "survivor" } : active === "mine" ? { role: "killer" } : {}),
    subject: killerSubject,
    side: active === "mine" ? "me" : active,
    label:
      active === "enemy"
        ? "матчи против убийцы на карте"
        : active === "mine" ? "матчи за убийцу на карте" : "матчи с убийцей на карте",
    combo: [killerEntity, { kind: "map", id: r.id, name: r.name, img: mapArt(r.id) }]
  });

  const mapColumns =
    active === "all"
      ? [
          { key: "name", label: "Карта", render: (r) => mapCell(r.name, mapArt(r.id), r.id) },
          {
            key: "matches",
            label: "Матчи",
            num: true,
            render: (r) =>
              matchCountLink(r, `${r.name} · матчи`, "матчи с убийцей на карте", mapListCtx(r))
          },
          { key: "avgDur", label: "Ср. время", num: true, render: (r) => dur(r.avgDur) }
        ]
      : [
          { key: "name", label: "Карта", render: (r) => mapCell(r.name, mapArt(r.id), r.id) },
          {
            key: "matches",
            label: "Матчи",
            num: true,
            render: (r) =>
              matchCountLink(
                r,
                `${r.name} · матчи`,
                active === "enemy" ? "матчи против убийцы на карте" : "матчи за убийцу на карте",
                mapListCtx(r)
              )
          },
          {
            key: active === "enemy" ? "escapeRate" : "avgKillsRate",
            label: active === "enemy" ? "Мой побег" : "Ср. убийств",
            num: true,
            render: (r) =>
              active === "enemy"
                ? pct(r.escapes, r.decided)
                : r.matches
                  ? fmtAvg(r.kills / r.matches)
                  : "—"
          },
          ratingColumn(active === "enemy" ? undefined : "От 0 до 10. Доля побед (3+ убийства) с поправкой на число матчей."),
          { key: "avgDur", label: "Ср. время", num: true, render: (r) => dur(r.avgDur) }
        ];

  const mapTable = previewTable(active === "all" ? "ko-map-all" : "ko-map", ratedMapRows, mapColumns);

  const record =
    active === "enemy"
      ? recordHtml(escapes, enemyDecided - escapes, "против него: выжил — умер")
      : active === "mine"
      ? killerRecordHtml(strong, draws, losses, "за него: победа — ничья — поражение", undefined, KILLER_RECORD_TIP)
      : killerRecordHtml(allWins, allDraws, allLosses, "общая: победа — ничья — поражение", undefined, KILLER_RECORD_TIP);

  const cards =
    active === "enemy"
      ? [
          ["Матчей против него", num(enemy.length), `${num(escapes)} побегов`],
          ["Побег", pct(escapes, enemyDecided), `${num(escapes)} из ${num(enemyDecided)}`],
          ["Смерти", num(enemyDecided - escapes), "против него"],
          ...(surrenderDraws ? [["Ничьи", num(surrenderDraws), "не в процентах"]] : []),
          ["Ср. время", dur(avg(enemy, (m) => m.duration)), "по матчам"],
          ["Рейтинг", ratingText(ratingValue(escapes, enemy.length)), "от 0 до 10", TIP_RATING_ESCAPES]
        ]
      : active === "mine"
      ? [
          ["Сыграно за убийцу", num(mine.length), `${num(strong)} побед`],
          ["Ср. убийств", fmtAvg(avgKills), `всего ${num(totalKills)}`],
          ["Победы", pct(strong, mine.length), "3+ убийства"],
          ["Ср. время", dur(avg(mine, (m) => m.duration)), "по матчам"],
          ["Рейтинг", ratingText(ratingValue(strong, mine.length)), "от 0 до 10", "От 0 до 10. Доля побед (3+ убийства) с поправкой на число матчей."]
        ]
      : [
          ["Матчей", num(total), `${num(enemy.length)} против · ${num(mine.length)} за`],
          ["Ср. убийств", fmtAvg(allAvgKills), `всего ${num(allKillSum)}`],
          ["Победы", pct(allWins, total), "3+ убийства"],
          ["Ср. время", dur(avg(rows, (m) => m.duration)), "по матчам"],
          ["Рейтинг", ratingText(ratingValue(allWins, total)), "от 0 до 10", "От 0 до 10. Доля побед (3+ убийства) с поправкой на число матчей."]
        ];

  const chart = sequenceChart(
    rows,
    (m) =>
      active === "enemy"
        ? (isEscape(m) ? "win" : "loss")
        : active === "mine"
        ? killerOutcome(m)
        : (() => {
            const kills = killerKillsInMatch(m);
            return kills >= STRONG_KILLS ? "win" : kills >= MID_KILLS ? "mid" : "loss";
          })(),
    (m) =>
      `${dateShort(m.start)}\n${mapTitle(m.mapName)}\n` +
      (active === "all"
        ? `${killerKillsInMatch(m)} убийств`
        : m.role === "survivor"
          ? `Я: ${myCharacterName(m)}\n${isEscape(m) ? "сбежал" : "умер"}`
          : `${killsOf(m)} убийств`),
    () => active !== "enemy"
  );

  const mapStats = (r) =>
    active === "enemy"
      ? cardStats(r)
      : active === "mine"
      ? cardStats(r, { kills: r.matches ? r.kills / r.matches : null })
      : {
          text: `${num(r.matches)} матчей · ${dur(r.avgDur)}`,
          html:
            `<span class="st-chip st-matches">${num(r.matches)} матчей</span>` +
            `<span class="st-chip">${dur(r.avgDur)}</span>`
        };

  /* Карточки на странице убийцы показывают статистику встреч, поэтому ведут
     в матчи этой выборки, а не на общие страницы карт и выживших. */
  const mapListAttr = (r) =>
    matchListAttr(
      r.keys,
      `${r.name} · матчи`,
      active === "enemy" ? "матчи против убийцы на карте" : "матчи за убийцу на карте",
      mapListCtx(r)
    );

  const mapStrip = previewCards(ratedMapRows, {
    attr: mapListAttr,
    img: (r) => mapArt(r.id),
    name: (r) => r.name,
    sub: (r) => mapStats(r).text,
    subHtml: (r) => mapStats(r).html
  });

  let enemySections = "";
  let mineSections = "";
  let enemyPreview = "";
  let minePreview = "";

  if (enemy.length) {
    const enemyPerkRows = collectPerksForKiller(enemy, key);
    const enemyMyPerkRows = collectLoadout(enemy, (m) => [m.me], "perks", {
      escaped: (p, m) => isEscape(m),
      draw: (p, m) => isDraw(m)
    });
    const enemyMatePerkRows = collectTeammatePerks(enemy);
    const enemyMateRows = groupTeammates(enemy);
    const mateListCtx = (r) => ({
      role: "survivor",
      side: "enemy",
      subject: killerSubject,
      label: "матчи с тиммейтом",
      combo: [
        killerEntity,
        { kind: "survivor", id: r.id || r.key, name: r.name, img: playerImg(r, "survivor") }
      ]
    });
    const mateListAttr = (r) =>
      matchListAttr(r.keys, `${r.name} · матчи`, "матчи с тиммейтом", mateListCtx(r));
    const enemyPerkCtx = {
      role: "killer",
      side: "enemy",
      subject: killerSubject,
      combo: [killerEntity],
      label: "матчи с перком"
    };
    const enemyMyItems = collectItemCombos(enemy, (m) => [m.me], {
      escaped: (p, m) => isEscape(m),
      draw: (p, m) => isDraw(m)
    }).sort(byMatches);
    const enemyMateItems = collectItemCombos(enemy, (m) => m.teammates, {
      escaped: (p) => escaped(p),
      draw: (p) => isDrawFor(p)
    }).sort(byMatches);

    enemySections = `
      ${perkStatsBlock("Перки", "ko-enemy-perks", enemyPerkRows, "killer", enemy.length, "Мой побег", undefined, undefined, enemyPerkCtx)}
      ${detailBlock("Мои перки", previewFold(perkCards(enemyMyPerkRows, "me", undefined, undefined, enemyPerkCtx), "ko-my-perks", perkTable("ko-my-perks", enemyMyPerkRows, "me", enemy.length, "Мой побег")))}
      ${detailBlock("Перки тиммейтов", previewFold(perkCards(enemyMatePerkRows, "mate", undefined, undefined, enemyPerkCtx), "ko-mate-perks", perkTable("ko-mate-perks", enemyMatePerkRows, "mate", enemy.length, "Их побег")))}
      ${enemyMyItems.length ? itemComboStatsBlock("Мои предметы", "ko-my-items", enemyMyItems, enemy.length, "Мой побег", "mine", enemyBaseCtx) : ""}
      ${enemyMateItems.length ? itemComboStatsBlock("Предметы тиммейтов", "ko-mate-items", enemyMateItems, enemy.length, "Их побег", "mine", enemyBaseCtx) : ""}
      ${detailBlock("Тиммейты", previewFold(personCards(enemyMateRows, "survivor", mateListAttr), "ko-mates", teammatesTable("ko-mates", enemyMateRows, {
        attr: mateListAttr,
        subtitle: "матчи с тиммейтом",
        ctx: mateListCtx
      })))}`;

    const enemyOfferingRows = collectLoadout(enemy, (m) => [m.me], "offering").sort(byMatches);
    const enemyAddonRows = collectLoadout(
      enemy,
      (m) => killerList(m).filter((k) => sameId(killerKey(k), key)),
      "addons"
    ).sort(byMatches);

    enemyPreview = previewBlock([
      previewCategory("С тиммейтом", enemyMateRows, {
        total: rows.length,
        unit: ["тиммейт", "тиммейта", "тиммейтов"],
        name: (r) => r.name,
        img: (r) => playerImg(r, "survivor"),
        attr: (r) =>
          oftenAttr(
            `data-survivor="${esc(r.id)}" data-surv-side="mate"`,
            matchEntityAttr(
              enemyBaseCtx,
              { kind: "survivor", id: r.id, name: r.name, img: playerImg(r, "survivor") },
              r.keys,
              `${r.name} · матчи`,
              "матчи с тиммейтом"
            )
          )
      }),
      previewCategory("Перки убийцы", enemyPerkRows, {
        total: rows.length,
        unit: ["перк", "перка", "перков"],
        name: (r) => r.name,
        img: (r) => assetFor("perk", r.key, r.img),
        attr: (r) =>
          oftenAttr(
            `data-perk="${esc(r.key)}" data-perk-src="killer" data-perk-side="enemy"`,
            matchEntityAttr(enemyBaseCtx, perkEntityOf(r), r.keys, `${r.name} · матчи`, "матчи с перком")
          )
      }),
      previewCategory("Мои перки", enemyMyPerkRows, {
        total: rows.length,
        unit: ["перк", "перка", "перков"],
        name: (r) => r.name,
        img: (r) => assetFor("perk", r.key, r.img),
        attr: (r) =>
          oftenAttr(
            `data-perk="${esc(r.key)}" data-perk-src="me" data-perk-side="enemy"`,
            matchEntityAttr(enemyBaseCtx, perkEntityOf(r), r.keys, `${r.name} · матчи`, "матчи с перком")
          )
      }),
      previewCategory("На карте", mapRows, {
        total: rows.length,
        unit: ["карта", "карты", "карт"],
        name: (r) => r.name,
        img: (r) => mapArt(r.id),
        attr: (r) =>
          oftenAttr(
            `data-map="${esc(r.id)}"`,
            matchEntityAttr(
              enemyBaseCtx,
              { kind: "map", id: r.id, name: r.name, img: mapArt(r.id) },
              r.keys,
              `${r.name} · матчи`,
              "матчи на карте"
            )
          )
      }),
      previewCategory("Перки тиммейтов", enemyMatePerkRows, {
        total: rows.length,
        unit: ["перк", "перка", "перков"],
        name: (r) => r.name,
        img: (r) => assetFor("perk", r.key, r.img),
        attr: (r) =>
          oftenAttr(
            `data-perk="${esc(r.key)}" data-perk-src="mate" data-perk-side="enemy"`,
            matchEntityAttr(enemyBaseCtx, perkEntityOf(r), r.keys, `${r.name} · матчи`, "матчи с перком")
          )
      }),
      previewCategory("Мои предметы", enemyMyItems, {
        total: rows.length,
        unit: ["набор", "набора", "наборов"],
        name: (r) => (r.item && r.item.name) || "",
        tipName: itemComboName,
        icon: itemComboIcon,
        attr: (r) =>
          oftenAttr(
            `data-item="${esc(idOf(r.item))}" data-item-combo="${esc(r.key)}" data-item-src="mine"`,
            matchEntityAttr(
              enemyBaseCtx,
              {
                kind: "item",
                key: idOf(r.item),
                name: itemComboName(r),
                img: assetFor("item", idOf(r.item)),
                comboKey: r.key
              },
              r.keys,
              `${itemComboName(r)} · матчи`,
              "матчи с предметом"
            )
          )
      }),
      previewCategory("Предметы тиммейтов", enemyMateItems, {
        total: rows.length,
        unit: ["набор", "набора", "наборов"],
        name: (r) => (r.item && r.item.name) || "",
        tipName: itemComboName,
        icon: itemComboIcon,
        attr: (r) =>
          oftenAttr(
            `data-item="${esc(idOf(r.item))}" data-item-combo="${esc(r.key)}" data-item-src="mine"`,
            matchEntityAttr(
              enemyBaseCtx,
              {
                kind: "item",
                key: idOf(r.item),
                name: itemComboName(r),
                img: assetFor("item", idOf(r.item)),
                comboKey: r.key
              },
              r.keys,
              `${itemComboName(r)} · матчи`,
              "матчи с предметом"
            )
          )
      }),
      previewCategory("Подношения", enemyOfferingRows, {
        total: rows.length,
        unit: ["подношение", "подношения", "подношений"],
        name: (r) => r.name,
        img: (r) => assetFor("offering", r.key, r.img),
        attr: (r) =>
          oftenAttr(
            matchListAttr(r.keys, r.name, "подношение", singleEntityCtx("survivor", "me", {
              kind: "offering",
              key: r.key,
              name: r.name,
              img: assetFor("offering", r.key, r.img)
            })),
            matchEntityAttr(
              enemyBaseCtx,
              {
                kind: "offering",
                key: r.key,
                name: r.name,
                img: assetFor("offering", r.key, r.img)
              },
              r.keys,
              `${r.name} · матчи`,
              "матчи с подношением"
            )
          )
      }),
      previewCategory("Аддоны убийцы", enemyAddonRows, {
        total: rows.length,
        unit: ["аддон", "аддона", "аддонов"],
        name: (r) => r.name,
        img: (r) => assetFor("addon", r.key, r.img),
        attr: (r) =>
          oftenAttr(
            matchListAttr(r.keys, r.name, "аддон", singleEntityCtx("killer", "enemy", {
              kind: "addon",
              key: r.key,
              name: r.name,
              img: assetFor("addon", r.key, r.img)
            })),
            matchEntityAttr(
              enemyBaseCtx,
              {
                kind: "addon",
                key: r.key,
                name: r.name,
                img: assetFor("addon", r.key, r.img)
              },
              r.keys,
              `${r.name} · матчи`,
              "матчи с аддоном"
            )
          )
      })
    ]);
  }

  if (mine.length) {
    const minePerkRows = collectLoadout(mine, (m) => [m.me], "perks", {
      escaped: (p, m) => isStrongMatch(m)
    });
    const mineSurvPerkRows = collectTeammatePerks(mine);
    const mineSurvRows = groupTeammates(mine);
    const survListCtx = (r) => ({
      role: "killer",
      side: "me",
      subject: killerSubject,
      label: "матчи против выжившего",
      combo: [
        killerEntity,
        { kind: "survivor", id: r.id || r.key, name: r.name, img: playerImg(r, "survivor") }
      ]
    });
    const survListAttr = (r) =>
      matchListAttr(r.keys, `${r.name} · матчи`, "матчи против выжившего", survListCtx(r));
    const minePerkCtx = {
      role: "killer",
      side: "me",
      subject: killerSubject,
      combo: [killerEntity],
      label: "матчи с перком"
    };
    const mineSurvPerkCtx = {
      role: "killer",
      side: "me",
      subject: killerSubject,
      combo: [killerEntity],
      label: "матчи с перком"
    };
    const mineEnemyItems = collectItemCombos(mine, (m) => m.teammates, {
      escaped: (p) => escaped(p)
    }).sort(byMatches);

    mineSections = `
      ${perkStatsBlock("Мои перки", "ko-mine-perks", minePerkRows, "myKiller", mine.length, "Победы", undefined, undefined, minePerkCtx)}
      ${perkStatsBlock("Перки выживших", "ko-surv-perks", mineSurvPerkRows, "enemy", mine.length, "Их побег", undefined, undefined, mineSurvPerkCtx)}
      ${mineEnemyItems.length ? itemComboStatsBlock("Предметы выживших", "ko-surv-items", mineEnemyItems, mine.length, "Их побег", "enemy", mineBaseCtx) : ""}
      ${detailBlock("Выжившие против меня", previewFold(personCards(mineSurvRows, "survivor", survListAttr), "ko-against", teammatesTable("ko-against", mineSurvRows, {
        attr: survListAttr,
        subtitle: "матчи против выжившего",
        ctx: survListCtx
      })))}`;

    const mineOfferingRows = collectLoadout(mine, (m) => [m.me], "offering").sort(byMatches);
    const mineAddonRows = collectLoadout(mine, (m) => [m.me], "addons").sort(byMatches);

    minePreview = previewBlock([
      previewCategory("Против выжившего", mineSurvRows, {
        total: rows.length,
        unit: ["выживший", "выживших", "выживших"],
        name: (r) => r.name,
        img: (r) => playerImg(r, "survivor"),
        attr: (r) =>
          oftenAttr(
            `data-survivor="${esc(r.id)}" data-surv-side="me"`,
            matchEntityAttr(
              mineBaseCtx,
              { kind: "survivor", id: r.id, name: r.name, img: playerImg(r, "survivor") },
              r.keys,
              `${r.name} · матчи`,
              "матчи против выжившего"
            )
          )
      }),
      previewCategory("Мои перки", minePerkRows, {
        total: rows.length,
        unit: ["перк", "перка", "перков"],
        name: (r) => r.name,
        img: (r) => assetFor("perk", r.key, r.img),
        attr: (r) =>
          oftenAttr(
            `data-perk="${esc(r.key)}" data-perk-src="myKiller" data-perk-side="me"`,
            matchEntityAttr(mineBaseCtx, perkEntityOf(r), r.keys, `${r.name} · матчи`, "матчи с перком")
          )
      }),
      previewCategory("Перки выживших", mineSurvPerkRows, {
        total: rows.length,
        unit: ["перк", "перка", "перков"],
        name: (r) => r.name,
        img: (r) => assetFor("perk", r.key, r.img),
        attr: (r) =>
          oftenAttr(
            `data-perk="${esc(r.key)}" data-perk-src="enemy" data-perk-side="me"`,
            matchEntityAttr(mineBaseCtx, perkEntityOf(r), r.keys, `${r.name} · матчи`, "матчи с перком")
          )
      }),
      previewCategory("На карте", mapRows, {
        total: rows.length,
        unit: ["карта", "карты", "карт"],
        name: (r) => r.name,
        img: (r) => mapArt(r.id),
        attr: (r) =>
          oftenAttr(
            `data-map="${esc(r.id)}"`,
            matchEntityAttr(
              mineBaseCtx,
              { kind: "map", id: r.id, name: r.name, img: mapArt(r.id) },
              r.keys,
              `${r.name} · матчи`,
              "матчи на карте"
            )
          )
      }),
      previewCategory("Предметы выживших", mineEnemyItems, {
        total: rows.length,
        unit: ["набор", "набора", "наборов"],
        name: (r) => (r.item && r.item.name) || "",
        tipName: itemComboName,
        icon: itemComboIcon,
        attr: (r) =>
          oftenAttr(
            `data-item="${esc(idOf(r.item))}" data-item-combo="${esc(r.key)}" data-item-src="enemy"`,
            matchEntityAttr(
              mineBaseCtx,
              {
                kind: "item",
                key: idOf(r.item),
                name: itemComboName(r),
                img: assetFor("item", idOf(r.item)),
                comboKey: r.key
              },
              r.keys,
              `${itemComboName(r)} · матчи`,
              "матчи с предметом"
            )
          )
      }),
      previewCategory("Подношения", mineOfferingRows, {
        total: rows.length,
        unit: ["подношение", "подношения", "подношений"],
        name: (r) => r.name,
        img: (r) => assetFor("offering", r.key, r.img),
        attr: (r) =>
          oftenAttr(
            matchListAttr(r.keys, r.name, "подношение", singleEntityCtx("killer", "me", {
              kind: "offering",
              key: r.key,
              name: r.name,
              img: assetFor("offering", r.key, r.img)
            })),
            matchEntityAttr(
              mineBaseCtx,
              {
                kind: "offering",
                key: r.key,
                name: r.name,
                img: assetFor("offering", r.key, r.img)
              },
              r.keys,
              `${r.name} · матчи`,
              "матчи с подношением"
            )
          )
      }),
      previewCategory("Аддоны убийцы", mineAddonRows, {
        total: rows.length,
        unit: ["аддон", "аддона", "аддонов"],
        name: (r) => r.name,
        img: (r) => assetFor("addon", r.key, r.img),
        attr: (r) =>
          oftenAttr(
            matchListAttr(r.keys, r.name, "аддон", singleEntityCtx("killer", "me", {
              kind: "addon",
              key: r.key,
              name: r.name,
              img: assetFor("addon", r.key, r.img)
            })),
            matchEntityAttr(
              mineBaseCtx,
              {
                kind: "addon",
                key: r.key,
                name: r.name,
                img: assetFor("addon", r.key, r.img)
              },
              r.keys,
              `${r.name} · матчи`,
              "матчи с аддоном"
            )
          )
      })
    ]);
  }

  let sections;
  let killerPreview;
  if (active === "enemy") {
    sections = enemySections;
    killerPreview = enemyPreview;
  } else if (active === "mine") {
    sections = mineSections;
    killerPreview = minePreview;
  } else {
    sections =
      `<div class="all-side"><div class="side-cap">Против убийцы</div>${enemySections}</div>` +
      `<div class="all-side"><div class="side-cap">За убийцу</div>${mineSections}</div>`;
    /* В «Общей» «Чаще всего» показываем с одной (более крупной) стороны —
       так же, как угол шапки, чтобы блок не разрастался вдвое. */
    killerPreview =
      cornerSide === "enemy"
        ? enemyPreview || minePreview
        : minePreview || enemyPreview;
  }

  const noData = rows.length === 0;
  const bodyHtml = `${detailCards(cards)}

    ${detailBlock("История матчей", chart)}
    ${killerPreview}

    <div class="detail-grid">
      ${detailBlock("Карты", previewFold(mapStrip, "ko-map", mapTable), { wide: true })}
      ${sections}
    </div>

    ${detailBlock("Матчи", matchesTable(rows))}`;

  modalOpen(`
    <div class="detail-head">
      <div class="portrait-wrap">
        <img class="portrait-lg" data-fallback src="${esc(playerImg({ id: key, img: portrait }, "killer") || "")}" alt="${esc(killer.name)}">
        <span class="role-badge ${active === "all" ? "" : active === "mine" ? "me" : "enemy"}">${active === "all" ? "общая" : active === "mine" ? "личный" : "соперник"}</span>
      </div>
      <div class="head-main">
        <h2>${esc(killer.name)}</h2>
        <div class="sub">${esc(modeTitle())} · ${num(total)} ${plural(total, ["матч", "матча", "матчей"])}` +
        ` · против убийцы: ${num(enemy.length)} · сыграно за убийцу: ${num(mine.length)}</div>
        ${record}
      </div>
      ${killerCorner}
    </div>

    ${tabs}

    ${bodyHtml}
  `);
}

/* ==========================================================================
   Страница карты.
   Собирается в dashboard.js скриптом dev/build.js. Не редактировать бандл.
   ========================================================================== */
function openMap(mapId, side, fromTab) {
  const rows = filtered({ stats: true, withDraws: true }).filter((m) => sameId(m.mapId || m.mapName, mapId));
  if (!rows.length) return;

  const active = startSide(side, subjectSpec({ role: "killer" }), fromTab);
  if (!beginDetailPage({ kind: "map", id: mapId, side: active })) return;

  const name = mapTitle(rows[0].mapName || rows[0].mapId || mapId);
  const surv = rows.filter((m) => m.role === "survivor");
  const escapes = surv.filter(isEscape).length;
  const draws = surv.filter(isDraw).length;
  const decided = surv.length - draws;

  const killers = new Map();
  for (const m of surv) {
    for (const k of killerList(m)) {
      const key = killerKey(k);
      const r = killers.get(key) || { key, name: k.name, img: k.img || null, matches: 0, escapes: 0, draws: 0, keys: [] };
      r.matches += 1;
      r.escapes += isEscape(m) ? 1 : 0;
      r.draws += isDraw(m) ? 1 : 0;
      r.keys.push(m.key);
      killers.set(key, r);
    }
  }
  const killerRows = [...killers.values()]
    .sort((a, b) => b.matches - a.matches)
    .map((r) => ({ ...r, decided: r.matches - r.draws }));

  const mine = new Map();
  for (const m of surv) {
    const id = (m.me && (m.me.id || m.me.name)) || "?";
    const r = mine.get(id) || { id, name: (m.me && m.me.name) || "—", img: (m.me && m.me.img) || null, matches: 0, escapes: 0, draws: 0, keys: [] };
    r.matches += 1;
    r.escapes += isEscape(m) ? 1 : 0;
    r.draws += isDraw(m) ? 1 : 0;
    r.keys.push(m.key);
    mine.set(id, r);
  }
  const myRows = [...mine.values()]
    .sort((a, b) => b.matches - a.matches)
    .map((r) => ({ ...r, decided: r.matches - r.draws }));

  const killsTable = previewTable(
    "map-killers",
    ratingRows(killerRows, (r) => r.decided, (r) => r.escapes).map((r) => ({
      ...r,
      __attr: `data-killer="${esc(r.key)}"`
    })),
    [
      {
        key: "name",
        label: "Убийца",
        render: (r) =>
          `<span class="charbadge"><img data-fallback src="${esc(playerImg(r, "killer") || "")}" alt="${esc(r.name)}">` +
          `<span class="link" data-killer="${esc(r.key)}">${esc(r.name)}</span></span>`
      },
      {
        key: "matches",
        label: "Матчи",
        num: true,
        render: (r) => matchCountLink(r, `${r.name} · матчи`, "матчи против убийцы на карте", killerCardCtx(r))
      },
      { key: "escapeRate", label: "Побег", num: true, render: (r) => pct(r.escapes, r.decided) },
      ratingColumn()
    ]
  );

  const survTable = previewTable(
    "map-survivors",
    ratingRows(myRows, (r) => r.decided, (r) => r.escapes).map((r) => ({
      ...r,
      __attr: `data-survivor="${esc(r.id)}"`
    })),
    [
      {
        key: "name",
        label: "Выживший",
        render: (r) =>
          `<span class="charbadge"><img data-fallback src="${esc(playerImg(r, "survivor") || "")}" alt="${esc(r.name)}">` +
          `<span class="link" data-survivor="${esc(r.id)}">${esc(r.name)}</span></span>`
      },
      {
        key: "matches",
        label: "Матчи",
        num: true,
        render: (r) => matchCountLink(r, `${r.name} · матчи`, "матчи выжившего на карте", survivorCardCtx(r))
      },
      { key: "escapeRate", label: "Побег", num: true, render: (r) => pct(r.escapes, r.decided) },
      ratingColumn()
    ]
  );

  const deaths = surv.length - escapes - draws;

  const mapPerkRows = collectLoadout(surv, (m) => [m.me], "perks", {
    escaped: (p, m) => isEscape(m),
    draw: (p, m) => isDraw(m)
  }).sort(byMatches);

  const mateRows = groupTeammates(surv);
  const mapEntity = {
    kind: "map",
    id: mapId,
    name,
    img: mapImg(rows[0]) || mapArt(rows[0].mapId || rows[0].mapName)
  };
  const mapSubject = { kind: "map", key: mapId, role: "killer" };
  const cardCtx = (combo, label) => ({
    role: "survivor",
    side: "enemy",
    subject: mapSubject,
    label,
    combo
  });
  const killerCardCtx = (r) =>
    cardCtx(
      [mapEntity, { kind: "killer", id: r.id || r.key || killerKey(r), name: r.name, img: playerImg(r, "killer") }],
      "матчи против убийцы на карте"
    );
  const survivorCardCtx = (r) =>
    cardCtx(
      [mapEntity, { kind: "survivor", id: r.id || r.key, name: r.name, img: playerImg(r, "survivor") }],
      "матчи выжившего на карте"
    );
  const mateCardCtx = (r) =>
    cardCtx(
      [mapEntity, { kind: "survivor", id: r.id || r.key, name: r.name, img: playerImg(r, "survivor") }],
      "матчи с тиммейтом на карте"
    );

  const killerStrip = personCards(killerRows, "killer", (r) =>
    matchListAttr(r.keys, `${r.name} · матчи`, "матчи против убийцы на карте", killerCardCtx(r))
  );
  const survStrip = personCards(myRows, "survivor", (r) =>
    matchListAttr(r.keys, `${r.name} · матчи`, "матчи выжившего на карте", survivorCardCtx(r))
  );
  const mapPerkCtx = {
    role: "survivor",
    side: "enemy",
    subject: mapSubject,
    combo: [mapEntity],
    label: "матчи с перком на карте"
  };
  const perkStrip = perkCards(mapPerkRows, "mine", undefined, undefined, mapPerkCtx);
  const mateStrip = previewCards(mateRows, {
    attr: (r) =>
      matchListAttr(r.keys, `${r.name} · матчи`, "матчи с тиммейтом на карте", mateCardCtx(r)),
    img: (r) => playerImg(r, "survivor"),
    name: (r) => r.name,
    sub: (r) => cardStats(r).text,
    subHtml: (r) => cardStats(r).html
  });
  const mateTable = teammatesTable("map-mates", mateRows, {
    attr: (r) => matchListAttr(r.keys, `${r.name} · матчи`, "матчи с тиммейтом на карте", mateCardCtx(r)),
    subtitle: "матчи с тиммейтом на карте",
    ctx: mateCardCtx
  });
  const matesBlock = mateRows.length ? previewFold(mateStrip, "map-mates", mateTable) : '<div class="empty">Нет данных.</div>';

  const mapItemRows = collectItemCombos(surv, (m) => [m.me], {
    escaped: (p, m) => isEscape(m),
    draw: (p, m) => isDraw(m)
  }).sort(byMatches);

  const asKiller = rows.filter((m) => m.role === "killer");
  const teamPerks = collectTeammatePerks(surv);
  const teamItems = collectItemCombos(surv, (m) => m.teammates, {
    escaped: (p, m) => isEscape(m),
    draw: (p) => isDrawFor(p)
  }).sort(byMatches);
  const myItems = collectItemCombos(surv, (m) => [m.me], {
    escaped: (p, m) => isEscape(m),
    draw: (p, m) => isDraw(m)
  }).sort(byMatches);
  const killerPerks = collectLoadout(asKiller, (m) => [m.me], "perks", {
    escaped: (p, m) => isStrongMatch(m)
  }).sort(byMatches);
  const enemyPerks = collectTeammatePerks(asKiller);
  const enemyItems = collectItemCombos(asKiller, (m) => m.teammates, {
    escaped: (p) => escaped(p)
  }).sort(byMatches);
  const survivorsAgainst = groupTeammates(asKiller);
  const againstCtx = (r) => ({
    role: "killer",
    side: "me",
    subject: mapSubject,
    label: "матчи против выжившего на карте",
    combo: [
      mapEntity,
      { kind: "survivor", id: r.id || r.key, name: r.name, img: playerImg(r, "survivor") }
    ]
  });
  const againstAttr = (r) =>
    matchListAttr(r.keys, `${r.name} · матчи`, "матчи против выжившего на карте", againstCtx(r));

  const mapPreview = previewBlock([
    previewCategory("С тиммейтом", mateRows, {
      total: rows.length,
      unit: ["тиммейт", "тиммейта", "тиммейтов"],
      name: (r) => r.name,
      img: (r) => playerImg(r, "survivor"),
      attr: (r) => `data-survivor="${esc(r.id)}" data-surv-side="mate"`
    }),
    previewCategory("С перком", mapPerkRows, {
      total: rows.length,
      unit: ["перк", "перка", "перков"],
      name: (r) => r.name,
      img: (r) => assetFor("perk", r.key, r.img),
      attr: (r) => `data-perk="${esc(r.key)}" data-perk-src="survivor"`
    }),
    previewCategory("Против убийцы", killerRows, {
      total: rows.length,
      unit: ["убийца", "убийцы", "убийц"],
      name: (r) => r.name,
      img: (r) => playerImg(r, "killer"),
      attr: (r) => `data-killer="${esc(r.key)}"`
    }),
    previewCategory("С предметом", mapItemRows, {
      total: rows.length,
      unit: ["набор", "набора", "наборов"],
      name: (r) => (r.item && r.item.name) || "",
      tipName: itemComboName,
      icon: itemComboIcon,
      attr: (r) =>
        `data-item="${esc(idOf(r.item))}" data-item-combo="${esc(r.key)}" data-item-src="mine"`
    }),
    previewCategory("Мои выжившие", myRows, {
      total: rows.length,
      unit: ["выживший", "выживших", "выживших"],
      name: (r) => r.name,
      img: (r) => playerImg(r, "survivor"),
      attr: (r) => `data-survivor="${esc(r.id)}" data-surv-side="me"`
    }),
    previewCategory("Перки тиммейтов", teamPerks, {
      total: surv.length,
      unit: ["перк", "перка", "перков"],
      name: (r) => r.name,
      img: (r) => assetFor("perk", r.key, r.img),
      attr: (r) => `data-perk="${esc(r.key)}" data-perk-src="mate"`
    }),
    previewCategory("Предметы тиммейтов", teamItems, {
      total: surv.length,
      unit: ["набор", "набора", "наборов"],
      name: (r) => (r.item && r.item.name) || "",
      tipName: itemComboName,
      icon: itemComboIcon,
      attr: (r) =>
        `data-item="${esc(idOf(r.item))}" data-item-combo="${esc(r.key)}" data-item-src="mine"`
    }),
    previewCategory("Мои перки за убийцу", killerPerks, {
      total: asKiller.length,
      unit: ["перк", "перка", "перков"],
      name: (r) => r.name,
      img: (r) => assetFor("perk", r.key, r.img),
      attr: (r) => `data-perk="${esc(r.key)}" data-perk-src="myKiller"`
    }),
    previewCategory("Перки выживших", enemyPerks, {
      total: asKiller.length,
      unit: ["перк", "перка", "перков"],
      name: (r) => r.name,
      img: (r) => assetFor("perk", r.key, r.img),
      attr: (r) => `data-perk="${esc(r.key)}" data-perk-src="enemy"`
    }),
    previewCategory("Предметы выживших", enemyItems, {
      total: asKiller.length,
      unit: ["набор", "набора", "наборов"],
      name: (r) => (r.item && r.item.name) || "",
      tipName: itemComboName,
      icon: itemComboIcon,
      attr: (r) =>
        `data-item="${esc(idOf(r.item))}" data-item-combo="${esc(r.key)}" data-item-src="enemy"`
    })
  ]);

  const mapTeamPerkCtx = {
    role: "survivor",
    side: "enemy",
    subject: mapSubject,
    combo: [mapEntity],
    label: "матчи с перком на карте"
  };
  const mapKillerPerkCtx = {
    role: "killer",
    side: "me",
    subject: mapSubject,
    combo: [mapEntity],
    label: "матчи за убийцу на карте"
  };
  const teamPerksBlock = teamPerks.length
    ? perkStatsBlock("Перки тиммейтов на этой карте", "map-team-perks", teamPerks, "mate", surv.length, "Их побег", undefined, undefined, mapTeamPerkCtx)
    : "";
  const teamItemsBlock = teamItems.length
    ? itemComboStatsBlock("Предметы тиммейтов на этой карте", "map-team-items", teamItems, surv.length, "Их побег", "mine")
    : "";
  const myItemsBlock = myItems.length
    ? itemComboStatsBlock("Мои предметы на этой карте", "map-my-items", myItems, surv.length, "Мой побег", "mine")
    : "";
  const killerPerksBlock = killerPerks.length
    ? perkStatsBlock("Мои перки за убийцу на этой карте", "map-killer-perks", killerPerks, "myKiller", asKiller.length, "Победы", undefined, undefined, mapKillerPerkCtx)
    : "";
  const enemyPerksBlock = enemyPerks.length
    ? perkStatsBlock("Перки выживших на этой карте", "map-surv-perks", enemyPerks, "enemy", asKiller.length, "Их побег", undefined, undefined, mapKillerPerkCtx)
    : "";
  const enemyItemsBlock = enemyItems.length
    ? itemComboStatsBlock("Предметы выживших на этой карте", "map-surv-items", enemyItems, asKiller.length, "Их побег", "enemy")
    : "";
  const againstBlock = survivorsAgainst.length
    ? detailBlock(
        "Выжившие против меня на этой карте",
        previewFold(
          personCards(survivorsAgainst, "survivor", againstAttr),
          "map-against",
          teammatesTable("map-against", survivorsAgainst, {
            attr: againstAttr,
            subtitle: "матчи против выжившего на карте",
            ctx: againstCtx
          })
        )
      )
    : "";

  const view = active === "enemy" ? surv : active === "me" ? asKiller : rows;
  const viewKills = view.map((m) => killerKillsInMatch(m));
  const viewWins = viewKills.filter((k) => k >= STRONG_KILLS).length;
  const viewDraws = viewKills.filter((k) => k === MID_KILLS).length;

  const sideModel = sideSpec("killer");
  const tabs = sideTabs(
    "map",
    mapId,
    [
      { value: "enemy", label: sideModel.labels.enemy, count: surv.length, role: sideModel.roles.enemy },
      { value: "all", label: sideModel.labels.all, count: rows.length, role: sideModel.roles.all },
      { value: "me", label: sideModel.labels.me, count: asKiller.length, role: sideModel.roles.me }
    ],
    active
  );

  const record =
    active === "enemy"
      ? (surv.length ? recordHtml(escapes, deaths, "выжил — умер") : "")
      : killerRecordHtml(
          viewWins,
          viewDraws,
          Math.max(0, view.length - viewWins - viewDraws),
          active === "me" ? "победа — ничья — поражение" : "общая: победа — ничья — поражение",
          undefined,
          KILLER_RECORD_TIP
        );

  const cards =
    active === "enemy"
      ? [
          ["Матчей", num(rows.length), `${num(surv.length)} за выжившего`],
          ["Побег", pct(escapes, decided), `${num(escapes)} из ${num(decided)}`],
          ["Смерти", num(deaths), "за выжившего"],
          ...(draws ? [["Ничьи", num(draws), "не в процентах"]] : []),
          ["Ср. время", dur(avg(rows, (m) => m.duration)), "по матчам"],
          ["Убийц встречено", num(killerRows.length), "на этой карте"],
          ["Рейтинг", ratingText(ratingValue(escapes, decided)), "от 0 до 10", TIP_RATING_ESCAPES]
        ]
      : [
          ["Матчей", num(view.length), `${num(surv.length)} против · ${num(asKiller.length)} за`],
          ["Ср. убийств", fmtAvg(view.length ? viewKills.reduce((a, k) => a + k, 0) / view.length : 0), "по матчам"],
          ["Победы", pct(viewWins, view.length), "3+ убийства"],
          ["Ср. время", dur(avg(view, (m) => m.duration)), "по матчам"],
          ["Рейтинг", ratingText(ratingValue(viewWins, view.length)), "от 0 до 10"]
        ];

  modalOpen(`
    <h2>${esc(name)}</h2>
    <div class="sub">${esc(modeTitle())} · ${rows.length} ${plural(rows.length, ["матч", "матча", "матчей"])}</div>
    ${record}
    ${tabs}
    ${detailCards(cards)}
    <div class="match-hero map-hero">
      <img class="mapbig" data-fallback src="${esc(mapImg(rows[0]) || "")}" alt="">
      <div class="mapmeta">${esc(name)}</div>
    </div>

    ${detailBlock("История матчей", sequenceChart(
      view,
      (m) =>
        active === "enemy"
          ? (isEscape(m) ? "win" : "loss")
          : (() => {
              const k = killerKillsInMatch(m);
              return k >= STRONG_KILLS ? "win" : k >= MID_KILLS ? "mid" : "loss";
            })(),
      (m) =>
        `${dateShort(m.start)}\n${mapTitle(m.mapName)}\n` +
        (active === "enemy"
          ? `Я: ${myCharacterName(m)}\n${isEscape(m) ? "сбежал" : "умер"}`
          : `${killerKillsInMatch(m)} убийств`),
      () => active !== "enemy"
    ))}
    ${mapPreview}

    <div class="detail-grid">
      ${detailBlock("Убийцы на этой карте", previewFold(killerStrip, "map-killers", killsTable))}
      ${detailBlock("Тиммейты на этой карте", matesBlock)}
      ${detailBlock("Мои выжившие на этой карте", previewFold(survStrip, "map-survivors", survTable))}
      ${detailBlock("Мои перки на этой карте", previewFold(perkStrip, "map-perks", perkTable("map-perks", mapPerkRows, "mine", surv.length, "Мой побег")))}
    </div>

    ${detailBlock("Матчи", matchesTable(view))}
    ${teamPerksBlock}
    ${teamItemsBlock}
    ${myItemsBlock}
    ${killerPerksBlock}
    ${enemyPerksBlock}
    ${enemyItemsBlock}
    ${againstBlock}
  `);
}

/* ==========================================================================
   Общие блоки страниц: перки, предметы, комбинатор.
   Собирается в dashboard.js скриптом dev/build.js. Не редактировать бандл.
   ========================================================================== */
/* Стороны слайдера охвата: одна таблица для страниц сущностей и комбо.
   role — роль страницы: убийца или выживший. */
function sideSpec(role) {
  return role === "killer"
    ? {
        order: ["enemy", "all", "me"],
        labels: { enemy: "Против убийцы", all: "Общая", me: "За убийцу" },
        roles: { enemy: "survivor", all: "all", me: "killer" }
      }
    : {
        order: ["mate", "me", "enemy"],
        labels: { mate: "Тиммейт", me: "Мои игры", enemy: "Соперник" },
        roles: { mate: "survivor", me: "all", enemy: "killer" }
      };
}

/* Счётчики сторон по записям страницы (перк/предмет): all — сумма me+enemy. */
function sideCounts(entries) {
  const counts = { me: 0, mate: 0, enemy: 0, all: 0 };
  for (const e of entries) {
    counts[e.side] += 1;
    if (e.side === "me" || e.side === "enemy") counts.all += 1;
  }
  return counts;
}

function sideEntriesOf(entries, side) {
  return !side || side === "all" ? entries : entries.filter((e) => e.side === side);
}

/* Уникальные матчи выбранной стороны — для комбо-страницы. */
function sideRowsOf(entries, side) {
  return [...new Map(sideEntriesOf(entries, side).map((e) => [e.m.key, e.m])).values()];
}

/* Модель сторон субъекта — одна для страницы сущности и комбинатора.
   Субъект — сущность, с чьей страницы открыли список: убийца, выживший,
   перк, предмет или карта. Роль субъекта задаёт и вкладки, и исход матча. */
function subjectSpec(subject) {
  const role = subject && subject.role === "killer" ? "killer" : "survivor";
  return {
    ...sideSpec(role),
    role,
    defaultSide: role === "killer" ? "all" : "me"
  };
}

/* Стартовая сторона. Свои вкладки (fromTab) уважаем всегда; без «умных
   блоков» — средняя позиция страницы; с ними — сторона блока с поправкой
   на роль главного слайдера. Нулевая сторона не перескакивает: её
   показывает заглушка, как на страницах сущностей. */
function startSide(requested, spec, fromTab) {
  const order = spec && Array.isArray(spec.order) ? spec.order : ["enemy", "all", "me"];
  const fallback = (spec && spec.defaultSide) || "all";
  const side = requested === "mine" ? "me" : requested;

  if (fromTab) return order.includes(side) ? side : fallback;

  const smart = !!(
    window.dbdSettings &&
    typeof window.dbdSettings.isSmartBlocks === "function" &&
    window.dbdSettings.isSmartBlocks()
  );
  if (!smart) return fallback;
  if (side === "mate" || side === "enemy" || side === "all") {
    return order.includes(side) ? side : fallback;
  }

  const main =
    (typeof state !== "undefined" && state && state.filters && state.filters.role) || "all";
  if (main === "killer") return spec.role === "survivor" ? "enemy" : "me";
  if (main === "survivor") return spec.role === "killer" ? "enemy" : "me";
  return order.includes(side) ? side : fallback;
}

/* Записи субъекта: те же, что строят страницы сущностей. */
function killerEntriesFor(key) {
  const out = [];
  const seen = new Set();

  for (const m of filtered({ ignoreRole: true, stats: true, withDraws: true })) {
    if (m.role === "survivor") {
      const k = killerList(m).find(
        (x) => sameId(killerKey(x), key) || sameId(x.name, key)
      );
      if (!k) continue;
      const pid = killerKey(k);
      const sig = `${m.key}|${pid}`;
      if (seen.has(sig)) continue;
      seen.add(sig);
      out.push({ m, p: k, role: "killer", side: "enemy", pid, name: k.name });
    } else if (m.me && (sameId(idOf(m.me), key) || sameId(m.me.name, key))) {
      const pid = idOf(m.me);
      const sig = `${m.key}|${pid}`;
      if (seen.has(sig)) continue;
      seen.add(sig);
      out.push({ m, p: m.me, role: "killer", side: "me", pid, name: m.me.name });
    }
  }

  return out;
}

function survivorEntriesFor(id) {
  const out = [];
  const seen = new Set();

  for (const m of filtered({ ignoreRole: true, stats: true, withDraws: true })) {
    if (m.role === "survivor" && m.me && (sameId(idOf(m.me), id) || sameId(m.me.name, id))) {
      const pid = idOf(m.me) || id;
      const sig = `${m.key}|${pid}`;
      if (seen.has(sig)) continue;
      seen.add(sig);
      out.push({ m, p: m.me, role: "survivor", side: "me", pid, name: m.me.name });
    }

    const t = matchPlayers(m).find(
      (p) =>
        !p.isMe &&
        p.role === "survivor" &&
        (sameId(p.id, id) || sameId(p.name, id))
    );
    if (!t) continue;
    const pid = idOf(t) || id;
    const sig = `${m.key}|${pid}`;
    if (seen.has(sig)) continue;
    seen.add(sig);
    out.push({
      m,
      p: t,
      role: "survivor",
      side: m.role === "killer" ? "enemy" : "mate",
      pid,
      name: t.name
    });
  }

  return out;
}

function mapEntriesFor(mapId) {
  const out = [];
  for (const m of filtered({ stats: true, withDraws: true })) {
    if (!(sameId(m.mapId, mapId) || sameId(m.mapName, mapId))) continue;
    out.push({
      m,
      p: m.me,
      role: m.role === "killer" ? "killer" : "survivor",
      side: m.role === "survivor" ? "enemy" : "me",
      pid: idOf(m.me)
    });
  }
  return out;
}

/* Записи подношений и аддонов по роли владельца: убийца или выживший.
   Сторона считается от игрока: «мои игры» / «тиммейт» / «соперник». */
function loadoutEntityEntriesFor(key, role, field) {
  const out = [];
  const seen = new Set();

  for (const m of filtered({ stats: true, withDraws: true })) {
    for (const p of matchPlayers(m)) {
      if (role === "killer" && p.role !== "killer") continue;
      if (role !== "killer" && p.role === "killer") continue;

      const l = p.loadout || {};
      const entries = field === "offering" ? (l.offering ? [l.offering] : []) : (l.addons || []);
      if (!entries.some((x) => sameId(idOf(x), key))) continue;

      const pid = idOf(p);
      const sig = `${m.key}|${pid}`;
      if (seen.has(sig)) continue;
      seen.add(sig);

      const side =
        p.isMe ? "me" : role === "killer" ? "enemy" : m.role === "killer" ? "enemy" : "mate";

      out.push({ m, p, side, pid });
    }
  }

  return out;
}

function offeringEntriesFor(key, role) {
  return loadoutEntityEntriesFor(key, role, "offering");
}

function addonEntriesFor(key, role) {
  return loadoutEntityEntriesFor(key, role, "addons");
}

function subjectEntriesFor(subject, ctx) {
  if (!subject || !subject.key) return [];
  let list = [];
  if (subject.kind === "killer") list = killerEntriesFor(subject.key);
  else if (subject.kind === "survivor") list = survivorEntriesFor(subject.key);
  else if (subject.kind === "map") list = mapEntriesFor(subject.key);
  else if (subject.kind === "perk") list = perkEntriesFor(subject.key);
  else if (subject.kind === "item") list = itemEntriesFor(subject.key, subject.comboKey || (ctx && ctx.itemCombo));
  else if (subject.kind === "offering") list = offeringEntriesFor(subject.key, subject.role);
  else if (subject.kind === "addon") list = addonEntriesFor(subject.key, subject.role);
  if (
    ctx &&
    ctx.who &&
    (subject.kind === "perk" || subject.kind === "item" || subject.kind === "offering" || subject.kind === "addon")
  ) {
    list = list.filter((e) => sameId(e.pid, ctx.who) || sameId(e.name, ctx.who));
  }
  return list;
}

/* Субъект из контекста перехода. Новые ссылки кладут его явно; старые
   контексты перка/предмета дают его через type/key. */
function ctxSubject(ctx) {
  if (!ctx) return null;
  if (ctx.subject && ctx.subject.kind && (ctx.subject.key || ctx.subject.id)) {
    const key = ctx.subject.key || ctx.subject.id;
    return { ...ctx.subject, key, role: ctx.subject.role || (ctx.subject.kind === "killer" || ctx.subject.kind === "map" ? "killer" : "survivor") };
  }
  if (ctx.type && ctx.key) {
    const role =
      ctx.role === "killer" || ctx.role === "survivor"
        ? ctx.role
        : ctx.type === "killer" || ctx.type === "map"
          ? "killer"
          : "survivor";
    return { kind: ctx.type, key: ctx.key, role, comboKey: ctx.itemCombo };
  }
  const combo = Array.isArray(ctx.combo) ? ctx.combo.filter(Boolean) : [];
  const player = combo.find((e) => e && (e.kind === "killer" || e.kind === "survivor"));
  if (player) {
    const key = player.id || player.key || player.name;
    const role = ctx.role === "killer" || ctx.role === "survivor" ? ctx.role : player.kind;
    return { kind: player.kind, key, role };
  }
  return null;
}

/* Одна сущность комбо в матче. Виды те же, что складывает nextCombo. */
function matchHasEntity(m, e) {
  if (!e || !m) return true;
  const key = e.key || e.id || e.name;

  if (e.kind === "killer") {
    if (
      m.role === "killer" &&
      m.me &&
      (sameId(idOf(m.me), key) || sameId(m.me.name, key))
    ) {
      return true;
    }
    return killerList(m).some(
      (k) => sameId(killerKey(k), key) || sameId(k.name, key)
    );
  }
  if (e.kind === "survivor") {
    return matchPlayers(m).some(
      (p) => p.role === "survivor" && (sameId(p.id, key) || sameId(p.name, key))
    );
  }
  if (e.kind === "perk") {
    return matchPlayers(m).some((p) =>
      ((p.loadout && p.loadout.perks) || []).some(
        (x) => sameId(x.id, key) || sameId(x.name, key)
      )
    );
  }
  if (e.kind === "item") {
    return matchPlayers(m).some((p) => {
      if (p.role === "killer") return false;
      const l = p.loadout || {};
      if (!l.item || !(sameId(idOf(l.item), key) || sameId(l.item.name, key))) return false;
      return !e.comboKey || itemComboKey(l) === e.comboKey;
    });
  }
  if (e.kind === "map") {
    return (
      sameId(m.mapId, key) ||
      sameId(m.mapName, key) ||
      sameId(m.mapName, e.name)
    );
  }
  if (e.kind === "offering") {
    return matchPlayers(m).some((p) => {
      const o = p.loadout && p.loadout.offering;
      return o && (sameId(idOf(o), key) || sameId(o.name, key));
    });
  }
  if (e.kind === "addon") {
    return matchPlayers(m).some((p) =>
      ((p.loadout && p.loadout.addons) || []).some((a) => sameId(idOf(a), key))
    );
  }
  return true;
}

function comboAllowsMatch(m, combo) {
  if (!Array.isArray(combo)) return true;
  return combo.filter(Boolean).every((e) => matchHasEntity(m, e));
}

/* Исход матча для субъекта: убийца — убийства (кроме «Против», где
   считается мой побег), выживший — побег владельца. */
function subjectOutcome(group, subject, side) {
  return perkGroupResult(group, subject.role === "killer" ? "killer" : "survivor", side);
}

/* Игрок-субъект в матче: для комбо с картой берём человека из состава,
   иначе — владельца записи субъекта. */
function subjectPlayerFromCombo(m, combo, kind) {
  const e = (combo || []).find((x) => x && (x.kind === "killer" || x.kind === "survivor"));
  if (!e) return null;
  const key = e.id || e.key || e.name;
  if (kind === "killer" || e.kind === "killer") {
    if (m.role === "killer" && m.me && sameId(idOf(m.me), key)) return m.me;
    return killerList(m).find((k) => sameId(killerKey(k), key)) || null;
  }
  return matchPlayers(m).find(
    (p) => p.role === "survivor" && sameId(p.id || p.name, key)
  ) || null;
}

function collectPerksForKiller(rows, key) {
  return collectLoadout(
    rows,
    (m) => killerList(m).filter((k) => sameId(killerKey(k), key)),
    "perks",
    { escaped: (p, m) => isEscape(m), draw: (p, m) => isDraw(m) }
  ).sort(byMatches);
}

function groupTeammates(rows) {
  const map = new Map();

  for (const m of rows) {
    for (const t of m.teammates || []) {
      if (!t || !t.name) continue;
      const key = idOf(t);
      const row = map.get(key) || {
        id: key,
        name: t.name,
        img: t.img || null,
        matches: 0,
        escapes: 0,
        draws: 0,
        duration: 0,
        last: 0,
        keys: []
      };
      row.matches += 1;
      if (escaped(t)) row.escapes += 1;
      if (isDrawFor(t)) row.draws += 1;
      row.duration += Number(m.duration) || 0;
      row.last = Math.max(row.last, Number(m.start) || 0);
      row.keys.push(m.key);
      map.set(key, row);
    }
  }

  return [...map.values()]
    .sort((a, b) => b.matches - a.matches)
    .map((r) => ({
      ...r,
      decided: r.matches - r.draws,
      avgDur: r.matches ? r.duration / r.matches : 0
    }));
}

function collectTeammatePerks(rows) {
  return collectLoadout(rows, (m) => m.teammates || [], "perks", {
    escaped: (p) => escaped(p),
    draw: (p) => isDrawFor(p)
  }).sort(byMatches);
}

function teammatesTable(key, rows, opts = {}) {
  const rated = ratingRows(rows, (r) => r.decided, (r) => r.escapes);
  const attr = opts.attr || ((r) => `data-survivor="${esc(r.id)}"`);
  const title = opts.title || ((r) => `${r.name} · матчи`);
  const subtitle = opts.subtitle || "Тиммейт";
  const ctx = opts.ctx || null;

  return previewTable(
    key,
    rated.map((r) => ({ ...r, __attr: attr(r) })),
    [
      {
        key: "name",
        label: "Выживший",
        render: (r) =>
          `<span class="charbadge"><img data-fallback src="${esc(playerImg(r, "survivor") || "")}" alt="${esc(r.name)}">` +
          `<span class="link" ${attr(r)}>${esc(r.name)}</span></span>`
      },
      {
        key: "matches",
        label: "Встречи",
        num: true,
        tip: TIP_TEAMMATE_MATCHES,
        render: (r) =>
          matchCountLink(
            r,
            title(r),
            matchCtxSubtitle(typeof ctx === "function" ? ctx(r) : ctx, subtitle),
            typeof ctx === "function" ? ctx(r) : ctx
          )
      },
      { key: "escapeRate", label: "Побег", num: true, render: (r) => pct(r.escapes, r.decided) },
      ratingColumn(),
      { key: "avgDur", label: "Ср. время", num: true, render: (r) => dur(r.avgDur) },
      { key: "last", label: "Последняя", num: true, render: (r) => (r.last ? dateShort(r.last) : "—") }
    ],
    { empty: "Нет данных." }
  );
}

function perkTable(key, rows, source, total, escapeLabel, who, side) {
  const rated = ratingRows(rows, (r) => r.decided, (r) => r.escapes);
  return previewTable(
    key,
    rated,
    [
      {
        key: "name",
        label: "Перк",
        render: (r) => loadoutIcon(r, "perk", source, total, who, side, true) + esc(r.name)
      },
      {
        key: "matches",
        label: "Матчи",
        num: true,
        render: (r) =>
          matchCountLink(
            r,
            r.name,
            "Матчи с перком",
            who ? { role: source === "killer" ? "killer" : "survivor", who, side: side || "" } : null
          )
      },
      { key: "escapeRate", label: escapeLabel || "Побег", num: true, render: (r) => pct(r.escapes, r.decided) },
      ratingColumn()
    ],
    { empty: "Нет данных о перках (старые матчи их не содержат)." }
  );
}

function itemCards(rows, source) {
  const sorted = (rows || []).slice().sort(byMatches);
  return previewCards(sorted, {
    attr: (r) => `data-item="${esc(r.key)}" data-item-src="${esc(source)}"`,
    cardClass: "item-card",
    icon: (r) => itemTileIcon(r),
    name: (r) => r.name,
    sub: (r) => cardStats(r).text,
    subHtml: (r) => cardStats(r).html
  });
}

function itemTable(key, rows, source, total, escapeLabel) {
  const rated = ratingRows(rows, (r) => r.decided, (r) => r.escapes);
  return previewTable(
    key,
    rated,
    [
      { key: "name", label: "Предмет", render: (r) => itemLabel(r, total, source) },
      {
        key: "matches",
        label: "Матчи",
        num: true,
        render: (r) => countEntityLink("item", r.key, r.matches, { source })
      },
      { key: "escapeRate", label: escapeLabel || "Побег", num: true, render: (r) => pct(r.escapes, r.decided) },
      ratingColumn()
    ],
    { empty: "Нет данных о предметах." }
  );
}

function nextCombo(combo, entity) {
  const current = Array.isArray(combo) ? combo.filter(Boolean) : [];

  /* Клик по сущности, которая уже в составе, ничего не меняет: страница
     не должна перерисовываться на того же персонажа или перк. */
  const same = current.findIndex((e) => comboEntitySame(e, entity));
  if (same >= 0) {
    const copy = current.slice();
    copy[same] = entity;
    return copy;
  }

  /* Убийца, карта и предмет занимают свою ячейку и заменяют прежний такой же.
     Перки складываются: «убийца + перк + ещё перк» — это пересечение двух
     перков, а не замена. Выжившие тоже складываются (тиммейты). */
  const soloKinds = ["killer", "map", "item"];
  const base = soloKinds.includes(entity.kind)
    ? current.filter((e) => e.kind !== entity.kind)
    : current.slice();

  /* В шапке не больше трёх сущностей. Если места нет, сначала уступает
     карта, затем перк/предмет, затем самый старый элемент. */
  if (base.length >= 3) {
    const mapIndex = base.findIndex((e) => e.kind === "map");
    if (mapIndex >= 0) base.splice(mapIndex, 1);
    else {
      const buildIndex = base.findIndex((e) => e.kind === "perk" || e.kind === "item");
      if (buildIndex >= 0) base.splice(buildIndex, 1);
      else base.shift();
    }
  }

  return [...base, entity];
}

const MATCH_BUILD_TOKENS = ["с перком", "с предметом"];
const MATCH_RELATION_TOKENS = ["с тиммейтом", "против выжившего", "против убийцы", "за убийцу"];
const MATCH_MAP_TOKEN = "на карте";

function matchLabelTokens(label) {
  const text = label || "";
  return {
    build: MATCH_BUILD_TOKENS.find((t) => text.includes(t)) || null,
    relation: MATCH_RELATION_TOKENS.find((t) => text.includes(t)) || null,
    map: text.includes(MATCH_MAP_TOKEN) ? MATCH_MAP_TOKEN : null
  };
}

/* Подпись списка собирается из уже показанного среза и нового перехода:
   перк/предмет, связь с человеком и карта складываются, а не затирают друг
   друга. Поэтому «матчи с перком с тиммейтом» после клика по другому перку
   остаются той же выборкой, а не превращаются в «матчи с перком». */
function mergeMatchLabel(base, next) {
  const b = matchLabelTokens(base);
  const n = matchLabelTokens(next);
  return ["матчи", n.build || b.build, n.relation || b.relation, n.map || b.map]
    .filter(Boolean)
    .join(" ");
}

function comboEntitySame(a, b) {
  if (!a || !b || a.kind !== b.kind) return false;
  return sameId(a.id || a.key, b.id || b.key);
}

function matchNextCtx(ctx, entity, label) {
  const combo = nextCombo(ctx && ctx.combo, entity);
  return {
    ...(ctx || {}),
    head: null,
    label: mergeMatchLabel(ctx && ctx.label, label),
    combo
  };
}

/* Одна сущность как страница: она же субъект, она же первый слот комбо.
   Нужна для подношений и аддонов, у которых нет отдельной страницы. */
function singleEntityCtx(role, side, entity) {
  return {
    role,
    side,
    subject: { kind: entity.kind, key: entity.key, role },
    combo: [{ ...entity, role }]
  };
}

function matchCtxSubtitle(ctx, fallback) {
  return (ctx && ctx.label) || fallback;
}

function matchEntityAttr(ctx, entity, keys, title, label) {
  /* Подношению и аддону нужна роль владельца: по ней строится их страница. */
  const withOwner =
    entity && (entity.kind === "offering" || entity.kind === "addon") && ctx && ctx.role
      ? { ...entity, role: ctx.role }
      : entity;
  const next = matchNextCtx(ctx, withOwner, label);
  return matchListAttr(keys, title, matchCtxSubtitle(next, label), next);
}

/* «Чаще всего»: выключено — страница сущности, включено — комбинатор. */
function oftenCombinatorEnabled() {
  return !!(
    window.dbdSettings &&
    typeof window.dbdSettings.isOftenCombinator === "function" &&
    window.dbdSettings.isOftenCombinator()
  );
}

function oftenAttr(entityAttr, comboAttr) {
  return oftenCombinatorEnabled() ? comboAttr : entityAttr;
}

function perkEntityOf(r) {
  return { kind: "perk", key: r.key, name: r.name, img: r.img || null };
}

function itemEntityOf(r) {
  return { kind: "item", key: r.key, name: r.name, img: r.img || null };
}

function matchPerkCards(rows, matchCtx) {
  return previewCards(rows, {
    attr: (r) => matchEntityAttr(matchCtx, perkEntityOf(r), r.keys, `${r.name} · матчи`, "матчи с перком"),
    img: (r) => assetFor("perk", r.key, r.img),
    name: (r) => r.name,
    sub: (r) => cardStats(r).text,
    subHtml: (r) => cardStats(r).html
  });
}

function matchPerkTable(key, rows, total, escapeLabel, matchCtx) {
  const rated = ratingRows(rows, (r) => r.decided, (r) => r.escapes);
  return previewTable(
    key,
    rated,
    [
      {
        key: "name",
        label: "Перк",
        render: (r) =>
          `<img class="tableicon" data-fallback src="${esc(assetFor("perk", r.key, r.img))}" alt="">` +
          esc(r.name)
      },
      {
        key: "matches",
        label: "Матчи",
        num: true,
        render: (r) => {
          const next = matchNextCtx(matchCtx, perkEntityOf(r), "матчи с перком");
          const label = matchCtxSubtitle(next, "матчи с перком");
          return matchCountLink(r, `${r.name} · матчи`, label, next);
        }
      },
      { key: "escapeRate", label: escapeLabel || "Побег", num: true, render: (r) => pct(r.escapes, r.decided) },
      ratingColumn()
    ],
    { empty: "Нет данных о перках (старые матчи их не содержат)." }
  );
}

function matchItemCards(rows, matchCtx) {
  return previewCards(rows, {
    attr: (r) => matchEntityAttr(matchCtx, itemEntityOf(r), r.keys, `${r.name} · матчи`, "матчи с предметом"),
    icon: (r) => itemTileIcon(r),
    cardClass: "item-card",
    name: (r) => r.name,
    sub: (r) => cardStats(r).text,
    subHtml: (r) => cardStats(r).html
  });
}

function matchItemTable(key, rows, total, escapeLabel, matchCtx) {
  const rated = ratingRows(rows, (r) => r.decided, (r) => r.escapes);
  return previewTable(
    key,
    rated,
    [
      {
        key: "name",
        label: "Предмет",
        render: (r) =>
          `<img class="tableicon" data-fallback src="${esc(assetFor("item", r.key, r.img))}" alt="">` +
          esc(r.name)
      },
      {
        key: "matches",
        label: "Матчи",
        num: true,
        render: (r) => {
          const next = matchNextCtx(matchCtx, itemEntityOf(r), "матчи с предметом");
          const label = matchCtxSubtitle(next, "матчи с предметом");
          return matchCountLink(r, `${r.name} · матчи`, label, next);
        }
      },
      { key: "escapeRate", label: escapeLabel || "Побег", num: true, render: (r) => pct(r.escapes, r.decided) },
      ratingColumn()
    ],
    { empty: "Нет данных о предметах." }
  );
}

function itemComboEntityOf(row) {
  return {
    kind: "item",
    key: idOf(row.item),
    name: itemComboName(row),
    img: assetFor("item", idOf(row.item)),
    comboKey: row.key
  };
}

function matchItemComboCards(rows, matchCtx) {
  return previewCards(rows, {
    attr: (r) =>
      matchEntityAttr(matchCtx, itemComboEntityOf(r), r.keys, `${itemComboName(r)} · матчи`, "матчи с предметом") +
      ` data-tip="${esc(`${itemComboName(r)} — ${cardStats(r).text}`)}"`,
    icon: itemComboIcon,
    cardClass: "combo-card",
    name: (r) => (r.item && r.item.name) || "",
    sub: (r) => cardStats(r).text,
    subHtml: (r) => cardStats(r).html
  });
}

function matchItemComboTable(key, rows, total, escapeLabel, matchCtx) {
  const rated = ratingRows(rows, (r) => r.decided, (r) => r.escapes);
  return previewTable(
    key,
    rated,
    [
      {
        key: "name",
        label: "Предмет и аддоны",
        render: (r) => comboLabel(
          r,
          total,
          null,
          matchEntityAttr(matchCtx, itemComboEntityOf(r), r.keys, `${itemComboName(r)} · матчи`, "матчи с предметом")
        )
      },
      {
        key: "matches",
        label: "Матчи",
        num: true,
        render: (r) => {
          const next = matchNextCtx(matchCtx, itemComboEntityOf(r), "матчи с предметом");
          const label = matchCtxSubtitle(next, "матчи с предметом");
          return matchCountLink(r, `${itemComboName(r)} · матчи`, label, next);
        }
      },
      { key: "escapeRate", label: escapeLabel || "Побег", num: true, render: (r) => pct(r.escapes, r.decided) },
      ratingColumn()
    ],
    { empty: "Нет данных о предметах с аддонами." }
  );
}

function perkStatsBlock(title, key, rows, source, total, escapeLabel, who, side, matchCtx) {
  if (!rows.length) return "";
  if (matchCtx) {
    return detailBlock(
      title,
      previewFold(matchPerkCards(rows, matchCtx), key, matchPerkTable(key, rows, total, escapeLabel, matchCtx))
    );
  }
  return detailBlock(
    title,
    previewFold(
      perkCards(rows, source, who, side),
      key,
      perkTable(key, rows, source, total, escapeLabel, who, side)
    )
  );
}

function itemStatsBlock(title, key, rows, source, total, escapeLabel, matchCtx) {
  if (!rows.length) return "";
  if (matchCtx) {
    return detailBlock(
      title,
      previewFold(matchItemCards(rows, matchCtx), key, matchItemTable(key, rows, total, escapeLabel, matchCtx))
    );
  }
  return detailBlock(
    title,
    previewFold(itemCards(rows, source), key, itemTable(key, rows, source, total, escapeLabel))
  );
}

function itemComboCards(rows, source) {
  return previewCards((rows || []).slice().sort(byMatches), {
    attr: (r) =>
      `data-item="${esc(idOf(r.item))}" data-item-combo="${esc(r.key)}"` +
      ` data-item-src="${esc(source)}"` +
      ` data-tip="${esc(`${itemComboName(r)} — ${cardStats(r).text}`)}"`,
    cardClass: "combo-card",
    icon: itemComboIcon,
    name: (r) => (r.item && r.item.name) || "",
    sub: (r) => cardStats(r).text,
    subHtml: (r) => cardStats(r).html
  });
}

function itemComboTable(key, rows, total, escapeLabel, source) {
  const rated = ratingRows(rows, (r) => r.decided, (r) => r.escapes);
  return previewTable(
    key,
    rated,
    [
      {
        key: "name",
        label: "Предмет и аддоны",
        render: (r) => comboLabel(r, total, source)
      },
      {
        key: "matches",
        label: "Матчи",
        num: true,
        render: (r) => matchCountLink(r, itemComboName(r), "Матчи с предметом и аддонами")
      },
      { key: "escapeRate", label: escapeLabel || "Побег", num: true, render: (r) => pct(r.escapes, r.decided) },
      ratingColumn()
    ],
    { empty: "Нет данных о предметах с аддонами." }
  );
}

function itemComboStatsBlock(title, key, rows, total, escapeLabel, source, matchCtx) {
  if (!rows.length) return "";
  return detailBlock(
    title,
    matchCtx
      ? previewFold(matchItemComboCards(rows, matchCtx), key, matchItemComboTable(key, rows, total, escapeLabel, matchCtx))
      : previewFold(itemComboCards(rows, source), key, itemComboTable(key, rows, total, escapeLabel, source))
  );
}

function cornerIcon(entry, kind) {
  const key = idOf(entry);
  if (!key) return "";
  const src = assetFor(kind, key, entry.img);
  return `<img class="loadicon" data-fallback src="${esc(src)}" data-tip="${esc(entry.name || key)}" alt="${esc(entry.name || key)}">`;
}

/* Одно подношение в общей строке: при наведении подсказка перечисляет
   топ-3, чтобы не занимать место тремя иконками. */
function cornerOffering(rows) {
  const list = (rows || []).filter(Boolean).slice(0, 3);
  if (!list.length) return "";

  const top = list[0];
  const src = assetFor("offering", top.key || top.id, top.img);
  const names = list.map((r) => r.name).filter(Boolean).join(", ");
  const tip = names ? `Топ 3 подношений: ${names}` : "Топ 3 подношений";

  return `<img class="loadicon corner-offering" data-fallback src="${esc(src || "")}"` +
    ` data-tip="${esc(tip)}" alt="${esc(top.name || "Подношение")}">`;
}

/* Уголок персонажа: одна строка «Популярное» — перки, предмет с аддонами
   и подношение последним. Группы разделены тонкой чертой. */
function charCorner(offeringRows, build = {}) {
  const offering = cornerOffering(offeringRows);
  const groups = [build.perks || "", build.extras || "", offering].filter(Boolean);
  if (!groups.length) return "";

  return `<div class="char-corner">
    <div class="cap" data-tip="Самый популярный выбор для каждого слота">Самое популярное</div>
    <div class="icons">${groups.join('<span class="corner-sep"></span>')}</div>
  </div>`;
}

function peopleStatsBlock(title, key, rows, opts) {
  const comboList = opts.matchCtx && Array.isArray(opts.matchCtx.combo) ? opts.matchCtx.combo : [];
  const comboSurvivors = new Set(
    comboList
      .filter((e) => e && e.kind === "survivor")
      .map((e) => String(e.id || e.key))
  );
  const agg = groupTeammates(rows).filter(
    (r) => !comboSurvivors.has(String(r.id)) && !comboSurvivors.has(String(r.key))
  );
  if (!agg.length) return "";

  const listCtx = (r) => {
    const entity = { kind: "survivor", id: r.id || r.key, name: r.name, img: playerImg(r, "survivor") };
    return matchNextCtx(opts.matchCtx, entity, opts.label);
  };
  const attr = (r) => {
    const ctx = listCtx(r);
    return matchListAttr(r.keys, `${r.name} · матчи`, matchCtxSubtitle(ctx, opts.label), ctx);
  };
  const table = teammatesTable(key, agg, {
    attr,
    subtitle: opts.label,
    ctx: listCtx
  });

  return detailBlock(title, previewFold(personCards(agg, "survivor", attr), key, table));
}

/* ==========================================================================
   Страница выжившего.
   Собирается в dashboard.js скриптом dev/build.js. Не редактировать бандл.
   ========================================================================== */
function openSurvivor(id, side, fromTab) {
  const all = [];

  for (const m of filtered({ ignoreRole: true, stats: true, withDraws: true })) {
    if (m.role === "survivor" && m.me && sameId(m.me.id || m.me.name, id)) {
      all.push({
        m,
        kind: "me",
        id: idOf(m.me) || id,
        status: m.me.status,
        score: m.me.score || 0,
        loadout: m.me.loadout || null,
        name: m.me.name,
        img: m.me.img || null
      });
    }

    const t = matchPlayers(m).find(
      (p) => !p.isMe && p.role === "survivor" && sameId(p.id || p.name, id)
    );

    if (t) {
      all.push({
        m,
        kind: m.role === "killer" ? "enemy" : "mate",
        id: idOf(t) || id,
        status: t.status,
        score: t.score || 0,
        loadout: t.loadout || null,
        name: t.name,
        img: t.img || null
      });
    }
  }

  if (!all.length) return;

  const counts = { me: 0, mate: 0, enemy: 0 };
  for (const r of all) counts[r.kind] += 1;

  let active = startSide(side, subjectSpec({ role: "survivor" }), fromTab);
  if (active !== "me" && active !== "mate" && active !== "enemy") active = "me";

  if (!beginDetailPage({ kind: "survivor", id, side: active })) return;

  const rows = all.filter((r) => r.kind === active);
  const name = (all.find((r) => r.name) || {}).name || id;
  const portrait = (all.find((r) => r.img) || {}).img || null;
  const escapes = rows.filter((r) => escaped(r)).length;
  const draws = rows.filter((r) => isDrawFor(r)).length;
  const decided = rows.length - draws;

  const perkMap = new Map();
  for (const r of rows) {
    for (const p of (r.loadout && r.loadout.perks) || []) {
      const key = p.id || p.name;
      const row = perkMap.get(key) || { key, name: perkName(key, p.name), matches: 0, escapes: 0, draws: 0, img: p.img || null, keys: [] };
      row.matches += 1;
      if (escaped(r)) row.escapes += 1;
      if (isDrawFor(r)) row.draws += 1;
      row.keys.push(r.m.key);
      perkMap.set(key, row);
    }
  }
  const perkRows = [...perkMap.values()]
    .sort((a, b) => b.matches - a.matches)
    .map((r) => ({ ...r, decided: r.matches - r.draws }));
  const perkStrip = perkCards(perkRows, "survivor", id, active);

  const offeringMap = new Map();

  for (const r of rows) {
    if (!r.loadout) continue;

    const o = r.loadout.offering;
    if (!o) continue;

    const key = idOf(o);
    if (!key) continue;

    const row = offeringMap.get(key) || { key, name: o.name || key, img: o.img || null, matches: 0 };
    row.matches += 1;
    if (!row.img && o.img) row.img = o.img;
    offeringMap.set(key, row);
  }

  const topOfferingRows = [...offeringMap.values()]
    .sort((a, b) => b.matches - a.matches || a.name.localeCompare(b.name, "ru"))
    .slice(0, 3);

  const maps = new Map();
  for (const r of rows) {
    const mapKey = r.m.mapId || r.m.mapName || "?";
    const row = maps.get(mapKey) || { id: mapKey, name: mapTitle(r.m.mapName || r.m.mapId), matches: 0, escapes: 0, draws: 0, duration: 0, keys: [] };
    row.matches += 1;
    row.duration += r.m.duration;
    if (escaped(r)) row.escapes += 1;
    if (isDrawFor(r)) row.draws += 1;
    row.keys.push(r.m.key);
    maps.set(mapKey, row);
  }
  const mapRows = [...maps.values()]
    .sort((a, b) => b.matches - a.matches)
    .map((r) => ({
      ...r,
      decided: r.matches - r.draws,
      avgDur: r.matches ? r.duration / r.matches : 0
    }));

  const survivorSubject = { kind: "survivor", key: id, role: "survivor" };
  const sideCtx = { role: "survivor", who: id, side: active, subject: survivorSubject };
    const survivorEntity = {
      kind: "survivor",
      id,
      name,
      img: playerImg({ id, img: portrait }, "survivor")
    };
    const svBaseCtx = { role: "survivor", side: active, subject: survivorSubject, combo: [survivorEntity] };
  const mapCardCtx = (r) => ({
    ...sideCtx,
    label: "матчи на карте",
    combo: [survivorEntity, { kind: "map", id: r.id, name: r.name, img: mapArt(r.id) }]
  });
  const mapCardAttr = (r) =>
    matchListAttr(r.keys, `${r.name} · матчи`, "матчи на карте", mapCardCtx(r));

  const mapStrip = previewCards(mapRows, {
    attr: mapCardAttr,
    img: (r) => mapArt(r.id),
    name: (r) => r.name,
    sub: (r) => cardStats(r).text,
    subHtml: (r) => cardStats(r).html
  });

  const killers = new Map();
  for (const r of rows) {
    for (const k of killerList(r.m)) {
      const key = killerKey(k);
      const row = killers.get(key) || { key, name: k.name, img: k.img || null, matches: 0, escapes: 0, draws: 0, keys: [] };
      row.matches += 1;
      if (escaped(r)) row.escapes += 1;
      if (isDrawFor(r)) row.draws += 1;
      row.keys.push(r.m.key);
      killers.set(key, row);
    }
  }
  const killerRows = [...killers.values()]
    .sort((a, b) => b.matches - a.matches)
    .map((r) => ({ ...r, decided: r.matches - r.draws }));

  const mapTable = previewTable(
    "sv-maps",
    ratingRows(mapRows, (r) => r.decided, (r) => r.escapes).map((r) => ({
      ...r,
      __attr: `data-map="${esc(r.id)}"`
    })),
    [
      { key: "name", label: "Карта", render: (r) => mapCell(r.name, mapArt(r.id), r.id) },
      {
        key: "matches",
        label: "Матчи",
        num: true,
        render: (r) => matchCountLink(r, `${r.name} · матчи`, "матчи на карте", mapCardCtx(r))
      },
      { key: "escapeRate", label: "Побег", num: true, render: (r) => pct(r.escapes, r.decided) },
      ratingColumn(),
      { key: "avgDur", label: "Ср. время", num: true, render: (r) => dur(r.avgDur) }
    ]
  );

  const subjectByKey = new Map(rows.map((r) => [r.m.key, r]));
  const matchesHtml = matchesTable(rows.map((r) => r.m), {
    subjectOf: (m) => subjectByKey.get(m.key),
    kindOf: () => "survivor",
    subjectLabel: "Выживший",
    subjectSide: active
  });

  /* Карточка убийцы на странице выжившего показывает статистику встреч
     с ним, поэтому ведёт в матчи этой выборки, а не на общую страницу. */
  const killerListCtx = (r) => ({
    role: "survivor",
    who: id,
    side: active,
    subject: survivorSubject,
    label: "матчи против убийцы",
    combo: [
      survivorEntity,
      { kind: "killer", id: r.id || r.key || killerKey(r), name: r.name, img: playerImg(r, "killer") }
    ]
  });
  const killerListAttr = (r) =>
    matchListAttr(r.keys, `${r.name} · матчи`, "матчи против убийцы", killerListCtx(r));
  const topKillerCards = personCards(killerRows, "killer", killerListAttr);

  const killerTable = previewTable(
    "sv-killers",
    ratingRows(killerRows, (r) => r.decided, (r) => r.escapes).map((r) => ({
      ...r,
      __attr: `data-killer="${esc(r.key)}"`
    })),
    [
      {
        key: "name",
        label: "Убийца",
        render: (r) =>
          `<span class="charbadge"><img data-fallback src="${esc(playerImg(r, "killer") || "")}" alt="${esc(r.name)}">` +
          `<span class="link" data-killer="${esc(r.key)}">${esc(r.name)}</span></span>`
      },
      {
        key: "matches",
        label: "Матчи",
        num: true,
        render: (r) =>
          matchCountLink(r, `${r.name} · матчи`, "матчи против убийцы", killerListCtx(r))
      },
      { key: "escapeRate", label: "Побег", num: true, render: (r) => pct(r.escapes, r.decided) },
      ratingColumn()
    ]
  );

  const killerBlock = killerRows.length
    ? previewFold(topKillerCards, "sv-killers", killerTable)
    : '<div class="empty">Нет данных.</div>';

  const teammateBlock = rows.length
    ? peopleStatsBlock("Тиммейты", "sv-mates", rows.map((r) => r.m), {
        role: "survivor",
        side: active,
        label: "матчи с тиммейтом",
        matchCtx: {
          role: "survivor",
          who: id,
          side: active,
          subject: survivorSubject,
          combo: [survivorEntity]
        }
      })
    : "";

  const matePerkRows = rows.length ? collectTeammatePerks(rows.map((r) => r.m)) : [];
  const mateItemRows = rows.length
    ? collectItemCombos(rows.map((r) => r.m), (m) => m.teammates, {
        escaped: (p) => escaped(p),
        draw: (p) => isDrawFor(p)
      }).sort(byMatches)
    : [];
  const matePerksBlock = matePerkRows.length
    ? perkStatsBlock("Перки тиммейтов", "sv-mate-perks", matePerkRows, "mate", rows.length, "Их побег", undefined, undefined, svBaseCtx)
    : "";
  const mateItemsBlock = mateItemRows.length
    ? itemComboStatsBlock("Предметы тиммейтов", "sv-mate-items", mateItemRows, rows.length, "Их побег", "mine", svBaseCtx)
    : "";

  const escapeLabel = active === "me" ? "Мой побег" : "Их побег";
  const sideLabel = active === "me" ? "мои матчи" : active === "mate" ? "как тиммейт" : "как соперник";
  const itemSource = active === "me" ? "mine" : active === "mate" ? "mate" : "enemy";
  const itemRows = collectLoadout(rows, (r) => [{ loadout: r.loadout }], "item", {
    escaped: (p, r) => escaped(r),
    draw: (p, r) => isDrawFor(r)
  });
  const itemStrip = itemCards(itemRows, itemSource);
  const itemComboRows = collectItemCombos(rows, (r) => [{ loadout: r.loadout }], {
    escaped: (p, r) => escaped(r),
    draw: (p, r) => isDrawFor(r)
  }).sort(byMatches);
  const svMateRows = rows.length ? groupTeammates(rows.map((r) => r.m)) : [];

  const offeringRows = collectLoadout(rows, (r) => [r], "offering").sort(byMatches);

  const svPreview = previewBlock([
    previewCategory("С тиммейтом", svMateRows, {
      total: rows.length,
      unit: ["тиммейт", "тиммейта", "тиммейтов"],
      name: (r) => r.name,
      img: (r) => playerImg(r, "survivor"),
      attr: (r) =>
        oftenAttr(
          `data-survivor="${esc(r.id)}" data-surv-side="mate"`,
          matchEntityAttr(
            svBaseCtx,
            { kind: "survivor", id: r.id, name: r.name, img: playerImg(r, "survivor") },
            r.keys,
            `${r.name} · матчи`,
            "матчи с тиммейтом"
          )
        )
    }),
    previewCategory("С перком", perkRows, {
      total: rows.length,
      unit: ["перк", "перка", "перков"],
      name: (r) => r.name,
      img: (r) => assetFor("perk", r.key, r.img),
      attr: (r) =>
        oftenAttr(
          `data-perk="${esc(r.key)}" data-perk-src="survivor"`,
          matchEntityAttr(svBaseCtx, perkEntityOf(r), r.keys, `${r.name} · матчи`, "матчи с перком")
        )
    }),
    previewCategory("Против убийцы", killerRows, {
      total: rows.length,
      unit: ["убийца", "убийцы", "убийц"],
      name: (r) => r.name,
      img: (r) => playerImg(r, "killer"),
      attr: (r) =>
        oftenAttr(
          `data-killer="${esc(r.key)}"`,
          matchEntityAttr(
            svBaseCtx,
            { kind: "killer", id: r.key, name: r.name, img: playerImg(r, "killer") },
            r.keys,
            `${r.name} · матчи`,
            "матчи против убийцы"
          )
        )
    }),
    previewCategory("С предметом", itemComboRows, {
      total: rows.length,
      unit: ["набор", "набора", "наборов"],
      name: (r) => (r.item && r.item.name) || "",
      tipName: itemComboName,
      icon: itemComboIcon,
      attr: (r) =>
        oftenAttr(
          `data-item="${esc(idOf(r.item))}" data-item-combo="${esc(r.key)}" data-item-src="${esc(itemSource)}"`,
          matchEntityAttr(
            svBaseCtx,
            {
              kind: "item",
              key: idOf(r.item),
              name: itemComboName(r),
              img: assetFor("item", idOf(r.item)),
              comboKey: r.key
            },
            r.keys,
            `${itemComboName(r)} · матчи`,
            "матчи с предметом"
          )
        )
    }),
    previewCategory("На карте", mapRows, {
      total: rows.length,
      unit: ["карта", "карты", "карт"],
      name: (r) => r.name,
      img: (r) => mapArt(r.id),
      attr: (r) =>
        oftenAttr(
          `data-map="${esc(r.id)}"`,
          matchEntityAttr(
            svBaseCtx,
            { kind: "map", id: r.id, name: r.name, img: mapArt(r.id) },
            r.keys,
            `${r.name} · матчи`,
            "матчи на карте"
          )
        )
    }),
    previewCategory("Перки тиммейтов", matePerkRows, {
      total: rows.length,
      unit: ["перк", "перка", "перков"],
      name: (r) => r.name,
      img: (r) => assetFor("perk", r.key, r.img),
      attr: (r) =>
        oftenAttr(
          `data-perk="${esc(r.key)}" data-perk-src="mate"`,
          matchEntityAttr(svBaseCtx, perkEntityOf(r), r.keys, `${r.name} · матчи`, "матчи с перком")
        )
    }),
    previewCategory("Предметы тиммейтов", mateItemRows, {
      total: rows.length,
      unit: ["набор", "набора", "наборов"],
      name: (r) => (r.item && r.item.name) || "",
      tipName: itemComboName,
      icon: itemComboIcon,
      attr: (r) =>
        oftenAttr(
          `data-item="${esc(idOf(r.item))}" data-item-combo="${esc(r.key)}" data-item-src="mine"`,
          matchEntityAttr(
            svBaseCtx,
            {
              kind: "item",
              key: idOf(r.item),
              name: itemComboName(r),
              img: assetFor("item", idOf(r.item)),
              comboKey: r.key
            },
            r.keys,
            `${itemComboName(r)} · матчи`,
            "матчи с предметом"
          )
        )
    }),
      previewCategory("Подношения", offeringRows, {
        total: rows.length,
        unit: ["подношение", "подношения", "подношений"],
        name: (r) => r.name,
        img: (r) => assetFor("offering", r.key, r.img),
        attr: (r) =>
          oftenAttr(
            matchListAttr(r.keys, r.name, "подношение", singleEntityCtx("survivor", "me", {
              kind: "offering",
              key: r.key,
              name: r.name,
              img: assetFor("offering", r.key, r.img)
            })),
            matchEntityAttr(
              svBaseCtx,
              {
                kind: "offering",
                key: r.key,
                name: r.name,
                img: assetFor("offering", r.key, r.img)
              },
              r.keys,
              `${r.name} · матчи`,
              "матчи с подношением"
            )
          )
      })
  ]);

  const buildIcon = (entry, kind) => {
    const key = idOf(entry);
    if (!key) return "";
    const src = assetFor(kind, key, entry.img);
    return `<img class="loadicon" data-fallback src="${esc(src)}" data-tip="${esc(entry.name || key)}" alt="">`;
  };
  const topPerks = perkRows.slice(0, 4);
  const topCombo = itemComboRows[0];
  const perkIcons = topPerks.map((p) => buildIcon(p, "perk")).join("");
  const extras = topCombo
    ? buildIcon(topCombo.item, "item") + (topCombo.addons || []).map((a) => buildIcon(a, "addon")).join("")
    : itemRows[0]
    ? buildIcon(itemRows[0], "item")
    : "";

  const sideModel = sideSpec("survivor");
  const tabs = sideTabs(
    "survivor",
    id,
    [
      { value: "mate", label: sideModel.labels.mate, count: counts.mate, role: sideModel.roles.mate },
      { value: "me", label: sideModel.labels.me, count: counts.me, role: sideModel.roles.me },
      { value: "enemy", label: sideModel.labels.enemy, count: counts.enemy, role: sideModel.roles.enemy }
    ],
    active
  );

  const chart = sequenceChart(
    rows.map((r) => r.m),
    (m) => {
      const sub = subjectByKey.get(m.key);
      return isDrawFor(sub) ? "mid" : escaped(sub) ? "win" : "loss";
    },
    (m) => {
      const sub = subjectByKey.get(m.key);
      return `${dateShort(m.start)}\n${mapTitle(m.mapName)}\n` +
        (isDrawFor(sub) ? "ничья" : escaped(sub) ? "сбежал" : "умер");
    },
    () => false
  );

  const noData = rows.length === 0;

  modalOpen(`
    <div class="detail-head">
      <div class="portrait-wrap">
        <img class="portrait-lg" data-fallback src="${esc(playerImg({ id, img: portrait }, "survivor") || "")}" alt="${esc(name)}">
        <span class="role-badge ${active}">${active === "me" ? "личный" : active === "mate" ? "тиммейт" : "соперник"}</span>
      </div>
      <div class="head-main">
        <h2>${esc(name)}</h2>
        <div class="sub">${esc(modeTitle())} · ${all.length} ${plural(all.length, ["матч", "матча", "матчей"])}` +
        ` · я играл: ${num(counts.me)} · тиммейт: ${num(counts.mate)} · соперник: ${num(counts.enemy)}</div>
        ${recordHtml(escapes, decided - escapes, `выжил — умер · ${sideLabel}`)}
      </div>
      ${charCorner(topOfferingRows, { perks: perkIcons, extras })}
    </div>

    ${tabs}

    <div>
    ${detailCards([
      ["Матчей", num(rows.length), sideLabel],
      ["Побег", pct(escapes, decided), `${num(escapes)} из ${num(decided)}`],
      ...(draws ? [["Ничьи", num(draws), "не в процентах"]] : []),
      ["Ср. счёт", num(Math.round(avg(rows, (r) => r.score))), "по матчам"],
      ["Ср. время", dur(avg(rows, (r) => r.m.duration)), "по матчам"],
      ["Рейтинг", ratingText(ratingValue(escapes, decided)), "от 0 до 10", TIP_RATING_ESCAPES],
      ["Убийц встречено", num(killerRows.length), "в этой выборке"]
    ])}

    ${detailBlock("История матчей", chart)}
    ${svPreview}

    <div class="detail-grid">
      ${perkStatsBlock("Перки", "sv-perks", perkRows, "survivor", rows.length, escapeLabel, id, active, svBaseCtx)}
      ${itemStatsBlock("Предметы", "sv-items", itemRows, itemSource, rows.length, escapeLabel, svBaseCtx)}
      ${itemComboStatsBlock("Предметы с аддонами", "sv-item-combos", itemComboRows, rows.length, escapeLabel, itemSource, svBaseCtx)}
      ${teammateBlock}
      ${matePerksBlock}
      ${mateItemsBlock}
      ${detailBlock("Карты", previewFold(mapStrip, "sv-maps", mapTable), { wide: true })}
      ${detailBlock("Против убийцы", killerBlock)}
    </div>

    ${detailBlock("Матчи", matchesHtml)}
    </div>
  `);

  if (noData) showNoDataState(noDataMessage("survivor", active));
}

/* ==========================================================================
   Страница перка.
   Собирается в dashboard.js скриптом dev/build.js. Не редактировать бандл.
   ========================================================================== */
function hasPerk(player, key) {
  return ((player && player.loadout && player.loadout.perks) || []).some((p) => sameId(p.id || p.name, key));
}

function perkEntriesFor(key) {
  const out = [];
  const seen = new Set();

  for (const m of filtered({ stats: true, withDraws: true })) {
    for (const p of matchPlayers(m)) {
      if (!hasPerk(p, key)) continue;

      const role = p.role === "killer" ? "killer" : "survivor";
      const pid = idOf(p);
      const sig = `${m.key}|${role}|${pid}`;
      if (seen.has(sig)) continue;
      seen.add(sig);

      const isMe = !!p.isMe;
      const side =
        isMe ? "me" :
        role === "killer" ? "enemy" :
        m.role === "killer" ? "enemy" : "mate";

      out.push({ m, p, role, side, pid, name: p.name || pid || key });
    }
  }

  return out;
}

function perkMatchGroups(entries) {
  const map = new Map();

  for (const e of entries) {
    const g = map.get(e.m.key) || { m: e.m, entries: [] };
    g.entries.push(e);
    map.set(e.m.key, g);
  }

  return [...map.values()];
}

/* Строка таблицы матчей показывает субъекта страницы, а не «меня».
   Если в матче несколько владельцев, берём того, кто определил результат. */
function subjectMatchOpts(entries, kind, label, side) {
  const byKey = new Map();

  for (const e of entries) {
    const prev = byKey.get(e.m.key);
    if (!prev || (!escaped(prev.p) && escaped(e.p))) byKey.set(e.m.key, e);
  }

  return {
    subjectOf: (m) => (byKey.get(m.key) || {}).p,
    kindOf: () => kind,
    subjectLabel: label,
    subjectSide: side || ""
  };
}

function perkGroupResult(g, role, side) {
  /* Перк убийцы считаем по убийствам: матч может быть за убийцу
     (kills в данных) или против него (по числу погибших выживших). */
  const kills = killerKillsInMatch(g.m);

  /* Сторона «Против убийцы» — матчи моими глазами: результат мой побег,
     а не успех убийцы. Ничья — сдача, а не «умер». */
  if (role === "killer" && side === "enemy") {
    const draw = isDraw(g.m);
    return { win: isEscape(g.m), mid: draw, draw, kills };
  }

  if (role === "killer") {
    const outcome = kills >= STRONG_KILLS ? "win" : kills >= MID_KILLS ? "mid" : "loss";
    return { win: outcome === "win", mid: outcome === "mid", draw: false, kills };
  }

  return {
    win: g.entries.some((e) => escaped(e.p)),
    mid: false,
    draw: g.entries.some((e) => isDrawFor(e.p)),
    kills: 0
  };
}

function perkSideLabel(role, side) {
  if (role === "killer") return side === "me" ? "матчи за убийцу" : side === "all" ? "матчи с перком" : "матчи против убийцы";
  return side === "me" ? "мои матчи" : side === "mate" ? "как тиммейт" : "как соперник";
}

function fmtNum(value, digits = 1) {
  return (Number(value) || 0).toFixed(digits).replace(".", ",");
}

function fmtAvg(value) {
  return fmtNum(value, 1);
}

/* Шапка страниц «персонаж + перк/предмет»: аватар, «+» и плитка перка или
   предмета одного размера (132 px), затем имя, вторая строка и подзаголовок,
   а под ними счёт — как на странице персонажа. Обе плитки есть в обоих режимах,
   поэтому шапка не прыгает; в «Общей статистике» подпись роли скрыта. */
function subjectHead(opts) {
  const portrait = opts.ownerName
    ? `<div class="portrait-wrap">` +
      `<img class="portrait-lg" data-fallback src="${esc(opts.ownerImg || "")}" alt="${esc(opts.ownerName)}">` +
      `${opts.roleLabel ? `<span class="role-badge ${esc(opts.side)}">${esc(opts.roleLabel)}</span>` : ""}` +
      `</div>` +
      `<span class="head-plus">+</span>`
    : "";

  return `<div class="detail-head perk-head">` +
    portrait +
    `<div class="perk-head-visual">${opts.tile}</div>` +
    `<div class="perk-head-main">` +
    `<h2>${opts.nameAttr ? `<span class="link" ${opts.nameAttr}>${esc(opts.name)}</span>` : esc(opts.name)}</h2>` +
    `${
      opts.title
        ? `<div class="perk-head-title">${
            opts.titleAttr
              ? `<span class="link" ${opts.titleAttr}>${esc(opts.title)}</span>`
              : esc(opts.title)
          }</div>`
        : ""
    }` +
    `<div class="sub">${esc(opts.sub)}</div>` +
    `${opts.extra || ""}` +
    `${opts.record || ""}` +
    `</div>` +
    `</div>`;
}

/* Шапка страницы матчей, собранной из нескольких сущностей:
   «выживший + убийца» с двумя портретами, для карты — ещё и превью карты. */
function comboEntityImg(e) {
  if (e.kind === "killer") return playerImg({ id: e.id, img: e.img }, "killer");
  if (e.kind === "survivor") return playerImg({ id: e.id, img: e.img }, "survivor");
  if (e.kind === "map") return mapArt(e.id, e.img);
  if (e.kind === "perk" || e.kind === "item" || e.kind === "addon") {
    return assetFor(e.kind, e.key || e.id, e.img);
  }
  return e.img || null;
}

function comboEntityName(e) {
  const name = esc(e.name || "");
  const id = e.id || e.key;
  if (!id) return name;

  if (e.kind === "killer") {
    return `<span class="link" data-killer="${esc(id)}">${name}</span>`;
  }
  if (e.kind === "survivor") {
    return `<span class="link" data-survivor="${esc(id)}">${name}</span>`;
  }
  if (e.kind === "map") {
    return `<span class="link" data-map="${esc(id)}">${name}</span>`;
  }
  if (e.kind === "perk") {
    return `<span class="link" data-perk="${esc(id)}" data-perk-src="all" data-perk-all="1">${name}</span>`;
  }
  if (e.kind === "item") {
    return `<span class="link" data-item="${esc(id)}" data-item-src="all" data-item-all="1">${name}</span>`;
  }
  if (e.kind === "offering" || e.kind === "addon") {
    const role = e.role === "killer" ? "killer" : e.role === "survivor" ? "survivor" : "";
    if (!role) return name;
    const list = e.kind === "offering" ? offeringEntriesFor(id, role) : addonEntriesFor(id, role);
    const keys = [...new Set(list.map((x) => x.m.key))];
    const sub = e.kind === "offering" ? "подношение" : "аддон";
    const attr = matchListAttr(
      keys,
      e.name || id,
      sub,
      singleEntityCtx(role, "me", { kind: e.kind, key: id, name: e.name, img: e.img })
    );
    return attr ? `<span class="link" ${attr}>${name}</span>` : name;
  }
  return name;
}

function comboHead(combo, subtitle, record, extra) {
  const names = combo.map(comboEntityName).filter(Boolean).join(" + ");
  const tiles = combo
    .map((e) => {
      const img = `<img data-fallback src="${esc(comboEntityImg(e) || "")}" alt="${esc(e.name || "")}">`;
      if (e.kind === "perk") {
        return `<span class="combo-slot combo-diamond"><span class="perk">${img}</span></span>`;
      }
      if (e.kind === "item") {
        return `<span class="combo-slot combo-pic combo-item${e.tile ? " combo-subject" : ""}">${e.tile || img}</span>`;
      }
      return `<span class="combo-slot combo-pic${e.kind === "map" ? " combo-map" : ""}">${img}</span>`;
    })
    .join(`<span class="head-plus">+</span>`);

  return `<div class="detail-head combo-head">` +
    `<div class="combo-tiles">${tiles}</div>` +
    `<div class="perk-head-main">` +
    `<h2>${names || "Матчи"}</h2>` +
    `<div class="sub">${esc(subtitle)}</div>` +
    `${record || ""}` +
    `${extra || ""}` +
    `</div></div>`;
}

/* Роль страницы перка: сначала контекст клика (source), затем роль игрока,
   и только в последнюю очередь большинство в данных. Раньше любой перк,
   встретившийся у убийцы, делал всю страницу «убийцей». */
function perkRoleFor(entries, source, who) {
  const scoped = who
    ? entries.filter((e) => sameId(e.pid, who) || sameId(e.name, who))
    : [];
  const pool = scoped.length ? scoped : entries;
  const killers = pool.filter((e) => e.role === "killer").length;
  const survivors = pool.length - killers;

  /* Владельцы перка важнее источника: перк убийцы, открытый с вражеской
     стороны, остаётся страницей убийцы. */
  if (killers && !survivors) return "killer";
  if (survivors && !killers) return "survivor";

  if (source === "myKiller" || source === "killer") return "killer";
  if (source === "mate" || source === "enemy" || source === "me" || source === "survivor") {
    return "survivor";
  }

  return killers * 2 > pool.length ? "killer" : "survivor";
}

function openPerk(key, source, who, side, all, fromTab) {
  source = source || "me";
  all = !!all;

  const entries = perkEntriesFor(key);
  if (!entries.length) return;

  const role = perkRoleFor(entries, source, who);
  /* Комбинатор: «перк + убийца» — та же страница, что «убийца + перк».
     Для перка убийцы с конкретным персонажем открываем общий список матчей
     пары, а не отдельную страницу «персонаж + перк». */
  if (role === "killer" && who && !all) {
    const whoEntries = entries.filter((e) => e.role === "killer" && sameId(e.pid, who));
    if (whoEntries.length) {
      const first = whoEntries[0];
      const perkObj = ((first.p.loadout && first.p.loadout.perks) || []).find((x) => sameId(x.id || x.name, key));
      const keys = [...new Set(whoEntries.map((e) => e.m.key))];
      openMatchList(
        `${first.name} + ${perkName(key, perkObj && perkObj.name)}`,
        keys,
        "матчи с перком",
        {
          role: "killer",
          label: "матчи с перком",
          subject: { kind: "perk", key, role: "killer" },
          combo: [
            { kind: "killer", id: who, name: first.name, img: playerImg({ id: who, img: first.p.img }, "killer") },
            { kind: "perk", key, name: perkName(key, perkObj && perkObj.name), img: (perkObj && perkObj.img) || null }
          ]
        }
      );
      return;
    }
  }
  const scopedEntries = who
    ? entries.filter((e) => sameId(e.pid, who) || sameId(e.name, who))
    : entries;
  const baseEntries = who && !all && scopedEntries.length ? scopedEntries : entries;
  const counts = sideCounts(baseEntries);

  const preferred =
    source === "mate" ? "mate" :
    source === "enemy" || source === "killer" ? "enemy" :
    source === "me" || source === "mine" || source === "myKiller" ? "me" :
    side || null;

  /* «Умные блоки»: по умолчанию средняя позиция, при включении — сторона
     блока. Клик по вкладке слайдера (fromTab) всегда уважает выбор. */
  let active = startSide(
    side || preferred,
    subjectSpec({ role }),
    fromTab
  );
  /* Нулевая сторона — штатный случай: страница открывается на средней
     позиции, а содержимое показывает заглушку «Нет данных» (как клик по
     вкладке с (0)). Перескок на непустую сторону убран. */

  const sideEntriesAll = active === "all" ? entries : entries.filter((e) => e.side === active);
  const scopedSideEntries = who
    ? active === "all" ? scopedEntries : scopedEntries.filter((e) => e.side === active)
    : [];
  const sideGroupsAll = perkMatchGroups(sideEntriesAll);
  const scopedSideGroups = perkMatchGroups(scopedSideEntries);
  const useScoped = !!(who && !all && scopedSideEntries.length);
  const activeEntries = useScoped ? scopedSideEntries : sideEntriesAll;
  const activeGroups = useScoped ? scopedSideGroups : sideGroupsAll;

  if (!beginDetailPage({ kind: "perk", key, source, who, side: active, all })) return;

  let name = key;
  let img = null;

  for (const e of activeEntries.length ? activeEntries : entries) {
    const perk = ((e.p.loadout && e.p.loadout.perks) || []).find((x) => sameId(x.id || x.name, key));
    if (!perk) continue;
    img = perk.img || null;
    name = perkName(key, perk.name);
    break;
  }

  const results = activeGroups.map((g) => perkGroupResult(g, role, active));
  const total = activeGroups.length;
  const wins = results.filter((r) => r.win).length;
  const totalKills = results.reduce((a, r) => a + r.kills, 0);
  const strong = results.filter((r) => r.kills >= STRONG_KILLS).length;
  const draws = results.filter((r) => r.mid).length;
  const surrenderDraws = results.filter((r) => r.draw).length;
  const decided = total - surrenderDraws;
  const losses = Math.max(0, total - wins - draws);
  const avgDuration = dur(avg(activeGroups, (g) => g.m.duration));

  let cards;
  if (role === "killer") {
    cards =
      active === "enemy"
        ? [
            ["Матчей против него", num(total), useScoped ? "с этим перком" : "с перком"],
            ["Побег", decided ? pct(wins, decided) : "—", `${num(wins)} из ${num(decided)}`],
            ["Смерти", num(losses), "против него"],
            ...(surrenderDraws ? [["Ничьи", num(surrenderDraws), "не в процентах"]] : []),
            ["Ср. время", avgDuration, "по матчам"],
            ["Рейтинг", ratingText(ratingValue(wins, total)), "от 0 до 10", TIP_RATING_ESCAPES]
          ]
        : [
            ["Матчей", num(total), useScoped ? "с этим перком" : "с перком"],
            ["Ср. убийств", fmtAvg(total ? totalKills / total : 0), `всего ${num(totalKills)}`],
            ["Победы", pct(strong, total), "3+ убийства"],
            ["Ср. время", avgDuration, "по матчам"]
          ];
  } else {
    cards = [
      ["Матчей", num(total), all ? "общая статистика" : perkSideLabel(role, active)],
      ["Побег", decided ? pct(wins, decided) : "—", `${num(wins)} из ${num(decided)}`],
      ...(surrenderDraws ? [["Ничьи", num(surrenderDraws), "не в процентах"]] : []),
      ["Ср. счёт", num(Math.round(avg(activeEntries, (e) => Number(e.p.score) || 0))), "по матчам"],
      ["Ср. время", avgDuration, "по матчам"]
    ];
  }

  const record =
    role === "killer"
      ? active === "enemy"
        ? recordHtml(
            wins,
            decided - wins,
            `выжил — умер · ${perkSideLabel(role, active)}${
              surrenderDraws ? ` · ничьих ${surrenderDraws}` : ""
            }`
          )
        : killerRecordHtml(
            wins,
            draws,
            losses,
            "победа — ничья — поражение",
            undefined,
            `${KILLER_RECORD_TIP} · всего убийств: ${num(totalKills)} · в среднем ${fmtAvg(total ? totalKills / total : 0)}`
          )
      : recordHtml(
          wins,
          decided - wins,
          `${all ? "выжил — умер" : `выжил — умер · ${perkSideLabel(role, active)}`}${
            surrenderDraws ? ` · ничьих ${surrenderDraws}` : ""
          }`
        );

  const metaLabel =
    role === "killer"
      ? active === "me"
        ? all ? "перк убийцы · общая статистика" : "перк убийцы · матч за убийцу"
        : useScoped
          ? "перк убийцы · матч против убийцы"
          : all ? "перк убийцы · общая статистика" : "перк убийцы · матчи против убийц"
      : all
        ? "перк выжившего · общая статистика"
        : active === "me" ? "перк выжившего · мой" : active === "mate" ? "перк выжившего · тиммейт" : "перк выжившего · соперник";

  const ownerEntry = who
    ? entries.find((e) => sameId(e.pid, who) || sameId(e.name, who))
    : null;
  const owner = ownerEntry ? ownerEntry.p : null;
  const charKind = role === "killer" ? "killer" : "survivor";
  const ownerName = owner ? owner.name || owner.id || null : null;
  const ownerImg = owner ? playerImg(owner, charKind) : null;
  const icon = assetFor("perk", key, img);
  const roleLabel = all || (role === "killer" && active === "all") ? "" : active === "me" ? "личный" : active === "mate" ? "тиммейт" : "соперник";
  /* display нужен странице матчей: она открывается с той же шапкой. */
  const headInfo = {
    ownerName,
    ownerImg,
    subjectName: name,
    tileImg: icon,
    side: active,
    role,
    all,
    roleLabel
  };
  const generalCtx = {
    type: "perk",
    key,
    source,
    side: active,
    role,
    head: headInfo,
    subject: { kind: "perk", key, role }
  };

  const { order: sideOrder, labels: sideLabels, roles: sideRoles } = sideSpec(role);

  /* Нулевые стороны тоже показываем: «Я играл (0)» — такая же вкладка.
     Вкладки рисует общий sideTabs; data-perk-* добавляются как attr, а
     общий обработчик [data-side] отключён — клик разбирает карточка перка. */
  const tabs = sideTabs(
    "perk",
    key,
    sideOrder.map((s) => ({
      value: s,
      label: sideLabels[s],
      count: counts[s],
      role: sideRoles[s],
      attr:
        `data-perk="${esc(key)}" data-perk-src="${esc(source)}"` +
        `${who ? ` data-perk-who="${esc(who)}"` : ""}` +
        `${s ? ` data-perk-side="${esc(s)}"` : ""}` +
        ` data-perk-all="${all ? "1" : "0"}" data-perk-tab="1"`
    })),
    active,
    { sideLinks: false }
  );

  const userMap = new Map();
  const userEntries = useScoped ? activeEntries : sideEntriesAll;

  for (const e of userEntries) {
    const ukey = e.pid || e.name;
    const row = userMap.get(ukey) || {
      key: ukey,
      id: e.pid,
      name: e.name,
      img: e.p.img || null,
      matches: 0,
      escapes: 0,
      draws: 0,
      kills: 0,
      keys: []
    };
    row.matches += 1;
    row.keys.push(e.m.key);
    if (!row.img && e.p.img) row.img = e.p.img;

    if (role === "killer" && (active === "me" || (active === "all" && e.side === "me"))) {
      row.kills += killsOf(e.m);
    } else if (role === "killer" ? isEscape(e.m) : escaped(e.p)) {
      row.escapes += 1;
    }
    if (role !== "killer" && isDrawFor(e.p)) row.draws += 1;

    userMap.set(ukey, row);
  }

  const userRows = [...userMap.values()]
    .map((r) => {
      const decided = r.matches - r.draws;
      return {
        ...r,
        decided,
        avgKills: role === "killer" && active === "me" && r.matches ? r.kills / r.matches : null,
        rating: role !== "killer" ? ratingValue(r.escapes, decided) : null
      };
    })
    .sort((a, b) => b.matches - a.matches);

  const userCtx = (r) => ({
    role,
    side: active,
    label: "матчи с перком",
    combo: [
      { kind: "perk", key, name, img: icon },
      {
        kind: role === "killer" ? "killer" : "survivor",
        id: r.key,
        name: r.name,
        img: playerImg({ id: r.key, img: r.img }, role === "killer" ? "killer" : "survivor")
      }
    ]
  });
  /* На странице «персонаж + перк» имя того же персонажа ведёт на его основную
     страницу, а не на список матчей. Остальные имена открывают перк для них. */
  const charAttr = (r) =>
    role === "killer"
      ? `data-killer="${esc(r.key)}"`
      : `data-survivor="${esc(r.key)}" data-surv-side="${esc(active)}"`;
  /* Клик по персонажу в «Кто использует» открывает пару в порядке,
     в котором её собрал пользователь: страница перка уже открыта, значит
     перк идёт первым, персонаж — вторым. */
  const userAttr = (r) =>
    who && sameId(r.key, who)
      ? charAttr(r)
      : role === "killer"
        ? matchListAttr(
            r.keys,
            `${name} + ${r.name}`,
            "матчи с перком",
            {
              role: "killer",
              side: active,
              label: "матчи с перком",
              combo: [
                { kind: "perk", key, name, img: icon },
                { kind: "killer", id: r.key, name: r.name, img: playerImg({ id: r.key, img: r.img }, "killer") }
              ]
            }
          )
        : matchListAttr(
            r.keys,
            `${name} + ${r.name}`,
            "матчи с перком",
            {
              role: "survivor",
              side: active,
              label: "матчи с перком",
              combo: [
                { kind: "perk", key, name, img: icon },
                { kind: "survivor", id: r.key, name: r.name, img: playerImg({ id: r.key, img: r.img }, "survivor") }
              ]
            }
          );

  const userStats = (r) =>
    role === "killer"
      ? active === "me"
        ? cardStats(r, { kills: r.avgKills, noRating: true })
        : cardStats(r, { noRating: true })
      : cardStats(r);

  const userCards = previewCards(userRows, {
    attr: userAttr,
    img: (r) => playerImg({ id: r.key, img: r.img }, charKind),
    name: (r) => r.name,
    sub: (r) => userStats(r).text,
    subHtml: (r) => userStats(r).html
  });

  const userColumns = [
    {
      key: "name",
      label: role === "killer" ? "Убийца" : "Выживший",
      render: (r) =>
        `<span class="charbadge" ${userAttr(r)}><img data-fallback src="${esc(playerImg({ id: r.key, img: r.img }, charKind) || "")}" alt="${esc(r.name)}">` +
        `<span class="link" ${userAttr(r)}>${esc(r.name)}</span></span>`
    },
    {
      key: "matches",
      label: "Матчи",
      num: true,
      render: (r) => matchCountLink(r, `${r.name} · ${name}`, metaLabel, userCtx(r))
    }
  ];

  if (role === "killer" && active === "me") {
    userColumns.push({
      key: "avgKills",
      label: "Ср. убийств",
      num: true,
      render: (r) => (r.avgKills == null ? "—" : fmtAvg(r.avgKills))
    });
  } else {
    userColumns.push({
      key: "escapeRate",
      label: role === "killer" ? "Мой побег" : "Побег",
      num: true,
      render: (r) => pct(r.escapes, r.decided)
    });

    if (role !== "killer") userColumns.push(ratingColumn());
  }

  const userTable = previewTable("perk-users", userRows, userColumns, { empty: "Нет данных." });

  const usersBlock = userRows.length
    ? previewFold(userCards, "perk-users", userTable)
    : '<div class="empty">Нет данных.</div>';

  const mapAgg = new Map();

  for (const g of activeGroups) {
    const id = g.m.mapId || g.m.mapName || "?";
    const row = mapAgg.get(id) || {
      id,
      name: mapTitle(g.m.mapName || g.m.mapId),
      matches: 0,
      wins: 0,
      kills: 0,
      duration: 0,
      keys: []
    };
    const res = perkGroupResult(g, role, active);
    row.matches += 1;
    row.keys.push(g.m.key);
    row.duration += Number(g.m.duration) || 0;
    if (res.win) row.wins += 1;
    row.kills += res.kills;
    mapAgg.set(id, row);
  }

  const killMetric = role === "killer" && active === "me";
  const mapRows = [...mapAgg.values()]
    .map((r) => ({
      ...r,
      avgDur: r.matches ? r.duration / r.matches : 0,
      rating: ratingValue(r.wins, r.matches)
    }))
    .sort((a, b) => b.matches - a.matches);

  const metricText = (r) =>
    killMetric ? (r.matches ? fmtAvg(r.kills / r.matches) : "—") : pct(r.wins, r.matches);

  const scopedCtx = useScoped ? { ...generalCtx, who } : generalCtx;
  /* На странице «персонаж + перк» карточки карт и противников открывают
     матчи именно этой выборки; в шапке — персонаж, перк и цель. */
  const listBase = { ...(useScoped ? scopedCtx : generalCtx), head: null };
  const scopeEntity = ownerName
    ? { kind: charKind, id: who, name: ownerName, img: ownerImg }
    : null;
  const perkEntity = { kind: "perk", key, name, img: icon };
  const baseCombo = [...(scopeEntity ? [scopeEntity] : []), perkEntity];
  const mapLabel = "матчи с перком на карте";
  const mapListCtx = (r) => ({
    ...listBase,
    label: mapLabel,
    combo: [...baseCombo, { kind: "map", id: r.id, name: r.name, img: mapArt(r.id) }]
  });
  const mapListAttr = (r) => matchListAttr(r.keys, `${r.name} · матчи`, mapLabel, mapListCtx(r));

  const mapStats = (r) =>
    killMetric
      ? cardStats(r, { kills: r.matches ? r.kills / r.matches : null, rating: r.rating })
      : cardStats(r, { wins: r.wins, rating: r.rating });

  const mapStrip = previewCards(mapRows, {
    attr: mapListAttr,
    img: (r) => mapArt(r.id),
    name: (r) => r.name,
    sub: (r) => mapStats(r).text,
    subHtml: (r) => mapStats(r).html
  });

  const mapTable = previewTable(
    "perk-maps",
    mapRows,
    [
      {
        key: "name",
        label: "Карта",
        render: (r) => mapCell(r.name, mapArt(r.id), null, mapListAttr(r))
      },
      {
        key: "matches",
        label: "Матчи",
        num: true,
        render: (r) => matchCountLink(r, `${r.name} · матчи`, mapLabel, mapListCtx(r))
      },
      {
        key: killMetric ? "avgKillsRate" : "winsRate",
        label: killMetric ? "Ср. убийств" : role === "killer" ? "Мой побег" : "Побег",
        num: true,
        render: metricText
      },
      ratingColumn(killMetric ? "От 0 до 10. Доля побед (3+ убийства) с поправкой на число матчей." : undefined),
      { key: "avgDur", label: "Ср. время", num: true, render: (r) => dur(r.avgDur) }
    ],
    { empty: "Нет данных." }
  );

  const mapsBlock = mapRows.length
    ? previewFold(mapStrip, "perk-maps", mapTable)
    : '<div class="empty">Нет данных.</div>';

  let oppTitle = "Против убийцы";
  let oppBlock = '<div class="empty">Нет данных.</div>';
  let perkOppRows = [];

  if (role === "survivor") {
    const oppMap = new Map();

    for (const g of activeGroups) {
      const ks = killerList(g.m).slice();
      if (!ks.length && g.m.me && g.m.role === "killer") ks.push(g.m.me);
      const res = perkGroupResult(g, role, active);

      for (const k of ks) {
        const kk = killerKey(k) || idOf(k);
        if (!kk) continue;
        const row = oppMap.get(kk) || { key: kk, name: k.name || kk, img: k.img || null, matches: 0, escapes: 0, draws: 0, keys: [] };
        row.matches += 1;
        if (res.win) row.escapes += 1;
        if (res.draw) row.draws += 1;
        row.keys.push(g.m.key);
        oppMap.set(kk, row);
      }
    }

    const oppRows = [...oppMap.values()]
      .map((r) => {
        const decided = r.matches - r.draws;
        return {
          ...r,
          decided,
          rating: ratingValue(r.escapes, decided)
        };
      })
      .sort((a, b) => b.matches - a.matches);
    perkOppRows = oppRows;

    if (oppRows.length) {
      const oppLabel = active === "me" ? "Мой побег" : "Их побег";
      const oppListLabel = "матчи с перком против убийцы";
      const oppListCtx = (r) => ({
        ...listBase,
        label: oppListLabel,
        combo: [
          ...baseCombo,
          { kind: "killer", id: r.id || r.key || killerKey(r), name: r.name, img: playerImg(r, "killer") }
        ]
      });
      const oppNameAttr = (r) =>
        matchListAttr(r.keys, `${r.name} · матчи`, oppListLabel, oppListCtx(r));
      const oppTable = previewTable(
        "perk-opponents",
        oppRows,
        [
          {
            key: "name",
            label: "Убийца",
            render: (r) =>
              `<span class="charbadge"><img data-fallback src="${esc(playerImg(r, "killer") || "")}" alt="${esc(r.name)}">` +
              `<span class="link" ${oppNameAttr(r)}>${esc(r.name)}</span></span>`
          },
          {
            key: "matches",
            label: "Матчи",
            num: true,
            render: (r) =>
              matchCountLink(r, `${r.name} · матчи`, oppListLabel, oppListCtx(r))
          },
          { key: "escapeRate", label: oppLabel, num: true, render: (r) => pct(r.escapes, r.decided) },
          ratingColumn()
        ],
        { empty: "Нет данных." }
      );
      oppBlock = previewFold(
        personCards(oppRows, "killer", oppNameAttr),
        "perk-opponents",
        oppTable
      );
    }
  } else {
    const oppSide = active === "me" ? "enemy" : "mate";
    const oppRows = groupTeammates(activeGroups.map((g) => g.m));
    perkOppRows = oppRows;

    if (oppRows.length) {
      oppTitle = active === "me" ? "Выжившие против меня" : "Тиммейты";
      const oppListLabel =
        active === "me" ? "матчи с перком против выжившего" : "матчи с перком с тиммейтом";
      const oppListCtx = (r) => ({
        ...listBase,
        label: oppListLabel,
        combo: [
          ...baseCombo,
          { kind: "survivor", id: r.id || r.key, name: r.name, img: playerImg(r, "survivor") }
        ]
      });
      const oppNameAttr = (r) =>
        matchListAttr(r.keys, `${r.name} · матчи`, oppListLabel, oppListCtx(r));
      const oppCards = previewCards(oppRows, {
        attr: oppNameAttr,
        img: (r) => playerImg(r, "survivor"),
        name: (r) => r.name,
        sub: (r) => cardStats(r).text,
        subHtml: (r) => cardStats(r).html
      });
      const oppTable = previewTable(
        "perk-opponents",
        ratingRows(oppRows, (r) => r.decided, (r) => r.escapes).map((r) => ({
          ...r,
          __attr: oppNameAttr(r)
        })),
        [
          {
            key: "name",
            label: "Выживший",
            render: (r) =>
              `<span class="charbadge"><img data-fallback src="${esc(playerImg(r, "survivor") || "")}" alt="${esc(r.name)}">` +
              `<span class="link" ${oppNameAttr(r)}>${esc(r.name)}</span></span>`
          },
          {
            key: "matches",
            label: "Матчи",
            num: true,
            render: (r) =>
              matchCountLink(r, `${r.name} · матчи`, oppListLabel, oppListCtx(r))
          },
          { key: "escapeRate", label: "Их побег", num: true, render: (r) => pct(r.escapes, r.decided) },
          ratingColumn(),
          { key: "avgDur", label: "Ср. время", num: true, render: (r) => dur(r.avgDur) }
        ],
        { empty: "Нет данных." }
      );
      oppBlock = previewFold(oppCards, "perk-opponents", oppTable);
    }
  }

  const perkItemRows = collectItemCombos(userEntries, (e) => [e.p]).sort(byMatches);
  const perkOfferingRows = collectLoadout(userEntries, (e) => [e.p], "offering").sort(byMatches);

  const perkPreview = previewBlock([
    previewCategory("Кто использует", userRows, {
      total: activeGroups.length,
      unit: role === "killer" ? ["убийца", "убийцы", "убийц"] : ["выживший", "выживших", "выживших"],
      name: (r) => r.name,
      img: (r) => playerImg({ id: r.key, img: r.img }, role === "killer" ? "killer" : "survivor"),
      attr: (r) =>
        `data-perk="${esc(key)}" data-perk-src="${esc(source)}"` +
        ` data-perk-who="${esc(r.key)}" data-perk-side="${esc(active)}"`
    }),
    previewCategory(
      role === "survivor" ? "Против убийцы" : active === "me" ? "Выжившие против меня" : "Тиммейты",
      perkOppRows,
      {
        total: activeGroups.length,
        unit: role === "survivor" ? ["убийца", "убийцы", "убийц"] : ["выживший", "выживших", "выживших"],
        name: (r) => r.name,
        img: (r) => playerImg(r, role === "survivor" ? "killer" : "survivor"),
        attr: (r) => role === "survivor"
          ? `data-killer="${esc(r.key)}"`
          : `data-survivor="${esc(r.id || r.key)}" data-surv-side="${esc(active)}"`
      }
    ),
    previewCategory("На карте", mapRows, {
      total: activeGroups.length,
      unit: ["карта", "карты", "карт"],
      name: (r) => r.name,
      img: (r) => mapArt(r.id),
      attr: (r) => `data-map="${esc(r.id)}"`
    }),
    previewCategory("С предметом", perkItemRows, {
      total: activeGroups.length,
      unit: ["набор", "набора", "наборов"],
      name: (r) => (r.item && r.item.name) || "",
      tipName: itemComboName,
      icon: itemComboIcon,
      attr: (r) =>
        `data-item="${esc(idOf(r.item))}" data-item-combo="${esc(r.key)}" data-item-src="mine"`
    }),
    previewCategory("Подношения", perkOfferingRows, {
      total: activeGroups.length,
      unit: ["подношение", "подношения", "подношений"],
      name: (r) => r.name,
      img: (r) => assetFor("offering", r.key, r.img),
      attr: (r) => matchListAttr(r.keys, `${r.name} · матчи`, "матчи с подношением")
    })
  ]);

  const groupByKey = new Map(activeGroups.map((g) => [g.m.key, g]));

  const chart = sequenceChart(
    activeGroups.map((g) => g.m),
    (m) => {
      const res = perkGroupResult(groupByKey.get(m.key), role, active);
      return res.win ? "win" : res.mid ? "mid" : "loss";
    },
    (m) => {
      const res = perkGroupResult(groupByKey.get(m.key), role, active);
      const tail =
        role === "killer"
          ? m.role === "killer" || active === "me"
            ? `${res.kills} убийств`
            : res.draw
              ? "ничья"
              : res.win
                ? "сбежал"
                : "умер"
          : res.win
            ? "сбежал"
            : res.draw
              ? "ничья"
              : "умер";
      return `${dateShort(m.start)}\n${mapTitle(m.mapName)}\n${tail}`;
    },
    () => role === "killer" && active !== "enemy"
  );

  const matchesHtml = matchesTable(
    activeGroups.map((g) => g.m),
    subjectMatchOpts(activeEntries, role, role === "killer" ? "Убийца" : "Выживший", active)
  );
  const userNoun = role === "killer" ? ["убийца", "убийцы", "убийц"] : ["выживший", "выживших", "выживших"];
  const whoName = useScoped && activeEntries.length ? activeEntries[0].p.name : null;
  const subText =
    `${!ownerName && whoName ? `${whoName} · ` : ""}${metaLabel} ·` +
    ` ${num(activeGroups.length)} ${plural(activeGroups.length, ["матч", "матча", "матчей"])}` +
    ` · ${num(userRows.length)} ${plural(userRows.length, userNoun)}`;
  const perkIcon = `<span class="perk"><img data-fallback src="${esc(icon)}" alt=""></span>`;
  const ownerLinkAttr =
    who && ownerName
      ? role === "killer"
        ? `data-killer="${esc(who)}"`
        : `data-survivor="${esc(who)}" data-surv-side="${esc(active)}"`
      : "";
  const perkLinkAttr = ownerName
    ? `data-perk="${esc(key)}" data-perk-src="${esc(source)}" data-perk-side="${esc(active)}"`
    : "";
  const headHtml = ownerName
    ? comboHead(
        [
          { kind: role === "killer" ? "killer" : "survivor", id: who, name: ownerName, img: ownerImg },
          { kind: "perk", key, name, img: icon }
        ],
        subText,
        record
      )
    : subjectHead({
        ownerName: null,
        ownerImg: null,
        roleLabel: "",
        side: active,
        tile: perkIcon,
        name,
        title: "",
        sub: subText,
        record
      });

  modalOpen(`
    ${headHtml}
    ${tabs}
    ${detailCards(cards)}
    ${detailBlock("История матчей", chart)}
    ${perkPreview}
    <div class="detail-grid">
      ${useScoped ? "" : detailBlock("Кто использует", usersBlock)}
      ${detailBlock("Карты", mapsBlock, { wide: true })}
      ${detailBlock(oppTitle, oppBlock)}
    </div>
    ${detailBlock("Матчи", matchesHtml)}
  `);

  if (!activeGroups.length) showNoDataState(noDataMessage("perk", active));
}

/* ==========================================================================
   Страница предмета.
   Собирается в dashboard.js скриптом dev/build.js. Не редактировать бандл.
   ========================================================================== */
function itemComboKey(loadout) {
  const l = loadout || {};
  if (!l.item) return null;
  return [idOf(l.item), ...(l.addons || []).map(idOf).filter(Boolean).sort()].join("|");
}

function itemEntriesFor(key, combo) {
  const out = [];
  const seen = new Set();

  for (const m of filtered({ stats: true, withDraws: true })) {
    for (const p of matchPlayers(m)) {
      if (p.role === "killer") continue;

      const l = p.loadout || {};
      if (!l.item || !sameId(idOf(l.item), key)) continue;
      if (combo && itemComboKey(l) !== combo) continue;

      const pid = idOf(p);
      const sig = `${m.key}|${pid}`;
      if (seen.has(sig)) continue;
      seen.add(sig);

      const isMe = !!p.isMe;
      const side = isMe ? "me" : m.role === "killer" ? "enemy" : "mate";

      out.push({ m, p, side, pid, addons: l.addons || [] });
    }
  }

  return out;
}

function itemSideLabel(side) {
  return side === "me" ? "мои матчи" : side === "mate" ? "как тиммейт" : "как соперник";
}

function openItem(key, combo, source, side, who, all, fromTab) {
  source = source || "mine";
  all = !!all;

  let entries = itemEntriesFor(key, combo);
  if (!entries.length && combo) {
    combo = undefined;
    entries = itemEntriesFor(key);
  }
  if (!entries.length) return;

  const first = entries[0];
  const item = (first.p.loadout && first.p.loadout.item) || { name: key };
  const name = item.name || key;
  const img = item.img || null;
  const addons = combo ? first.addons || [] : [];

  const scopedEntries = who
    ? entries.filter((e) => sameId(e.pid, who) || sameId(e.name, who))
    : entries;
  const baseEntries = who && !all && scopedEntries.length ? scopedEntries : entries;
  const counts = sideCounts(baseEntries);

  const preferred = source === "mate" ? "mate" : source === "enemy" ? "enemy" : "me";
  let active = startSide(side || preferred, subjectSpec({ role: "survivor" }), fromTab);
  if (active !== "me" && active !== "mate" && active !== "enemy") active = "me";

  const sideEntriesAll = entries.filter((e) => e.side === active);
  const scopedSideEntries = who ? scopedEntries.filter((e) => e.side === active) : [];
  const sideGroupsAll = perkMatchGroups(sideEntriesAll);
  const scopedSideGroups = perkMatchGroups(scopedSideEntries);
  const useScoped = !!(who && !all && scopedSideEntries.length);
  const activeEntries = useScoped ? scopedSideEntries : sideEntriesAll;
  const activeGroups = useScoped ? scopedSideGroups : sideGroupsAll;

  if (!beginDetailPage({ kind: "item", key, combo, source, side: active, who, all })) return;

  const wins = activeGroups.filter((g) => g.entries.some((e) => escaped(e.p))).length;
  const total = activeGroups.length;
  const surrenderDraws = activeGroups.filter((g) => g.entries.some((e) => isDrawFor(e.p))).length;
  const decided = total - surrenderDraws;
  const escapeLabel = active === "me" ? "Мой побег" : "Их побег";
  const avgDuration = dur(avg(activeGroups, (g) => g.m.duration));
  const baseLabel = combo ? "предмет и аддоны" : "предмет";
  const metaLabel = all
    ? `${baseLabel} · общая статистика`
    : active === "me" ? `${baseLabel} · мой` :
      active === "mate" ? `${baseLabel} · тиммейт` :
      `${baseLabel} · соперник`;

  const ownerEntry = who
    ? entries.find((e) => sameId(e.pid, who) || sameId(e.name, who))
    : null;
  const owner = ownerEntry ? ownerEntry.p : null;
  const ownerName = owner ? owner.name || owner.id || null : null;
  const ownerImg = owner ? playerImg(owner, "survivor") : null;
  const icon = assetFor("item", key, img);
  const addonsText = addons.length ? addons.map((a) => a.name || idOf(a)).filter(Boolean).join(" + ") : "";
  const roleLabel = all ? "" : active === "me" ? "личный" : active === "mate" ? "тиммейт" : "соперник";
  const headInfo = {
    ownerName,
    ownerImg,
    subjectName: name,
    tileImg: icon,
    side: active,
    role: "survivor",
    all,
    roleLabel,
    addons: addonsText
  };
  const generalCtx = {
    type: "item",
    key,
    itemCombo: combo,
    source,
    side: active,
    role: "survivor",
    head: headInfo,
    subject: { kind: "item", key, role: "survivor", comboKey: combo || undefined }
  };

  const cards = [
    ["Матчей", num(total), itemSideLabel(active)],
    ["Побег", decided ? pct(wins, decided) : "—", `${num(wins)} из ${num(decided)}`],
    ...(surrenderDraws ? [["Ничьи", num(surrenderDraws), "не в процентах"]] : []),
    ["Ср. счёт", num(Math.round(avg(activeEntries, (e) => Number(e.p.score) || 0))), "по матчам"],
    ["Ср. время", avgDuration, "по матчам"]
  ];

  const record = recordHtml(
    wins,
    decided - wins,
    `${all ? "выжил — умер" : `выжил — умер · ${itemSideLabel(active)}`}${
      surrenderDraws ? ` · ничьих ${surrenderDraws}` : ""
    }`
  );

  const { order: sideOrder, labels: sideLabels, roles: sideRoles } = sideSpec("survivor");

  /* Как на странице перка: вкладки рисует общий sideTabs, а data-item-*
     добавляются через attr. Общий обработчик [data-side] отключён. */
  const tabs = sideTabs(
    "item",
    key,
    sideOrder.map((s) => ({
      value: s,
      label: sideLabels[s],
      count: counts[s],
      role: sideRoles[s],
      attr:
        `data-item="${esc(key)}"${combo ? ` data-item-combo="${esc(combo)}"` : ""}` +
        ` data-item-src="${esc(source)}"${who ? ` data-item-who="${esc(who)}"` : ""}` +
        `${s ? ` data-item-side="${esc(s)}"` : ""} data-item-all="${all ? "1" : "0"}" data-item-tab="1"`
    })),
    active,
    { sideLinks: false }
  );

  const userCtx = (r) => ({
    type: "item",
    key,
    combo,
    source,
    who: r.key,
    side: active,
    role: "survivor",
    head: {
      ...headInfo,
      ownerName: r.name,
      ownerImg: playerImg({ id: r.key, img: r.img }, "survivor")
    }
  });
  /* Как на странице перка: своё имя — на основную страницу, остальные — предмет для них. */
  const charAttr = (r) => `data-survivor="${esc(r.key)}" data-surv-side="${esc(active)}"`;
  const userAttr = (r) =>
    who && sameId(r.key, who)
      ? charAttr(r)
      : `data-item="${esc(key)}"${combo ? ` data-item-combo="${esc(combo)}"` : ""}` +
        ` data-item-src="${esc(source)}" data-item-who="${esc(r.key)}" data-item-side="${esc(active)}"`;

  const userMap = new Map();
  const userEntries = useScoped ? activeEntries : sideEntriesAll;

  for (const e of userEntries) {
    const ukey = e.pid || e.name;
    const row = userMap.get(ukey) || {
      key: ukey,
      id: e.pid,
      name: e.p.name,
      img: e.p.img || null,
      matches: 0,
      escapes: 0,
      draws: 0,
      score: 0,
      keys: []
    };
    row.matches += 1;
    row.score += Number(e.p.score) || 0;
    row.keys.push(e.m.key);
    if (escaped(e.p)) row.escapes += 1;
    if (isDrawFor(e.p)) row.draws += 1;
    if (!row.img && e.p.img) row.img = e.p.img;
    userMap.set(ukey, row);
  }

  const userRows = [...userMap.values()]
    .map((r) => {
      const decided = r.matches - r.draws;
      return {
        ...r,
        decided,
        rating: ratingValue(r.escapes, decided)
      };
    })
    .sort((a, b) => b.matches - a.matches);

  const userCards = previewCards(userRows, {
    attr: userAttr,
    img: (r) => playerImg({ id: r.key, img: r.img }, "survivor"),
    name: (r) => r.name,
    sub: (r) => cardStats(r).text,
    subHtml: (r) => cardStats(r).html
  });

  const userTable = previewTable(
    "item-users",
    userRows,
    [
      {
        key: "name",
        label: "Выживший",
        render: (r) =>
          `<span class="charbadge" ${userAttr(r)}><img data-fallback src="${esc(playerImg({ id: r.key, img: r.img }, "survivor") || "")}" alt="${esc(r.name)}">` +
          `<span class="link" ${userAttr(r)}>${esc(r.name)}</span></span>`
      },
      {
        key: "matches",
        label: "Матчи",
        num: true,
        render: (r) => matchCountLink(r, `${r.name} · ${name}`, metaLabel, userCtx(r))
      },
      { key: "escapeRate", label: "Побег", num: true, render: (r) => pct(r.escapes, r.decided) },
      ratingColumn()
    ],
    { empty: "Нет данных." }
  );

  const usersBlock = userRows.length
    ? previewFold(userCards, "item-users", userTable)
    : '<div class="empty">Нет данных.</div>';

  const mapAgg = new Map();

  for (const g of activeGroups) {
    const id = g.m.mapId || g.m.mapName || "?";
    const row = mapAgg.get(id) || {
      id,
      name: mapTitle(g.m.mapName || g.m.mapId),
      matches: 0,
      wins: 0,
      draws: 0,
      duration: 0,
      keys: []
    };
    row.matches += 1;
    row.keys.push(g.m.key);
    row.duration += Number(g.m.duration) || 0;
    if (g.entries.some((e) => escaped(e.p))) row.wins += 1;
    if (g.entries.some((e) => isDrawFor(e.p))) row.draws += 1;
    mapAgg.set(id, row);
  }

  const mapRows = [...mapAgg.values()]
    .map((r) => {
      const decided = r.matches - r.draws;
      return {
        ...r,
        decided,
        avgDur: r.matches ? r.duration / r.matches : 0,
        rating: ratingValue(r.wins, decided)
      };
    })
    .sort((a, b) => b.matches - a.matches);

  const scopedCtx = useScoped ? { ...generalCtx, who } : generalCtx;
  /* Как на странице перка: карточки карт и противников ведут в матчи
     этой выборки; в шапке — выживший, предмет и цель. */
  const listBase = { ...(useScoped ? scopedCtx : generalCtx), head: null };
  const scopeEntity = ownerName
    ? { kind: "survivor", id: who, name: ownerName, img: ownerImg }
    : null;
  const itemEntity = { kind: "item", key, name, img: icon };
  const baseCombo = [...(scopeEntity ? [scopeEntity] : []), itemEntity];
  const mapLabel = "матчи с предметом на карте";
  const mapListCtx = (r) => ({
    ...listBase,
    label: mapLabel,
    combo: [...baseCombo, { kind: "map", id: r.id, name: r.name, img: mapArt(r.id) }]
  });
  const mapListAttr = (r) => matchListAttr(r.keys, `${r.name} · матчи`, mapLabel, mapListCtx(r));

  const mapStrip = previewCards(mapRows, {
    attr: mapListAttr,
    img: (r) => mapArt(r.id),
    name: (r) => r.name,
    sub: (r) => cardStats(r, { wins: r.wins }).text,
    subHtml: (r) => cardStats(r, { wins: r.wins }).html
  });

  const mapTable = previewTable(
    "item-maps",
    mapRows,
    [
      {
        key: "name",
        label: "Карта",
        render: (r) => mapCell(r.name, mapArt(r.id), null, mapListAttr(r))
      },
      {
        key: "matches",
        label: "Матчи",
        num: true,
        render: (r) => matchCountLink(r, `${r.name} · матчи`, mapLabel, mapListCtx(r))
      },
      { key: "winsRate", label: "Побег", num: true, render: (r) => pct(r.wins, r.decided) },
      ratingColumn(),
      { key: "avgDur", label: "Ср. время", num: true, render: (r) => dur(r.avgDur) }
    ],
    { empty: "Нет данных." }
  );

  const mapsBlock = mapRows.length
    ? previewFold(mapStrip, "item-maps", mapTable)
    : '<div class="empty">Нет данных.</div>';

  const oppMap = new Map();

  for (const g of activeGroups) {
    const ks = killerList(g.m).slice();
    if (!ks.length && g.m.me && g.m.role === "killer") ks.push(g.m.me);
    const win = g.entries.some((e) => escaped(e.p));
    const draw = g.entries.some((e) => isDrawFor(e.p));

    for (const k of ks) {
      const kk = killerKey(k) || idOf(k);
      if (!kk) continue;
      const row = oppMap.get(kk) || { key: kk, name: k.name || kk, img: k.img || null, matches: 0, escapes: 0, draws: 0, keys: [] };
      row.matches += 1;
      if (win) row.escapes += 1;
      if (draw) row.draws += 1;
      row.keys.push(g.m.key);
      oppMap.set(kk, row);
    }
  }

  const oppRows = [...oppMap.values()]
    .map((r) => {
      const decided = r.matches - r.draws;
      return {
        ...r,
        decided,
        rating: ratingValue(r.escapes, decided)
      };
    })
    .sort((a, b) => b.matches - a.matches);

  const oppLabel = escapeLabel;
  const oppListLabel = "матчи с предметом против убийцы";
  const oppListCtx = (r) => ({
    ...listBase,
    label: oppListLabel,
    combo: [
      ...baseCombo,
      { kind: "killer", id: r.id || r.key || killerKey(r), name: r.name, img: playerImg(r, "killer") }
    ]
  });
  const oppNameAttr = (r) =>
    matchListAttr(r.keys, `${r.name} · матчи`, oppListLabel, oppListCtx(r));
  const oppBlock = oppRows.length
    ? previewFold(
        personCards(oppRows, "killer", oppNameAttr),
        "item-opponents",
        previewTable(
          "item-opponents",
          oppRows,
          [
            {
              key: "name",
              label: "Убийца",
              render: (r) =>
                `<span class="charbadge"><img data-fallback src="${esc(playerImg(r, "killer") || "")}" alt="${esc(r.name)}">` +
                `<span class="link" ${oppNameAttr(r)}>${esc(r.name)}</span></span>`
            },
            {
              key: "matches",
              label: "Матчи",
              num: true,
              render: (r) =>
                matchCountLink(r, `${r.name} · матчи`, oppListLabel, oppListCtx(r))
            },
            { key: "escapeRate", label: oppLabel, num: true, render: (r) => pct(r.escapes, r.decided) },
            ratingColumn()
          ],
          { empty: "Нет данных." }
        )
      )
    : '<div class="empty">Нет данных.</div>';

  const addonFreq = new Map();
  for (const e of activeEntries) {
    for (const a of e.addons || []) {
      const id = idOf(a);
      if (id) addonFreq.set(id, (addonFreq.get(id) || 0) + 1);
    }
  }

  const comboMap = new Map();
  for (const e of activeEntries) {
    const addons = (e.addons || []).filter(Boolean);
    if (!addons.length) continue;
    const comboKey = [idOf(item), ...addons.map(idOf).filter(Boolean).sort()].join("|");
    const row = comboMap.get(comboKey) || { key: comboKey, item, addons: addons.slice(), matches: 0 };
    row.matches += 1;
    comboMap.set(comboKey, row);
  }

  const comboRows = [...comboMap.values()]
    .map((r) => ({
      ...r,
      /* Первый слот — самый частый аддон, второй — следующий по частоте. */
      addons: r.addons
        .slice()
        .sort((a, b) => (addonFreq.get(idOf(b)) || 0) - (addonFreq.get(idOf(a)) || 0))
    }))
    .sort(byMatches);

  const comboTotal = activeEntries.reduce(
    (n, e) => n + ((e.addons || []).filter(Boolean).length ? 1 : 0),
    0
  );

  const itemPerkRows = collectLoadout(userEntries, (e) => [e.p], "perks").sort(byMatches);
  const itemOfferingRows = collectLoadout(userEntries, (e) => [e.p], "offering").sort(byMatches);

  const itemPreview = previewBlock([
    previewCategory("С аддонами", comboRows, {
      total: comboTotal,
      unit: ["набор", "набора", "наборов"],
      name: (r) => (r.item && r.item.name) || name,
      tipName: itemComboName,
      icon: itemComboIcon,
      attr: (r) =>
        `data-item="${esc(key)}" data-item-combo="${esc(r.key)}"` +
        ` data-item-src="${esc(source)}" data-item-side="${esc(active)}"`
    }),
    previewCategory("Кто использует", userRows, {
      total: activeGroups.length,
      unit: ["выживший", "выживших", "выживших"],
      name: (r) => r.name,
      img: (r) => playerImg({ id: r.key, img: r.img }, "survivor"),
      attr: (r) => userAttr(r)
    }),
    previewCategory("Против убийцы", oppRows, {
      total: activeGroups.length,
      unit: ["убийца", "убийцы", "убийц"],
      name: (r) => r.name,
      img: (r) => playerImg(r, "killer"),
      attr: (r) => oppNameAttr(r)
    }),
    previewCategory("На карте", mapRows, {
      total: activeGroups.length,
      unit: ["карта", "карты", "карт"],
      name: (r) => r.name,
      img: (r) => mapArt(r.id),
      attr: (r) => `data-map="${esc(r.id)}"`
    }),
    previewCategory("С перком", itemPerkRows, {
      total: activeGroups.length,
      unit: ["перк", "перка", "перков"],
      name: (r) => r.name,
      img: (r) => assetFor("perk", r.key, r.img),
      attr: (r) => `data-perk="${esc(r.key)}" data-perk-src="${esc(source)}"`
    }),
    previewCategory("Подношения", itemOfferingRows, {
      total: activeGroups.length,
      unit: ["подношение", "подношения", "подношений"],
      name: (r) => r.name,
      img: (r) => assetFor("offering", r.key, r.img),
      attr: (r) => matchListAttr(r.keys, r.name, "подношение", singleEntityCtx("survivor", active, {
        kind: "offering",
        key: r.key,
        name: r.name,
        img: assetFor("offering", r.key, r.img)
      }))
    })
  ]);

  const groupByKey = new Map(activeGroups.map((g) => [g.m.key, g]));

  const chart = sequenceChart(
    activeGroups.map((g) => g.m),
    (m) => (groupByKey.get(m.key).entries.some((e) => escaped(e.p)) ? "win" : "loss"),
    (m) => {
      const win = groupByKey.get(m.key).entries.some((e) => escaped(e.p));
      return `${dateShort(m.start)}\n${mapTitle(m.mapName)}\n${win ? "сбежал" : "умер"}`;
    }
  );

  const matchesHtml = matchesTable(
    activeGroups.map((g) => g.m),
    subjectMatchOpts(activeEntries, "survivor", "Выживший", active)
  );
  const subText =
    `${metaLabel} ·` +
    ` ${num(activeGroups.length)} ${plural(activeGroups.length, ["матч", "матча", "матчей"])}` +
    ` · ${num(userRows.length)} ${plural(userRows.length, ["выживший", "выживших", "выживших"])}`;
  const itemIcon = combo
    ? `<span class="subject-item combo-subject">${itemComboIcon({ item: { id: key, name, img }, addons })}</span>`
    : `<span class="subject-item"><img data-fallback src="${esc(icon)}" alt="${esc(name)}"></span>`;
  const addonsLine = addonsText ? `<div class="perk-head-extra">Аддоны: ${esc(addonsText)}</div>` : "";
  const ownerLinkAttr =
    who && ownerName
      ? `data-survivor="${esc(who)}" data-surv-side="${esc(active)}"`
      : "";
  const itemLinkAttr = ownerName
    ? `data-item="${esc(key)}"${combo ? ` data-item-combo="${esc(combo)}"` : ""}` +
      ` data-item-src="${esc(source)}" data-item-side="${esc(active)}"`
    : "";
  const headHtml = ownerName
    ? comboHead(
        [
          { kind: "survivor", id: who, name: ownerName, img: ownerImg },
          { kind: "item", key, name, img: icon, tile: combo ? itemComboIcon({ item: { id: key, name, img }, addons }) : null }
        ],
        subText,
        record,
        addonsLine
      )
    : subjectHead({
        ownerName: null,
        ownerImg: null,
        roleLabel: "",
        side: active,
        tile: itemIcon,
        name,
        title: "",
        sub: subText,
        extra: addonsLine,
        record
      });

  modalOpen(`
    ${headHtml}
    ${tabs}
    ${detailCards(cards)}
    ${detailBlock("История матчей", chart)}
    ${itemPreview}
    <div class="detail-grid">
      ${useScoped ? "" : detailBlock("Кто использует", usersBlock)}
      ${detailBlock("Карты", mapsBlock, { wide: true })}
      ${detailBlock("Против убийцы", oppBlock)}
    </div>
    ${detailBlock("Матчи", matchesHtml)}
  `);

  if (!activeGroups.length) showNoDataState(noDataMessage("item", active));
}

/* ==========================================================================
   Страница списка матчей.
   Собирается в dashboard.js скриптом dev/build.js. Не редактировать бандл.
   ========================================================================== */
function openMatchList(title, keys, subtitle, ctx) {
  keys = [...new Set(keys || [])];
  const byKey = new Map(state.matches.map((m) => [m.key, m]));
  const subject = ctxSubject(ctx);
  const spec = subject ? subjectSpec(subject) : null;
  const comboCtx = Array.isArray(ctx && ctx.combo) ? ctx.combo.filter(Boolean) : [];
  /* Страница одной сущности (подношение, аддон): ссылка могла прийти из среза
     «Чаще всего» и нести только матчи этого среза. Такая страница показывает
     все матчи сущности; ключи ограничивают только страницы состава. */
  const entityPage =
    !!(ctx && ctx.subject) &&
    (comboCtx.length === 0 ||
      (comboCtx.length === 1 &&
        comboCtx[0].kind === ctx.subject.kind &&
        sameId(String(comboCtx[0].key || comboCtx[0].id), String(ctx.subject.key))));

  let rows;
  let active = null;
  let subjectPool = [];
  let subjectEntries = [];
  let subjectEmpty = false;

  if (subject) {
    subjectPool = subjectEntriesFor(subject, ctx).filter((e) =>
      comboAllowsMatch(e.m, ctx && ctx.combo)
    );
    /* Ссылка несёт точный набор матчей карточки. Субъект нужен для шапки
       и слайдера, но выборку он не расширяет: иначе пара «перк + выживший»
       из «Кто использует» показывала бы все матчи с перком. */
    if (keys.length && !entityPage) {
      const keySet = new Set(keys);
      subjectPool = subjectPool.filter((e) => keySet.has(e.m.key));
    }
    active = startSide(ctx && ctx.side, spec, ctx && ctx.fromComboTab);
    subjectEntries = sideEntriesOf(subjectPool, active);
    rows = sideRowsOf(subjectPool, active);
    subjectEmpty = !rows.length;
    ctx = { ...(ctx || {}), side: active };
  } else {
    rows = keys.map((k) => byKey.get(k)).filter(Boolean);
    if (!rows.length) return;
  }

  if (!beginDetailPage({ kind: "matchlist", title, keys: keys.slice(), subtitle, ctx: ctx || null })) return;

  const targetMap = new Map();
  let killScope = false;
  let sideOnly = false;
  let winKeys = null;

  /* Без субъекта список остаётся простой выборкой по ключам: слайдера нет. */
  if (!subject) {
    if (ctx && ctx.who) {
      const who = ctx.who;
      for (const m of rows) {
        let p = null;
        if (ctx.role === "killer") {
          p = m.role === "killer" && m.me && sameId(idOf(m.me), who)
            ? m.me
            : killerList(m).find((k) => sameId(killerKey(k), who));
        } else {
          p = matchPlayers(m).find((x) => x.role === "survivor" && sameId(idOf(x), who));
        }
        if (p) targetMap.set(m.key, p);
      }
    }

    killScope = !!(ctx && ctx.role === "killer" && ctx.side === "me");
    sideOnly = !!(ctx && !ctx.who && (ctx.side === "mate" || ctx.side === "enemy"));
    winKeys = ctx && Array.isArray(ctx.wins) ? new Set(ctx.wins) : null;
  } else {
    killScope = subject.role === "killer" && active !== "enemy";
  }

  const scoped = targetMap.size > 0;
  const combo = comboCtx.length ? comboCtx : null;
  const comboKinds = new Set((combo || []).map((e) => e.kind));

  const sidePlayers = (m) => {
    if (ctx.side === "mate") {
      return matchPlayers(m).filter((p) => p.role === "survivor" && !p.isMe);
    }
    return matchPlayers(m).filter((p) => p.role === (m.role === "killer" ? "survivor" : "killer"));
  };
  const survRows = rows.filter((m) => m.role === "survivor");
  const killerRows = rows.filter((m) => m.role === "killer");
  const subjectGroups = subject ? perkMatchGroups(subjectEntries) : [];
  const subjectByMatch = new Map(subjectGroups.map((g) => [g.m.key, g]));
  const scopeRows = subject
    ? rows
    : killScope || sideOnly
    ? rows
    : scoped ? rows.filter((m) => targetMap.has(m.key)) : survRows;
  const scopeSize = scopeRows.length;

  const isWin = (m) => {
    if (subject) {
      if (killScope) return killerKillsInMatch(m) >= STRONG_KILLS;
      const g = subjectByMatch.get(m.key);
      return !!(g && subjectOutcome(g, subject, active).win);
    }
    if (killScope) return killerKillsInMatch(m) >= STRONG_KILLS;
    if (winKeys) return winKeys.has(m.key);
    if (sideOnly) return sidePlayers(m).some((p) => escaped(p));
    const p = scoped ? targetMap.get(m.key) : null;
    if (p && p.role !== "killer") return escaped(p);
    return isEscape(m);
  };

  const drawOf = (m) => {
    if (subject) {
      if (killScope) return false;
      const g = subjectByMatch.get(m.key);
      const o = g ? subjectOutcome(g, subject, active) : null;
      return !!(o && (o.draw || o.mid));
    }
    if (killScope) return false;
    if (scoped) return isDrawFor(targetMap.get(m.key));
    if (sideOnly) return sidePlayers(m).some((p) => isDrawFor(p));
    return isDraw(m);
  };

  const wins = scopeRows.filter(isWin).length;
  const surrenderDraws = scopeRows.filter(drawOf).length;
  const decided = scopeSize - surrenderDraws;
  const draws = killScope
    ? scopeRows.filter((m) => killerKillsInMatch(m) === MID_KILLS).length
    : 0;
  const killers = new Set(rows.flatMap((m) => killerList(m)).map(killerKey)).size;
  const mapsCount = new Set(rows.map((m) => m.mapId || m.mapName)).size;

  /* Страница матчей из блоков «Кто использует», «Карты», «Против убийцы»
     получает ту же шапку, что и страница перка/предмета: аватар, «+», плитка,
     имя, подзаголовок и счёт. Иначе она выглядит как чужой экран. */
  const head = ctx && ctx.head ? ctx.head : null;
  const comboMode = !!(combo && combo.length);
  const headSide =
    head && head.side === "mate" ? "тиммейт" :
    head && head.side === "enemy" ? "соперник" : "личный";
  const filterName =
    head && head.subjectName && title && title.endsWith(` · ${head.subjectName}`)
      ? title.slice(0, title.length - (` · ${head.subjectName}`).length)
      : title;
  const filterLine =
    head && filterName && filterName !== head.ownerName
      ? `<div class="perk-head-extra">${esc(filterName)}</div>`
      : "";
  const headAddons = head && head.addons
    ? `<div class="perk-head-extra">Аддоны: ${esc(head.addons)}</div>`
    : "";
  /* Подпись «выжил — умер» должна говорить, чей это результат: на странице
     «выживший + выживший» голый текст не объясняет, кто из двоих сбежал. */
  const recordSubject =
    head && head.ownerName
      ? head.ownerName
      : ctx && ctx.who
        ? (((combo || []).find(
            (e) =>
              e &&
              e.kind === "survivor" &&
              sameId(String(e.id || e.key), String(ctx.who))
          ) || {}).name) || null
        : null;
  const headRecord = killScope
    ? killerRecordHtml(
        wins,
        draws,
        Math.max(0, scopeSize - wins - draws),
        subject && subject.role === "killer" && active === "all"
          ? "общая: победа — ничья — поражение"
          : "победа — ничья — поражение",
        undefined,
        KILLER_RECORD_TIP
      )
    : recordHtml(
        wins,
        Math.max(0, decided - wins),
        `выжил — умер${recordSubject ? ` · ${recordSubject}` : head && !head.all ? ` · ${headSide}` : ""}${
          surrenderDraws ? ` · ничьих ${surrenderDraws}` : ""
        }`
      );
  const headHtml = comboMode
    ? comboHead(combo, (ctx && ctx.label) || subtitle || "матчи", headRecord)
    : head
    ? subjectHead({
        ownerName: head.ownerName,
        ownerImg: head.ownerImg,
        roleLabel: head.all ? "" : headSide,
        side: head.side,
        tile: `<span class="${ctx && ctx.type === "perk" ? "perk" : "subject-item"}">` +
          `<img data-fallback src="${esc(head.tileImg || "")}" ` +
          `alt="${esc(head.subjectName || head.ownerName || "")}"></span>`,
        name: head.ownerName || head.subjectName || "Матчи",
        title: head.ownerName ? head.subjectName || "" : "",
        sub: subtitle || `${rows.length} ${plural(rows.length, ["матч", "матча", "матчей"])}`,
        extra: filterLine + headAddons,
        record: headRecord
      })
    : `<h2>${esc(title || "Матчи")}</h2>` +
      `<div class="sub">${esc(subtitle || `${rows.length} ${plural(rows.length, ["матч", "матча", "матчей"])}`)}</div>`;

  const killerResult = (m) => {
    const k = killerKillsInMatch(m);
    return k >= STRONG_KILLS ? "win" : k >= MID_KILLS ? "mid" : "loss";
  };
  const resultOf = (m) => (killScope ? killerResult(m) : isWin(m) ? "win" : drawOf(m) ? "mid" : "loss");

  const chart = sequenceChart(
    rows,
    resultOf,
    (m) =>
      `${dateShort(m.start)}\n${mapTitle(m.mapName)}\n` +
      (killScope
        ? `${killerKillsInMatch(m)} убийств`
        : isWin(m)
        ? sideOnly ? "сбежали" : "сбежал"
        : sideOnly ? "не сбежали" : "умер"),
    () => killScope
  );

  const cards = [
    ["Матчей", num(rows.length), "в этой выборке"],
    [
      killScope ? "Ср. убийств" : "Побег",
      killScope
        ? fmtAvg(avg(rows, killerKillsInMatch))
        : decided ? pct(wins, decided) : "—",
      killScope ? "по матчам" : `${num(wins)} из ${num(decided)}`
    ]
  ];

  if (!killScope && surrenderDraws) {
    cards.push(["Ничьи", num(surrenderDraws), "не в процентах"]);
  }

  if (scoped) {
    cards.push([
      "Ср. счёт",
      num(Math.round(avg([...targetMap.values()], (p) => Number(p.score) || 0))),
      "по матчам"
    ]);
  }

  const subjectOwner =
    subject &&
    (subject.kind === "survivor" || subject.kind === "killer" || !!(ctx && ctx.who));
  if (subjectOwner && subject.role === "survivor" && subjectEntries.length) {
    cards.push([
      "Ср. счёт",
      num(Math.round(avg(subjectEntries, (e) => Number(e.p.score) || 0))),
      "по матчам"
    ]);
  }

  if (ctx && !comboKinds.has("map")) {
    cards.push(["Карт", num(mapsCount), "уникальных"]);
  }

  const ratingWhat = killScope
    ? "доля побед (3+ убийства)"
    : comboKinds.has("survivor")
      ? "доля матчей, где выживший сбежал"
      : "доля успешных матчей (побег)";

  cards.push([
    "Рейтинг",
    scopeSize ? ratingText(ratingValue(wins, killScope ? scopeSize : decided)) : "—",
    "от 0 до 10",
    `От 0 до 10. ${ratingWhat.charAt(0).toUpperCase() + ratingWhat.slice(1)} ` +
      `с поправкой на число матчей: (успехи + 1) / (матчи + 2).`
  ]);

  cards.push(["Ср. время", dur(avg(rows, (m) => m.duration)), "по матчам"]);
  if (!killScope && !sideOnly && !comboKinds.has("killer")) {
    cards.push(["Убийц встречено", num(killers), "в этой выборке"]);
  }

  const mapAgg = new Map();

  for (const m of rows) {
    const id = m.mapId || m.mapName || "?";
    const row = mapAgg.get(id) || {
      id,
      name: mapTitle(m.mapName || m.mapId),
      matches: 0,
      wins: 0,
      draws: 0,
      duration: 0,
      keys: []
    };

    row.matches += 1;
    row.duration += Number(m.duration) || 0;
    row.keys.push(m.key);
    if (isWin(m)) row.wins += 1;
    if (drawOf(m)) row.draws += 1;
    mapAgg.set(id, row);
  }

  const mapRows = [...mapAgg.values()]
    .map((r) => {
      const decided = r.matches - r.draws;
      return {
        ...r,
        decided,
        avgDur: r.matches ? r.duration / r.matches : 0,
        rating: ratingValue(r.wins, decided)
      };
    })
    .sort((a, b) => b.matches - a.matches);

  const mapListCtx = ctx ? { ...ctx, head: null } : null;
  const mapListAttr = (r) => matchListAttr(r.keys, `${r.name} · матчи`, title, mapListCtx);

  const mapStrip = previewCards(mapRows, {
    attr: mapListAttr,
    img: (r) => mapArt(r.id),
    name: (r) => r.name,
    sub: (r) => cardStats(r, { wins: r.wins, escapeIcon: !killScope }).text,
    subHtml: (r) => cardStats(r, { wins: r.wins, escapeIcon: !killScope }).html
  });

  const mapTable = previewTable(
    "matchlist-maps",
    mapRows,
    [
      { key: "name", label: "Карта", render: (r) => mapCell(r.name, mapArt(r.id), r.id) },
      {
        key: "matches",
        label: "Матчи",
        num: true,
        render: (r) => num(r.matches)
      },
      {
        key: "winsRate",
        label: killScope ? "Победы" : "Побег",
        num: true,
        render: (r) => pct(r.wins, r.decided)
      },
      ratingColumn()
    ],
    { empty: "Нет данных." }
  );

  const mapsBlock = mapRows.length
    ? previewFold(mapStrip, "matchlist-maps", mapTable)
    : '<div class="empty">Нет данных.</div>';

  let oppBlock = "";

  if (ctx && ctx.role === "survivor" && !sideOnly) {
    const oppMap = new Map();

    for (const m of rows) {
      for (const k of killerList(m)) {
        const kk = killerKey(k) || idOf(k);
        if (!kk) continue;

        const row = oppMap.get(kk) || { key: kk, name: k.name || kk, img: k.img || null, matches: 0, escapes: 0, draws: 0, keys: [] };
        row.matches += 1;
        row.keys.push(m.key);
        if (isWin(m)) row.escapes += 1;
        if (drawOf(m)) row.draws += 1;
        oppMap.set(kk, row);
      }
    }

    const oppRows = [...oppMap.values()]
      .map((r) => {
        const decided = r.matches - r.draws;
        return {
          ...r,
          decided,
          rating: ratingValue(r.escapes, decided)
        };
      })
      .sort((a, b) => b.matches - a.matches);

    if (oppRows.length) {
      const oppListCtx = (r) =>
        matchNextCtx(
          ctx,
          { kind: "killer", id: r.key, name: r.name, img: playerImg(r, "killer") },
          "матчи против убийцы"
        );
      const oppListAttr = (r) => {
        const next = oppListCtx(r);
        return matchListAttr(r.keys, `${r.name} · матчи`, matchCtxSubtitle(next, "матчи против убийцы"), next);
      };
      const oppTable = previewTable(
            "matchlist-opponents",
            oppRows,
            [
              {
                key: "name",
                label: "Убийца",
                render: (r) =>
                  `<span class="charbadge"><img data-fallback src="${esc(playerImg(r, "killer") || "")}" alt="${esc(r.name)}">` +
                  `<span class="link" ${oppListAttr(r)}>${esc(r.name)}</span></span>`
              },
              {
                key: "matches",
                label: "Матчи",
                num: true,
                render: (r) => {
                  const next = oppListCtx(r);
                  return matchCountLink(r, `${r.name} · матчи`, matchCtxSubtitle(next, "матчи против убийцы"), next);
                }
              },
              { key: "escapeRate", label: "Побег", num: true, render: (r) => pct(r.escapes, r.decided) },
              ratingColumn()
            ],
            { empty: "Нет данных." }
          );
      oppBlock = detailBlock(
        "Против убийцы",
        previewFold(
          personCards(oppRows, "killer", oppListAttr),
          "matchlist-opponents",
          oppTable
        )
      );
    }
  } else if (ctx && ctx.role === "killer") {
    const usedMap = new Map();

    for (const m of rows) {
      const ks = killerList(m).slice();
      if (!ks.length && m.me && m.role === "killer") ks.push(m.me);

      for (const k of ks) {
        const kk = killerKey(k) || idOf(k);
        if (!kk) continue;

        const row = usedMap.get(kk) || {
          key: kk,
          name: k.name || kk,
          img: k.img || null,
          matches: 0,
          kills: 0,
          strong: 0,
          keys: []
        };
        row.matches += 1;
        row.kills += killerKillsInMatch(m);
        row.strong += killerKillsInMatch(m) >= STRONG_KILLS ? 1 : 0;
        row.keys.push(m.key);
        usedMap.set(kk, row);
      }
    }

    const usedRows = [...usedMap.values()]
      .map((r) => ({
        ...r,
        avgKills: r.matches ? r.kills / r.matches : 0,
        rating: ratingValue(r.strong, r.matches)
      }))
      .sort((a, b) => b.matches - a.matches);

    if (usedRows.length) {
      const usedListCtx = (r) =>
        matchNextCtx(
          ctx,
          { kind: "killer", id: r.key, name: r.name, img: playerImg(r, "killer") },
          "матчи за убийцу"
        );
      const usedAttr = (r) => {
        const next = usedListCtx(r);
        return matchListAttr(r.keys, `${r.name} · матчи`, matchCtxSubtitle(next, "матчи за убийцу"), next);
      };
      const usedTable = previewTable(
        "matchlist-killers",
        usedRows,
        [
          {
            key: "name",
            label: "Убийца",
            render: (r) =>
              `<span class="charbadge"><img data-fallback src="${esc(playerImg(r, "killer") || "")}" alt="${esc(r.name)}">` +
              `<span class="link" ${usedAttr(r)}>${esc(r.name)}</span></span>`
          },
          {
            key: "matches",
            label: "Матчи",
            num: true,
            render: (r) => {
              const next = usedListCtx(r);
              return matchCountLink(r, `${r.name} · матчи`, matchCtxSubtitle(next, "матчи за убийцу"), next);
            }
          },
          { key: "avgKills", label: "Ср. убийств", num: true, render: (r) => fmtAvg(r.avgKills) },
          ratingColumn()
        ],
        { empty: "Нет данных." }
      );
      oppBlock = detailBlock(
        comboKinds.has("perk") ? "Убийцы с этим перком" : "Убийцы",
        previewFold(personCards(usedRows, "killer", usedAttr), "matchlist-killers", usedTable)
      );
    }
  }

  const subjectOpts =
    subject &&
    subject.kind !== "map" &&
    (subject.role === "survivor" || active !== "enemy")
      ? {
        subjectOf: (m) => {
          const g = subjectByMatch.get(m.key);
          if (g && g.entries.length) {
            const e = g.entries.find((x) => escaped(x.p)) || g.entries[0];
            return e.p;
          }
          return subjectPlayerFromCombo(m, combo, subject.role === "killer" ? "killer" : "survivor");
        },
        kindOf: (m) => {
          const g = subjectByMatch.get(m.key);
          const e = g && g.entries.length
            ? g.entries.find((x) => escaped(x.p)) || g.entries[0]
            : null;
          if (e) return e.role === "killer" ? "killer" : "survivor";
          if (subject.kind === "map") {
            const ce = (combo || []).find(
              (x) => x && (x.kind === "killer" || x.kind === "survivor")
            );
            return ce && ce.kind === "killer" ? "killer" : "survivor";
          }
          return subject.role === "killer" ? "killer" : "survivor";
        },
        subjectLabel:
          subject.kind === "map"
            ? ((combo || []).find((x) => x && (x.kind === "killer" || x.kind === "survivor")) || {})
                .kind === "killer"
              ? "Убийца"
              : "Выживший"
            : subject.role === "killer" ? "Убийца" : "Выживший",
        subjectSide: subject.kind === "map" ? "" : active
      }
    : sideOnly
    ? {
        subjectOf: (m) => {
          const list = sidePlayers(m);
          return list.find((p) => escaped(p)) || list[0];
        },
        kindOf: (m) => (sidePlayers(m)[0] || {}).role || "survivor",
        subjectLabel: ctx.side === "mate" ? "Тиммейт" : "Соперник",
        subjectSide: ctx.side
      }
    : scoped && ctx && ctx.role === "killer"
    ? {
        subjectOf: (m) => targetMap.get(m.key),
        kindOf: () => "killer",
        subjectLabel: "Убийца",
        subjectSide: ctx.side
      }
    : scoped && ctx && ctx.role === "survivor"
    ? {
        subjectOf: (m) => targetMap.get(m.key),
        kindOf: () => "survivor",
        subjectLabel: "Выживший",
        subjectSide: ctx.side
      }
    : {};

  /* Блоки статистики для страницы матчей: что именно показываем, зависит
     от состава шапки и ролей в выборке. Не дублируем карту/убийцу, если
     они уже в составе. */
  const matchBlocks = [];

  if (oppBlock && !comboKinds.has("killer")) {
    matchBlocks.push(oppBlock);
  }

  const mateRows = survRows.length ? groupTeammates(survRows) : [];
  const matePerks = survRows.length ? collectTeammatePerks(survRows) : [];
  const mateItems = survRows.length
    ? collectLoadout(survRows, (m) => m.teammates, "item", { escaped: (p) => escaped(p) })
    : [];
  const mySurvPerks = survRows.length
    ? collectLoadout(survRows, (m) => [m.me], "perks", { escaped: (p) => escaped(p) })
    : [];
  const mySurvItems = survRows.length
    ? collectLoadout(survRows, (m) => [m.me], "item", { escaped: (p) => escaped(p) })
    : [];
  const myKillerPerks = killerRows.length
    ? collectLoadout(killerRows, (m) => [m.me], "perks", { escaped: (p, m) => isStrongMatch(m) })
    : [];

  if (mateRows.length) {
    matchBlocks.push(
      peopleStatsBlock("Тиммейты", "matchlist-mates", survRows, {
        role: "survivor",
        side: "mate",
        label: "матчи с тиммейтом",
        matchCtx: ctx
      })
    );
  }
  if (matePerks.length) {
    matchBlocks.push(
      perkStatsBlock("Перки тиммейтов", "matchlist-mate-perks", matePerks, "mate", survRows.length, "Их побег", undefined, undefined, ctx)
    );
  }
  if (mateItems.length) {
    matchBlocks.push(
      itemStatsBlock("Предметы тиммейтов", "matchlist-mate-items", mateItems, "mate", survRows.length, "Их побег", ctx)
    );
  }
  if (mySurvPerks.length && !comboKinds.has("perk")) {
    matchBlocks.push(
      perkStatsBlock("Мои перки", "matchlist-my-perks", mySurvPerks, "me", survRows.length, "Мой побег", undefined, undefined, ctx)
    );
  }
  if (mySurvItems.length && !comboKinds.has("item")) {
    matchBlocks.push(
      itemStatsBlock("Мои предметы", "matchlist-my-items", mySurvItems, "mine", survRows.length, "Мой побег", ctx)
    );
  }

  if (killerRows.length && !comboKinds.has("survivor")) {
    const facedRows = groupTeammates(killerRows);
    if (facedRows.length) {
      matchBlocks.push(
        peopleStatsBlock("Выжившие против меня", "matchlist-survivors", killerRows, {
          role: "killer",
          side: "me",
          label: "матчи против выжившего",
          matchCtx: ctx
        })
      );
    }
  }

  const facedPerks = killerRows.length ? collectTeammatePerks(killerRows) : [];
  const facedItems = killerRows.length
    ? collectLoadout(killerRows, (m) => m.teammates, "item", { escaped: (p) => escaped(p) })
    : [];

  if (myKillerPerks.length && !comboKinds.has("perk")) {
    matchBlocks.push(
      perkStatsBlock("Мои перки за убийцу", "matchlist-my-killer-perks", myKillerPerks, "myKiller", killerRows.length, "Победы", undefined, undefined, ctx)
    );
  }
  if (facedPerks.length) {
    matchBlocks.push(
      perkStatsBlock("Перки выживших", "matchlist-survivor-perks", facedPerks, "enemy", killerRows.length, "Их побег", undefined, undefined, ctx)
    );
  }
  if (facedItems.length) {
    matchBlocks.push(
      itemStatsBlock("Предметы выживших", "matchlist-survivor-items", facedItems, "enemy", killerRows.length, "Их побег", ctx)
    );
  }

  const comboScopeTabs = subject
    ? (() => {
        const counts = sideCounts(subjectPool);
        const comboAttr = (s) =>
          ` data-side="${s}" data-side-kind="combo" data-combo-title="${esc(title)}"` +
          ` data-combo-sub="${esc(subtitle || "")}"` +
          ` data-combo-keys="${esc(keys.join("|"))}"` +
          ` data-combo-ctx="${esc(JSON.stringify({ ...(ctx || {}), side: s }))}"`;
        const options = spec.order.map((s) => ({
          value: s,
          label: spec.labels[s],
          count: counts[s],
          role: spec.roles[s],
          attr: comboAttr(s)
        }));
        return sideTabs("combo", "", options, active, { ariaLabel: "Охват" });
      })()
    : "";

  modalOpen(`
    ${headHtml}
    ${comboScopeTabs}
    ${detailCards(cards)}
    ${detailBlock("История матчей", chart)}
    ${matchBlocks.length ? `<div class="detail-grid">${matchBlocks.join("")}</div>` : ""}
    ${detailBlock("Матчи", matchesTable(rows, subjectOpts))}
  `);

  if (subjectEmpty) {
    const side = subject && subject.role === "killer" && active === "me" ? "mine" : active;
    showNoDataState(noDataMessage(subject ? subject.role : ctx.type, side || ""));
  }
}

/* ==========================================================================
   Страница дня активности.
   Собирается в dashboard.js скриптом dev/build.js. Не редактировать бандл.
   ========================================================================== */
function openDay(key) {
  const rows = filtered({ stats: true, withDraws: true }).filter((m) => dayKey(m.start) === key);
  if (!rows.length) return;

  if (!beginDetailPage({ kind: "day", key })) return;

  const survRows = rows.filter((m) => m.role === "survivor");
  const killerRows = rows.filter((m) => m.role === "killer");
  const escapes = survRows.filter(isEscape).length;
  const survDraws = survRows.filter(isDraw).length;
  const survDecided = survRows.length - survDraws;
  const kills = killerRows.reduce((sum, m) => sum + killsOf(m), 0);

  const mapAgg = new Map();

  for (const m of rows) {
    const id = m.mapId || m.mapName || "?";
    const row = mapAgg.get(id) || {
      id,
      name: mapTitle(m.mapName || m.mapId),
      matches: 0,
      wins: 0,
      draws: 0,
      duration: 0,
      keys: []
    };

    row.matches += 1;
    row.duration += Number(m.duration) || 0;
    row.keys.push(m.key);
    if (matchWon(m)) row.wins += 1;
    if (isDraw(m)) row.draws += 1;
    mapAgg.set(id, row);
  }

  const mapRows = [...mapAgg.values()]
    .map((r) => {
      const decided = r.matches - r.draws;
      return {
        ...r,
        decided,
        avgDur: r.matches ? r.duration / r.matches : 0,
        rating: ratingValue(r.wins, decided)
      };
    })
    .sort((a, b) => b.matches - a.matches);

  const mapStrip = previewCards(mapRows, {
    attr: (r) => `data-map="${esc(r.id)}"`,
    img: (r) => mapArt(r.id),
    name: (r) => r.name,
    sub: (r) => cardStats(r, { wins: r.wins, escapeIcon: false }).text,
    subHtml: (r) => cardStats(r, { wins: r.wins, escapeIcon: false }).html
  });

  const mapTable = previewTable(
    "day-maps",
    mapRows,
    [
      { key: "name", label: "Карта", render: (r) => mapCell(r.name, mapArt(r.id), r.id) },
      {
        key: "matches",
        label: "Матчи",
        num: true,
        render: (r) => matchCountLink(r, r.name, dayLabel(key))
      },
      {
        key: "winsRate",
        label: "Успех",
        num: true,
        tip: "побег за выжившего, 3+ убийства за убийцу",
        render: (r) => pct(r.wins, r.decided)
      },
      ratingColumn("От 0 до 10. Доля успешных матчей с поправкой на число матчей."),
      { key: "avgDur", label: "Ср. время", num: true, render: (r) => dur(r.avgDur) }
    ],
    { empty: "Нет данных." }
  );

  const killerAgg = new Map();

  for (const m of survRows) {
    for (const k of killerList(m)) {
      const kk = killerKey(k) || idOf(k);
      if (!kk) continue;

      const row = killerAgg.get(kk) || { key: kk, name: k.name || kk, img: k.img || null, matches: 0, escapes: 0, draws: 0, keys: [] };
      row.matches += 1;
      row.keys.push(m.key);
      if (isEscape(m)) row.escapes += 1;
      if (isDraw(m)) row.draws += 1;
      killerAgg.set(kk, row);
    }
  }

  const killerRowsAgg = [...killerAgg.values()]
    .map((r) => {
      const decided = r.matches - r.draws;
      return {
        ...r,
        decided,
        rating: ratingValue(r.escapes, decided)
      };
    })
    .sort((a, b) => b.matches - a.matches);
  const meSurv = (survRows.find((m) => m.me) || {}).me;
  const survivorMeEntity = meSurv
    ? { kind: "survivor", id: idOf(meSurv), name: meSurv.name || "Выживший", img: playerImg(meSurv, "survivor") }
    : null;
  const dayKillerLabel = `${dayLabel(key)} · матчи против убийцы`;
  const killerCardCtx = (r) => ({
    role: "survivor",
    label: dayKillerLabel,
    combo: [
      ...(survivorMeEntity ? [survivorMeEntity] : []),
      { kind: "killer", id: r.id || r.key || killerKey(r), name: r.name, img: playerImg(r, "killer") }
    ]
  });

  const killersBlock = killerRowsAgg.length
    ? detailBlock(
        "Убийцы",
        previewFold(
          personCards(killerRowsAgg, "killer", (r) =>
            matchListAttr(r.keys, `${r.name} · матчи`, dayKillerLabel, killerCardCtx(r))
          ),
          "day-killers",
          previewTable(
            "day-killers",
            killerRowsAgg,
            [
              {
                key: "name",
                label: "Убийца",
                render: (r) =>
                  `<span class="charbadge"><img data-fallback src="${esc(playerImg(r, "killer") || "")}" alt="${esc(r.name)}">` +
                  `<span class="link" data-killer="${esc(r.key)}">${esc(r.name)}</span></span>`
              },
              {
                key: "matches",
                label: "Матчи",
                num: true,
                render: (r) => matchCountLink(r, `${r.name} · матчи`, dayKillerLabel, killerCardCtx(r))
              },
              { key: "escapeRate", label: "Мой побег", num: true, render: (r) => pct(r.escapes, r.decided) },
              ratingColumn()
            ],
            { empty: "Нет данных." }
          )
        )
      )
    : "";

  const survivorsAgg = killerRows.length
    ? groupTeammates(killerRows).map((r) => ({
        ...r,
        rating: ratingValue(r.escapes, r.decided)
      }))
    : [];
  const meKiller = (killerRows.find((m) => m.me) || {}).me;
  const killerMeEntity = meKiller
    ? { kind: "killer", id: idOf(meKiller), name: meKiller.name || "Убийца", img: playerImg(meKiller, "killer") }
    : null;
  const daySurvivorLabel = `${dayLabel(key)} · матчи против выжившего`;
  const survivorCardCtx = (r) => ({
    role: "killer",
    side: "me",
    label: daySurvivorLabel,
    combo: [
      ...(killerMeEntity ? [killerMeEntity] : []),
      { kind: "survivor", id: r.id || r.key, name: r.name, img: playerImg(r, "survivor") }
    ]
  });

  const survivorsBlock = survivorsAgg.length
    ? detailBlock(
        "Выжившие",
        previewFold(
          previewCards(survivorsAgg, {
            attr: (r) =>
              matchListAttr(r.keys, `${r.name} · матчи`, daySurvivorLabel, survivorCardCtx(r)),
            img: (r) => playerImg(r, "survivor"),
            name: (r) => r.name,
            sub: (r) => cardStats(r).text,
            subHtml: (r) => cardStats(r).html
          }),
          "day-survivors",
          previewTable(
            "day-survivors",
            survivorsAgg,
            [
              {
                key: "name",
                label: "Выживший",
                render: (r) =>
                  `<span class="charbadge"><img data-fallback src="${esc(playerImg({ id: r.id, img: r.img }, "survivor") || "")}" alt="${esc(r.name)}">` +
                  `<span class="link" data-survivor="${esc(r.id)}" data-surv-side="enemy">${esc(r.name)}</span></span>`
              },
              {
                key: "matches",
                label: "Матчи",
                num: true,
                render: (r) => matchCountLink(r, `${r.name} · матчи`, daySurvivorLabel, survivorCardCtx(r))
              },
              { key: "escapeRate", label: "Их побег", num: true, render: (r) => pct(r.escapes, r.decided) },
              ratingColumn()
            ],
            { empty: "Нет данных." }
          )
        )
      )
    : "";

  const cards = [
    [
      "Матчей",
      num(rows.length),
      `${num(survRows.length)} за выжившего · ${num(killerRows.length)} за убийцу`
    ],
    ["Побег", survDecided ? pct(escapes, survDecided) : "—", `${num(escapes)} из ${num(survDecided)}`]
  ];

  if (survDraws) cards.push(["Ничьи", num(survDraws), "не в процентах"]);

  if (killerRows.length) {
    cards.push(["Убийства", num(kills), `в среднем ${fmtAvg(kills / killerRows.length)}`]);
  }

  cards.push(["Ср. счёт", num(Math.round(avg(rows, (m) => Number(m.me && m.me.score) || 0))), "по матчам"]);
  cards.push(["Ср. время", dur(avg(rows, (m) => m.duration)), "по матчам"]);
  cards.push(["Карт", num(mapRows.length), "уникальных"]);

  const chart = sequenceChart(
    rows,
    (m) => {
      const outcome = matchOutcome(m);
      return outcome === "draw" ? "mid" : outcome;
    },
    (m) =>
      `${dateShort(m.start)}\n${mapTitle(m.mapName)}\n` +
      (m.role === "killer" ? `${killsOf(m)} убийств` : statusRu(m.me && m.me.status))
  );

  const dayMateRows = survRows.length ? groupTeammates(survRows) : [];
  const dayMatePerks = survRows.length ? collectTeammatePerks(survRows) : [];
  const dayMateItems = survRows.length
    ? collectLoadout(survRows, (m) => m.teammates, "item", {
        escaped: (p) => escaped(p),
        draw: (p) => isDrawFor(p)
      })
    : [];
  const dayFacedPerks = killerRows.length ? collectTeammatePerks(killerRows) : [];
  const dayFacedItems = killerRows.length
    ? collectLoadout(killerRows, (m) => m.teammates, "item", { escaped: (p) => escaped(p) })
    : [];
  const dayItemCombos = survRows.length
    ? collectItemCombos(survRows, (m) => [m.me], {
        escaped: (p, m) => isEscape(m),
        draw: (p, m) => isDraw(m)
      }).sort(byMatches)
    : [];

  const dayPreview = previewBlock([
    previewCategory("С тиммейтом", dayMateRows, {
      total: survRows.length,
      unit: ["тиммейт", "тиммейта", "тиммейтов"],
      name: (r) => r.name,
      img: (r) => playerImg(r, "survivor"),
      attr: (r) => `data-survivor="${esc(r.id)}" data-surv-side="mate"`
    }),
    previewCategory("С перком", dayMatePerks, {
      total: survRows.length,
      unit: ["перк", "перка", "перков"],
      name: (r) => r.name,
      img: (r) => assetFor("perk", r.key, r.img),
      attr: (r) => `data-perk="${esc(r.key)}" data-perk-src="mate"`
    }),
    previewCategory("Против убийцы", killerRowsAgg, {
      total: survRows.length,
      unit: ["убийца", "убийцы", "убийц"],
      name: (r) => r.name,
      img: (r) => playerImg(r, "killer"),
      attr: (r) => `data-killer="${esc(r.key)}"`
    }),
    previewCategory("С предметом", dayItemCombos, {
      total: survRows.length,
      unit: ["набор", "набора", "наборов"],
      name: (r) => (r.item && r.item.name) || "",
      tipName: itemComboName,
      icon: itemComboIcon,
      attr: (r) =>
        `data-item="${esc(idOf(r.item))}" data-item-combo="${esc(r.key)}" data-item-src="mine"`
    }),
    previewCategory("На карте", mapRows, {
      total: rows.length,
      unit: ["карта", "карты", "карт"],
      name: (r) => r.name,
      img: (r) => mapArt(r.id),
      attr: (r) => `data-map="${esc(r.id)}"`
    }),
    previewCategory("Выжившие", survivorsAgg, {
      total: killerRows.length,
      unit: ["выживший", "выживших", "выживших"],
      name: (r) => r.name,
      img: (r) => playerImg(r, "survivor"),
      attr: (r) => `data-survivor="${esc(r.id)}" data-surv-side="enemy"`
    }),
    previewCategory("Предметы тиммейтов", dayMateItems, {
      total: survRows.length,
      unit: ["предмет", "предмета", "предметов"],
      name: (r) => r.name,
      img: (r) => assetFor("item", r.key, r.img),
      attr: (r) => `data-item="${esc(r.key)}" data-item-src="mate"`
    }),
    previewCategory("Перки выживших", dayFacedPerks, {
      total: killerRows.length,
      unit: ["перк", "перка", "перков"],
      name: (r) => r.name,
      img: (r) => assetFor("perk", r.key, r.img),
      attr: (r) => `data-perk="${esc(r.key)}" data-perk-src="enemy"`
    }),
    previewCategory("Предметы выживших", dayFacedItems, {
      total: killerRows.length,
      unit: ["предмет", "предмета", "предметов"],
      name: (r) => r.name,
      img: (r) => assetFor("item", r.key, r.img),
      attr: (r) => `data-item="${esc(r.key)}" data-item-src="enemy"`
    })
  ]);

  const dayBlocks = [
    detailBlock("Карты", previewFold(mapStrip, "day-maps", mapTable), { wide: true }),
    killersBlock,
    survivorsBlock,
    dayMateRows.length
      ? peopleStatsBlock("Тиммейты", "day-mates", survRows, {
          role: "survivor",
          side: "mate",
          label: "матчи с тиммейтом"
        })
      : "",
    dayMatePerks.length
      ? perkStatsBlock("Перки тиммейтов", "day-mate-perks", dayMatePerks, "mate", survRows.length, "Их побег")
      : "",
    dayMateItems.length
      ? itemStatsBlock("Предметы тиммейтов", "day-mate-items", dayMateItems, "mate", survRows.length, "Их побег")
      : "",
    dayFacedPerks.length
      ? perkStatsBlock("Перки выживших", "day-survivor-perks", dayFacedPerks, "enemy", killerRows.length, "Их побег")
      : "",
    dayFacedItems.length
      ? itemStatsBlock("Предметы выживших", "day-survivor-items", dayFacedItems, "enemy", killerRows.length, "Их побег")
      : ""
  ].filter(Boolean);

  modalOpen(`
    <h2>${esc(dayLabel(key))}</h2>
    <div class="sub">${rows.length} ${plural(rows.length, ["матч","матча","матчей"])}</div>
    ${detailCards(cards)}
    ${detailBlock("История матчей", chart)}
    ${dayPreview}
    <div class="detail-grid">${dayBlocks.join("")}</div>
    ${detailBlock("Матчи", matchesTable(rows))}
  `);
}

/* ==========================================================================
   Экспорт CSV и JSON.
   Собирается в dashboard.js скриптом dev/build.js. Не редактировать бандл.
   ========================================================================== */
/* -------------------------------- export --------------------------------- */

function download(filename, text, type) {
  const blob = new Blob([text], { type: type || "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

function csvCell(v) {
  let s = String(v == null ? "" : v);
  /* Excel/LibreOffice выполняют ячейку, начинающуюся с = + - @ как формулу.
     Название карты или персонажа из API не должно становиться командой. */
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function exportCsv() {
  const list = filtered();
  const head = [
    "Дата",
    "Режим",
    "Карта",
    "Роль",
    "Убийца",
    "Мой персонаж",
    "Мой итог",
    "Длительность",
    "Счёт",
    "Мои перки",
    "Перки убийцы",
    "Тиммейты",
    "Итоги тиммейтов"
  ];

  const lines = [head.join(";")];

  for (const m of list) {
    const team = Array.isArray(m.teammates) ? m.teammates : [];
    const myPerks = ((m.me && m.me.loadout && m.me.loadout.perks) || []).map((p) => p.name).join(" | ");
    const killerPerks = killerList(m)
      .map((k) => ((k.loadout && k.loadout.perks) || []).map((p) => p.name).join(" | "))
      .join(" / ");
    lines.push(
      [
        new Date(m.start * 1000).toISOString(),
        modeName(modeOf(m)),
        mapTitle(m.mapName),
        m.role === "killer" ? "убийца" : "выживший",
        killerList(m).map((k) => k.name).join(" + "),
        (m.me && m.me.name) || "",
        m.role === "killer" ? `${killsOf(m)} убийств` : statusRu(m.me && m.me.status),
        dur(m.duration),
        (m.me && m.me.score) || 0,
        myPerks,
        killerPerks,
        team.map((t) => t.name).join(" | "),
        team.map((t) => statusRu(t.status)).join(" | ")
      ]
        .map(csvCell)
        .join(";")
    );
  }

  const stamp = new Date().toISOString().slice(0, 10);
  download(`dbd-matches-${stamp}.csv`, "\uFEFF" + lines.join("\r\n"), "text/csv;charset=utf-8");
}

function exportJson() {
  const stamp = new Date().toISOString().slice(0, 10);
  download(
    `dbd-matches-${stamp}.json`,
    JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        count: state.matches.length,
        matches: state.matches,
        official: state.official || null
      },
      null,
      1
    ),
    "application/json"
  );
}

/* ==========================================================================
   Фильтры, навигация по разделам.
   Собирается в dashboard.js скриптом dev/build.js. Не редактировать бандл.
   ========================================================================== */
/* -------------------------------- actions -------------------------------- */

function setFilter(key, value) {
  state.filters[key] = value;
  if (key === "role") state.filters.killer = "";
  if (key === "days") {
    state.filters.from = "";
    state.filters.to = "";
  }
  if (key === "from" || key === "to") state.filters.days = 0;
  state.recentLimit = RECENT_ROWS;
  resetMoreRows();
  render();
}

/* Блок спойлера: у перков и предметов таблица лежит внутри .perk-block,
   у «Моих выживших / Моих убийц» блок — сама секция. */
/* Смена фильтра/периода возвращает блоки «по числу встреч» к пяти строкам. */
function resetMoreRows() {
  state.more = { killers: 0, survivorsFaced: 0, teammates: 0 };
}

function spoilerBlock(key) {
  const el = SECTION_FOR[key] ? document.getElementById(SECTION_FOR[key]) : null;
  if (!el) return null;
  return el.closest(".perk-block") || el;
}

/* Ключи блоков-соседей по строке той же сетки. У пары общий спойлер:
   «Свернуть» уменьшает оба блока, иначе один остаётся раскрытым. */
function pairKeys(key) {
  const block = spoilerBlock(key);
  const grid = block ? block.parentElement : null;
  if (!grid) return [];

  const top = block.offsetTop;
  const keys = [];
  for (const child of grid.children) {
    if (child === block) continue;
    if (Math.abs(child.offsetTop - top) > 1) continue;
    const btn = child.querySelector(".more-btn[data-expand]");
    if (btn) keys.push(btn.getAttribute("data-expand"));
  }
  return keys;
}

function resetSectionExpanded(section) {
  let changed = false;

  for (const key of Object.keys(state.expanded)) {
    if (!state.expanded[key]) continue;
    const host = SECTION_FOR[key] ? document.getElementById(SECTION_FOR[key]) : null;
    if (host && section.contains(host)) {
      state.expanded[key] = false;
      changed = true;
    }
  }

  for (const key of Object.keys(state.folded || {})) {
    if (!state.folded[key]) continue;
    const host = SECTION_FOR[key] ? document.getElementById(SECTION_FOR[key]) : null;
    if (host && section.contains(host)) {
      state.folded[key] = false;
      changed = true;
    }
  }

  if (section.id === "secMatches" && (state.recentLimit === Infinity || state.recentLimit > RECENT_ROWS)) {
    state.recentLimit = RECENT_ROWS;
    changed = true;
  }

  section.querySelectorAll("details[open]").forEach((d) => {
    d.open = false;
  });

  if (changed) render();
}

let scrollTarget = null;
let scrollFallback = 0;

function scrollToSection(el) {
  if (!el) return;
  const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 12);

  /* Повторный клик по той же закладке во время прокрутки не должен
     перезапускать анимацию: иначе экран дёргается. */
  if (scrollTarget !== null && Math.abs(scrollTarget - top) < 2) return;

  scrollTarget = top;
  const startY = window.scrollY;
  try {
    window.scrollTo({ top, behavior: "smooth" });
  } catch (_) {
    window.scrollTo(0, top);
    scrollTarget = null;
    return;
  }

  /* Если браузер проигнорировал плавную прокрутку — переходим сразу. */
  clearTimeout(scrollFallback);
  scrollFallback = setTimeout(() => {
    scrollTarget = null;
    if (Math.abs(window.scrollY - startY) < 2 && Math.abs(window.scrollY - top) > 8) {
      window.scrollTo(0, top);
    }
  }, 450);
}

/* ==========================================================================
   Прямые обработчики и горячие клавиши.
   Собирается в dashboard.js скриптом dev/build.js. Не редактировать бандл.
   ========================================================================== */
function bind() {
  let syncFlashTimer = 0;

  $("fPeriod").addEventListener("change", (e) => setFilter("days", Number(e.target.value) || 0));
  $("fFrom").addEventListener("change", (e) => setFilter("from", e.target.value));
  $("fTo").addEventListener("change", (e) => setFilter("to", e.target.value));
  $("fMode").addEventListener("change", (e) => {
    setFilter("mode", e.target.value);
    requestOfficialForFilter();
  });
  $("fMap").addEventListener("change", (e) => setFilter("map", e.target.value));
  $("fKiller").addEventListener("change", (e) => setFilter("killer", e.target.value));
  $("fVoid").addEventListener("click", () => {
    const st = voidFilterState();
    const next = st === "none" ? "all" : st === "all" ? "only" : "none";
    state.filters.showVoid = next !== "none";
    state.filters.voidOnly = next === "only";
    render();
  });
  $("fSeason").addEventListener("click", () => {
    const st = state.filters.seasons || "combined";
    const next = st === "combined" ? "split" : st === "split" ? "only" : "combined";
    state.filters.seasons = next;
    /* «Только»: запоминаем выбранный режим и возвращаем его при выходе. */
    if (next === "only") {
      state.filters.modeBeforeSeasons = state.filters.mode || "all";
      state.filters.mode = "all";
    } else if (st === "only") {
      state.filters.mode = state.filters.modeBeforeSeasons || "all";
      state.filters.modeBeforeSeasons = null;
    }
    fillSelects();
    render();
  });

  document.querySelectorAll(".role-option").forEach((btn) => {
    btn.addEventListener("click", () => setFilter("role", btn.getAttribute("data-role")));
  });

  $("fLimit").addEventListener("change", (e) => {
    state.recentLimit = e.target.value === "all" ? Infinity : Number(e.target.value);
    render();
  });

  $("more").addEventListener("click", () => {
    if (state.recentLimit !== Infinity) state.recentLimit += 50;
    render();
  });

  $("reset").addEventListener("click", () => {
    state.filters = { days: 0, mode: "Online", role: "all", map: "", killer: "", showVoid: false, voidOnly: false, seasons: "combined", modeBeforeSeasons: null, from: "", to: "" };
    state.recentLimit = RECENT_ROWS;
    resetMoreRows();
    $("fPeriod").value = "0";
    $("fFrom").value = "";
    $("fTo").value = "";
    $("fMode").value = "Online";
    $("fMap").value = "";
    $("fKiller").value = "";
    $("fVoid").dataset.state = "none";
    $("fLimit").value = "50";
    render();
  });

  $("csv").addEventListener("click", exportCsv);
  $("json").addEventListener("click", exportJson);

  $("openSite").addEventListener("click", () => {
    const en = window.dbdI18n && window.dbdI18n.getLang && window.dbdI18n.getLang() === "en";
    chrome.tabs.create({
      url: en
        ? "https://stats.deadbydaylight.com/en/"
        : "https://stats.deadbydaylight.com/ru/match-history/"
    });
  });

  $("dbdStats").addEventListener("click", () => {
    chrome.tabs.create({ url: "https://stats.deadbydaylight.com/ru/match-history/" });
  });

  const donateBtn = $("donateBtn");
  if (donateBtn) {
    donateBtn.addEventListener("click", () => {
      if (typeof openDonate === "function") openDonate();
    });
  }

  $("sync").addEventListener("click", async () => {
    if (syncRunning()) return;

    autoSyncTried = true;
    state.syncFlash = null;
    state.syncPending = true;
    state.syncPendingAt = Date.now();
    renderStatus();

    let label = "Ошибка";
    try {
      const res = await chrome.runtime.sendMessage({ type: "syncNow" });
      if (res && res.ok) {
        await load();
        label = res.gap ? "Есть пропуск" : res.added ? `Добавлено: ${res.added}` : "Без изменений";
      } else if (res && res.reason === "auth") {
        label = "Нужен вход на сайте";
      } else if (res && res.reason === "offline") {
        label = "Нет связи";
      } else if (res && res.reason === "busy") {
        label = "Уже идёт";
      }
    } catch (_) {}

    state.syncPending = false;
    state.syncFlash = label;
    renderStatus();

    clearTimeout(syncFlashTimer);
    syncFlashTimer = setTimeout(() => {
      state.syncFlash = null;
      renderSyncButton();
    }, 2500);
  });

  /* Колесо над подложкой тоже листает окно сущности: страница под ним
     заблокирована, поэтому без этого прокрутка «терялась», стоило вывести
     курсор за рамку окна. */
  document.addEventListener(
    "wheel",
    (e) => {
      const modal = $("modal");
      if (!modal || modal.hidden) return;
      const card = modal.querySelector(".modal-card");
      if (!card || e.target.closest(".modal-card")) return;
      card.scrollTop += e.deltaY;
    },
    { passive: true }
  );

  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-backdrop]")) {
      return modalStack.length ? modalBack() : modalClose();
    }
    if (e.target.closest("[data-back]")) return modalBack();
    if (e.target.closest("[data-close]")) return modalClose();

    /* Тост «Кот»: клик по крестику на миске закрывает кота,
       клик по коту открывает модалку поддержки. */
    if (e.target.closest("[data-cat-close]")) {
      const toast = $("catToast");
      if (toast) toast.hidden = true;
      return;
    }
    const catCat = e.target.closest("#catToastCat");
    if (catCat) {
      if (typeof openDonate === "function") openDonate();
      return;
    }
    if (e.target.closest("[data-donate-boosty]")) {
      if (typeof chrome !== "undefined" && chrome.tabs && chrome.tabs.create) {
        chrome.tabs.create({ url: "https://boosty.to/dbdvibe" });
      }
      return;
    }

    /* Кнопка у края «Активности»: только включает прокрутку, чтобы
       историю можно было листать влево вручную. Ничего не перематываем. */
    const timelineMore = e.target.closest("[data-timeline-more]");
    if (timelineMore) {
      const wrap = timelineMore.closest(".timeline-wrap");
      if (wrap) {
        wrap.classList.add("is-open");
        timelineMore.remove();
      }
      return;
    }

    const dtSort = e.target.closest("[data-dt-sort]");
    if (dtSort) {
      const key = dtSort.getAttribute("data-dt-key");
      const st = detailTables.get(key);
      const sortKey = dtSort.getAttribute("data-dt-sort");
      if (st) {
        if (st.sort.key === sortKey) st.sort.dir *= -1;
        else {
          st.sort.key = sortKey;
          st.sort.dir = sortKey === "name" ? 1 : -1;
        }
        renderPreviewTable(key);
      }
      return;
    }

    const dtExpand = e.target.closest("[data-dt-expand]");
    if (dtExpand) {
      const key = dtExpand.getAttribute("data-dt-expand");
      const st = detailTables.get(key);
      if (st) {
        st.expanded = !st.expanded;
        renderPreviewTable(key);
      }
      return;
    }

    const collapse = e.target.closest("[data-collapse]");
    if (collapse) {
      const section = document.getElementById(collapse.getAttribute("data-collapse"));
      if (section) {
        const collapsed = section.classList.toggle("collapsed");
        collapse.setAttribute("aria-expanded", String(!collapsed));
        collapse.title = collapsed ? "Развернуть" : "Свернуть";
        if (!collapsed) resetSectionExpanded(section);
      }
      return;
    }

    const matchDetails = e.target.closest("[data-match-details]");
    if (matchDetails) {
      const page = matchDetails.closest(".match-page");
      if (page) {
        const open = page.classList.toggle("is-open");
        matchDetails.setAttribute("aria-expanded", String(open));
        matchDetails.innerHTML = `${open ? "Свернуть" : "Развернуть"} <span class="chev">▾</span>`;
      }
      return;
    }

    const lastMatch = e.target.closest("[data-last-match]");
    if (lastMatch) {
      let last = null;
      for (const m of state.matches) {
        if (!last || m.start > last.start) last = m;
      }
      if (last) openMatch(last.key);
      else modalOpen(`<h2>Матчей нет</h2><div class="sub">История пуста.</div>`);
      return;
    }

    const goto = e.target.closest("[data-goto]");
    if (goto) {
      const target = document.getElementById(goto.getAttribute("data-goto"));
      scrollToSection(target);
      document.querySelectorAll(".rail button").forEach((b) => b.classList.toggle("active", b === goto));
      return;
    }

    const generalSort = e.target.closest("[data-general-sort]");
    if (generalSort) {
      const raw = generalSort.getAttribute("data-general-sort") || "";
      const [table, key] = raw.split(":");
      if (table && key) {
        const sort = generalSortState(table);
        if (sort.key === key) sort.dir *= -1;
        else {
          sort.key = key;
          sort.dir = key === "name" ? 1 : -1;
        }
        renderGeneral();
      }
      return;
    }

    const generalChar = e.target.closest("[data-general-char]");
    if (generalChar) {
      const key = generalChar.getAttribute("data-general-char");
      state.officialChar[key] = !state.officialChar[key];
      renderGeneral();
      return;
    }

    const generalMore = e.target.closest("[data-general-more]");
    if (generalMore) {
      const key = generalMore.getAttribute("data-general-more");
      state.officialOpen[key] = !state.officialOpen[key];
      renderGeneral();
      return;
    }

    const side = e.target.closest("[data-side]");
    if (side) {
      const kind = side.getAttribute("data-side-kind");
      const id = side.getAttribute("data-side-id");
      const value = side.getAttribute("data-side");
      const zero = /\(0\)\s*$/.test(side.textContent);

      /* Слайдер охвата на странице совпадений «убийца + перк»: переоткрывает
         тот же список матчей, но с другой стороной (за убийцу / против). */
      if (kind === "combo") {
        const title = side.getAttribute("data-combo-title") || "Матчи";
        const sub = side.getAttribute("data-combo-sub") || "";
        const keys = (side.getAttribute("data-combo-keys") || "").split("|").filter(Boolean);
        let ctx = null;
        const rawCtx = side.getAttribute("data-combo-ctx");
        if (rawCtx) {
          try {
            ctx = JSON.parse(rawCtx);
          } catch {
            ctx = null;
          }
        }
        switchSideAnimated(side, e, () => {
          if (zero) {
            const role =
              ctx && ctx.subject && (ctx.subject.role === "killer" || ctx.subject.role === "survivor")
                ? ctx.subject.role
                : kind;
            const side = role === "killer" && value === "me" ? "mine" : value;
            showNoDataState(noDataMessage(role, side));
            return;
          }
          if (ctx) {
            ctx = { ...ctx, side: value, fromComboTab: true };
            suppressPush = true;
            try {
              openMatchList(title, keys, sub, ctx);
            } finally {
              suppressPush = false;
            }
          }
        });
        return;
      }

      switchSideAnimated(side, e, () => {
        if (zero) {
          showNoDataState(noDataMessage(kind, value));
          return;
        }
        suppressPush = true;
        try {
          if (kind === "killer") openKiller(id, value, true);
          else if (kind === "survivor") openSurvivor(id, value, true);
          else if (kind === "map") openMap(id, value, true);
        } finally {
          suppressPush = false;
        }
      });
      return;
    }

    const moreRows = e.target.closest("[data-more]");
    if (moreRows) {
      const key = moreRows.getAttribute("data-more");
      state.more[key] = (state.more[key] || 0) + 1;
      render();
      return;
    }

    const expand = e.target.closest("[data-expand]");
    if (expand) {
      const key = expand.getAttribute("data-expand");
      const beforeEl = SECTION_FOR[key] ? document.getElementById(SECTION_FOR[key]) : null;
      const topBefore = beforeEl ? beforeEl.getBoundingClientRect().top : null;

      /* data-fold=1 — на кнопке «Свернуть»: раскрывать нечего, всё уже
         показано. Сворачиваем блок и соседей по строке — у пары общий
         спойлер, иначе один блок остаётся раскрытым, а второй обрезанным.
         «Показать все» раскрывает только нажатый блок: сосед остаётся
         свёрнутым и просто добирает строки под общую высоту. */
      const fold = expand.getAttribute("data-fold") === "1";
      const next = !fold;

      if (fold) {
        for (const pairKey of [key, ...pairKeys(key)]) {
          state.expanded[pairKey] = false;
          state.folded[pairKey] = true;
        }
      } else {
        state.expanded[key] = true;
        state.folded[key] = false;
        for (const pairKey of pairKeys(key)) state.folded[pairKey] = false;
      }

      if (key === "killers" || key === "teammates") {
        state.expanded.killers = next;
        state.expanded.teammates = next;
      }
      render();

      if (!next) {
        const afterEl = SECTION_FOR[key] ? document.getElementById(SECTION_FOR[key]) : null;
        if (afterEl) afterEl.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }

      if (topBefore !== null) {
        const afterEl = document.getElementById(SECTION_FOR[key]);
        if (afterEl) window.scrollBy(0, afterEl.getBoundingClientRect().top - topBefore);
      }
      return;
    }

    const matchList = e.target.closest("[data-match-list]");
    if (matchList) {
      let ctx = null;
      const rawCtx = matchList.getAttribute("data-match-list-ctx");
      if (rawCtx) {
        try {
          ctx = JSON.parse(rawCtx);
        } catch {
          ctx = null;
        }
      }

      return openMatchList(
        matchList.getAttribute("data-match-list-title") || "Матчи",
        matchList.getAttribute("data-match-list").split("|").filter(Boolean),
        matchList.getAttribute("data-match-list-sub") || "",
        ctx
      );
    }

    const map = e.target.closest("[data-map]");
    if (map) return openMap(map.getAttribute("data-map"));

    const day = e.target.closest("[data-day]");
    if (day) return openDay(day.getAttribute("data-day"));

    const killer = e.target.closest("[data-killer]");
    if (killer) {
      return openKiller(
        killer.getAttribute("data-killer"),
        killer.getAttribute("data-killer-side") || undefined
      );
    }

    const survivor = e.target.closest("[data-survivor]");
    if (survivor) return openSurvivor(survivor.getAttribute("data-survivor"), survivor.getAttribute("data-surv-side") || undefined);

    const perk = e.target.closest("[data-perk]");
    if (perk) {
      const args = [
        perk.getAttribute("data-perk"),
        perk.getAttribute("data-perk-src") || "me",
        perk.getAttribute("data-perk-who") || undefined,
        perk.getAttribute("data-perk-side") || undefined,
        perk.getAttribute("data-perk-all") === "1"
      ];

      if (perk.hasAttribute("data-perk-all") || perk.hasAttribute("data-perk-tab")) {
        const zero = /\(0\)\s*$/.test(perk.textContent);
        switchSideAnimated(perk, e, () => {
          if (zero) {
            showNoDataState(noDataMessage("perk", perk.getAttribute("data-perk-side") || ""));
            return;
          }
          suppressPush = true;
          try {
            openPerk(...args, true);
          } finally {
            suppressPush = false;
          }
        });
        return;
      }

      return openPerk(...args);
    }

    const item = e.target.closest("[data-item]");
    if (item) {
      const args = [
        item.getAttribute("data-item"),
        item.getAttribute("data-item-combo") || undefined,
        item.getAttribute("data-item-src") || "mine",
        item.getAttribute("data-item-side") || undefined,
        item.getAttribute("data-item-who") || undefined,
        item.getAttribute("data-item-all") === "1",
        item.hasAttribute("data-item-tab") ? true : undefined
      ];

      if (item.hasAttribute("data-item-all") || item.hasAttribute("data-item-tab")) {
        const zero = /\(0\)\s*$/.test(item.textContent);
        switchSideAnimated(item, e, () => {
          if (zero) {
            showNoDataState(noDataMessage("item", item.getAttribute("data-item-side") || ""));
            return;
          }
          suppressPush = true;
          try {
            openItem(...args);
          } finally {
            suppressPush = false;
          }
        });
        return;
      }

      return openItem(...args);
    }

    const match = e.target.closest("[data-match]");
    if (match) return openMatch(match.getAttribute("data-match"));
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !$("modal").hidden) modalClose();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const sortable = e.target.closest("[data-dt-sort], [data-general-sort]");
    if (!sortable) return;
    e.preventDefault();
    sortable.click();
  });

  /* Ширина блока «Активности» зависит от окна: пересчитываем, сколько
     дней не влезло, чтобы кнопка не висела зря и не пропадала. */
  let timelineClipTimer = null;
  window.addEventListener("resize", () => {
    clearTimeout(timelineClipTimer);
    timelineClipTimer = setTimeout(() => syncTimelineClip($("timeline")), 150);
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local") return;

    /* Этап синхронизации меняется часто (токен → сайт → ожидание → загрузка).
       Полный render() на каждый этап не нужен: меняется только кнопка и
       видимость баннера. */
    if (changes.syncState) {
      state.syncState = changes.syncState.newValue || null;
      if (state.syncState && state.syncState.running) state.syncPending = false;
      renderStatus();
    }

    if (
      changes.matches ||
      changes.authRequired ||
      changes.lastSync ||
      changes.lastError ||
      changes.syncReport ||
      changes.lastAttempt ||
      changes.official
    ) {
      load();
    }
  });
}

/* ==========================================================================
   Собственный выпадающий список.
   Собирается в dashboard.js скриптом dev/build.js. Не редактировать бандл.
   ========================================================================== */
/* ------------------------------ selects --------------------------------- */
/* Нативные <select> на Windows рисуют белую кнопку и синий hover, которые
   нельзя перекрасить CSS. Поэтому оставляем <select> источником значения,
   а рядом рисуем свой список с цветами проекта. */

function closeCustomSelects(except) {
  document.querySelectorAll(".cselect.is-open").forEach((wrap) => {
    if (wrap === except) return;
    wrap.classList.remove("is-open");
    const btn = wrap.querySelector(".cselect-btn");
    const menu = wrap.querySelector(".cselect-menu");
    if (btn) btn.setAttribute("aria-expanded", "false");
    if (menu) menu.hidden = true;
  });
}

function refreshCustomSelects() {
  document.querySelectorAll("select[data-cselect]").forEach((sel) => {
    const wrap = sel.closest(".cselect");
    if (!wrap) return;
    const btn = wrap.querySelector(".cselect-btn");
    const menu = wrap.querySelector(".cselect-menu");
    if (!btn || !menu) return;

    const options = [...sel.options];
    const current = options[sel.selectedIndex] || options[0];
    btn.textContent = current ? current.textContent : "";
    btn.disabled = sel.disabled;

    menu.innerHTML = options
      .map((o, i) =>
        o.disabled
          ? `<div class="cselect-head">${esc(o.textContent)}</div>`
          : `<button type="button" class="cselect-item${o.selected ? " is-active" : ""}"` +
            ` role="option" aria-selected="${o.selected}" data-index="${i}">${esc(o.textContent)}</button>`
      )
      .join("");
  });
}

function openCustomSelect(wrap) {
  closeCustomSelects(wrap);
  const btn = wrap.querySelector(".cselect-btn");
  const menu = wrap.querySelector(".cselect-menu");
  if (!btn || !menu || btn.disabled) return;
  wrap.classList.add("is-open");
  btn.setAttribute("aria-expanded", "true");
  menu.hidden = false;
  const active = menu.querySelector(".cselect-item.is-active") || menu.querySelector(".cselect-item");
  if (active) active.focus();
}

function pickCustomSelect(wrap, index) {
  const sel = wrap.querySelector("select");
  if (!sel) return;
  const option = sel.options[index];
  if (!option) return;
  sel.selectedIndex = index;
  closeCustomSelects();
  sel.dispatchEvent(new Event("change", { bubbles: true }));
  refreshCustomSelects();
}

let customSelectGlobalsBound = false;

function initCustomSelects(root = document) {
  root.querySelectorAll("select:not([data-cselect])").forEach((sel) => {
    sel.dataset.cselect = "1";
    const wrap = document.createElement("span");
    wrap.className = "cselect";
    sel.parentNode.insertBefore(wrap, sel);
    wrap.appendChild(sel);
    sel.classList.add("cselect-native");

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cselect-btn";
    btn.setAttribute("aria-haspopup", "listbox");
    btn.setAttribute("aria-expanded", "false");

    const menu = document.createElement("div");
    menu.className = "cselect-menu";
    menu.setAttribute("role", "listbox");
    menu.hidden = true;

    wrap.append(btn, menu);
    sel.tabIndex = -1;

    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (wrap.classList.contains("is-open")) closeCustomSelects();
      else openCustomSelect(wrap);
    });

    btn.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        openCustomSelect(wrap);
        return;
      }
      if (e.key === "Escape") closeCustomSelects();
    });

    menu.addEventListener("click", (e) => {
      const item = e.target.closest(".cselect-item");
      if (!item) return;
      e.preventDefault();
      e.stopPropagation();
      pickCustomSelect(wrap, Number(item.dataset.index));
    });

    menu.addEventListener("keydown", (e) => {
      const items = [...menu.querySelectorAll(".cselect-item")];
      const at = items.indexOf(document.activeElement);
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const next = e.key === "ArrowDown" ? (at + 1) % items.length : (at - 1 + items.length) % items.length;
        items[next].focus();
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (items[at]) pickCustomSelect(wrap, Number(items[at].dataset.index));
      } else if (e.key === "Escape") {
        e.preventDefault();
        closeCustomSelects();
        btn.focus();
      }
    });

    sel.addEventListener("change", refreshCustomSelects);
  });

  if (!customSelectGlobalsBound) {
    customSelectGlobalsBound = true;
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".cselect")) closeCustomSelects();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeCustomSelects();
    });
  }

  refreshCustomSelects();
}

/* ==========================================================================
   Собственный календарь дат.
   Собирается в dashboard.js скриптом dev/build.js. Не редактировать бандл.
   ========================================================================== */
/* ------------------------------- dates ---------------------------------- */
/* Нативный календарь Chrome не даёт перекрасить выбранный день и кнопки
   «Сегодня»/«Удалить» — они всегда системно-синие. Поэтому поле даты
   остаётся скрытым источником значения, а календарь рисуем сами. */

const DATE_MONTHS = [
  "Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
  "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"
];
const DATE_WEEK = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

function parseIsoDate(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ""));
  return m ? { y: Number(m[1]), m: Number(m[2]) - 1, d: Number(m[3]) } : null;
}

function isoFromParts(y, m, d) {
  return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function todayParts() {
  const d = new Date();
  return { y: d.getFullYear(), m: d.getMonth(), d: d.getDate() };
}

function formatDateText(value) {
  const p = parseIsoDate(value);
  return p
    ? `${String(p.d).padStart(2, "0")}.${String(p.m + 1).padStart(2, "0")}.${p.y}`
    : "дд.мм.гггг";
}

function closeDatePops(except) {
  document.querySelectorAll(".cdate.is-open").forEach((wrap) => {
    if (wrap === except) return;
    wrap.classList.remove("is-open");
    const btn = wrap.querySelector(".cdate-btn");
    const pop = wrap.querySelector(".cdate-pop");
    if (btn) btn.setAttribute("aria-expanded", "false");
    if (pop) pop.hidden = true;
  });
}

function refreshCustomDates() {
  document.querySelectorAll("input[type='date'][data-cdate]").forEach((input) => {
    const wrap = input.closest(".cdate");
    if (!wrap) return;
    const btn = wrap.querySelector(".cdate-btn");
    if (!btn) return;
    btn.textContent = formatDateText(input.value);
    btn.classList.toggle("is-empty", !input.value);
  });
  syncDateBounds();
}

/* Диапазон не должен быть перевёрнутым: «По» не может быть раньше «С». */
function syncDateBounds() {
  const from = $("fFrom");
  const to = $("fTo");
  if (!from || !to) return;
  to.min = from.value || "";
  from.max = to.value || "";
}

function dateAllowedFor(input, iso) {
  if (!iso) return true;
  if (input.id === "fTo" && $("fFrom") && $("fFrom").value) return iso >= $("fFrom").value;
  if (input.id === "fFrom" && $("fTo") && $("fTo").value) return iso <= $("fTo").value;
  return true;
}

function renderDatePop(wrap) {
  const input = wrap.querySelector("input");
  const pop = wrap.querySelector(".cdate-pop");
  if (!pop) return;
  const title = pop.querySelector(".cdate-title");
  const grid = pop.querySelector(".cdate-grid");
  const month = wrap._month || new Date(todayParts().y, todayParts().m, 1);
  const year = month.getFullYear();
  const mon = month.getMonth();
  title.textContent = `${DATE_MONTHS[mon]} ${year}`;

  const first = new Date(year, mon, 1);
  const offset = (first.getDay() + 6) % 7;
  const days = new Date(year, mon + 1, 0).getDate();
  const today = todayParts();
  const todayIso = isoFromParts(today.y, today.m, today.d);

  grid.innerHTML =
    DATE_WEEK.map((d) => `<span class="cdate-weekday">${d}</span>`).join("") +
    Array.from({ length: offset }, () => `<span></span>`).join("") +
    Array.from({ length: days }, (_, i) => {
      const day = i + 1;
      const iso = isoFromParts(year, mon, day);
      const allowed = dateAllowedFor(input, iso);
      const cls = ["cdate-day"];
      if (iso === input.value) cls.push("is-selected");
      if (iso === todayIso) cls.push("is-today");
      if (!allowed) cls.push("is-disabled");
      return `<button type="button" class="${cls.join(" ")}" data-date="${iso}"` +
        `${allowed ? "" : ` disabled title="${input.id === "fTo" ? "Раньше даты «С»" : "Позже даты «По»"}"`}>${day}</button>`;
    }).join("");
}

function openDate(wrap) {
  closeDatePops(wrap);
  const input = wrap.querySelector("input");
  const pop = wrap.querySelector(".cdate-pop");
  if (!input || !pop) return;
  const selected = parseIsoDate(input.value) || todayParts();
  wrap._month = new Date(selected.y, selected.m, 1);
  renderDatePop(wrap);
  wrap.classList.add("is-open");
  const btn = wrap.querySelector(".cdate-btn");
  if (btn) btn.setAttribute("aria-expanded", "true");
  pop.hidden = false;
}

function pickDate(wrap, iso) {
  const input = wrap.querySelector("input");
  if (!input) return;
  if (iso && !dateAllowedFor(input, iso)) return;
  input.value = iso;
  closeDatePops();
  input.dispatchEvent(new Event("change", { bubbles: true }));
  refreshCustomDates();
}

function initCustomDates() {
  document.querySelectorAll("input[type='date']:not([data-cdate])").forEach((input) => {
    input.dataset.cdate = "1";
    const wrap = document.createElement("span");
    wrap.className = "cdate";
    input.parentNode.insertBefore(wrap, input);
    wrap.appendChild(input);
    input.classList.add("cdate-native");

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cdate-btn";
    btn.setAttribute("aria-haspopup", "dialog");
    btn.setAttribute("aria-expanded", "false");

    const pop = document.createElement("div");
    pop.className = "cdate-pop";
    pop.hidden = true;
    pop.innerHTML =
      `<div class="cdate-head">` +
      `<button type="button" class="cdate-nav" data-step="-1" aria-label="Предыдущий месяц">‹</button>` +
      `<span class="cdate-title"></span>` +
      `<button type="button" class="cdate-nav" data-step="1" aria-label="Следующий месяц">›</button>` +
      `</div>` +
      `<div class="cdate-grid"></div>` +
      `<div class="cdate-foot">` +
      `<button type="button" class="cdate-link cdate-clear">Удалить</button>` +
      `<button type="button" class="cdate-link cdate-today">Сегодня</button>` +
      `</div>`;

    wrap.append(btn, pop);

    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (wrap.classList.contains("is-open")) closeDatePops();
      else openDate(wrap);
    });

    pop.addEventListener("click", (e) => {
      const day = e.target.closest("[data-date]");
      if (day) {
        e.preventDefault();
        pickDate(wrap, day.getAttribute("data-date"));
        return;
      }
      const nav = e.target.closest("[data-step]");
      if (nav) {
        e.preventDefault();
        const month = new Date(wrap._month || new Date());
        month.setMonth(month.getMonth() + Number(nav.dataset.step));
        wrap._month = month;
        renderDatePop(wrap);
        return;
      }
      if (e.target.closest(".cdate-today")) {
        e.preventDefault();
        const t = todayParts();
        pickDate(wrap, isoFromParts(t.y, t.m, t.d));
      }
      if (e.target.closest(".cdate-clear")) {
        e.preventDefault();
        pickDate(wrap, "");
      }
    });

    input.addEventListener("change", refreshCustomDates);
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".cdate")) closeDatePops();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeDatePops();
  });

  refreshCustomDates();
}

/* ==========================================================================
   Период: один контрол вместо селекта и двух дат.
   Пресеты и календарь с диапазоном. Собирается в dashboard.js build.js.
   ========================================================================== */
let periodView = null;
let periodRange = { from: "", to: "" };
let periodOpen = false;

function periodDaysLabel(days) {
  if (!days) return "всё время";
  if (days === 3) return "3 дня";
  return `${days} дней`;
}

function isCurrentMonthRange() {
  const f = state.filters;
  if (!f.from || !f.to) return false;
  const t = todayParts();
  const first = isoFromParts(t.y, t.m, 1);
  const last = isoFromParts(t.y, t.m, new Date(t.y, t.m + 1, 0).getDate());
  return f.from === first && f.to === last;
}

function periodLabel() {
  if (isCurrentMonthRange()) return "этот месяц";
  const f = state.filters;
  if (f.from || f.to) {
    if (f.from && f.to) return `${formatDateText(f.from)} – ${formatDateText(f.to)}`;
    if (f.from) return `с ${formatDateText(f.from)}`;
    return `до ${formatDateText(f.to)}`;
  }
  return periodDaysLabel(Number(f.days) || 0);
}

function syncPeriodInputs() {
  const p = $("fPeriod");
  if (p) p.value = String(Number(state.filters.days) || 0);
  const from = $("fFrom");
  const to = $("fTo");
  if (from) from.value = state.filters.from || "";
  if (to) to.value = state.filters.to || "";

  const btn = $("periodBtn");
  if (btn) btn.textContent = periodLabel();

  const presets = document.querySelectorAll("#periodPresets [data-days]");
  presets.forEach((b) => {
    const active =
      !state.filters.from &&
      !state.filters.to &&
      String(Number(state.filters.days) || 0) === b.dataset.days;
    b.classList.toggle("is-active", active);
  });
  const month = document.querySelector("#periodPresets [data-month]");
  if (month) month.classList.toggle("is-active", isCurrentMonthRange());
}

function closePeriod() {
  periodOpen = false;
  const picker = $("periodPicker");
  const pop = $("periodPop");
  const btn = $("periodBtn");
  if (picker) picker.classList.remove("is-open");
  if (pop) pop.hidden = true;
  if (btn) btn.setAttribute("aria-expanded", "false");
}

function renderPeriodCalendar() {
  const grid = $("periodGrid");
  const title = $("periodMonth");
  const hint = $("periodHint");
  if (!grid || !title || !hint) return;

  const base = periodView || new Date(todayParts().y, todayParts().m, 1);
  const year = base.getFullYear();
  const mon = base.getMonth();
  title.textContent = `${DATE_MONTHS[mon]} ${year}`;

  const first = new Date(year, mon, 1);
  const offset = (first.getDay() + 6) % 7;
  const days = new Date(year, mon + 1, 0).getDate();
  const today = todayParts();
  const todayIso = isoFromParts(today.y, today.m, today.d);

  grid.innerHTML =
    Array.from({ length: offset }, () => "<span></span>").join("") +
    Array.from({ length: days }, (_, i) => {
      const day = i + 1;
      const iso = isoFromParts(year, mon, day);
      const cls = ["cdate-day"];
      if (iso === todayIso) cls.push("is-today");
      if (iso === periodRange.from) cls.push("is-start", "is-selected");
      if (iso === periodRange.to) cls.push("is-end", "is-selected");
      if (
        periodRange.from &&
        periodRange.to &&
        iso > periodRange.from &&
        iso < periodRange.to
      ) {
        cls.push("is-in-range");
      }
      return `<button type="button" class="${cls.join(" ")}" data-date="${iso}">${day}</button>`;
    }).join("");

  if (!periodRange.from) hint.textContent = "Выберите начало периода";
  else if (!periodRange.to) {
    hint.textContent = `Начало: ${formatDateText(periodRange.from)} · выберите конец`;
  } else {
    hint.textContent = `${formatDateText(periodRange.from)} – ${formatDateText(periodRange.to)}`;
  }
}

function renderPeriodPicker() {
  syncPeriodInputs();
  if (periodOpen) renderPeriodCalendar();
}

function applyPeriod(days, from, to) {
  state.filters.days = Number(days) || 0;
  state.filters.from = from || "";
  state.filters.to = to || "";
  state.recentLimit = RECENT_ROWS;
  resetMoreRows();
  syncPeriodInputs();
  closePeriod();
  render();
}

function openPeriod() {
  const picker = $("periodPicker");
  const pop = $("periodPop");
  const btn = $("periodBtn");
  if (!picker || !pop) return;

  periodRange = {
    from: state.filters.from || "",
    to: state.filters.to || ""
  };
  const selected = parseIsoDate(periodRange.from || periodRange.to);
  const t = todayParts();
  periodView = selected
    ? new Date(selected.y, selected.m, 1)
    : new Date(t.y, t.m, 1);

  periodOpen = true;
  picker.classList.add("is-open");
  pop.hidden = false;
  if (btn) btn.setAttribute("aria-expanded", "true");
  renderPeriodCalendar();
}

function initPeriodPicker() {
  const picker = $("periodPicker");
  const btn = $("periodBtn");
  const pop = $("periodPop");
  if (!picker || !btn || !pop) return;

  btn.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (periodOpen) closePeriod();
    else openPeriod();
  });

  $("periodPresets").addEventListener("click", (e) => {
    e.stopPropagation();
    const days = e.target.closest("[data-days]");
    if (days) {
      applyPeriod(Number(days.dataset.days), "", "");
      return;
    }
    if (e.target.closest("[data-month]")) {
      const t = todayParts();
      applyPeriod(
        0,
        isoFromParts(t.y, t.m, 1),
        isoFromParts(t.y, t.m, new Date(t.y, t.m + 1, 0).getDate())
      );
    }
  });

  $("periodGrid").addEventListener("click", (e) => {
    e.stopPropagation();
    const day = e.target.closest("[data-date]");
    if (!day) return;
    const iso = day.dataset.date;

    if (!periodRange.from || periodRange.to) {
      periodRange = { from: iso, to: "" };
      renderPeriodCalendar();
      return;
    }

    if (iso < periodRange.from) {
      periodRange.to = periodRange.from;
      periodRange.from = iso;
    } else {
      periodRange.to = iso;
    }
    applyPeriod(0, periodRange.from, periodRange.to);
  });

  picker.querySelectorAll("[data-mon]").forEach((nav) => {
    nav.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();      const base = periodView || new Date(todayParts().y, todayParts().m, 1);
      periodView = new Date(base.getFullYear(), base.getMonth() + Number(nav.dataset.mon), 1);
      renderPeriodCalendar();
    });
  });

  document.addEventListener("click", (e) => {
    if (periodOpen && !e.target.closest("#periodPicker")) closePeriod();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && periodOpen) closePeriod();
  });
}

/* ==========================================================================
   Тултипы и запуск приложения.
   Собирается в dashboard.js скриптом dev/build.js. Не редактировать бандл.
   ========================================================================== */
function initTooltip() {
  const tip = $("tip");
  if (!tip) return;

  const place = (e) => {
    const pad = 14;
    let x = e.clientX + pad;
    let y = e.clientY + pad;
    const w = tip.offsetWidth;
    const h = tip.offsetHeight;
    if (x + w > window.innerWidth - 8) x = e.clientX - w - pad;
    if (y + h > window.innerHeight - 8) y = e.clientY - h - pad;
    tip.style.left = `${Math.max(4, x)}px`;
    tip.style.top = `${Math.max(4, y)}px`;
  };

  document.addEventListener("mouseover", (e) => {
    const el = e.target.closest("[data-tip]");
    if (!el) return;
    tip.textContent = el.getAttribute("data-tip") || "";
    tip.hidden = false;
    place(e);
  });

  document.addEventListener("mousemove", (e) => {
    if (!tip.hidden) place(e);
  });

  document.addEventListener("mouseout", (e) => {
    if (e.target.closest("[data-tip]")) tip.hidden = true;
  });
}

/* Одноразовое сообщение о новой версии: background ставит updateNoticePending
   после обновления расширения. Показываем внизу справа и гасим флаг. */
function initUpdateToast() {
  const toast = $("updateToast");
  const text = $("updateToastText");
  const close = $("updateToastClose");
  if (!toast || !text || !close) return;

  const manifest =
    chrome.runtime && chrome.runtime.getManifest ? chrome.runtime.getManifest() : null;
  const v = manifest && manifest.version ? manifest.version : "";

  const store = chrome.storage && chrome.storage.local ? chrome.storage.local : null;
  const read = (keys) => {
    if (!store || typeof store.get !== "function") return Promise.resolve({});
    try {
      const r = store.get(keys);
      if (r && typeof r.then === "function") return r;
      return new Promise((resolve) => store.get(keys, (s) => resolve(s || {})));
    } catch (e) {
      return Promise.resolve({});
    }
  };
  const write = (data) => {
    if (store && typeof store.set === "function") store.set(data);
  };

  const dismiss = () => {
    toast.hidden = true;
    write({ notifiedVersion: v, updateNoticePending: false });
  };
  close.addEventListener("click", dismiss);

  read(["updateNoticePending"]).then((s) => {
    if (!s.updateNoticePending) return;
    text.textContent = v ? `DBDVibe обновлён до версии ${v}.` : "DBDVibe обновлён.";
    toast.hidden = false;
    if (v) write({ notifiedVersion: v, updateNoticePending: false });
  });
}

/* Тост «Кот» — напоминание о поддержке. Показываем внизу справа, когда
   сработало условие: впервые накопилось 200 матчей, либо +200 от прошлого
   показа, либо прошло 3 недели. Принудительный показ: ?settings=cat.
   Ключи хранилища: catToastLast = { date, count }. */
function initCatToast() {
  const toast = $("catToast");
  if (!toast) return;

  const store = chrome.storage && chrome.storage.local ? chrome.storage.local : null;
  const read = (keys) => {
    if (!store || typeof store.get !== "function") return Promise.resolve({});
    try {
      const r = store.get(keys);
      if (r && typeof r.then === "function") return r;
      return new Promise((resolve) => store.get(keys, (s) => resolve(s || {})));
    } catch (e) {
      return Promise.resolve({});
    }
  };
  const write = (data) => {
    if (store && typeof store.set === "function") store.set(data);
  };

  const forced = (() => {
    try {
      return new URLSearchParams(location.search).get("settings") === "cat";
    } catch (e) {
      return false;
    }
  })();

  const textEl = $("catToastText");
  const CAT_TEXT = "Серверов у нас нет, только домен и кот. Надеемся, что были вам полезны.";
  if (textEl) textEl.textContent = CAT_TEXT;

  if (forced) {
    toast.hidden = false;
    write({ catToastLast: { date: Date.now(), count: (state.matches || []).length } });
    return;
  }

  read(["catToastLast"]).then((s) => {
    const last = s.catToastLast && typeof s.catToastLast === "object" ? s.catToastLast : null;
    const matches = (state.matches || []).length;
    const THREE_WEEKS = 21 * 24 * 60 * 60 * 1000;

    const firstTime = !last && matches >= 200;
    const step200 = last && typeof last.count === "number" && matches - last.count >= 200;
    const passed3w = last && typeof last.date === "number" && Date.now() - last.date >= THREE_WEEKS;

    if (!(firstTime || step200 || passed3w)) return;
    toast.hidden = false;
    write({ catToastLast: { date: Date.now(), count: matches } });
  });
}

bind();
initCustomSelects();
initCustomDates();
initPeriodPicker();
initTooltip();
initUpdateToast();
load().then(() => {
  initCatToast();
  requestOfficialForFilter();
});
requestOfficial(false);

/* ==========================================================================
   Настройки DBDVibe (локальный предпросмотр).
   Отдельный модуль: не меняет dashboard.js. Сохраняет конфиг в storage.
   ========================================================================== */
(function () {
  if (window.__dbdSettingsInstalled) return;
  window.__dbdSettingsInstalled = true;

  const SETTINGS_KEY = "dbdSettings";
  /* ?settings=defaults: чистый запуск без чтения и записи хранилища. */
  const SETTINGS_DEFAULTS = (() => {
    try {
      return new URLSearchParams(location.search).get("settings") === "defaults";
    } catch (e) {
      return false;
    }
  })();

  const DEFAULTS = {
    hideTheKillers: true, // английские имена убийц без артикля The
    hideTheAll: false,    // то же для всех названий (карты, аддоны, силы)
    hideRating: false,    // скрыть рейтинг ★6,9
    snow: false,          // снег (CSS, лёгкий)
    snowEpic: false,      // снег кинематографичный (canvas)
    breathBg: false,      // фон «Дыхание»: два пятна от краёв к контенту + затемнение низа
    breathBg2: false,     // фон «Дыхание 2»: два пятна от краёв к контенту, без затемнения низа
    breathBg3: false,     // фон «Дыхание 3»: две плотные колонны света у краёв + затемнение низа
    mistBg: false,        // фон «Туман»: медленные волны
    lightBg: false,       // светлый фон по включению
    plainBg: false,       // убрать фон
    glowCards: false,     // свечение карточек при наведении
    pulseHeads: false,    // пульсация заголовков секций
    edgeLight: false,     // светлая кромка сверху секций
    roleRings: false,     // золотая рамка активной роли
    linksGold: false,     // золотое подчёркивание ссылок
    fadeTables: false,    // плавное появление таблиц
    zoomHover: false,     // увеличение картинок при наведении
    glowTables: false,    // ореол вокруг таблиц
    smoothScroll: false,  // плавный скролл
    neonHeads: false,     // неоновое свечение заголовка
    vignette: false,      // виньетка по краям
    particles: false,     // плавающие частицы (canvas)
    fireflies: false,     // светлячки (canvas): цвет активной стороны слайдера
    dust: false,          // неоновая пыль (canvas): много мелких пылинок, независимое мерцание
    starfield: false,     // звёздное небо (canvas)
    embers: false,        // пепел/искры (canvas): тёплые светящиеся искры, поднимаются вверх
    /* «Под блоками»: соответствующий канвас лежит между фоном и контентом
       (под блоками, но не под фоном). У каждой частицы своя опция. */
    firefliesUnderBlocks: false,
    dustUnderBlocks: false,
    particlesUnderBlocks: false,
    starfieldUnderBlocks: false,
    embersUnderBlocks: false,
    snowUnderBlocks: false,
    snowEpicUnderBlocks: false,
    glass: false,         // стеклянные карточки
    parallax: false,      // параллакс контента
    parallaxContent: false, // параллакс: контент (.wrap) едет за курсором
    parallaxLayers: false,  // параллакс: дальние слои фона с разной скоростью
    goldShine: false,     // мерцание золота в подписях
    aura: false,          // аура вокруг таблиц
    colorStats: false,    // цветные числа статистики
    navGlow: false,       // подсветка навигации
    roundCards: false,    // скруглённые карточки
    neonSections: false,  // неон секций
    modalFade: false,     // плавное появление модалки
    softImgs: false,      // сглаживание портретов
    starfield: false,     // звёздное небо (canvas)
    smartBlocks: false,   // «Умные блоки»: сторона слайдера страницы — по блоку и роли главной
    oftenCombinator: false, // «Чаще всего»: ссылки открывают комбинатор вместо страницы сущности
    smartSeasons: true,   // «Умный SeasonEvent»: сезонный матч подписан названием события
    homeTableRows: 10,    // строки блоков «по числу встреч»: «Убийцы», «Выжившие против меня», «Тиммейты» (1–50)
    homeTableStep: 5,     // шаг кнопки «Добавить ещё N» для тех же блоков (1–50)
    darkBottom: false,    // затемнение низа страницы (независимо от фона)

    /* ----- «Оформление»: эффекты visual-fx.css (версия с диска D) ----- */
    vfxLiveBg: false,     // «Пятна»: два пятна света + зернистость
    vfxTitleShine: false, // золотой блик заголовка
    vfxGlass: false,      // стекло секций + подчёркивание заголовков
    vfxCards: false,      // подъём плиток с бликом и ореолом
    vfxButtons: false,    // hover/active у кнопок и ролей
    vfxRows: false,       // подсветка строк таблиц по роли
    vfxBars: false,       // рост столбиков активности + свечение
    vfxRise: false,       // появление секций при загрузке
    vfxScrollbar: false,  // тёмная полоса прокрутки
    vfxFocus: false,      // золотой фокус с клавиатуры
    vfxAvatars: false,    // фоны портретов-аватарок (survivor/killer)
    activityStripes: false, // «Активность» полосами: каждый матч — горизонтальная полоса, цвет — исход
    myStyle: false        // «Мой стиль»: один тумблер включает подобранный набор эффектов
  };

  /* Пресет «Мой стиль»: при включении включает эти опции, при выключении
     возвращает их к DEFAULTS. Список = включённые опции владельца. */
  const MY_STYLE_KEYS = [
    "hideTheKillers",
    "snow", "snowEpic", "snowEpicUnderBlocks",
    "breathBg",
    "pulseHeads", "edgeLight", "fadeTables", "zoomHover", "smoothScroll",
    "neonHeads", "neonSections", "vignette",
    "dust", "dustUnderBlocks",
    "parallax", "parallaxContent", "parallaxLayers",
    "goldShine", "aura", "roundCards", "modalFade", "softImgs", "smartSeasons",
    "vfxTitleShine", "vfxGlass", "vfxCards", "vfxRows", "vfxBars",
    "vfxScrollbar", "vfxFocus", "vfxAvatars"
  ];

  let settings = { ...DEFAULTS };
  let loaded = false;
  let snowCanvas = null;
  let snowSoftCanvas = null;
  let snowSoftRAF = 0;
  let particlesCanvas = null;
  let firefliesCanvas = null;
  let firefliesRAF = 0;
  let dustCanvas = null;
  let dustRAF = 0;
  let starfieldCanvas = null;
  let rAF1 = 0, rAF2 = 0, rAF3 = 0;

  function normalize(obj) {
    const out = {};
    for (const k of Object.keys(DEFAULTS)) {
      if (typeof DEFAULTS[k] === "number") {
        out[k] = Number.isFinite(Number(obj[k])) ? Number(obj[k]) : DEFAULTS[k];
      } else {
        out[k] = typeof obj[k] === "boolean" ? obj[k] : DEFAULTS[k];
      }
    }
    return out;
  }

  function persist() {
    if (SETTINGS_DEFAULTS) return;
    const data = { ...settings, updatedAt: Date.now() };
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(data));
    } catch (e) {}
    if (window.chrome && chrome.storage && chrome.storage.local && typeof chrome.storage.local.set === "function") {
      try {
        chrome.storage.local.set({ [SETTINGS_KEY]: data });
      } catch (e) {}
    }
  }

  function loadFromStorage() {
    if (SETTINGS_DEFAULTS) {
      settings = { ...DEFAULTS };
      loaded = true;
      return;
    }
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        settings = normalize(parsed);
        loaded = true;
        return;
      }
    } catch (e) {}
    if (window.chrome && chrome.storage && chrome.storage.local && chrome.storage.local.get) {
      try {
        if (chrome.storage.local.get && chrome.storage.local.get.length) {
          chrome.storage.local.get([SETTINGS_KEY], (res) => {
            if (res && res[SETTINGS_KEY]) {
              settings = normalize(res[SETTINGS_KEY]);
              loaded = true;
              apply();
            }
          });
        }
      } catch (e) {}
    }
    if (!loaded) {
      settings = { ...DEFAULTS };
      persist();
    }
  }

  function ensureLayer(id) {
    let el = document.getElementById(id);
    if (!el) {
      el = document.createElement("div");
      el.id = id;
      document.body.appendChild(el);
    }
    return el;
  }

  function ensureCanvas(id) {
    let c = document.getElementById(id);
    if (c && c.tagName === "CANVAS") return c;
    c = document.createElement("canvas");
    c.id = id;
    document.body.appendChild(c);
    return c;
  }

  /* ---------- Кинематографичный снег ---------- */
  function startSnowEpic() {
    if (snowCanvas) return;
    const canvas = ensureCanvas("fxSnowCanvas");
    const ctx = canvas.getContext("2d");
    snowCanvas = { canvas, ctx };

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    const COUNT = Math.min(220, Math.floor((window.innerWidth * window.innerHeight) / 7000));
    const parts = [];
    for (let i = 0; i < COUNT; i++) {
      parts.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: 0.6 + Math.random() * 2.4,
        s: 0.4 + Math.random() * 1.4,
        drift: (Math.random() - 0.5) * 0.5,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.35 + Math.random() * 0.55
      });
    }

    let t = 0;
    function frame() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      t += 0.012;
      for (const p of parts) {
        p.y += p.s;
        p.x += Math.sin(t * 1.2 + p.phase) * 0.4 + p.drift;
        if (p.y > canvas.height + 4) {
          p.y = -4;
          p.x = Math.random() * canvas.width;
        }
        if (p.x < -4) p.x = canvas.width + 4;
        if (p.x > canvas.width + 4) p.x = -4;

        const twinkle = 0.6 + 0.4 * Math.sin(t * 3 + p.phase * 2);
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3);
        grad.addColorStop(0, "rgba(255,255,255," + (p.alpha * twinkle).toFixed(3) + ")");
        grad.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,.9)";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
      rAF1 = requestAnimationFrame(frame);
    }
    frame();
  }

  function stopSnowEpic() {
    if (rAF1) cancelAnimationFrame(rAF1);
    rAF1 = 0;
    if (snowCanvas && snowCanvas.canvas) snowCanvas.canvas.remove();
    snowCanvas = null;
  }

  /* ---------- Лёгкий снег ----------
     Настоящие частицы на canvas с предзагруженной текстурой-спрайтом:
     радиальный градиент рисуем ОДИН раз в offscreen-канвас, потом каждый
     кадр просто растеризуем спрайт (drawImage) — это на порядок быстрее,
     чем per-particle createRadialGradient. Перспектива: ближние крупнее,
     падают быстрее и ярче; дальние — мелкая дымка. Мягкое мерцание через
     глобальную альфу. Слой фиксированный, ~50 частиц — почти не грузит. */
  function makeSnowSprite(size, coreAlpha) {
    const s = document.createElement("canvas");
    s.width = size;
    s.height = size;
    const c = s.getContext("2d");
    const grad = c.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, "rgba(255,255,255," + coreAlpha + ")");
    grad.addColorStop(0.45, "rgba(255,255,255," + (coreAlpha * 0.55).toFixed(3) + ")");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = grad;
    c.fillRect(0, 0, size, size);
    return s;
  }

  function startSnowSoft() {
    if (snowSoftCanvas) return;
    const canvas = ensureCanvas("fxSnowSoft");
    const ctx = canvas.getContext("2d");
    snowSoftCanvas = { canvas, ctx };

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);
    const onVis = () => {
      if (document.hidden) stopSnowSoft();
    };
    document.addEventListener("visibilitychange", onVis);

    const spriteSpeed = makeSnowSprite(14, 0.9);
    const spriteBig = makeSnowSprite(26, 0.85);

    const MAX = 55;
    const parts = [];
    function spawn() {
      return {
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: 0.4 + Math.random() * 0.6,       // множитель размера (ближние крупнее)
        s: 0.25 + Math.random() * 0.75,     // скорость падения
        driftAmp: 0.3 + Math.random() * 1.1, // амплитуда дрейфа
        phase: Math.random() * Math.PI * 2,
        twPhase: Math.random() * Math.PI * 2,
        alpha: 0.35 + Math.random() * 0.5
      };
    }
    for (let i = 0; i < MAX; i++) parts.push(spawn());

    let t = 0;
    function frame() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      t += 0.016;
      for (const p of parts) {
        p.y += p.s;
        p.x += Math.sin(t * 1.6 + p.phase) * 0.12 + Math.sin(t * 0.7 + p.phase * 2) * 0.08;
        if (p.y > canvas.height + 8) {
          p.y = -8;
          p.x = Math.random() * canvas.width;
        }
        if (p.x < -8) p.x = canvas.width + 8;
        if (p.x > canvas.width + 8) p.x = -8;

        const size = (p.r * 16 + 5) * (1 + 0.25 * Math.sin(t * 0.9 + p.phase));
        const alpha = p.alpha * (0.75 + 0.25 * Math.sin(t * 2.2 + p.twPhase));
        const spr = size > 13 ? spriteBig : spriteSpeed;
        ctx.globalAlpha = Math.max(0.05, alpha);
        ctx.drawImage(spr, p.x - size / 2, p.y - size / 2, size, size);
      }
      ctx.globalAlpha = 1;
      snowSoftRAF = requestAnimationFrame(frame);
    }
    frame();
  }

  function stopSnowSoft() {
    if (snowSoftRAF) cancelAnimationFrame(snowSoftRAF);
    snowSoftRAF = 0;
    if (snowSoftCanvas && snowSoftCanvas.canvas) snowSoftCanvas.canvas.remove();
    snowSoftCanvas = null;
  }

  /* ---------- Плавающие частицы ---------- */
  function startParticles() {
    if (particlesCanvas) return;
    const canvas = ensureCanvas("fxParticles");
    const ctx = canvas.getContext("2d");
    particlesCanvas = { canvas, ctx };

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    const COLORS = ["61,126,166", "198,40,40", "216,161,58"];
    const COUNT = 90;
    const parts = [];
    for (let i = 0; i < COUNT; i++) {
      parts.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: 0.8 + Math.random() * 2.2,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        alpha: 0.15 + Math.random() * 0.4
      });
    }

    function frame() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of parts) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(" + p.color + "," + p.alpha + ")";
        ctx.fill();
      }
      rAF2 = requestAnimationFrame(frame);
    }
    frame();
  }

  function stopParticles() {
    if (rAF2) cancelAnimationFrame(rAF2);
    rAF2 = 0;
    if (particlesCanvas && particlesCanvas.canvas) particlesCanvas.canvas.remove();
    particlesCanvas = null;
  }

  /* ---------- Светлячки ----------
   Живые огоньки как в стенде (вариант E): их немного, они летают
   медленно по синусоиде, мягко вспыхивают и гаснут общим пульсом,
   у каждого своя фаза мерцания. Рисуются двумя слоями: большой
   полупрозрачный ореол + яркое ядро.
   Цвет — по активной стороне слайдера: «Выживший» — синий,
   «Убийца» — красный, «Общая» — градиент по экрану слева направо:
   слева синие, у центра белые, справа красные. Частица перекрашивается
   каждый кадр от своей координаты — при перелёте через границу зоны
   цвет меняется плавно. */
  function startFireflies() {
    if (firefliesCanvas) return;
    const canvas = ensureCanvas("fxFireflies");
    const ctx = canvas.getContext("2d");
    firefliesCanvas = { canvas, ctx };

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    const C_SURVIVOR = [70, 165, 225];
    const C_KILLER = [255, 82, 82];
    const C_WHITE = [245, 248, 255];

    /* Соседние тона для «разнообразия»: эталонный цвет ±25% к соседям.
       Остальные типы (белый, красный) — по тому же принципу. */
    const NEIGHBORS = {
      survivor: [
        [0, 205, 215],   /* бирюзовый */
        [140, 110, 235]  /* фиолетовый */
      ],
      white: [
        [245, 248, 210], /* тёплый */
        [200, 230, 250]  /* холодный */
      ],
      killer: [
        [255, 140, 60],  /* оранжевый */
        [220, 60, 130]   /* малиновый */
      ]
    };

    /* Вариант цвета частицы фиксируется при спавне: 0 — эталонный тон,
       1 — до 25% к первому соседнему тону, 2 — до 25% ко второму.
       Распределение 50 / 25 / 25. */
    const rollColorVar = () =>
      Math.random() < 0.5 ? 0 : (Math.random() < 0.5 ? 1 : 2);

    /* Текущая роль читается на каждом кадре (слайдер меняет class
       роли, а не этот эффект). */
    const currentRole = () => {
      const active = document.querySelector(".role-option.is-active");
      return active ? (active.getAttribute("data-role") || "all") : "all";
    };

    /* Цвет от координаты x: survivor/killer — один тон, «Общая» —
       плавный градиент слева направо: слева синие, через белые к
       красным справа. Кривая насыщения оставляет края дольше в своём
       тоне, а переход через центр — быстрым. */
    const colorFor = (p) => {
      const role = currentRole();
      let base, roleKey;
      if (role === "survivor") {
        base = C_SURVIVOR; roleKey = "survivor";
      } else if (role === "killer") {
        base = C_KILLER; roleKey = "killer";
      } else {
        const t = Math.min(1, Math.max(0, p.x / canvas.width));
        /* Зоны: крайние 15% слева/справа — чистый синий/красный;
           дальше быстрый переход к белому в центре. Так красные
           и синие держат свой тон дольше и «редко когда» бывают
           другими, а белая середина остаётся узкой. */
        const edge = 0.15;
        if (t < 0.5) {
          const f = t < edge ? 0 : (t - edge) / (0.5 - edge);
          base = [
            C_SURVIVOR[0] + (C_WHITE[0] - C_SURVIVOR[0]) * Math.min(1, f * 2),
            C_SURVIVOR[1] + (C_WHITE[1] - C_SURVIVOR[1]) * Math.min(1, f * 2),
            C_SURVIVOR[2] + (C_WHITE[2] - C_SURVIVOR[2]) * Math.min(1, f * 2)
          ];
          roleKey = "survivor";
        } else if (t > 0.5) {
          const f = t > 1 - edge ? 0 : (1 - edge - t) / (0.5 - edge);
          base = [
            C_KILLER[0] + (C_WHITE[0] - C_KILLER[0]) * Math.min(1, f * 2),
            C_KILLER[1] + (C_WHITE[1] - C_KILLER[1]) * Math.min(1, f * 2),
            C_KILLER[2] + (C_WHITE[2] - C_KILLER[2]) * Math.min(1, f * 2)
          ];
          roleKey = "killer";
        } else {
          /* ровно в центре — белый */
          base = C_WHITE;
          roleKey = "white";
        }
      }
      /* вариант 0 — эталонный тон; 1/2 — медленное «дыхание» к соседнему
         тону: плавно доходит почти до соседа за ~15–30 секунд и обратно */
      if (p.colorVar === 0) return base;
      const toward = NEIGHBORS[roleKey][p.colorVar - 1];
      const breath = 0.5 + 0.5 * Math.sin(t * 0.21 + p.phase * 1.7);
      const mix = 0.1 + 0.8 * breath;
      return [
        Math.round(base[0] + (toward[0] - base[0]) * mix),
        Math.round(base[1] + (toward[1] - base[1]) * mix),
        Math.round(base[2] + (toward[2] - base[2]) * mix)
      ];
    };

    /* Параметры: 60 частиц, r 1.6–3.2. Скорость — строго стендовая:
       vx/vy ±0.08, амплитуда синусоиды 0.12, SPEED 0.4. Спавн случайный
       по всему полю, движение — простой дрейф с отражением от краёв
       (как в стенде E): частицы равномерно блуждают, не стекаясь
       ни в центр, ни к краям. */
    const MAX = 60;
    const parts = [];
    for (let i = 0; i < MAX; i++) {
      parts.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: 1.6 + Math.random() * 1.6,
        vx: (Math.random() - 0.5) * 0.16,
        vy: (Math.random() - 0.5) * 0.16,
        alpha: 0.45 + Math.random() * 0.35,
        phase: Math.random() * Math.PI * 2,
        twPhase: Math.random() * Math.PI * 2,
        /* вариант тона: 0 — эталон, 1/2 — до 25% к соседнему тону */
        colorVar: rollColorVar()
      });
    }

    let curRole = null;
    const applyRole = () => {
      if (!firefliesCanvas) return;
      const role = currentRole();
      if (role !== curRole) {
        curRole = role;
        canvas.dataset.role = role;
      }
    };
    const onRoleClick = (e) => {
      if (e.target.closest && !e.target.closest(".role-option")) return;
      setTimeout(applyRole, 0);
      setTimeout(applyRole, 120);
    };
    window.addEventListener("click", onRoleClick);

    const SPEED = 0.4;   /* стенд E: speed 0.4 — не меняем, это подобранное значение */
    const SIZE = 0.7;    /* стенд E: size 0.7 */
    const BRIGHT = 1.0;  /* стенд E: bright 1.0 */

    let t = 0;
    function frame() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      t += 0.016;
      applyRole();
      for (const p of parts) {
        /* формула движения строго из стенда E — случайный дрейф,
           без «путешествия» к целям: так частицы не стекаются в центр */
        p.x += p.vx * SPEED + Math.sin(t * 0.7 + p.phase) * 0.12 * SPEED;
        p.y += p.vy * SPEED + Math.cos(t * 0.5 + p.phase * 1.2) * 0.12 * SPEED;
        /* отражение от краёв, как в стенде E — частица разворачивается,
           но не запирается в своей полосе */
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
        p.x = Math.min(canvas.width, Math.max(0, p.x));
        p.y = Math.min(canvas.height, Math.max(0, p.y));

        /* единый пульс мерцания, у каждой частицы своя фаза */
        const pulse = 0.5 + 0.5 * Math.sin(t * 2.1 + p.twPhase);
        let alpha = Math.max(0.05, p.alpha * (0.25 + 0.75 * pulse) * BRIGHT);
        /* в центральной трети экрана частицы не полностью непрозрачные:
           минимум 25% прозрачности (альфа не выше 0.75) — независимо от цвета */
        const tx = p.x / canvas.width;
        if (tx > 0.33 && tx < 0.66 && alpha > 0.75) alpha = 0.75;
        const r = p.r * SIZE * (0.8 + 0.3 * pulse);
        const c = colorFor(p);

        /* слой 1: большой мягкий ореол */
        ctx.beginPath();
        ctx.arc(p.x, p.y, r * 2.6, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(" + c.join(",") + "," + (alpha * 0.3).toFixed(3) + ")";
        ctx.fill();
        /* слой 2: яркое ядро */
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(" + c.join(",") + "," + alpha.toFixed(3) + ")";
        ctx.fill();
      }
      firefliesRAF = requestAnimationFrame(frame);
    }
    frame();
  }

  function stopFireflies() {
    if (firefliesRAF) cancelAnimationFrame(firefliesRAF);
    firefliesRAF = 0;
    if (firefliesCanvas && firefliesCanvas.canvas) firefliesCanvas.canvas.remove();
    firefliesCanvas = null;
  }

  /* ---------- Неоновая пыль (вариант F) ----------
     Много мелких квадратных пылинок неоновых оттенков. Медленный дрейф
     по синусоиде, слабое свечение при наложении (composite: lighter).
     Каждая пылинка мерцает по своему независимому периоду (своя фаза
     и частота) — затухают не синхронно, с разными интервалами. */
  function startDust() {
    if (dustCanvas) return;
    const canvas = ensureCanvas("fxDust");
    const ctx = canvas.getContext("2d");
    dustCanvas = { canvas, ctx };

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    const COLORS = ["90,190,255", "230,120,255", "255,210,80", "80,255,200"];
    const COUNT = 300;
    const parts = [];
    for (let i = 0; i < COUNT; i++) {
      parts.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: 0.8 + Math.random() * 1.6,
        vx: (Math.random() - 0.5) * 0.1,
        vy: (Math.random() - 0.5) * 0.1,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        alpha: 0.2 + Math.random() * 0.3,
        phase: Math.random() * Math.PI * 2,
        twPhase: Math.random() * Math.PI * 2,
        twSpeed: 0.8 + Math.random() * 2.4
      });
    }

    let t = 0;
    function frame() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      t += 0.016;
      ctx.globalCompositeOperation = "lighter";
      for (const p of parts) {
        p.x += p.vx + Math.sin(t * 0.9 + p.phase) * 0.03;
        p.y += p.vy + Math.cos(t * 0.6 + p.phase * 1.5) * 0.03;
        if (p.x < -4) p.x = canvas.width + 4;
        if (p.x > canvas.width + 4) p.x = -4;
        if (p.y < -4) p.y = canvas.height + 4;
        if (p.y > canvas.height + 4) p.y = -4;
        const fade = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * p.twSpeed + p.twPhase));
        ctx.globalAlpha = Math.max(0.03, p.alpha * fade * 1.5);
        ctx.fillStyle = "rgb(" + p.color + ")";
        const s = p.r * 1.5;
        ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      dustRAF = requestAnimationFrame(frame);
    }
    frame();
  }

  function stopDust() {
    if (dustRAF) cancelAnimationFrame(dustRAF);
    dustRAF = 0;
    if (dustCanvas && dustCanvas.canvas) dustCanvas.canvas.remove();
    dustCanvas = null;
  }

  /* ---------- Пепел/искры ----------
     Тёплые светящиеся искры, медленно поднимаются вверх. Лёгкое
     покачивание в стороны, мерцание, небольшая глубина (разные
     скорости подъёма и размеры). */
  let embersCanvas = null;
  let embersRAF = 0;
  function startEmbers() {
    if (embersCanvas) return;
    const canvas = ensureCanvas("fxEmbers");
    const ctx = canvas.getContext("2d");
    embersCanvas = { canvas, ctx };

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    const COUNT = Math.min(120, Math.floor((window.innerWidth * window.innerHeight) / 9000));
    const parts = [];
    for (let i = 0; i < COUNT; i++) {
      parts.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: 0.7 + Math.random() * 1.8,
        vy: -(0.25 + Math.random() * 0.8),
        sway: (Math.random() - 0.5) * 0.5,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.35 + Math.random() * 0.5,
        twSpeed: 0.8 + Math.random() * 1.8,
        twPhase: Math.random() * Math.PI * 2
      });
    }

    let t = 0;
    function frame() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      t += 0.016;
      ctx.globalCompositeOperation = "lighter";
      for (const p of parts) {
        p.y += p.vy;
        p.x += Math.sin(t * 0.9 + p.phase) * 0.15 + p.sway;
        if (p.y < -6) {
          p.y = canvas.height + 6;
          p.x = Math.random() * canvas.width;
        }
        if (p.x < -6) p.x = canvas.width + 6;
        if (p.x > canvas.width + 6) p.x = -6;

        const flicker = 0.5 + 0.5 * Math.sin(t * p.twSpeed + p.twPhase);
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 2.5);
        grad.addColorStop(0, "rgba(255,170,90," + (p.alpha * flicker).toFixed(3) + ")");
        grad.addColorStop(0.6, "rgba(255,120,60," + (p.alpha * flicker * 0.5).toFixed(3) + ")");
        grad.addColorStop(1, "rgba(255,90,40,0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255,220,170," + (p.alpha * flicker * 0.9).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      embersRAF = requestAnimationFrame(frame);
    }
    frame();
  }

  function stopEmbers() {
    if (embersRAF) cancelAnimationFrame(embersRAF);
    embersRAF = 0;
    if (embersCanvas && embersCanvas.canvas) embersCanvas.canvas.remove();
    embersCanvas = null;
  }

  /* ---------- Звёздное небо ---------- */
  function startStarfield() {
    if (starfieldCanvas) return;
    const canvas = ensureCanvas("fxStarfield");
    const ctx = canvas.getContext("2d");
    starfieldCanvas = { canvas, ctx };

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    const COUNT = 140;
    const stars = [];
    for (let i = 0; i < COUNT; i++) {
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: 0.4 + Math.random() * 1.2,
        phase: Math.random() * Math.PI * 2,
        speed: 0.008 + Math.random() * 0.02
      });
    }

    let t = 0;
    function frame() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      t += 0.016;
      for (const s of stars) {
        const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * s.speed * 30 + s.phase));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255,255,255," + a.toFixed(3) + ")";
        ctx.fill();
      }
      rAF3 = requestAnimationFrame(frame);
    }
    frame();
  }

  function stopStarfield() {
    if (rAF3) cancelAnimationFrame(rAF3);
    rAF3 = 0;
    if (starfieldCanvas && starfieldCanvas.canvas) starfieldCanvas.canvas.remove();
    starfieldCanvas = null;
  }

  /* ---------- Параллакс ----------
   Два независимых варианта:
   1) parallaxContent — контент (.wrap) слегка едет за курсором.
   2) parallaxLayers — дальние слои фона двигаются с разной скоростью.
   Оба можно включать одновременно; мышь двигает только активные. */
  let parallaxBound = false;
  let parallaxContentEl = null;
  let parallaxEl = null;
  const PARALLAX_LAYERS = [
    ["fxParticles", 0.9],
    ["fxEmbers", 0.8],
    ["fxFireflies", 0.6],
    ["fxDust", 0.45],
    ["fxStarfield", 0.3]
  ];
  function startParallax() {
    if (parallaxBound) return;
    parallaxBound = true;

    window.addEventListener("mousemove", (e) => {
      const nxp = e.clientX / window.innerWidth - 0.5;
      const nyp = e.clientY / window.innerHeight - 0.5;

      /* Вариант 1: контент (.wrap) — мягкий сдвиг за курсором.
         Рейл (fixed-закладки) получает тот же transform, чтобы двигаться
         синхронно и не «выделяться» из общего движения. */
      if (settings.parallaxContent) {
        const wr = document.querySelector(".wrap");
        if (wr) {
          parallaxContentEl = parallaxContentEl || wr;
          const t = "translate3d(" + (nxp * -14).toFixed(2) + "px," + (nyp * -10).toFixed(2) + "px,0)";
          wr.style.transform = t;
          const rail = document.querySelector(".rail");
          if (rail) rail.style.transform = t;
        }
      }

      /* Вариант 2: дальние слои фона — слой #fxParallax + канвасы */
      if (settings.parallaxLayers || settings.parallax) {
        let layer = document.getElementById("fxParallax");
        if (!layer) {
          layer = document.createElement("div");
          layer.id = "fxParallax";
          layer.style.cssText = "position:fixed;inset:0;z-index:0;pointer-events:none;";
          document.body.appendChild(layer);
        }
        parallaxEl = layer;
        const dx = nxp * -30;
        const dy = nyp * -20;
        parallaxEl.style.transform = "translate3d(" + dx + "px," + dy + "px,0)";
        for (const pair of PARALLAX_LAYERS) {
          const el = document.getElementById(pair[0]);
          if (!el) continue;
          const f = pair[1];
          el.style.transform =
            "translate3d(" + (nxp * -30 * f).toFixed(2) + "px," +
            (nyp * -20 * f).toFixed(2) + "px,0)";
        }
      }
    });
  }
  function stopParallax() {
    if (parallaxContentEl) {
      parallaxContentEl.style.transform = "";
    }
    const railStop = document.querySelector(".rail");
    if (railStop) railStop.style.transform = "";
    if (parallaxEl) {
      parallaxEl.style.transform = "";
    }
    for (const pair of PARALLAX_LAYERS) {
      const el = document.getElementById(pair[0]);
      if (el) el.style.transform = "";
    }
  }

  /* ---------- «Дыхание» — два пятна-источника света.
     Геометрия полностью в CSS (settings.css, секция 3A): пятна прижаты
     к краям, ядро у границы тёмной зоны (40%/60%), свет к краям экрана,
     тёмный разрыв — самими градиентами (без маски-элемента).
     JS занимается только режимом роли и «дыханием». ---------- */
  function positionBreath() {
    /* Ядро свечения сажаем по фактическим плиткам ролей: у Survivor —
       в левую половину, у Killer — в правую. Позиции в % от span'а
       (span = половина экрана), поэтому --core-x считается от его rect. */
    const layer = document.getElementById("fxBreath");
    if (!layer) return;
    const left = layer.querySelector(".fx-breath-left");
    const right = layer.querySelector(".fx-breath-right");
    const blocks = document.querySelectorAll("#roleStats .role-block");
    let survivorBlock = null;
    let killerBlock = null;
    blocks.forEach((el) => {
      if (el.classList.contains("role-survivor")) survivorBlock = el;
      else if (el.classList.contains("role-killer")) killerBlock = el;
    });
    const H = window.innerHeight || 1;
    const place = (span, block, fallbackX) => {
      if (!span) return;
      if (!block) {
        span.style.setProperty("--core-x", fallbackX + "%");
        span.style.setProperty("--core-y", "45%");
        return;
      }
      const r = block.getBoundingClientRect();
      const spanRect = span.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const xPct = spanRect.width ? ((cx - spanRect.left) / spanRect.width) * 100 : fallbackX;
      /* Ядро по вертикали — чуть ниже плитки роли (45% высоты экрана),
         как в «Дыхании 1» пару коммитов назад (источники ниже). */
      const yPct = 45;
      span.style.setProperty("--core-x", Math.min(96, Math.max(4, xPct)).toFixed(2) + "%");
      span.style.setProperty("--core-y", yPct + "%");
    };
    place(left, survivorBlock, 72);
    place(right, killerBlock, 72);
  }

  /* ---------- Режим роли для «Дыхания»: общая — оба пятна,
     выживший — только синее, убийца — только красное ---------- */
  function updateBreathRole() {
    const b = document.body;
    let cur = "all";
    const active = document.querySelector(".role-option.is-active");
    if (active) cur = active.getAttribute("data-role") || "all";
    b.classList.toggle("fx-breath-all", cur === "all" || cur === "overall");
    b.classList.toggle("fx-breath-solo-left", cur === "survivor");
    b.classList.toggle("fx-breath-solo-right", cur === "killer");
    if (breathTimer) breathDirty = true;
    /* Ширина активного слоя в solo меняется из CSS — ядро пересчитываем сразу,
       не дожидаясь троттлинга в paintSpots. */
    positionBreath();
    paintSpots();
  }
  window.addEventListener("click", (e) => {
    const t = e.target.closest ? e.target.closest(".role-option") : null;
    if (t) {
      setTimeout(updateBreathRole, 0);
      setTimeout(updateBreathRole, 120);
    }
  });
  window.addEventListener("load", () => setTimeout(updateBreathRole, 300));

  /* ---------- Дыхание пятен (JS, setInterval — работает где угодно,
     не зависит от CSS-анимаций и rAF). Сильное затухание -> мягкий пик.
     Множитель применяется к базовой видимости (см. тело .fx-breath-*).
     Чтобы не «повторяться», у левого и правого пятна РАЗНЫЕ периоды
     и несимметричный профиль — дыхание идёт асинхронно и не выглядит
     как один круг. ---------- */
  let breathTimer = 0;
  let breathPhase = 0;
  let breathDirty = false;
  let breathPosAt = 0;
  function breathFactor(phase, period) {
    const s = (Math.sin((phase / period) * Math.PI * 2 - Math.PI / 2) + 1) / 2;
    const fade = (phase % period) / period;
    const profile = fade < 0.35 ? 0.25 + fade * 0.14 : fade < 0.55 ? 0.30 - (fade - 0.35) * 0.42 : 0.16;
    return 0.72 + s * 0.24 + profile * 0.02;
  }
  function paintSpots() {
    const layer = document.getElementById("fxBreath");
    if (!layer) return;
    /* Раз в ~1.2с пересчитываем ядра по плиткам ролей (контент перерисовывается). */
    const nowMs = performance.now();
    if (nowMs - breathPosAt > 1200) {
      breathPosAt = nowMs;
      positionBreath();
    }
    const periodL = 11200;
    const periodR = 18900;
    const mL = breathFactor(breathPhase, periodL);
    const mR = breathFactor(breathPhase, periodR);
    layer.querySelectorAll(".fx-breath-left, .fx-breath-right").forEach((sp) => {
      const cls = sp.classList;
      const isLeft = cls.contains("fx-breath-left");
      const b = document.body;
      const active = isLeft
        ? (b.classList.contains("fx-breath-all") || b.classList.contains("fx-breath-solo-left"))
        : (b.classList.contains("fx-breath-all") || b.classList.contains("fx-breath-solo-right"));
      /* Неактивная сторона не исчезает: она плавно (JS-переход) уходит
         в слабое уменьшенное состояние — заметна, но сильно тише.
         Уменьшаем НЕ transform'ом (transform двигал бы маску и края —
         «резкий угол»), а радиусом градиента через --dim-r. */
      const targetOp = active ? (isLeft ? mL : mR) : 0.12;
      const targetSc = active ? 1 : 0.9;
      const nowT = performance.now();
      const mode = active ? "active" : "dim";
      /* Переход ведём по времени, а не через CSS-transition: длительность
         700 мс, чтобы пятно плавно уходило в слабое состояние и обратно. */
      if (sp.dataset.mode !== mode) {
        sp.dataset.mode = mode;
        sp.dataset.fromOp = String(parseFloat(sp.dataset.op) || 0.85);
        sp.dataset.fromSc = String(parseFloat(sp.dataset.sc) || 1);
        sp.dataset.t0 = String(nowT);
      }
      const p = Math.min(1, (nowT - parseFloat(sp.dataset.t0 || nowT)) / 900);
      const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      const fromOp = parseFloat(sp.dataset.fromOp || 0.85);
      /* И активную, и неактивную сторону ведём интерполяцией по времени:
         без рывка при включении/выключении роли. По завершении (p=1)
         значение совпадает с целевым, дальше активная просто дышит. */
      const op = fromOp + (targetOp - fromOp) * e;
      sp.dataset.op = String(op);
      sp.style.opacity = String(op);
      /* Радиус градиента не сужаем: сужение даёт компактную кляксу/полоску
         у края. Неактивная сторона только гаснет — широкая тусклая дымка. */
      sp.style.setProperty("--dim-r", "62vw");
      sp.style.transform = "none";
      sp.dataset.sc = String(1);
    });
  }
  function startBreath() {
    const layer = document.getElementById("fxBreath");
    if (!layer) return;
    if (breathTimer) clearInterval(breathTimer);
    breathPhase = 0;
    breathDirty = true;
    const STEP = 16; // мс
    breathTimer = setInterval(() => {
      breathPhase = (breathPhase + STEP) % 600000;
      paintSpots();
    }, STEP);
    paintSpots();
  }
function stopBreath() {
    if (breathTimer) clearInterval(breathTimer);
    breathTimer = 0;
  }

  /* ---------- «Дыхание 2»: отдельный слой #fxBreath2, тот же цикл --- */
  let breath2Timer = 0;
  let breath2Phase = 0;
  function paintSpots2() {
    const layer = document.getElementById("fxBreath2");
    if (!layer) return;
    const periodL = 11200;
    const periodR = 18900;
    const mL = breathFactor(breath2Phase, periodL);
    const mR = breathFactor(breath2Phase, periodR);
    layer.querySelectorAll(".fx-breath-left, .fx-breath-right").forEach((sp) => {
      const cls = sp.classList;
      const hidden = (cls.contains("fx-breath-left") && !document.body.classList.contains("fx-breath-all") && !document.body.classList.contains("fx-breath-solo-left")) ||
                     (cls.contains("fx-breath-right") && !document.body.classList.contains("fx-breath-all") && !document.body.classList.contains("fx-breath-solo-right"));
      sp.style.opacity = hidden ? "0" : String(cls.contains("fx-breath-left") ? mL : mR);
    });
  }
  function startBreath2() {
    const layer = document.getElementById("fxBreath2");
    if (!layer) return;
    if (breath2Timer) clearInterval(breath2Timer);
    breath2Phase = 0;
    const STEP = 60;
    const PERIOD = 14000;
    breath2Timer = setInterval(() => {
      breath2Phase = (breath2Phase + STEP) % PERIOD;
      paintSpots2();
    }, STEP);
    paintSpots2();
  }
  function stopBreath2() {
    if (breath2Timer) clearInterval(breath2Timer);
    breath2Timer = 0;
  }

  function apply() {
    const b = document.body;
    b.classList.toggle("no-rating", !!settings.hideRating);
    b.classList.toggle("fx-snow", !!settings.snow);
    b.classList.toggle("fx-snow-soft", false);
    b.classList.toggle("fx-snow-epic", !!settings.snowEpic);
    b.classList.toggle("fx-breath-bg", !!settings.breathBg && !settings.plainBg);
    b.classList.toggle("fx-breath2-bg", !!settings.breathBg2 && !settings.plainBg);
    b.classList.toggle("fx-breath3-bg", !!settings.breathBg3 && !settings.plainBg);
    b.classList.toggle("fx-mist-bg", !!settings.mistBg && !settings.plainBg);
    b.classList.toggle("fx-light-bg", !!settings.lightBg && !settings.plainBg);
    b.classList.toggle("fx-plain-bg", !!settings.plainBg);
    b.classList.toggle("fx-dark-bottom", !!settings.darkBottom && !settings.plainBg);
    updateBreathRole();
    b.classList.toggle("fx-glow-cards", !!settings.glowCards);
    b.classList.toggle("fx-pulse-heads", !!settings.pulseHeads);
    b.classList.toggle("fx-edge-light", !!settings.edgeLight);
    b.classList.toggle("fx-role-rings", !!settings.roleRings);
    b.classList.toggle("fx-links-gold", !!settings.linksGold);
    b.classList.toggle("fx-fade-tables", !!settings.fadeTables);
    b.classList.toggle("fx-zoom-hover", !!settings.zoomHover);
    b.classList.toggle("fx-glow-tables", !!settings.glowTables);
    b.classList.toggle("fx-smooth-scroll", !!settings.smoothScroll);
    b.classList.toggle("fx-neon-heads", !!settings.neonHeads);
    b.classList.toggle("fx-vignette", !!settings.vignette);
    b.classList.toggle("fx-particles", !!settings.particles);
    b.classList.toggle("fx-fireflies", !!settings.fireflies);
    b.classList.toggle("fx-dust", !!settings.dust);
    b.classList.toggle("fx-glass", !!settings.glass);
    b.classList.toggle("fx-parallax", !!(settings.parallax || settings.parallaxContent || settings.parallaxLayers));
    b.classList.toggle("fx-gold-shine", !!settings.goldShine);
    b.classList.toggle("fx-aura", !!settings.aura);
    b.classList.toggle("fx-color-stats", !!settings.colorStats);
    b.classList.toggle("fx-nav-glow", !!settings.navGlow);
    b.classList.toggle("fx-round-cards", !!settings.roundCards);
    b.classList.toggle("fx-neon-sections", !!settings.neonSections);
    b.classList.toggle("fx-modal-fade", !!settings.modalFade);
    b.classList.toggle("fx-soft-imgs", !!settings.softImgs);
    b.classList.toggle("fx-starfield", !!settings.starfield);
    b.classList.toggle("fx-embers", !!settings.embers);

    /* «Оформление»: эффекты visual-fx.css (каждый включается отдельно) */
    b.classList.toggle("fx-vfx-live-bg", !!settings.vfxLiveBg && !settings.plainBg);
    b.classList.toggle("fx-vfx-title-shine", !!settings.vfxTitleShine);
    b.classList.toggle("fx-vfx-glass", !!settings.vfxGlass);
    b.classList.toggle("fx-vfx-cards", !!settings.vfxCards);
    b.classList.toggle("fx-vfx-buttons", !!settings.vfxButtons);
    b.classList.toggle("fx-vfx-rows", !!settings.vfxRows);
    b.classList.toggle("fx-vfx-bars", !!settings.vfxBars);
    b.classList.toggle("fx-vfx-rise", !!settings.vfxRise);
    b.classList.toggle("fx-vfx-scrollbar", !!settings.vfxScrollbar);
    b.classList.toggle("fx-vfx-focus", !!settings.vfxFocus);
    b.classList.toggle("fx-vfx-avatars", !!settings.vfxAvatars);
    b.classList.toggle("fx-activity-stripes", !!settings.activityStripes);

    /* Снег: лёгкий canvas-снег (settings.snow) или кинематографичный (settings.snowEpic) */
    if (settings.snow) startSnowSoft(); else stopSnowSoft();
    if (settings.snowEpic) startSnowEpic(); else stopSnowEpic();

/* Альт-фон: отдельные слои #fxBreath / #fxBreath2 / #fxBreath3 / #fxMist */
    const breathLayer = document.getElementById("fxBreath");
    const breath2Layer = document.getElementById("fxBreath2");
    const breath3Layer = document.getElementById("fxBreath3");
    const mistLayer = document.getElementById("fxMist");
    if (settings.breathBg && !settings.plainBg) {
      if (!breathLayer) {
        const el = document.createElement("div");
        el.id = "fxBreath";
        const left = document.createElement("span");
        left.className = "fx-breath-left";
        const right = document.createElement("span");
        right.className = "fx-breath-right";
        el.appendChild(left);
        el.appendChild(right);
        document.body.appendChild(el);
        positionBreath(el);
        updateBreathRole();
        window.addEventListener("resize", () => positionBreath(el));
        window.addEventListener("load", () => positionBreath(el));
        startBreath();
      }
    } else if (breathLayer) {
      breathLayer.remove();
      stopBreath();
    }
    if (settings.breathBg2 && !settings.plainBg) {
      if (!breath2Layer) {
        const el = document.createElement("div");
        el.id = "fxBreath2";
        const left = document.createElement("span");
        left.className = "fx-breath-left";
        const right = document.createElement("span");
        right.className = "fx-breath-right";
        el.appendChild(left);
        el.appendChild(right);
        document.body.appendChild(el);
        updateBreathRole();
        startBreath2();
      }
    } else if (breath2Layer) {
      breath2Layer.remove();
      stopBreath2();
    }
    if (settings.breathBg3 && !settings.plainBg) {
      if (!breath3Layer) {
        const el = document.createElement("div");
        el.id = "fxBreath3";
        const left = document.createElement("span");
        left.className = "fx-breath-left";
        const right = document.createElement("span");
        right.className = "fx-breath-right";
        el.appendChild(left);
        el.appendChild(right);
        document.body.appendChild(el);
        updateBreathRole();
        startBreath();
      }
    } else if (breath3Layer) {
      breath3Layer.remove();
      stopBreath();
    }
    if (settings.mistBg && !settings.plainBg) {
      if (!mistLayer) { const el = document.createElement("div"); el.id = "fxMist"; document.body.appendChild(el); }
    } else if (mistLayer) mistLayer.remove();

    /* «Затемнение низа» — отдельный слой, независимый от фона */
    const darkBottomLayer = document.getElementById("fxDarkBottom");
    if (settings.darkBottom && !settings.plainBg) {
      if (!darkBottomLayer) { const el = document.createElement("div"); el.id = "fxDarkBottom"; document.body.appendChild(el); }
    } else if (darkBottomLayer) {
      darkBottomLayer.remove();
    }

    /* Частицы и звёзды */
    if (settings.particles) startParticles(); else stopParticles();
    if (settings.fireflies) startFireflies(); else stopFireflies();
    if (settings.dust) startDust(); else stopDust();
    if (settings.starfield) startStarfield(); else stopStarfield();
    if (settings.embers) startEmbers(); else stopEmbers();

    /* «Под блоками»: переключаем CSS-класс на канвасе каждого эффекта */
    const underMap = [
      ["fxFireflies", settings.firefliesUnderBlocks],
      ["fxDust", settings.dustUnderBlocks],
      ["fxParticles", settings.particlesUnderBlocks],
      ["fxStarfield", settings.starfieldUnderBlocks]
    ];
    for (const [id, on] of underMap) {
      const el = document.getElementById(id);
      if (el) el.classList.toggle("under-blocks", !!on);
    }
    const embersEl = document.getElementById("fxEmbers");
    if (embersEl) embersEl.classList.toggle("under-blocks", !!settings.embersUnderBlocks);
    const snowSoftEl = document.getElementById("fxSnowSoft");
    if (snowSoftEl) snowSoftEl.classList.toggle("under-blocks", !!settings.snowUnderBlocks);
    const snowCanvasEl = document.getElementById("fxSnowCanvas");
    if (snowCanvasEl) snowCanvasEl.classList.toggle("under-blocks", !!settings.snowEpicUnderBlocks);
    /* Флаг на body: есть хотя бы один активный «под блоками». Поднимает
       .wrap в единый слой z-index 1 (см. D5 в dashboard.css), чтобы снег
       и частицы лежали «над блоком, но под содержимым блоков». */
    document.body.classList.toggle("fx-under-blocks-active",
      !!(settings.particlesUnderBlocks || settings.firefliesUnderBlocks ||
         settings.dustUnderBlocks || settings.starfieldUnderBlocks ||
         settings.embersUnderBlocks || settings.snowUnderBlocks ||
         settings.snowEpicUnderBlocks));

    /* Параллакс: контент (.wrap), дальние слои фона или оба */
    if (settings.parallax || settings.parallaxContent || settings.parallaxLayers) startParallax();
    else {
      const layer = document.getElementById("fxParallax");
      if (layer) layer.style.transform = "";
      const wrap = document.querySelector(".wrap");
      if (wrap) wrap.style.transform = "";
    }
  }

  function row(key, label, desc) {
    const num = typeof settings[key] === "number";
    const control = num
      ? `<span class="st-number-wrap"><input class="st-input st-number" type="number" min="1" max="50" value="${settings[key]}" data-st-key="${key}" aria-label="${esc(label)}">` +
        `<span class="st-number-steps">` +
          `<span class="st-step" data-step="up" role="button" tabindex="0" aria-label="${esc(label)}: больше">` +
            `<svg viewBox="0 0 10 5" aria-hidden="true"><path d="M0 5h10L5 0z" fill="currentColor"/></svg>` +
          `</span>` +
          `<span class="st-step" data-step="down" role="button" tabindex="0" aria-label="${esc(label)}: меньше">` +
            `<svg viewBox="0 0 10 5" aria-hidden="true"><path d="M0 0h10L5 5z" fill="currentColor"/></svg>` +
          `</span>` +
        `</span></span>`
      : `<label class="switch"><input type="checkbox" data-st-key="${key}" ${settings[key] ? "checked" : ""}><span class="slider"></span></label>`;
    return (
      `<div class="settings-row">` +
        `<div class="st-label">${label}${desc ? `<small>${desc}</small>` : ""}</div>` +
        `<div class="st-control">${control}</div>` +
      `</div>`
    );
  }

  /* Ряд эффекта частиц с вложенным переключателем «под блоками»:
   чекбокс «под блоками» стоит слева от тумблера в той же строке,
   ровно в один ряд. DOM st-control-under — flex row: [чекбокс][тумблер]. */
  function rowWithUnder(key, label, desc, underKey) {
    const num = typeof settings[key] === "number";
    const mainControl = num
      ? `<span class="st-number-wrap"><input class="st-input st-number" type="number" min="1" max="50" value="${settings[key]}" data-st-key="${key}" aria-label="${esc(label)}">` +
        `<span class="st-number-steps">` +
          `<span class="st-step" data-step="up" role="button" tabindex="0" aria-label="${esc(label)}: больше">` +
            `<svg viewBox="0 0 10 5" aria-hidden="true"><path d="M0 5h10L5 0z" fill="currentColor"/></svg>` +
          `</span>` +
          `<span class="st-step" data-step="down" role="button" tabindex="0" aria-label="${esc(label)}: меньше">` +
            `<svg viewBox="0 0 10 5" aria-hidden="true"><path d="M0 0h10L5 5z" fill="currentColor"/></svg>` +
          `</span>` +
        `</span></span>`
      : `<label class="switch"><input type="checkbox" data-st-key="${key}" ${settings[key] ? "checked" : ""}><span class="slider"></span></label>`;
    const under = `<label class="st-under"><input type="checkbox" data-st-key="${underKey}" ${settings[underKey] ? "checked" : ""}><span class="st-under-box"></span>под блоками</label>`;
    return (
      `<div class="settings-row">` +
        `<div class="st-label">${label}${desc ? `<small>${desc}</small>` : ""}</div>` +
        `<div class="st-control st-control-under">${under}${mainControl}</div>` +
      `</div>`
    );
  }

  function openSettings() {
    /* Категории со спойлерами. Первая (Поведение) открыта по умолчанию. */
    const cats = [
      { title: "Поведение", open: true, season: true, groups: [
        { title: "Логика", rows: [
          ["smartBlocks", "Умные блоки", "Страница сущности открывается на стороне того блока, откуда кликнули, с учётом роли главного слайдера. Выключено — средняя позиция страницы: «Общая» у убийцы, «Мои игры» у выжившего"],
          ["oftenCombinator", "Комбинатор в «Чаще всего»", "Ссылки блока «Чаще всего» открывают комбинатор вместо страницы сущности. Выключено — страница сущности, как сейчас"],
          ["hideRating", "Выключить рейтинг", "Скрывает рейтинг ★6,9 (звёздочка в овале) и колонки рейтинга"]
        ]},
        { title: "Строки блоков встреч", rows: [
          ["homeTableRows", "Строк в блоках встреч", "Сколько строк показывают «Убийцы», «Выжившие против меня» и «Тиммейты» (от 1 до 50)"],
          ["homeTableStep", "Шаг добора встреч", "На сколько строк кнопка «Добавить ещё N» увеличивает список (от 1 до 50)"]
        ]},
        { title: "The (EN)", rows: [
          ["hideTheKillers", "The у убийц (EN)", "Английские имена убийц без артикля: Huntress вместо The Huntress"],
          ["hideTheAll", "The у всех названий (EN)", "Убирает The у всех английских названий, включая карты, аддоны и силы"]
        ]}
      ]},
      { title: "Графика", groups: [
        { title: "Фоны", rows: [
          ["breathBg", "Фон «Дыхание»", "Два мягких пятна света от краёв к контенту + затемнение низа. Дышит"],
          ["breathBg2", "Фон «Дыхание 2»", "Два пятна света от краёв к контенту, без затемнения низа. Дышит"],
          ["breathBg3", "Фон «Дыхание 3»", "Две плотные вертикальные колонны света у краёв + затемнение низа. Дышит"],
          ["mistBg", "Фон «Туман»", "Медленные размытые волны по всему фону"],
          ["lightBg", "Светлый фон", "Яркий светлый фон по включению"],
          ["plainBg", "Убрать фон", "Чистый тёмный фон без пятен и текстуры"],
          ["vfxLiveBg", "Пятна", "Два медленных пятна света по углам + лёгкая зернистость"],
          ["darkBottom", "Затемнение низа", "Тёмный градиент внизу страницы. Раньше был частью «Дыхание 3»"]
        ]},
        { title: "Погода и частицы", rows: [
          ["snow", "Снег (лёгкий)", "Анимированные снежинки поверх страницы. Почти не грузит систему"],
          ["snowEpic", "Снег (кинематографичный)", "Мягкие светящиеся снежинки на canvas — красивый, но заметно тяжелее"],
          ["particles", "Плавающие частицы", "Медленно дрейфующие цветные частицы (canvas)"],
          ["fireflies", "Светлячки", "Редкие живые огоньки в цвет активной стороны слайдера. Независимо мерцают и затухают"],
          ["dust", "Пыль (неоновая)", "Много мелких неоновых пылинок. Медленный дрейф, каждая мерцает по-своему"],
          ["starfield", "Звёздное небо", "Мерцающие звёзды на фоне (canvas)"],
          ["embers", "Пепел/искры", "Тёплые светящиеся искры, медленно поднимаются вверх (canvas)"]
        ], under: [
          ["snow", "snowUnderBlocks"],
          ["snowEpic", "snowEpicUnderBlocks"],
          ["particles", "particlesUnderBlocks"],
          ["fireflies", "firefliesUnderBlocks"],
          ["dust", "dustUnderBlocks"],
          ["starfield", "starfieldUnderBlocks"],
          ["embers", "embersUnderBlocks"]
        ]},
        { title: "Движение и интерфейс", rows: [
          ["smoothScroll", "Плавный скролл", "Плавная прокрутка страницы"],
          ["modalFade", "Плавная модалка", "Появление модальных окон с анимацией"],
          ["vfxRise", "Появление секций", "Плавный подъём и проявление блоков при загрузке"],
          ["parallax", "Параллакс (частицы)", "Лёгкий дрейф частиц за курсором с разной глубиной"],
          ["parallaxContent", "Параллакс (контент)", "Страница слегка едет за курсором"],
          ["parallaxLayers", "Параллакс (слои фона)", "Дальние слои фона двигаются с разной скоростью за курсором"],
          ["vignette", "Виньетка", "Затемнение краёв экрана"]
        ]}
      ]},
      { title: "Дизайн", groups: [
        { title: "Карточки", rows: [
          ["glowCards", "Свечение карточек", "Золотое свечение плиток персонажей при наведении"],
          ["zoomHover", "Зум картинок", "Увеличение портретов и картинок при наведении"],
          ["glass", "Стеклянные карточки", "Полупрозрачные карточки с blur-эффектом"],
          ["roundCards", "Скруглённые карточки", "Более мягкие углы карточек"],
          ["softImgs", "Мягкие портреты", "Скругление углов портретов"],
          ["vfxCards", "Плитки персонажей", "Подъём, золотой ореол и блик при наведении на плитки"],
          ["vfxAvatars", "Фоны портретов", "Текстуры под аватарками в матчах и истории"],
          ["aura", "Аура таблиц", "Сине-красная аура вокруг таблиц"]
        ]},
        { title: "Заголовки и навигация", rows: [
          ["vfxTitleShine", "Золотой заголовок", "Переливающийся золотой блик в заголовке шапки"],
          ["neonHeads", "Неоновый заголовок", "Красное неоновое свечение заголовка"],
          ["pulseHeads", "Пульсация заголовков", "Мягкое «дыхание» заголовков секций"],
          ["edgeLight", "Кромка света", "Тонкая светлая линия над каждой секцией"],
          ["roleRings", "Рамки ролей", "Золотая рамка вокруг активной роли"],
          ["linksGold", "Золотые ссылки", "Подчёркивание ссылок золотым пунктиром"],
          ["navGlow", "Подсветка меню", "Золотое подчёркивание пунктов навигации"],
          ["neonSections", "Неон секций", "Красный неон у секций при наведении"]
        ]},
        { title: "Таблицы и данные", rows: [
          ["glowTables", "Ореол таблиц", "Лёгкое золотое свечение вокруг таблиц"],
          ["fadeTables", "Появление таблиц", "Плавное проявление таблиц при загрузке"],
          ["vfxRows", "Строки таблиц", "Подсветка строки и цветная полоса по роли при наведении"],
          ["vfxBars", "Столбики активности", "Рост столбиков снизу + свечение пиков"],
          ["activityStripes", "Активность полосами", "Альтернативный вид блока «Активность»: каждый матч — горизонтальная полоса, цвет — исход"],
          ["colorStats", "Цветные числа", "Красные светящиеся цифры статистики"],
          ["goldShine", "Золотое мерцание", "Переливы золота в подписях статистики"]
        ]},
        { title: "Кнопки и скролл", rows: [
          ["vfxButtons", "Кнопки и роли", "Анимация нажатия кнопок и подсветка активной роли"],
          ["vfxScrollbar", "Полоса прокрутки", "Компактная тёмная полоса прокрутки"],
          ["vfxFocus", "Фокус клавиатуры", "Золотая рамка вокруг элемента в фокусе"]
        ]}
      ]}
    ];

    let html = `<div class="settings-wrap">`;
    html += `<h2>Настройки</h2><div class="sub">Конфигурация сохраняется автоматически при переключении.</div>`;
    html += `<div class="settings-row settings-mystyle"><div class="st-label">Мой стиль<small>Один переключатель включает подобранный набор эффектов. Изначально выключено.</small></div><div class="st-control"><label class="switch"><input type="checkbox" data-st-key="myStyle" ${settings.myStyle ? "checked" : ""}><span class="slider"></span></label></div></div>`;
    const periods = typeof seasonPeriods === "function" ? seasonPeriods().slice().reverse() : [];
    for (const cat of cats) {
      html += `<details class="settings-cat"${cat.open ? " open" : ""}><summary>${cat.title}</summary>`;
      for (const g of cat.groups) {
        html += `<div class="settings-group"><h3>${g.title}</h3>`;
        const underMap = {};
        for (const [main, under] of (g.under || [])) underMap[main] = under;
        for (const [k, l, d] of g.rows) {
          html += underMap[k] ? rowWithUnder(k, l, d, underMap[k]) : row(k, l, d);
        }
        html += `</div>`;
      }
      if (cat.season) {
        html += `<div class="settings-group"><h3>Сезонные события</h3>`;
        html += row("smartSeasons", "Умный SeasonEvent", "Сезонный матч подписывается названием события по ивентовому подношению. Выключено — общее «Сезонное событие»");
        if (periods.length) {
          html += `<div class="sub">Название берётся из ивентового подношения. Своё имя важнее автоматического и переживёт обновления архива; пустое поле возвращает автоматическое. Новые периоды сверху.</div>`;
          for (const p of periods) {
            const range = `${dayLabel(dayKey(p.start))} — ${dayLabel(dayKey(p.end))}`;
            const auto = p.auto || "неизвестное событие";
            html += `<div class="settings-season">` +
              `<div class="st-label">${esc(range)}<small>${p.count} ${plural(p.count, ["матч", "матча", "матчей"])} · ${esc(auto)}</small></div>` +
              `<input class="st-input" type="text" value="${esc(p.name)}" placeholder="${esc(auto)}" data-season="${esc(p.key)}" aria-label="Название события">` +
              `</div>`;
          }
        } else {
          html += `<div class="sub">Сезонных матчей в архиве пока нет.</div>`;
        }
        html += `</div>`;
      }
      html += `</details>`;
    }

    html += `</div>`;

    if (typeof modalOpen === "function") {
      modalOpen(html);
    } else {
      const body = document.getElementById("modalBody");
      if (body) body.innerHTML = html;
    }

    document.querySelectorAll("#modalBody [data-st-key]").forEach((input) => {
      input.addEventListener("change", () => {
        const key = input.getAttribute("data-st-key");
        if (key && Object.prototype.hasOwnProperty.call(DEFAULTS, key)) {
          if (key === "myStyle") {
            /* Пресет: включаем набор опций или возвращаем их к DEFAULTS. */
            const on = input.checked;
            for (const k of MY_STYLE_KEYS) settings[k] = on ? true : DEFAULTS[k];
            settings.myStyle = on;
            persist();
            apply();
            location.reload();
            return;
          }
          if (input.type === "number") {
            const v = Math.floor(Number(input.value));
            settings[key] = Number.isFinite(v) ? Math.max(1, Math.min(50, v)) : DEFAULTS[key];
            input.value = settings[key];
          } else {
            settings[key] = input.checked;
          }
          persist();
          apply();
          /* Имена уже отрисованы: для правил «The» нужен полный пересчёт. */
          if (key === "hideTheKillers" || key === "hideTheAll") location.reload();
        }
      });
    });

    document.querySelectorAll("#modalBody [data-step]").forEach((step) => {
      const activate = () => {
        const wrap = step.closest(".st-number-wrap");
        const input = wrap && wrap.querySelector(".st-input.st-number");
        if (!input) return;
        const key = input.getAttribute("data-st-key");
        const delta = step.getAttribute("data-step") === "up" ? 1 : -1;
        const cur = Math.floor(Number(input.value));
        settings[key] = Number.isFinite(cur)
          ? Math.max(1, Math.min(50, cur + delta))
          : DEFAULTS[key];
        input.value = settings[key];
        persist();
        apply();
      };
      step.addEventListener("click", activate);
      step.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          activate();
        }
      });
    });

    document.querySelectorAll("#modalBody [data-season]").forEach((input) => {
      input.addEventListener("change", () => {
        seasonRename(input.getAttribute("data-season"), input.value);
      });
    });
  }

  function init() {
    loadFromStorage();
    apply();

    const btn = document.getElementById("settingsBtn");
    if (btn) {
      btn.addEventListener("click", openSettings);
    } else {
      const actions = document.querySelector(".actions");
      if (actions) {
        const b = document.createElement("button");
        b.type = "button";
        b.id = "settingsBtn";
        b.title = "Настройки";
        b.setAttribute("aria-label", "Настройки");
        b.innerHTML = `<span class="gear"></span>`;
        const sync = document.getElementById("sync");
        if (sync && sync.nextSibling) actions.insertBefore(b, sync.nextSibling);
        else actions.appendChild(b);
        b.addEventListener("click", openSettings);
      }
    }

    const langBtn = document.getElementById("langBtn");
    if (langBtn) {
      langBtn.addEventListener("click", () => {
        const next = window.dbdI18n && window.dbdI18n.getLang() === "en" ? "ru" : "en";
        if (window.dbdI18n) window.dbdI18n.setLang(next);
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  /* Точка входа для проверок: панель можно открыть без кнопки в шапке. */
  window.dbdSettings = {
    open: openSettings,
    settingsDefaults: SETTINGS_DEFAULTS,
    get: (key) => settings[key],
    isSmartBlocks: () => !!settings.smartBlocks,
    isOftenCombinator: () => !!settings.oftenCombinator
  };
})();

/* ==========================================================================
   Заглушка имён: английские названия для сущностей, которых нет в ответах API
   (старые матчи, лоадауты противников). Источник — английская вики Dead by
   Daylight (deadbydaylight.wiki.gg): названия страниц и таблица данных,
   неофициальный.
   Используется только если имени нет в данных и встроенной карте.
   Если нет и здесь — показывается id, чтобы не подставлять русское имя
   в английском интерфейсе.
   ========================================================================== */
const ENTITY_NAME_FALLBACK = {
  "Aftercare": "Aftercare",
  "Anniversary2022Offering": "Frightful Flan",
  "Anniversary2023Offering": "Terrormisu",
  "Anniversary2024Offering": "Screech Cobbler",
  "Apl_Level_02": "Freddy Fazbear's Pizza",
  "Apl_Shack": "Fallen Refuge",
  "ArdentRavenWreath": "Ardent Raven Wreath",
  "ArdentSpottedowlWreath": "Ardent Spotted Owl Wreath",
  "Ash": "Ashley J. Williams",
  "Asy_Asylum": "Disturbed Ward",
  "Bitter_Murmur": "Bitter Murmur",
  "BloodEcho": "Blood Echo",
  "Brl_MaHouse": "Mother's Dwelling",
  "ChalkPouch": "Chalk Pouch",
  "CharredWeddingPhotograph": "Charred Wedding Photograph",
  "Clown": "The Clown",
  "Coulrophobia": "Coulrophobia",
  "Demogorgon": "The Demogorgon",
  "DevoutRavenWreath": "Devout Raven Wreath",
  "DevoutShrikeWreath": "Devout Shrike Wreath",
  "DevoutTanagerWreath": "Devout Tanager Wreath",
  "Ecl_Level_01": "Raccoon City Police Station East Wing",
  "EclipseThemeOffering": "RPD Badge",
  "Eng_Street_01": "Badham Preschool",
  "Eric": "Detective David Tapp",
  "FaintReagent": "Faint Reagent",
  "Fin_Hideout": "The Game",
  "FireflyLantern": "Lantern",
  "ForcedPenance": "Forced Penance",
  "FragrantCrispleafAmaranth": "Fragrant Crispleaf Amaranth",
  "Frm_Barn": "Fractured Cowshed",
  "Frm_Cornfield": "Rotten Fields",
  "Frm_Slaughterhouse": "Rancid Abattoir",
  "Gearhead": "Gearhead",
  "Ghostface": "The Ghost Face",
  "HangmansTrick": "Scourge Hook: Hangman's Trick",
  "HeartLocket": "Heart Locket",
  "Hex_The_Third_Seal": "Hex: The Third Seal",
  "HexRetribution": "Hex: Retribution",
  "Hos_Treatment": "Treatment Theatre",
  "Hti_Manor": "Family Residence",
  "Hti_Shrine": "Sanctum of Wrath",
  "Ind_CoalTower": "Coal Tower",
  "Ind_Foundry": "Ironworks of Misery",
  "Ind_Mine": "Suffocation Pit",
  "Ind_Storehouse": "Groaning Storehouse",
  "Ion_level_01": "Eyrie of Crows",
  "Ion_Shack": "Dead Sands",
  "IonThemeOffering": "Crow's Eye",
  "Item_Camper_FadedMap": "Cryptic Map",
  "Item_Slasher_DreamInducer": "Dream Demon",
  "Item_Slasher_Frenzy": "Feral Frenzy",
  "Item_Slasher_GasBomb": "The Afterpiece Tonic",
  "Item_Slasher_GhostPower": "Night Shroud",
  "Item_Slasher_Hatchet": "Hunting Hatchets",
  "Item_Slasher_K22Power": "Blood Bond",
  "Item_Slasher_K24Power": "T-Virus",
  "Item_Slasher_K25Power": "Summons of Pain",
  "Item_Slasher_K27Power": "Deluge of Fear",
  "Item_Slasher_K28Power": "Reign of Darkness",
  "Item_Slasher_K30Power": "Guardia Compagnia",
  "Item_Slasher_K33Power": "Hidden Pursuit",
  "Item_Slasher_K36Power": "Vile Darkness",
  "Item_Slasher_K38Power": "Scent of Blood",
  "Item_Slasher_K40Power": "Fazbear's Fright",
  "Item_Slasher_K41Power": "Unbodied Flesh",
  "Item_Slasher_Kanobo": "Yamaoka's Wrath",
  "Item_Slasher_Killer07Item": "Carter's Spark",
  "Item_Slasher_PhaseWalker": "Yamaoka's Haunting",
  "Item_Slasher_PlaguePower": "Vile Purge",
  "Item_Slasher_QatarKillerPower": "Of the Abyss",
  "Item_Slasher_ReverseBearTrap": "Jigsaw's Baptism",
  "Item_Slasher_ThrowingKnives": "Showstopper",
  "Item_Slasher_TormentMode": "Rites of Judgement",
  "Item_Survivor_VigosFogVial": "Vigo's Fog Vial",
  "IvoryMementoMori": "Ivory Memento Mori",
  "Jigsawpiece": "Jigsaw Piece",
  "Jnk_Garage": "Wretched Shop",
  "Jnk_Lodge": "Blood Lodge",
  "Jnk_Office": "Azarov's Resting Place",
  "Jnk_Scrapyard": "Wreckers' Yard",
  "K23P02": "Hex: Crowd Control",
  "K24": "The Nemesis",
  "K24P02": "Hysteria",
  "K25": "The Cenobite",
  "K27": "The Onryō",
  "K27P02": "Call of Brine",
  "K28P01": "Dissolution",
  "K29P03": "Terminus",
  "K31P01": "Game Afoot",
  "K32": "The Singularity",
  "K33": "The Xenomorph",
  "K35P01": "Unbound",
  "K36": "The Lich",
  "K36P03": "Dark Arrogance",
  "K38": "The Houndmaster",
  "K38P02": "Scourge Hook: Jagged Compass",
  "K40": "The Animatronic",
  "K40P01": "Help Wanted",
  "K40P03": "Haywire",
  "K41": "The Krasue",
  "K45P02": "Kill Spree",
  "KenyaThemeOffering": "Damaged Photo",
  "Kny_Cottage": "Mount Ormond Resort",
  "Laurie": "Laurie Strode",
  "MacMillanPhalanxBone": "MacMillan's Phalanx Bone",
  "MeteorThemeOffering": "Ichorous Loam",
  "MurkyReagent": "Murky Reagent",
  "Nightmare": "The Nightmare",
  "Oni": "The Oni",
  "Pig": "The Pig",
  "Plague": "The Plague",
  "Qat_Lab": "The Underground Complex",
  "QatarThemeOffering": "Hawkins National Laboratory ID",
  "Quentin": "Quentin Smith",
  "S30": "Yoichi Asakawa",
  "S31P01": "Inner Focus",
  "S39": "Ellen Ripley",
  "S40": "Alan Wake",
  "S42": "Aestri Yazar",
  "S45P03": "Shoulder the Burden",
  "S46": "Orela Rose",
  "S47P02": "Come and Get Me!",
  "S50": "Dustin Henderson",
  "S54P02": "Salvation's Cry",
  "ShroudofSeparation": "Shroud of Separation",
  "SpiritFury": "Spirit Fury",
  "TarnishedCoin": "Tarnished Coin",
  "TheLastMask": "The Last Mask",
  "ThePiedPiper": "The Pied Piper",
  "Uba_Level_01": "Toba Landing",
  "VigosJarOfSaltyLips": "Vigo's Jar of Salty Lips",
  "VigosShroud": "Vigo's Shroud",
  "WaffleThemeOffering": "Hartshorne Rewards Tote"
};

/* ==========================================================================
   Имена игровых сущностей по языкам. Источник — ответы API
   stats.deadbydaylight.com (id одинаковый для всех языков).
   Это данные, а не «перевод»: у сущности есть имя на каждом языке.
   Архив матчей хранит одно имя; показ подставляет имя по id и языку.
   ========================================================================== */
const ENTITY_LANGS = ["ru", "en"];

const ENTITY_NAMES = {
  "Ace": { ru: "Эйс Висконти", en: "Ace Visconti" },
  "Ace_In_The_Hole": { ru: "Туз в рукаве", en: "Ace in the Hole" },
  "Adam": { ru: "Адам Фрэнсис", en: "Adam Francis" },
  "Addon_Beartrap_009": { ru: "Охотничий мешок", en: "Trapper Sack" },
  "ADDON_Bell_BlindSpirit": { ru: "«Танец Теней» - Кровь", en: "\"Shadow Dance\" - Blood" },
  "ADDON_Bell_WindstormBlood": { ru: "«Ураган» - Кровь", en: "\"Windstorm\" - Blood" },
  "Addon_Blinker_001": { ru: "Клетчатая Фланель", en: "Plaid Flannel" },
  "ADDON_Chainsaw_DoomEngravings": { ru: "Радужные метки", en: "Iridescent Engravings" },
  "ADDON_Chainsaw_ThompsonMoonshine": { ru: "Сапоги с Шипами", en: "Spiked Boots" },
  "Addon_Flashlight_001": { ru: "Батарейка", en: "Battery" },
  "Addon_Flashlight_002": { ru: "Сверхмощная Батарейка", en: "Heavy Duty Battery" },
  "Addon_Flashlight_003": { ru: "Фокусирующая Линза", en: "Focus Lens" },
  "Addon_Flashlight_004": { ru: "Широкоугольные Линзы", en: "Wide Lens" },
  "Addon_Flashlight_005": { ru: "Электролампа", en: "Power Bulb" },
  "Addon_Flashlight_006": { ru: "TIR Оптика", en: "TIR Optic" },
  "Addon_Flashlight_007": { ru: "Тонкая Нить Накаливания", en: "Low Amp Filament" },
  "Addon_Flashlight_008": { ru: "Кожаная Рукоять", en: "Leather Grip" },
  "Addon_Flashlight_BrokenBulb": { ru: "Бракованная лампочка", en: "Broken Bulb" },
  "ADDON_flashlight_highendsapphire": { ru: "Высококлассные Сапфировые Линзы", en: "High-end Sapphire lens" },
  "ADDON_flashlight_intensehalogen": { ru: "Интенсивный Галоген", en: "Intense Halogen" },
  "ADDON_flashlight_lonflifebattery": { ru: "Аккумулятор с Мощным Зарядом", en: "Long Life Battery" },
  "Addon_FogVial_Accelerant": { ru: "Вулканический камень", en: "Volcanic Stone" },
  "Addon_FogVial_Amplifier": { ru: "Грибная смесь", en: "Mushroom Formula" },
  "Addon_FogVial_DenseFogExtract": { ru: "Мощная вытяжка", en: "Potent Extract" },
  "Addon_K26Power_06": { ru: "Гниющие останки", en: "Festering Carrion" },
  "Addon_K26Power_15": { ru: "Ботиночки Матиаса", en: "Matias' Baby Shoes" },
  "Addon_K26Power_19": { ru: "Отрубленные руки", en: "Severed Hands" },
  "Addon_K29_01": { ru: "Златка", en: "Jewel Beetle" },
  "Addon_K29_04": { ru: "Полицейская рация", en: "R.P.D. Shoulder Walkie" },
  "Addon_K29_06": { ru: "Кожаные перчатки", en: "Leather Gloves" },
  "Addon_K29_14": { ru: "Яйцо (золотое)", en: "Egg (Gold)" },
  "Addon_K34_04": { ru: "Коробка «Хороший парень»", en: "Good Guy Box" },
  "Addon_K34_05": { ru: "Перфоратор", en: "Power Drill" },
  "Addon_K35_03": { ru: "Размытое фото", en: "Blurry Photo" },
  "Addon_K35_08": { ru: "Неаккуратный набросок", en: "Sketch Attempt" },
  "Addon_K37_02": { ru: "Рубиновый венец", en: "Ruby Circlet" },
  "Addon_K37_04": { ru: "Снаряжение «Часовая башня»", en: "Clock Tower Gear" },
  "Addon_K39_04": { ru: "Свежий кофе", en: "Fresh Coffee" },
  "Addon_K39_05": { ru: "Разорванная цепь", en: "Broken Chain" },
  "Addon_K39_09": { ru: "Окровавленный носовой платок", en: "Blood-Stained Handkerchief" },
  "Addon_K39_11": { ru: "Зонтик Хинами", en: "Hinami’s Umbrella" },
  "Addon_K39_19": { ru: "Маска Ямори", en: "Yamori’s Mask" },
  "Addon_K42_11": { ru: "Поддельное свидетельство о смерти", en: "Forged Death Certificate" },
  "Addon_K42_13": { ru: "Шейное щупальце", en: "Neck Tendril" },
  "Addon_K43_04": { ru: "Туфля санитарки", en: "Orderly's Shoe" },
  "Addon_K43_10": { ru: "Камень для сауны", en: "Sauna Rock" },
  "Addon_K43_15": { ru: "Кровавый журнал", en: "Bloody Magazine" },
  "Addon_K43_20": { ru: "Радужный лодочный мотор", en: "Iridescent Boat Motor" },
  "Addon_K44_05": { ru: "Электрофакел", en: "Electric Torch" },
  "Addon_K44_13": { ru: "Боевой рог исповедника", en: "Confessor's War Horn" },
  "Addon_K45_01": { ru: "Почерневшее сердце", en: "Blackened Heart" },
  "Addon_K45_02": { ru: "Дурик Джекс", en: "Wacky Jacks" },
  "Addon_K45_03": { ru: "Отбеливатель", en: "Bottle of Bleach" },
  "Addon_K45_05": { ru: "Опаленные крылья", en: "Burnt Wings" },
  "Addon_K45_07": { ru: "Окровавленная пуля", en: "Bloodstained Bullet" },
  "Addon_K45_08": { ru: "Плоть Сиенны", en: "Sienna's Flesh" },
  "Addon_K45_09": { ru: "Новенький трехколесник", en: "Shiny Tricycle" },
  "Addon_K45_10": { ru: "Глаз Виктории", en: "Victoria's Eye" },
  "Addon_K45_11": { ru: "Дохлый опоссум", en: "Dead Opossum" },
  "Addon_K45_12": { ru: "Голова с конфетами", en: "Candy Head Bowl" },
  "Addon_K45_13": { ru: "Телефон Майка", en: "Mike's Phone" },
  "Addon_K45_14": { ru: "Торнтонская соль", en: "Thornton Salt" },
  "Addon_K45_18": { ru: "Череп Джонатана", en: "Jonathan's Skull" },
  "Addon_K45_19": { ru: "Эмили", en: "Emily" },
  "Addon_Key_001": { ru: "Амулет дружбы", en: "Friendship Charm" },
  "Addon_Key_WeddingRing": { ru: "Уникальное обручальное кольцо", en: "Unique Wedding Ring" },
  "ADDON_Lastbreath_AtaxicRespiration": { ru: "Атактическое Дыхание", en: "Ataxic Respiration" },
  "ADDON_LFChainsaw_BeastsMarks": { ru: "Метки Зверя", en: "The Beast's Marks" },
  "ADDON_LFChainsaw_IridescentFlesh": { ru: "Переливчатая плоть", en: "Iridescent Flesh" },
  "Addon_Map_007": { ru: "Заостренная щепка", en: "Sharpened Flint" },
  "Addon_Map_008": { ru: "Потрепанная лента", en: "Battered Tape" },
  "Addon_Medkit_001": { ru: "Повязки", en: "Bandages" },
  "Addon_Medkit_002": { ru: "Гелевые Повязки", en: "Gel Dressings" },
  "Addon_Medkit_004": { ru: "Пластырь-бабочка", en: "Butterfly Tape" },
  "Addon_Medkit_005": { ru: "Губка", en: "Sponge" },
  "Addon_Medkit_006": { ru: "Резиновые Перчатки", en: "Rubber Gloves" },
  "Addon_Medkit_007": { ru: "Кровоостанавливающий Препарат", en: "Styptic Agent" },
  "ADDON_medkit_abdominaldressing": { ru: "Брюшные Повязки", en: "Abdominal Dressing" },
  "ADDON_medkit_gauzeroll": { ru: "Бинты", en: "Gauze Roll" },
  "ADDON_medkit_needleandthread": { ru: "Иголка и Нитка", en: "Needle & Thread" },
  "ADDON_medkit_selfadherentwrap": { ru: "Самоклеющиеся Бинты", en: "Self Adherent Wrap" },
  "ADDON_medkit_surgicalsuture": { ru: "Хирургическая Игла", en: "Surgical Suture" },
  "Addon_PhantomTrap_DriedCicada": { ru: "Сушеная Цикада", en: "Dried Cicada" },
  "Addon_PhantomTrap_RustyShackles": { ru: "Ржавые Кандалы", en: "Rusty Shackles" },
  "Addon_PhantomTrap_SwampOrchidNecklet": { ru: "Ожерелье из Болотной Орхидеи", en: "Swamp Orchid Necklet" },
  "Addon_Rush_CompoundTwentyOne": { ru: "Состав №21", en: "Compound Twenty-One" },
  "Addon_Rush_ShreddedNotes": { ru: "Порванные записи", en: "Shredded Notes" },
  "Addon_Stalker_FragrantTuftOfHair": { ru: "Ароматный Клок Волос", en: "Fragrant Tuft of Hair" },
  "Addon_Stalker_TombstonePiece": { ru: "Кусок Надгробия", en: "Tombstone Piece" },
  "Addon_Toolbox_001": { ru: "Старые Запчасти", en: "Scraps" },
  "Addon_Toolbox_002": { ru: "Катушка Проволоки", en: "Wire Spool" },
  "Addon_Toolbox_003": { ru: "Чистая Тряпка", en: "Clean Rag" },
  "Addon_Toolbox_004": { ru: "Разводной Ключ", en: "Grip Wrench" },
  "Addon_Toolbox_005": { ru: "Ножовка", en: "Hacksaw" },
  "Addon_Toolbox_007": { ru: "Новая Деталь", en: "Brand New Part" },
  "Addon_Toolbox_008": { ru: "Руководство", en: "Instructions" },
  "ADDON_toolbox_cuttingwire": { ru: "Режущая Проволока", en: "Cutting Wire" },
  "ADDON_toolbox_socketswivels": { ru: "Шарнирный Ключ", en: "Socket Swivels" },
  "ADDON_trap_DiamondStone": { ru: "Радужный Камень", en: "Iridescent Stone" },
  "Adrenaline": { ru: "Адреналин", en: "Adrenaline" },
  "Agitation": { ru: "Нетерпимость", en: "Agitation" },
  "Alert": { ru: "Тревога", en: "Alert" },
  "Anniversary2020Offering": { ru: "Зловещий пирог", en: "Ghastly Gateau" },
  "Anniversary2021Offering": { ru: "Жертвенный торт", en: "Sacrificial Cake" },
  "Anniversary2025Offering": { ru: "Кокосово-орный пирог", en: "Coconut Scream Pie" },
  "Anniversary2026Offering": { ru: "Зубастый торт", en: "Toothy Torte" },
  "AnnotatedBlueprint": { ru: "Чертеж с аннотациями", en: "Annotated Blueprint" },
  "AnyMeansNecessary": { ru: "Любыми средствами", en: "Any Means Necessary" },
  "Apl_Level_01": { ru: "Площадь Гринвилла", en: "Greenville Square" },
  "ArdentShrikeWreath": { ru: "Пламенный Венок Сорокопута", en: "Ardent Shrike Wreath" },
  "ArdentTanagerWreath": { ru: "Пламенный Венок Танагры", en: "Ardent Tanager Wreath" },
  "Asy_Chapel": { ru: "Часовня Отца Кэмпбелла", en: "Father Campbell's Chapel" },
  "Autodidact": { ru: "Самоучка", en: "Autodidact" },
  "AzarovKey": { ru: "Ключ Азарова", en: "Azarov's Key" },
  "Babysitter": { ru: "Нянька", en: "Babysitter" },
  "Balanced_Landing": { ru: "Ловкое Приземление", en: "Balanced Landing" },
  "Bamboozle": { ru: "Розыгрыш", en: "Bamboozle" },
  "BBQAndChilli": { ru: "Барбекю и Чили", en: "Barbecue & Chili" },
  "Bear": { ru: "Охотница", en: "The Huntress" },
  "BetterTogether": { ru: "Лучше вместе", en: "Better Together" },
  "Bill": { ru: "Уильям «Билл» Овербек", en: "William \"Bill\" Overbeck" },
  "BlackWard": { ru: "Черный Защитник", en: "Black Ward" },
  "BloodHound": { ru: "Ищейка", en: "Bloodhound" },
  "BloodiedBlueprint": { ru: "Окровавленный чертеж", en: "Bloodied Blueprint" },
  "BloodPact": { ru: "Кровавый договор", en: "Blood Pact" },
  "BloodWarden": { ru: "Кровавый Смотритель", en: "Blood Warden" },
  "BloodyPartyStreamers": { ru: "Окровавленные Праздничные Гирлянды", en: "Bloody Party Streamers" },
  "Bob": { ru: "Призрак", en: "The Wraith" },
  "BogLaurelSachet": { ru: "Мешочек с Вереском", en: "Bog Laurel Sachet" },
  "BoilOver": { ru: "Через Край", en: "Boil Over" },
  "Bond": { ru: "Связь", en: "Bond" },
  "BoonDestroyer": { ru: "Разбитые надежды", en: "Shattered Hope" },
  "BorrowedTime": { ru: "Одолженное время", en: "Borrowed Time" },
  "Botany_Knowledge": { ru: "Познания в Ботанике", en: "Botany Knowledge" },
  "BoundEnvelope": { ru: "Перевязанный Конверт", en: "Bound Envelope" },
  "Breakdown": { ru: "Поломка", en: "Breakdown" },
  "Breakout": { ru: "Форсаж", en: "Breakout" },
  "Brl_Temple": { ru: "Храм очищения", en: "The Temple of Purgation" },
  "Brutal_Strength": { ru: "Зверская Сила", en: "Brutal Strength" },
  "BrutalKiller": { ru: "ЖЕСТОКИЙ УБИЙЦА", en: "BRUTAL KILLER" },
  "BuckleUp": { ru: "Пристегнись", en: "Buckle Up" },
  "BuiltToLast": { ru: "Строим на века", en: "Built to Last" },
  "Calm_Spirit": { ru: "Спокойствие духа", en: "Calm Spirit" },
  "Camaraderie": { ru: "Товарищество", en: "Camaraderie" },
  "Cannibal": { ru: "Каннибал", en: "The Cannibal" },
  "Chuckles": { ru: "Охотник", en: "The Trapper" },
  "Claudette": { ru: "Клодетт Морель", en: "Claudette Morel" },
  "CorruptIntervention": { ru: "Вмешательство скверны", en: "Corrupt Intervention" },
  "CrispleafAmaranthSachet": { ru: "Мешочек с сухими листьями Ширицы", en: "Crispleaf Amaranth Sachet" },
  "CruelConfinement": { ru: "Жестокая изоляция", en: "Cruel Limits" },
  "Dance_with_me": { ru: "Потанцуй Со Мной", en: "Dance With Me" },
  "Dark_Sense": { ru: "Темное Чувство", en: "Dark Sense" },
  "DarkDevotion": { ru: "Темная преданность", en: "Dark Devotion" },
  "DeadHard": { ru: "Крепкий Орешек", en: "Dead Hard" },
  "DeadMansSwitch": { ru: "Аварийная кнопка", en: "Dead Man’s Switch" },
  "Deathbound": { ru: "Смертельные узы", en: "Deathbound" },
  "DecisiveStrike": { ru: "DecisiveStrike", en: "DecisiveStrike" },
  "Deerstalker": { ru: "Охотник на Оленей", en: "Deerstalker" },
  "Deja_Vu": { ru: "Дежавю", en: "Deja Vu" },
  "Deliverance": { ru: "Освобождение", en: "Deliverance" },
  "DesperateMeasures": { ru: "Отчаянные меры", en: "Desperate Measures" },
  "DetectivesHunch": { ru: "Детективное Чутье", en: "Detective's Hunch" },
  "DevoutSpottedowlWreath": { ru: "Молитвенный Венок Пятнистой Совы", en: "Devout Spotted Owl Wreath" },
  "Discordance": { ru: "Разлад", en: "Discordance" },
  "Distortion": { ru: "Искажение", en: "Distortion" },
  "Distressing": { ru: "Сеющий Страх", en: "Distressing" },
  "Diversion": { ru: "Диверсия", en: "Diversion" },
  "DragonsGrip": { ru: "Драконья хватка", en: "Dragon’s Grip" },
  "Dwight": { ru: "Дуайт Фэйрфилд", en: "Dwight Fairfield" },
  "Dying_Light": { ru: "Dying_Light", en: "Dying_Light" },
  "EbonyMementoMori": { ru: "Эбеновое Memento Mori", en: "Ebony Memento Mori" },
  "Ecl_Level_WestSide": { ru: "Западное крыло полицейского участка Раккун-Сити", en: "Raccoon City Police Station West Wing" },
  "Emblem_Killer_Chaser": { ru: "ПРЕСЛЕДОВАТЕЛЬ", en: "CHASER" },
  "Emblem_Killer_Devout": { ru: "ИСТОВЫЙ", en: "DEVOUT" },
  "Emblem_Killer_Gatekeeper": { ru: "ХРАНИТЕЛЬ ВРАТ", en: "GATEKEEPER" },
  "Emblem_Killer_Malicious": { ru: "ЗЛОБНЫЙ", en: "MALICIOUS" },
  "Emblem_Survivor_Benevolent": { ru: "ДОБРОЖЕЛАТЕЛЬНЫЙ", en: "BENEVOLENT" },
  "Emblem_Survivor_Evader": { ru: "БЕГЛЕЦ", en: "EVADER" },
  "Emblem_Survivor_Lightbringer": { ru: "СВЕТОЧ", en: "LIGHTBRINGER" },
  "Emblem_Survivor_Unbroken": { ru: "НЕСЛОМЛЕННЫЙ", en: "UNBROKEN" },
  "Empathy": { ru: "Сострадание", en: "Empathy" },
  "Enduring": { ru: "Стойкий", en: "Enduring" },
  "EntityDispleased": { ru: "СУЩНОСТЬ ПРОГОЛОДАЛАСЬ...", en: "THE ENTITY HUNGERS..." },
  "EscapeCake": { ru: "Торт «Побег!»", en: "Escape! Cake" },
  "Feng": { ru: "Фенг Мин", en: "Feng Min" },
  "FireUp": { ru: "Яркое Пламя", en: "Fire Up" },
  "Fixated": { ru: "Фиксация", en: "Fixated" },
  "FlipFlop": { ru: "Раскачка", en: "Flip-Flop" },
  "ForThePeople": { ru: "Ради людей", en: "For the People" },
  "FragrantBogLaurel": { ru: "Душистый Вереск", en: "Fragrant Bog Laurel" },
  "FragrantPrimroseBlossom": { ru: "Душистый Цветок Примулы", en: "Fragrant Primrose Blossom" },
  "FragrantSweetWilliam": { ru: "Душистый Цветок Гвоздики", en: "Fragrant Sweet William" },
  "FranklinsLoss": { ru: "Гибель Франклина", en: "Franklin's Demise" },
  "FreshBogLaurel": { ru: "Свежий Вереск", en: "Fresh Bog Laurel" },
  "FreshCrispleafAmaranth": { ru: "Свежая Ширица", en: "Fresh Crispleaf Amaranth" },
  "FreshPrimroseBlossom": { ru: "Свежий Цветок Примулы", en: "Fresh Primrose Blossom" },
  "FreshSweetWilliam": { ru: "Свежая Гвоздика", en: "Fresh Sweet William" },
  "Frm_Farmhouse": { ru: "Дом Томпсонов", en: "The Thompson House" },
  "Frm_Silo": { ru: "Ручей Страданий", en: "Torment Creek" },
  "FurtiveChase": { ru: "Скрытная погоня", en: "Furtive Chase" },
  "GeneratorOvercharge": { ru: "Перегрузка", en: "Overcharge" },
  "Glo_Level_01": { ru: "Шахта у озера Ормонд", en: "Ormond Lake Mine" },
  "Gunslinger": { ru: "Стрелок", en: "The Deathslinger" },
  "HazyReagent": { ru: "Туманный Реагент", en: "Hazy Reagent" },
  "HeadOn": { ru: "Напролом", en: "Head On" },
  "Hex_Devour_Hope": { ru: "Порча: Пожирание Надежды", en: "Hex: Devour Hope" },
  "Hex_HauntedGround": { ru: "Порча: Проклятая Земля", en: "Hex: Haunted Ground" },
  "Hex_Ruin": { ru: "Порча: Погибель", en: "Hex: Ruin" },
  "Hex_Thrill_Of_The_Hunt": { ru: "Порча: Охотничий Азарт", en: "Hex: Thrill of the Hunt" },
  "HexBloodFavor": { ru: "Порча: Благоволение крови", en: "Hex: Blood Favor" },
  "HexUndying": { ru: "Порча: Не-смерть", en: "Hex: Undying" },
  "HillBilly": { ru: "Деревенщина", en: "The Hillbilly" },
  "HollowShell": { ru: "Пустая Оболочка", en: "Hollow Shell" },
  "Hope": { ru: "Надежда", en: "Hope" },
  "ImAllEars": { ru: "Чуткий слух", en: "I'm All Ears" },
  "Ind_Forest": { ru: "Лесная Опушка", en: "Shelter Woods" },
  "InfectiousFright": { ru: "Заразительный ужас", en: "Infectious Fright" },
  "InnerStrength": { ru: "Внутренняя сила", en: "Inner Strength" },
  "Insidious": { ru: "Коварство", en: "Insidious" },
  "InTheDark": { ru: "Нокаут", en: "Knock Out" },
  "Iron_Grasp": { ru: "Мертвая Хватка", en: "Iron Grasp" },
  "Iron_Will": { ru: "Железная Воля", en: "Iron Will" },
  "Ironmaiden": { ru: "Железная дева", en: "Iron Maiden" },
  "Item_Camper_AlexsToolbox": { ru: "Инструменты Алекса", en: "Alex's Toolbox" },
  "Item_Camper_BeigeMap": { ru: "Небрежная карта", en: "Scribbled Map" },
  "Item_Camper_BrokenKey": { ru: "Сломанный Ключ", en: "Broken Key" },
  "Item_Camper_CommodiousToolbox": { ru: "Вместительный Ящик с Инструментами", en: "Commodious Toolbox" },
  "Item_Camper_DullKey": { ru: "Потертый Ключ", en: "Dull Key" },
  "Item_Camper_EngineerToolbox": { ru: "Инструменты Инженера", en: "Engineer's Toolbox" },
  "Item_Camper_Flashlight": { ru: "Фонарик", en: "Flashlight" },
  "Item_Camper_Flashlight_Anniversary2022": { ru: "Маскарадный фонарик", en: "Masquerade Flashlight" },
  "Item_Camper_Flashlight_Anniversary2026": { ru: "Банкетный фонарик", en: "Banquet Flashlight" },
  "Item_Camper_Flashlight02": { ru: "Спортивный Фонарик", en: "Sport Flashlight" },
  "Item_Camper_Flashlight03": { ru: "Тяжелый Фонарь", en: "Utility Flashlight" },
  "Item_Camper_Flashlight04": { ru: "Блуждающий Огонек", en: "Will O' Wisp" },
  "Item_Camper_Key": { ru: "Ключ Скелета", en: "Skeleton Key" },
  "Item_Camper_MechanicsToolbox": { ru: "Инструменты Механика", en: "Mechanic's Toolbox" },
  "Item_Camper_MedKit": { ru: "Походная Аптечка", en: "Camping Aid Kit" },
  "Item_Camper_Medkit_Anniversary2020": { ru: "Аптечка годовщины", en: "Anniversary Med-kit" },
  "Item_Camper_Medkit_Anniversary2022": { ru: "Маскарадная аптечка", en: "Masquerade Med-Kit" },
  "Item_Camper_Medkit_Anniversary2026": { ru: "Банкетная аптечка", en: "Banquet Med-Kit" },
  "Item_Camper_MedKit02": { ru: "Аптечка", en: "First Aid Kit" },
  "Item_Camper_MedKit03": { ru: "Аптечка первой помощи", en: "Emergency Med-kit" },
  "Item_Camper_MedKit04": { ru: "Аптечка лесничего", en: "Ranger Med-kit" },
  "Item_Camper_Medkit05": { ru: "Ланчбокс Всех Святых", en: "All Hallows' Eve Lunchbox" },
  "Item_Camper_RainbowMap": { ru: "Карта с подписями", en: "Annotated Map" },
  "Item_Camper_Toolbox": { ru: "Ящик с Инструментами", en: "Toolbox" },
  "Item_Camper_Toolbox_Anniversary2022": { ru: "Маскарадный ящик с инструментами", en: "Masquerade Toolbox" },
  "Item_Camper_Toolbox_Anniversary2026": { ru: "Банкетный ящик с инструментами", en: "Banquet Toolbox" },
  "Item_Camper_WornoutToolbox": { ru: "Изношенные Инструменты", en: "Worn-out Tools" },
  "Item_K43Power": { ru: "Вездесущее зло", en: "Omnipresent Evil" },
  "Item_K44Power": { ru: "Воля богов", en: "Will of the Gods" },
  "Item_K45Power": { ru: "Мешок с игрушками", en: "Bag of Toys" },
  "Item_Slasher_Beartrap": { ru: "Медвежий Капкан", en: "Bear Trap" },
  "Item_Slasher_Blinker": { ru: "Последний вздох Спенсера", en: "Spencer's Last Breath" },
  "Item_Slasher_Chainsaw": { ru: "Бензопила", en: "Chainsaw" },
  "Item_Slasher_CloakBell": { ru: "Плачущий Колокол", en: "Wailing Bell" },
  "Item_Slasher_HarpoonRifle": { ru: "Искупитель", en: "The Redeemer" },
  "Item_Slasher_K21Power": { ru: "Моровая скверна", en: "Blighted Corruption" },
  "Item_Slasher_K26Power": { ru: "Терзающие птицы", en: "Birds of Torment" },
  "Item_Slasher_K29Power": { ru: "Заразный порыв", en: "Virulent Bound" },
  "Item_Slasher_K34Power": { ru: "Игры кончились", en: "Playtime's Over" },
  "Item_Slasher_K35Power": { ru: "UVX", en: "UVX" },
  "Item_Slasher_K37Power": { ru: "Облики вампира", en: "Vampiric Shift" },
  "Item_Slasher_K39Power": { ru: "Одноглазый ужас", en: "One-Eyed Terror" },
  "Item_Slasher_K42Power": { ru: "Подопытный 001", en: "Test Subject #001" },
  "Item_Slasher_LFChainsaw": { ru: "Бензопила Буббы", en: "Bubba's Chainsaw" },
  "Item_Slasher_PhantomTrap": { ru: "Почерневший Проводник", en: "Blackened Catalyst" },
  "Item_Slasher_Stalker": { ru: "Чистое Зло", en: "Evil Within" },
  "Item_Survivor_MakeshiftFogVial": { ru: "Флакон подмастерья с Туманом", en: "Apprentice's Fog Vial" },
  "Jake": { ru: "Джейк Парк", en: "Jake Park" },
  "Jane": { ru: "Джейн Ромеро", en: "Jane Romero" },
  "JapaneseCountrySide": { ru: "Фамильный Гребень Ямаока", en: "Yamaoka Family Crest" },
  "Jeff": { ru: "Джефф Йохансен", en: "Jeff Johansen" },
  "Jnk_GasStation": { ru: "Гэс Хевен", en: "Gas Heaven" },
  "K20": { ru: "Палач", en: "The Executioner" },
  "K21": { ru: "Мор", en: "The Blight" },
  "K22": { ru: "Близнецы", en: "The Twins" },
  "K22P01": { ru: "Скопидом", en: "Hoarder" },
  "K22P02": { ru: "Притеснение", en: "Oppression" },
  "K22P03": { ru: "Добивание", en: "Coup de Grâce" },
  "K23": { ru: "Трюкач", en: "The Trickster" },
  "K23P01": { ru: "Фанатение", en: "Starstruck" },
  "K23P03": { ru: "Выхода нет", en: "No Way Out" },
  "K24P01": { ru: "Преследователь-убийца", en: "Lethal Pursuer" },
  "K24P03": { ru: "Подрыв", en: "Eruption" },
  "K25P01": { ru: "Все средства хороши", en: "No Holds Barred" },
  "K25P02": { ru: "Порча: Шут судьбы", en: "Hex: Fortune’s Fool" },
  "K25P03": { ru: "Секущий крюк: Сочащиеся раны", en: "Scourge Hook: Weeping Wounds" },
  "K26": { ru: "Художница", en: "The Artist" },
  "K26P01": { ru: "Мрачные объятья", en: "Grim Embrace" },
  "K26P02": { ru: "Секущий крюк: Резонанс боли", en: "Scourge Hook: Pain Resonance" },
  "K26P03": { ru: "Порча: Пентименто", en: "Hex: Pentimento" },
  "K27P01": { ru: "Секущий крюк «Пучина ярости»", en: "Scourge Hook: Floods of Rage" },
  "K27P03": { ru: "Безжалостный шторм", en: "Merciless Storm" },
  "K28": { ru: "Грязь", en: "The Dredge" },
  "K28P02": { ru: "Явление мрака", en: "Darkness Revealed" },
  "K28P03": { ru: "Тлетворное касание", en: "Septic Touch" },
  "K29": { ru: "Кукловод", en: "The Mastermind" },
  "K29P01": { ru: "Лучшая анатомия", en: "Superior Anatomy" },
  "K30": { ru: "Рыцарь", en: "The Knight" },
  "K30P01": { ru: "Им не укрыться", en: "Nowhere to Hide" },
  "K30P02": { ru: "Порча: Лик мрака", en: "Hex: Face the Darkness" },
  "K30P03": { ru: "Свирепая гордыня", en: "Hubris" },
  "K31P02": { ru: "БАЦ!", en: "THWACK!" },
  "K31P03": { ru: "Рычаг влияния", en: "Leverage" },
  "K32P01": { ru: "Генетические ограничения", en: "Genetic Limits" },
  "K32P02": { ru: "Вынужденная нерешительность", en: "Forced Hesitation" },
  "K32P03": { ru: "Машинное обучение", en: "Machine Learning" },
  "K33P01": { ru: "Совершенное оружие", en: "Ultimate Weapon" },
  "K33P02": { ru: "Быстрая жестокость", en: "Rapid Brutality" },
  "K33P03": { ru: "Инстинкт чужого", en: "Alien Instinct" },
  "K34": { ru: "Хороший Парень", en: "The Good Guy" },
  "K34P02": { ru: "Узость мышления", en: "One-Track Mind" },
  "K34P03": { ru: "Набирая обороты", en: "Gaining Steam" },
  "K35": { ru: "Неведомое", en: "The Unknown" },
  "K35P02": { ru: "Непредвиденное", en: "Unforeseen" },
  "K35P03": { ru: "Незавершенное", en: "Undone" },
  "K36P01": { ru: "Связь с плетением", en: "Weave Attunement" },
  "K36P02": { ru: "Безжизненное касание", en: "Languid Touch" },
  "K37": { ru: "Темный Властелин", en: "The Dark Lord" },
  "K37P01": { ru: "Порча: Горькая участь", en: "Hex: Wretched Fate" },
  "K37P03": { ru: "Владычество", en: "Dominance" },
  "K38P01": { ru: "Оглушительный гром", en: "All-Shaking Thunder" },
  "K39": { ru: "Гуль", en: "The Ghoul" },
  "K39P01": { ru: "Порча: Только отчаяние", en: "Hex: Nothing But Misery" },
  "K39P02": { ru: "Переплетенные навсегда", en: "Forever Entwined" },
  "K39P03": { ru: "Все несвободны", en: "None Are Free" },
  "K40P02": { ru: "Фантомный страх", en: "Phantom Fear" },
  "K41P01": { ru: "Голод", en: "Ravenous" },
  "K41P03": { ru: "Порча: Предвестие рока", en: "Hex: Overture of Doom" },
  "K42": { ru: "Первый", en: "The First" },
  "K42P01": { ru: "Перевести часы назад", en: "Turn Back The Clock" },
  "K42P02": { ru: "Секретный проект", en: "Secret Project" },
  "K42P03": { ru: "Порча: Разум улья", en: "Hex: Hive Mind" },
  "K43": { ru: "Слэшер", en: "The Slasher" },
  "K43P02": { ru: "Безмолвная тень", en: "Silent Shadow" },
  "K44": { ru: "Правосудие", en: "The Judgment" },
  "K44P01": { ru: "Небесный свидетель", en: "Celestial Witness" },
  "K44P02": { ru: "Порча: В твоей власти", en: "Hex: Under Your Thumb" },
  "K44P03": { ru: "Опустошение", en: "Lay Waste" },
  "K45": { ru: "Ужасающий", en: "The Terrifier" },
  "K45P01": { ru: "Смешливый шут", en: "Laughingstock" },
  "K45P03": { ru: "Смешные дела", en: "Funny Business" },
  "Kate": { ru: "Кейт Денсон", en: "Kate Denson" },
  "Killer07": { ru: "Доктор", en: "The Doctor" },
  "Kindred": { ru: "Кровные Узы", en: "Kindred" },
  "Leader": { ru: "Лидер", en: "Leader" },
  "LeftBehind": { ru: "Оставленный Позади", en: "Left Behind" },
  "Legion": { ru: "Легион", en: "The Legion" },
  "Lightborn": { ru: "Детище Света", en: "Lightborn" },
  "Lightweight": { ru: "Легковес", en: "Lightweight" },
  "Lithe": { ru: "Гибкость", en: "Lithe" },
  "LM_Liminal": { ru: "Торговый центр Хартшорн", en: "Hartshorne Mall" },
  "LuckyBreak": { ru: "Везение", en: "Lucky Break" },
  "MadGrit": { ru: "Безумное упорство", en: "Mad Grit" },
  "MakeYourChoice": { ru: "Выбор За Тобой", en: "Make your Choice" },
  "MapShowcase": { ru: "MapShowcase", en: "MapShowcase" },
  "Meg": { ru: "Мэг Томас", en: "Meg Thomas" },
  "MercilessKiller": { ru: "БЕЗЖАЛОСТНЫЙ УБИЙЦА", en: "MERCILESS KILLER" },
  "Mindbreaker": { ru: "Разрушитель разума", en: "Mindbreaker" },
  "MonitorAndAbuse": { ru: "Слежка и Наказание", en: "Monitor & Abuse" },
  "Monstrous_Shrine": { ru: "Секущий крюк: Чудовищный храм", en: "Scourge Hook: Monstrous Shrine" },
  "Mtr_Level_1": { ru: "Сад Счастья", en: "Garden of Joy" },
  "Nancy": { ru: "Нэнси Уиллер", en: "Nancy Wheeler" },
  "Nea": { ru: "Нея Карлссон", en: "Nea Karlsson" },
  "Nemesis": { ru: "Возмездие", en: "Nemesis" },
  "No_One_Escapes_Death": { ru: "Порча: Никому не скрыться от Смерти", en: "Hex: No One Escapes Death" },
  "No_One_Left_Behind": { ru: "Никто Не Остался Позади", en: "No One Left Behind" },
  "NoMither": { ru: "Без Сожаления", en: "No Mither" },
  "Nurse": { ru: "Медсестра", en: "The Nurse" },
  "NurseCalling": { ru: "Зов Медсестры", en: "A Nurse's Calling" },
  "ObjectOfObsession": { ru: "ObjectOfObsession", en: "ObjectOfObsession" },
  "OffTheRecord": { ru: "Без огласки", en: "Off the Record" },
  "Online": { ru: "Online", en: "Online" },
  "Open_Handed": { ru: "Игра в Открытую", en: "Open-Handed" },
  "OverwhelmingPresence": { ru: "Невыносимое Присутствие", en: "Overwhelming Presence" },
  "PetrifiedOak": { ru: "Окаменевший дуб", en: "Petrified Oak" },
  "Pharmacy": { ru: "Аптекарь", en: "Pharmacy" },
  "Play_With_Your_Food": { ru: "Play_With_Your_Food", en: "Play_With_Your_Food" },
  "Plunderers_Instinct": { ru: "Мародерское Чутье", en: "Plunderer's Instinct" },
  "Poised": { ru: "Равновесие", en: "Poised" },
  "pop_goes_the_weasel": { ru: "Чертик Из Табакерки", en: "Pop Goes the Weasel" },
  "Predator": { ru: "Хищник", en: "Predator" },
  "Premonition": { ru: "Предчувствие", en: "Premonition" },
  "PrimroseBlossomSachet": { ru: "Мешочек с цветками Примулы", en: "Primrose Blossom Sachet" },
  "Prove_Thyself": { ru: "Прояви себя", en: "Prove Thyself" },
  "PutridOak": { ru: "Разложившийся Дуб", en: "Putrid Oak" },
  "Qtm_Level_01": { ru: "Разрушенная площадь", en: "The Shattered Square" },
  "Qtm_Level_02": { ru: "Забытые руины", en: "Forgotten Ruins" },
  "Qui_Level_01": { ru: "Морок Трюкача", en: "Trickster's Delusion" },
  "QuickQuiet": { ru: "Быстрый и Тихий", en: "Quick & Quiet" },
  "Rancor": { ru: "Ненависть", en: "Rancor" },
  "RavenWreath": { ru: "Венок Ворона", en: "Raven Wreath" },
  "RememberMe": { ru: "Помни Меня", en: "Remember Me" },
  "RepressedAlliance": { ru: "Скрытый союз", en: "Repressed Alliance" },
  "Resilience": { ru: "Устойчивость", en: "Resilience" },
  "RuthlessKiller": { ru: "БЕСПОЩАДНЫЙ УБИЙЦА", en: "RUTHLESS KILLER" },
  "S22": { ru: "Шерил Мейсон", en: "Cheryl Mason" },
  "S23": { ru: "Феликс Рихтер", en: "Felix Richter" },
  "S24": { ru: "Элоди Ракото", en: "Élodie Rakoto" },
  "S24P01": { ru: "Изучение", en: "Appraisal" },
  "S24P02": { ru: "Уловка", en: "Deception" },
  "S24P03": { ru: "Отчаянная борьба", en: "Power Struggle" },
  "S25": { ru: "Ли Юнчин", en: "Lee Yun-jin" },
  "S25P01": { ru: "За чужой счет", en: "Fast Track" },
  "S25P02": { ru: "Ударный забег", en: "Smash Hit" },
  "S25P03": { ru: "Самосохранение", en: "Self-Preservation" },
  "S26": { ru: "Джилл Валентайн", en: "Jill Valentine" },
  "S26P01": { ru: "Противодействие", en: "Counterforce" },
  "S26P02": { ru: "Поправка", en: "Resurgence" },
  "S26P03": { ru: "Фугасная мина", en: "Blast Mine" },
  "S27": { ru: "Леон С. Кеннеди", en: "Leon S. Kennedy" },
  "S27P01": { ru: "Стиснув зубы", en: "Bite the Bullet" },
  "S27P02": { ru: "Световая граната", en: "Flashbang" },
  "S28": { ru: "Микаэла Рид", en: "Mikaela Reid" },
  "S28P01": { ru: "Ясновидение", en: "Clairvoyance" },
  "S28P02": { ru: "Дар: Круг исцеления", en: "Boon: Circle of Healing" },
  "S28P03": { ru: "Дар: Уход в тень", en: "Boon: Shadow Step" },
  "S29": { ru: "Хонас Васкес", en: "Jonah Vasquez" },
  "S29P01": { ru: "Преодоление", en: "Overcome" },
  "S29P02": { ru: "Корректировка", en: "Corrective Action" },
  "S29P03": { ru: "Дар: Экспонента", en: "Boon: Exponential" },
  "S30P01": { ru: "Родительская забота", en: "Parental Guidance" },
  "S30P02": { ru: "Эмпатическая связь", en: "Empathic Connection" },
  "S30P03": { ru: "Дар: Теория мрака", en: "Boon: Dark Theory" },
  "S31": { ru: "Хэдди Каур", en: "Haddie Kaur" },
  "S31P02": { ru: "Остаточное проявление", en: "Residual Manifest" },
  "S31P03": { ru: "Усердие", en: "Overzealous" },
  "S32": { ru: "Ада Вонг", en: "Ada Wong" },
  "S32P01": { ru: "Жучок", en: "Wiretap" },
  "S32P02": { ru: "Поспешное лечение", en: "Reactive Healing" },
  "S32P03": { ru: "Ниже травы", en: "Low Profile" },
  "S33": { ru: "Ребекка Чемберс", en: "Rebecca Chambers" },
  "S33P01": { ru: "Как новенький", en: "Better Than New" },
  "S33P02": { ru: "Ободрение", en: "Reassurance" },
  "S33P03": { ru: "Полная сосредоточенность", en: "Hyperfocus" },
  "S34": { ru: "Витторио Тоскано", en: "Vittorio Toscano" },
  "S34P01": { ru: "Потенциальная энергия", en: "Potential Energy" },
  "S34P02": { ru: "Умудренный туманом", en: "Fogwise" },
  "S34P03": { ru: "Быстрый гамбит", en: "Quick Gambit" },
  "S35": { ru: "Талита Лира", en: "Thalita Lyra" },
  "S35P01": { ru: "На волю", en: "Cut Loose" },
  "S35P02": { ru: "Дружеское состязание", en: "Friendly Competition" },
  "S35P03": { ru: "Командная работа: быстрая пара", en: "Teamwork: Power of Two" },
  "S36": { ru: "Ренато Лира", en: "Renato Lyra" },
  "S36P01": { ru: "Запасной игрок", en: "Background Player" },
  "S36P02": { ru: "Выше головы", en: "Blood Rush" },
  "S36P03": { ru: "Командная работа: общая скрытность", en: "Teamwork: Collective Stealth" },
  "S37": { ru: "Габриэль Сома", en: "Gabriel Soma" },
  "S37P01": { ru: "Ремонтник", en: "Troubleshooter" },
  "S37P02": { ru: "Призвание", en: "Made for This" },
  "S37P03": { ru: "Утилизатор", en: "Scavenger" },
  "S38": { ru: "Николас Кейдж", en: "Nicolas Cage" },
  "S38P01": { ru: "Драматургия", en: "Dramaturgy" },
  "S38P02": { ru: "Партнер по сцене", en: "Scene Partner" },
  "S38P03": { ru: "Вот это поворот", en: "Plot Twist" },
  "S39P01": { ru: "Счастливая звезда", en: "Lucky Star" },
  "S39P02": { ru: "Химическая ловушка", en: "Chemical Trap" },
  "S39P03": { ru: "Легкоступ", en: "Light-footed" },
  "S40P01": { ru: "Воин Света", en: "Champion of Light" },
  "S40P02": { ru: "Дар: Освещение", en: "Boon: Illumination" },
  "S40P03": { ru: "Дедлайн", en: "Deadline" },
  "S41": { ru: "Сейбл Уорд", en: "Sable Ward" },
  "S41P01": { ru: "Чары: Пауки-прядильщики", en: "Invocation: Weaving Spiders" },
  "S41P02": { ru: "Сила во мраке", en: "Strength in Shadows" },
  "S41P03": { ru: "Дерзость", en: "Wicked" },
  "S42P01": { ru: "Зеркальная иллюзия", en: "Mirrored Illusion" },
  "S42P02": { ru: "Вдохновение барда", en: "Bardic Inspiration" },
  "S42P03": { ru: "Замри и увидишь", en: "Still Sight" },
  "S43": { ru: "Лара Крофт", en: "Lara Croft" },
  "S43P01": { ru: "Сноровка", en: "Finesse" },
  "S43P02": { ru: "Закалка", en: "Hardened" },
  "S43P03": { ru: "Специалист", en: "Specialist" },
  "S44": { ru: "Тревор Бельмонт", en: "Trevor Belmont" },
  "S44P01": { ru: "Глаза Бельмонта", en: "Eyes of Belmont" },
  "S44P02": { ru: "Ликование", en: "Exultation" },
  "S44P03": { ru: "Момент славы", en: "Moment of Glory" },
  "S45": { ru: "Тори Кейн", en: "Taurie Cain" },
  "S45P01": { ru: "Чары «Предательские вороны»", en: "Invocation: Treacherous Crows" },
  "S45P02": { ru: "С чистого листа", en: "Clean Break" },
  "S46P01": { ru: "Не навреди", en: "Do No Harm" },
  "S46P02": { ru: "Врачебный долг", en: "Duty of Care" },
  "S46P03": { ru: "Быстрое реагирование", en: "Rapid Response" },
  "S47": { ru: "Рик Граймс", en: "Rick Grimes" },
  "S47P01": { ru: "Апокалиптическая смекалка", en: "Apocalyptic Ingenuity" },
  "S47P03": { ru: "Командная работа: Собраться с силами", en: "Teamwork: Toughen Up" },
  "S48": { ru: "Мишон Граймс", en: "Michonne Grimes" },
  "S48P01": { ru: "Убежденность", en: "Conviction" },
  "S48P02": { ru: "Последний рубеж", en: "Last Stand" },
  "S48P03": { ru: "Командная работа: Скромная победа", en: "Teamwork: Throw Down" },
  "S49": { ru: "Ви Бунясак", en: "Vee Boonyasak" },
  "S49P01": { ru: "Жизнь в дороге", en: "Road Life" },
  "S49P02": { ru: "РАЗ, ДВА, ТРИ, ЧЕТЫРЕ!", en: "ONE-TWO-THREE-FOUR!" },
  "S49P03": { ru: "Записки о призраке", en: "Ghost Notes" },
  "S50P01": { ru: "Бада-бада-бум", en: "Bada Bada Boom" },
  "S50P02": { ru: "Изменение плана", en: "Change of Plan" },
  "S50P03": { ru: "Командная работа: полная схема", en: "Teamwork: Full Circuit" },
  "S51": { ru: "Одиннадцать", en: "Eleven" },
  "S51P01": { ru: "Восприятие экстрасенса", en: "Extrasensory Perception" },
  "S51P02": { ru: "Мы тебя видим", en: "We See You" },
  "S52": { ru: "Квон Тхэён", en: "Kwon Tae-young" },
  "S52P01": { ru: "Состояние потока", en: "Flow State" },
  "S52P02": { ru: "Место для нас", en: "A Place For Us" },
  "S52P03": { ru: "На пять шагов впереди", en: "Five Moves Ahead" },
  "S53": { ru: "Шейн Уиигваас", en: "Shane Wiigwaas" },
  "S53P01": { ru: "Полный газ!", en: "Wide Open Throttle" },
  "S53P02": { ru: "Оказание помощи", en: "Lend a Hand" },
  "S53P03": { ru: "Перекрестный допрос", en: "Cross-Examination" },
  "S54": { ru: "Аврора Стардоттир", en: "Aurora Stardotter" },
  "S54P01": { ru: "Плоды трудов", en: "Fruits of Your Labor" },
  "S54P03": { ru: "Дар: Непоколебимость", en: "Boon: Steadfast" },
  "S55": { ru: "Сиенна Шоу", en: "Sienna Shaw" },
  "S55P01": { ru: "Ярость валькирии", en: "Valkyrie's Rage" },
  "S55P02": { ru: "Общая травма", en: "Shared Trauma" },
  "S55P03": { ru: "Лучший подарок на свете", en: "Best Gift Ever" },
  "Saboteur": { ru: "Крушитель", en: "Saboteur" },
  "Save_The_Best_For_Last": { ru: "Пусть ждут", en: "Keep Them Waiting" },
  "SealedEnvelope": { ru: "Запечатанный Конверт", en: "Sealed Envelope" },
  "SecondWind": { ru: "Второе дыхание", en: "Second Wind" },
  "Self_Care": { ru: "Сам себе доктор", en: "Self-Care" },
  "SelfSufficient": { ru: "Несокрушимый", en: "Unbreakable" },
  "Shape": { ru: "Тень", en: "The Shape" },
  "ShinyCoin": { ru: "Блестящая Монета", en: "Shiny Coin" },
  "ShrikeWreath": { ru: "Венок Сорокопута", en: "Shrike Wreath" },
  "ShroudofBinding": { ru: "Пелена Разлуки", en: "Shroud of Separation" },
  "ShroudofUnion": { ru: "Пелена Союза", en: "Shroud of Union" },
  "Slippery_Meat": { ru: "Скользкое Мясо", en: "Slippery Meat" },
  "Sloppy_Butcher": { ru: "Небрежный Мясник", en: "Sloppy Butcher" },
  "Small_Game": { ru: "Мелкая Дичь", en: "Small Game" },
  "Smoke": { ru: "Дэвид Кинг", en: "David King" },
  "SoleSurvivor": { ru: "До последнего", en: "Down to the Last" },
  "Solidarity": { ru: "Солидарность", en: "Solidarity" },
  "SoulGuard": { ru: "Оберег души", en: "Soul Guard" },
  "Spies_From_The_Shadows": { ru: "Сумеречные шпионы", en: "Spies from the Shadows" },
  "Spine_Chill": { ru: "Мурашки по Спине", en: "Spine Chill" },
  "Spirit": { ru: "Дух", en: "The Spirit" },
  "Sprint_Burst": { ru: "Спринтер", en: "Sprint Burst" },
  "StakeOut": { ru: "Выслеживание Подозреваемого", en: "Stake Out" },
  "Steve": { ru: "Стив Харрингтон", en: "Steve Harrington" },
  "Streetwise": { ru: "Уроки улиц", en: "Streetwise" },
  "Stridor": { ru: "Стридор", en: "Stridor" },
  "Surge": { ru: "Выброс", en: "Surge" },
  "Surveillance": { ru: "Наблюдение", en: "Surveillance" },
  "SurvivorPudding": { ru: "Пудинг из Выживших", en: "Survivor Pudding" },
  "SweetWilliamSachet": { ru: "Мешочек с Гвоздикой", en: "Sweet William Sachet" },
  "Swp_PaleRose": { ru: "Бледная Роза", en: "The Pale Rose" },
  "TanagerWreath": { ru: "Венок Танагры", en: "Tanager Wreath" },
  "Technician": { ru: "Техник", en: "Technician" },
  "Tenacity": { ru: "Выдержка", en: "Tenacity" },
  "Thanatophobia": { ru: "Танатофобия", en: "Thanatophobia" },
  "TheMettleOfMan": { ru: "Проверка на прочность", en: "Mettle of Man" },
  "This_Is_Not_Happening": { ru: "Этому не бывать", en: "This Is Not Happening" },
  "ThrillingTremors": { ru: "Пугающая тряска", en: "Thrilling Tremors" },
  "Tinkerer": { ru: "Умелец", en: "Tinkerer" },
  "TrailofTorment": { ru: "Тропа терзаний", en: "Trail of Torment" },
  "Ukr_Saloon": { ru: "Салун «Мертвяк вусмерть»", en: "Dead Dawg Saloon" },
  "Unrelenting": { ru: "Безжалостный", en: "Unrelenting" },
  "Up_The_Ante": { ru: "Повысить Ставки", en: "Up the Ante" },
  "Urban_Evasion": { ru: "Городской Бег", en: "Urban Evasion" },
  "VE_BledOut": { ru: "МЕРТВ", en: "DEAD" },
  "VE_Escaped": { ru: "СБЕЖАЛ", en: "ESCAPED" },
  "VE_Killed": { ru: "МЕРТВ", en: "DEAD" },
  "VE_Sacrificed": { ru: "ПРИНЕСЕН В ЖЕРТВУ", en: "SACRIFICED" },
  "Vigil": { ru: "Бессонница", en: "Vigil" },
  "VigosBlueprint": { ru: "Чертеж Виго", en: "Vigo’s Blueprint" },
  "Visionary": { ru: "Визионер", en: "Visionary" },
  "WakeUp": { ru: "Проснись", en: "Wake Up!" },
  "Wal_Level_01": { ru: "Начальная школа Мидвича", en: "Midwich Elementary School" },
  "WalesThemeOffering": { ru: "Письмо Мэри", en: "Mary’s Letter" },
  "WellMakeIt": { ru: "Мы Справимся", en: "We'll make it" },
  "WereGonnaLiveForever": { ru: "Мы Будем Жить Вечно", en: "We're Gonna Live Forever" },
  "Whispers": { ru: "Шепоты", en: "Whispers" },
  "WhiteWard": { ru: "Белый Защитник", en: "White Ward" },
  "WindowsOfOpportunity": { ru: "Уникальная Возможность", en: "Windows of Opportunity" },
  "Witch": { ru: "Ведьма", en: "The Hag" },
  "Wrm_Level_01": { ru: "Крушение «Ностромо»", en: "Nostromo Wreckage" },
  "Yui": { ru: "Юи Кимура", en: "Yui Kimura" },
  "ZanshinTactics": { ru: "Тактика зансин", en: "Zanshin Tactics" },
  "Zarina": { ru: "Зарина Кассир", en: "Zarina Kassir" }
};

/* Имена, добранные синхронизацией во время работы: { ru: {id: name}, en: {...} }.
   Архив не утяжеляется: языковые карты лежат отдельно и только для
   выбранных языков. */
let RUNTIME_ENTITY_NAMES = { ru: {}, en: {} };

function setRuntimeEntityNames(map) {
  const out = { ru: {}, en: {} };
  if (map && typeof map === "object") {
    for (const lang of ENTITY_LANGS) {
      const src = map[lang];
      if (src && typeof src === "object") out[lang] = { ...src };
    }
  }
  RUNTIME_ENTITY_NAMES = out;
}

/* API иногда отдаёт вместо имени служебный id — для английского показываем
   официальное имя. Русское отображение этих исключений задаёт PERK_RU. */
const ENTITY_NAME_EN_OVERRIDES = {
  DecisiveStrike: "Decisive Strike",
  ObjectOfObsession: "Object of Obsession",
  Dying_Light: "Dying Light",
  Play_With_Your_Food: "Play with Your Food"
};

function entityNameById(id, lang) {
  if (id == null || !lang) return null;
  const runtime = RUNTIME_ENTITY_NAMES[lang];
  if (runtime && runtime[id]) return runtime[id];
  if (lang === "en" && ENTITY_NAME_EN_OVERRIDES[id]) return ENTITY_NAME_EN_OVERRIDES[id];
  const rec = ENTITY_NAMES[id];
  if (rec && rec[lang]) return rec[lang];
  if (lang === "en" && typeof ENTITY_NAME_FALLBACK !== "undefined" && ENTITY_NAME_FALLBACK[id]) {
    return ENTITY_NAME_FALLBACK[id];
  }
  return null;
}

/* «The» — часть английских имён. Галочки в настройках решают, срезать ли её
   при выдаче имени. Русский не затрагивается. */
function stripThe(name) {
  return String(name == null ? "" : name).replace(/^The /, "");
}

/* Для словаря интерфейса: там нет типа сущности, поэтому применяется только
   правило «у всех названий». Убийцы сюда не попадают — их имена приходят
   по id и режутся в localizeMatches. */
function stripTheIfAll(name) {
  if (typeof name !== "string" || !/^The /.test(name)) return name;
  return theNameSettings().all ? stripThe(name) : name;
}

function theNameSettings() {
  if (window.dbdSettings && window.dbdSettings.settingsDefaults) {
    return { killers: true, all: false };
  }
  try {
    const s = JSON.parse(localStorage.getItem("dbdSettings") || "{}");
    return {
      killers: s.hideTheKillers !== false,
      all: s.hideTheAll === true
    };
  } catch (e) {
    return { killers: true, all: false };
  }
}

function displayEntityName(id, fallback, lang, kind) {
  let name = entityNameById(id, lang);
  if (!name) return fallback;
  if (lang === "en") {
    const s = theNameSettings();
    if (s.all || (s.killers && kind === "killer")) name = stripThe(name);
  }
  return name;
}

/* Подставляет имена по языку в загруженные матчи. Архив в хранилище
   не меняется — правится только копия в памяти. */
function localizeMatches(matches, lang) {
  if (!Array.isArray(matches) || !lang) return matches;
  const s = theNameSettings();

  const nameOf = (entity, kind) => {
    if (!entity) return;
    const name = entityNameById(entity.id, lang);
    if (!name) {
      /* Английское имя неизвестно даже заглушке: показываем id, а не русское
         слово — иначе в английском интерфейсе появляется чужой язык. */
      if (lang === "en" && entity.id && /[А-Яа-яЁё]/.test(entity.name || "")) {
        entity.name = entity.id;
      }
      return;
    }
    /* Русское имя в архиве уже пришло из API и может быть свежее карты:
       не перезаписываем его, если оно не служебный id. */
    if (lang === "ru" && entity.name && entity.name !== entity.id) return;
    entity.name =
      lang === "en" && (s.all || (s.killers && kind === "killer")) ? stripThe(name) : name;
  };

  const loadoutOf = (l) => {
    if (!l) return;
    for (const x of l.perks || []) nameOf(x, "other");
    for (const x of l.addons || []) nameOf(x, "other");
    nameOf(l.item, "other");
    nameOf(l.offering, "other");
  };

  for (const m of matches) {
    if (!m) continue;
    if (m.mapId && m.mapId !== "unknown") {
      const mapName = entityNameById(m.mapId, lang);
      if (mapName && (lang === "en" || !m.mapName || m.mapName === m.mapId)) {
        m.mapName = lang === "en" && s.all ? stripThe(mapName) : mapName;
      } else if (!mapName && lang === "en" && /[А-Яа-яЁё]/.test(m.mapName || "")) {
        m.mapName = m.mapId;
      }
    }
    if (m.me) {
      nameOf(m.me, m.role === "killer" ? "killer" : "survivor");
      loadoutOf(m.me.loadout);
    }
    for (const p of m.players || []) {
      nameOf(p, p.role);
      loadoutOf(p.loadout);
    }
    for (const k of m.killers || []) {
      nameOf(k, "killer");
      if (k.loadout) loadoutOf(k.loadout);
    }
    if (m.killer) nameOf(m.killer, "killer");
    for (const t of m.teammates || []) nameOf(t, "survivor");
    if (m.killer && m.killer.loadout) loadoutOf(m.killer.loadout);
    for (const t of m.teammates || []) if (t.loadout) loadoutOf(t.loadout);
  }
  return matches;
}

/* Официальная сводка приходит отдельным ответом и тоже хранит имена с id:
   персонажи (character_id/character_name), перки (loadout_perk_id/name),
   эмблемы (emblem_category/emblem_name). Локализуем по тем же правилам. */
function localizeOfficial(official, lang) {
  if (!official || typeof official !== "object" || !lang) return official;
  const s = theNameSettings();

  const apply = (name, id, kind) => {
    const mapped = entityNameById(id, lang);
    if (!mapped) {
      if (lang === "en" && id && /[А-Яа-яЁё]/.test(name || "")) return id;
      return name;
    }
    if (lang === "ru" && name && name !== id) return name;
    return lang === "en" && (s.all || (s.killers && kind === "killer")) ? stripThe(mapped) : mapped;
  };

  const walk = (o) => {
    if (!o || typeof o !== "object") return;
    if (Array.isArray(o)) {
      for (const x of o) walk(x);
      return;
    }
    if (typeof o.character_id === "string" && typeof o.character_name === "string") {
      o.character_name = apply(o.character_name, o.character_id, o.player_role === "Killer" ? "killer" : "other");
    }
    if (typeof o.loadout_perk_id === "string" && typeof o.loadout_perk_name === "string") {
      o.loadout_perk_name = apply(o.loadout_perk_name, o.loadout_perk_id, "other");
    }
    if (typeof o.emblem_category === "string" && typeof o.emblem_name === "string") {
      o.emblem_name = apply(o.emblem_name, o.emblem_category, "other");
    }
    for (const k of Object.keys(o)) walk(o[k]);
  };

  walk(official);
  return official;
}

if (typeof window !== "undefined") {
  window.__dbdEntityNamesForCheck = ENTITY_NAMES;
  window.__dbdEntityNamesCount = Object.keys(ENTITY_NAMES).length;
}

/* ==========================================================================
   Язык интерфейса: подписи проекта (формы, блоки, кнопки, подсказки).
   Имена игровых сущностей здесь не переводятся — они приходят из данных
   по id (модуль entity-names.js).
   ========================================================================== */
(function () {
  if (window.__dbdI18nInstalled) return;
  window.__dbdI18nInstalled = true;

  const LS_LANG = "dbdLang";

  const RU_TO_EN = {
    /* Заголовок и шапка */
    "Твой вайб по матчам Dead by Daylight ·": "Your Dead by Daylight match vibe · ",
    "Синхронизировать": "Sync",
    "Загрузить последние матчи и обновить сводку аккаунта": "Fetch latest matches and update account summary",
    "Экспорт CSV": "Export CSV",
    "Скачать текущую выборку матчей в CSV для Excel": "Download current match selection as CSV for Excel",
    "Бэкап JSON": "Backup JSON",
    "Скачать весь архив матчей в JSON. Токены и настройки не входят": "Download full match archive as JSON. Tokens and settings excluded",
    "Импорт JSON": "Import JSON",
    "Загрузить архив матчей из JSON-файла (Бэкап JSON) в расширение": "Load match archive from JSON file (JSON Backup) into extension",
    "Выполнить вход": "Sign in",
    "Подключение к сайту прервалось.": "Connection to the site was interrupted.",
    "Откройте историю матчей на сайте и обновите страницу при необходимости.": "Open the match history on the site and refresh the page if needed.",
    "Ожидаю доступ к сайту и матчам…": "Waiting for access to the site and matches…",
    "Нужно войти на сайте.": "You need to sign in on the site.",
    "Нажмите «Выполнить вход» и войдите на официальном сайте — матчи синхронизируются сами.": "Click «Sign in» and log in on the official site — matches will sync automatically.",
    "Пока нет данных.": "No data yet.",
    "Настройки": "Settings",
    "Поддержать проект": "Support the project",
    "Поддержать на Boosty": "Support on Boosty",
    "Кот сторожит архив. Если он помогает — можешь его угостить.": "The cat guards the archive. If it helps — you can feed it.",
    "Серверов у нас нет, только домен и кот. Надеемся, что были вам полезны.": "We have no servers, just a domain and the cat. Hope we were useful to you.",

    /* Навигация */
    "Селектор": "Selector",
    "Аккаунт": "Account",
    "Активность": "Activity",
    "Мои выжившие": "My Survivors",
    "Убийцы": "Killers",
    "Тиммейты": "Teammates",
    "Перки": "Perks",
    "Карты": "Maps",
    "Предметы": "Items",
    "История матчей": "Match History",
    "Последний матч": "Last Match",
    "Матчей нет": "No matches",
    "История пуста.": "The history is empty.",
    "Мои Выжившие Убийцы": "My Survivors Killers",
    "Мои": "My",
    "Мои выжившие и мои убийцы": "My survivors and my killers",

    /* Роли */
    "Выживший": "Survivor",
    "Общая": "Overall",
    "Убийца": "Killer",
    "Я — выживший": "I was Survivor",
    "Я — убийца": "I was Killer",

    /* Период / фильтры */
    "Период": "Period",
    "всё время": "All time",
    "3 дня": "Last 3 days",
    "7 дней": "Last 7 days",
    "30 дней": "Last 30 days",
    "этот месяц": "This month",
    "90 дней": "Last 90 days",
    "Выберите начало и конец": "Choose start and end",
    "Режим": "Mode",
    "Карта": "Map",
    "все": "All",
    "прерванные": "interrupted",
    "скрыты": "hidden",
    "вместе": "together",
    "врозь": "split",
    "только": "only",
    "сезонные": "seasonal",
    "объединены": "together",
    "Сбросить": "Reset",
    "Прерванные матчи: скрыты": "Interrupted matches: hidden",
    "все режимы": "all modes",

    /* Режимы (официальные названия режимов) */
    "Обычный": "Regular",
    "Обычный ": "Regular ",
    "2 против 8": "2v8",
    "2v8": "2v8",
    "Хаотичное перемешивание": "Chaos Shuffle",
    "Хаос": "Chaos",
    "Тушите свет": "Lights Out",
    "Мой маленький Они": "My Little Oni",
    "Они": "Oni",

    /* Дни недели и месяцы */
    "Пн": "Mo", "Вт": "Tu", "Ср": "We", "Чт": "Th", "Пт": "Fr", "Сб": "Sa", "Вс": "Su",

    /* Статусы матча */
    "Сбежал": "Escaped",
    "Принесён в жертву": "Sacrificed",
    "Мёртв": "Dead",
    "Истёк кровью": "Bled Out",
    "Отключено соединение": "Disconnected",
    "Покинул матч": "Left Match",
    "Сдался (поражение)": "Conceded (Defeat)",
    "Сдался (ничья)": "Conceded (Draw)",
    "Победа досрочно": "Early Win",
    "Жертва": "Sacrifice",

    /* Заголовки секций */
    "Общая статистика аккаунта": "Account Overview",
    "Активность": "Activity",
    "наведите для деталей, нажмите, чтобы открыть день": "hover for details, click to open the day",
    "за убийцу": "by killer",
    "Мои выжившие": "My Survivors",
    "топ-3: матчи · побег": "top 3: matches · escapes",
    "Лучший:": "Best:",
    "Худший:": "Worst:",
    "Мои убийцы": "My Killers",
    "топ-3: матчи · ср. убийств": "top 3: matches · avg kills",
    "по числу встреч за": "by encounters in",
    "матча": "matches",
    "Выжившие": "Survivors",
    "выжившие, с которыми ты играл за": "survivors you played with in",
    "· мои смерти в этих матчах": "· my deaths in these matches",
    "клик по перку открывает его статистику": "click a perk to open its stats",
    "Мои перки за выжившего": "My Survivor Perks",
    "Мои перки за убийцу": "My Killer Perks",
    "Перки тиммейтов": "Teammate Perks",
    "Перки убийц": "Killer Perks",
    "Перки моих выживших": "My Survivors' Perks",
    "Перки выживших против меня": "Survivor Perks Against Me",
    "топ по числу матчей · полная таблица под спойлером": "top by matches · full table below",
    "Мои предметы и аддоны": "My Items and Add-ons",
    "Мои предметы": "My Items",
    "Предметы и аддоны тиммейтов": "Teammate Items and Add-ons",
    "Предметы тиммейтов": "Teammate Items",
    "Предметы и аддоны против меня": "Items and Add-ons Against Me",
    "Предметы против меня": "Items Against Me",
    "клик по убийце или выжившему открывает детали": "click a killer or survivor to open details",
    "Показывать": "Show",
    "Добавить ещё 50": "Show 50 more",
    "Добавить ещё 5": "Show 5 more",
    "Показать все": "Show all",
    "Показать все (": "Show all (",
    "Свернуть": "Collapse",
    "Подробнее": "More",

    /* Таблицы и статистика */
    "Рейтинг": "Rating",
    "Матчи": "Matches",
    "Часы": "Hours",
    "Убийства": "Kills",
    "Крюки": "Hooks",
    "Крюков за матч": "Hooks per match",
    "Очки крови": "Bloodpoints",
    "Очков крови за матч": "Bloodpoints per match",
    "Попадания": "Hits",
    "Победы в погонях": "Chases won",
    "Генераторов ударено": "Gens kicked",
    "Досок сломано": "Pallets destroyed",
    "Стен сломано": "Walls broken",
    "Побеги": "Escapes",
    "Доля побегов": "Escape rate",
    "Вылечено выживших": "Survivors healed",
    "На крюке": "Times hooked",
    "Самая долгая погоня": "Longest chase",
    "Погони": "Chases",
    "Генераторы": "Generators",
    "Доски": "Pallets",
    "Стены": "Walls",
    "Выбор, %": "Pick rate",
    "Побеги, %": "Escape rate",
    "Убийства, %": "Kill rate",
    "Доля убийств": "Kill rate",
    "Победы в погонях": "Chases won",
    "Поймки в клетку": "Cage captures",
    "Поймок в клетку за матч": "Cage captures per match",
    "Доля командных убийств": "Team kill share",
    "Сторона": "Side",
    "За этого убийцу матчей нет.": "No matches for this killer.",
    "Против этого убийцы матчей нет.": "No matches against this killer.",
    "Матчей нет.": "No matches.",
    "В роли тиммейта матчей нет.": "No matches as teammate.",
    "Моих матчей нет.": "No matches of mine.",
    "В роли соперника матчей нет.": "No matches as opponent.",
    "Для этой позиции матчей нет.": "No matches for this position.",
    "Чаще всего": "Most often",
    "Чаще против": "Most often against",
    "Чаще за": "Most often as",
    "Итоги": "Totals",
    "по роли": "by role",
    "Матчей в архиве:": "Matches in archive:",
    "последняя синхронизация:": "last sync:",
    "прерванных:": "interrupted:",
    "ещё не было": "not yet",
    "Данные хранятся локально в браузере. Сайт отдаёт только последние 50 матчей, поэтому история копится с момента установки.": "Data is stored locally in your browser. The site only returns the last 50 matches, so history accumulates from installation.",
    "Загрузка…": "Loading…",
    "Синхронизация…": "Syncing…",
    "Проверяю вход…": "Checking sign-in…",
    "Жду токен…": "Waiting for token…",
    "Загружаю матчи…": "Fetching matches…",
    "Есть пропуск": "There are gaps",
    "Добавлено:": "Added:",
    "Без изменений": "No changes",
    "Нужен вход на сайте": "Sign-in on the site required",
    "Нет связи": "No connection",
    "Уже идёт": "Already running",
    "Ошибка": "Error",

    /* Официальная статистика */
    "Общая статистика аккаунта": "Account Overview",
    "Обновлено": "Updated",
    "нет связи": "no connection",
    "обновление не удалось": "update failed",
    "последние 30 дней": "last 30 days",

    /* Чипы */
    "матч": "match", "матча": "matches", "матчей": "matches",
    "побег": "escape", "побега": "escapes", "побегов": "escapes",
    "ничья": "draw", "ничьи": "draws", "ничьих": "draws",
    "убийств": "kills",
    "очков крови": "bloodpoints",
    "среднее число убийств за матч": "average kills per match",
    "От 0 до 10. Доля побегов с поправкой на число матчей.": "From 0 to 10. Escape ratio adjusted for match count.",
    "От 0 до 10. Доля успешных матчей с поправкой на число матчей.": "From 0 to 10. Success ratio adjusted for match count.",
    "От 0 до 10. Доля побед (3+ убийства) с поправкой на число матчей.": "From 0 to 10. Win ratio (3+ kills) adjusted for match count.",
    "Матчей:": "Matches:",

    /* Настройки (i18n группа) */
    "Язык": "Language",
    "Русский": "Russian",
    "English": "English",
    "Выберите язык интерфейса": "Choose interface language",
    "Строк в блоках встреч": "Rows in encounter blocks",
    "Сколько строк показывают «Убийцы», «Выжившие против меня» и «Тиммейты» (от 1 до 50)": "How many rows the Killers, Survivors faced and Teammates blocks show (1 to 50)",
    "Шаг добора встреч": "Encounter load step",
    "На сколько строк кнопка «Добавить ещё N» увеличивает список (от 1 до 50)": "How many rows the \"Add more N\" button adds (1 to 50)",
    "Активность полосами": "Activity as stripes",
    "Альтернативный вид блока «Активность»: каждый матч — горизонтальная полоса, цвет — исход": "Alternate Activity view: one horizontal stripe per match, colour is the outcome",
    "Пыль (неоновая)": "Dust (neon)",
    "Много мелких неоновых пылинок. Медленный дрейф, каждая мерцает по-своему": "Many small neon dust motes. Slow drift, each twinkles on its own",
    "Параллакс (частицы)": "Parallax (particles)",
    "Лёгкий дрейф частиц за курсором с разной глубиной": "Particles drift gently after the cursor with different depth",
    "Параллакс (контент)": "Parallax (content)",
    "Страница слегка едет за курсором": "The page shifts slightly after the cursor",
    "Параллакс (слои фона)": "Parallax (background layers)",
    "Дальние слои фона двигаются с разной скоростью за курсором": "Distant background layers move at different speeds after the cursor",

    /* Названия убийц/выживших — официальные (EN) */
    "Мясокомбинат «Гидеон»": "Gideon Meat Plant",
    "Лесная Опушка": "Coldwind Farm",
    "Сад Счастья": "The Garden of Joy",
    "Часовня Отца Кэмпбелла": "Father Campbell's Chapel",
    "Прибежище гнева": "The Wretched Shop",
    "Начальная школа Мидвича": "Midwich Elementary School",
    "Бесплодные пески": "The Shattered Square",
    "Крушение «Ностромо»": "The Nostromo Wreckage",
    "Подземный комплекс": "Underground Complex",
    "Салун «Мертвяк вусмерть»": "Dead Dawg Saloon",
    "Азартные поля": "The Game",
    "Призраки дневного света": "Haunted by Daylight",
    "Сезонное событие": "Seasonal Event",

    /* Сезонные события: кнопка фильтра, список режимов, настройки */
    "— Сезонные события —": "— Seasonal events —",
    "Сезонные события": "Seasonal events",
    "Все сезонные": "All seasonal",
    "Сезонные матчи: вместе": "Seasonal matches: together",
    "Сезонные матчи: врозь": "Seasonal matches: split",
    "Сезонные матчи: только": "Seasonal matches: only",
    "Сезонные матчи: объединены в один режим. Нажмите, чтобы разделить по событиям.": "Seasonal matches: merged into one mode. Click to split by events",
    "Сезонные матчи: разделены по событиям. Нажмите, чтобы показывать только сезонные.": "Seasonal matches: split by events. Click to show only seasonal",
    "Сезонные матчи: только они. Нажмите, чтобы снова объединить в один режим.": "Seasonal matches: only them. Click to merge back into one mode",
    "В списке появились отдельные события": "Separate events appeared in the list",
    "Пробирающий холод": "Bone Chill",
    "неизвестное событие": "unknown event",
    "Умный SeasonEvent": "Smart SeasonEvent",
    "Сезонный матч подписывается названием события по ивентовому подношению. Выключено — общее «Сезонное событие»": "A seasonal match is labeled with its event name taken from the event offering. Off — the generic “Seasonal Event”",
    "Название берётся из ивентового подношения. Своё имя важнее автоматического и переживёт обновления архива; пустое поле возвращает автоматическое. Новые периоды сверху.": "The name comes from the event offering. A custom name takes precedence over the automatic one and survives archive updates; an empty field restores the automatic name. New periods on top.",
    "Сезонных матчей в архиве пока нет.": "No seasonal matches in the archive yet.",
    "Название события": "Event name",
    "Бледная Роза": "Pale Rose",
    "Воронье гнездовье": "The Raccoon City Police Station",
    "Восточное крыло полицейского участка Раккун-Сити": "Raccoon City Police Station: East Wing",
    "Западное крыло полицейского участка Раккун-Сити": "Raccoon City Police Station: West Wing",
    "Гэс Хевен": "Gas Heaven",
    "Детский Сад Бэдхем": "Badham Preschool",
    "Дом Томпсонов": "The Thompson House",
    "Заброшенная скотобойня": "Abandoned Distillery",
    "Забытые руины": "Forgotten Ruins",
    "Завод Страданий": "The Suffocation Pit",
    "Зона Свалки": "The Junkyard",
    "Кровавая Лачуга": "Blood Lodge",
    "Курорт «Гора Ормонд»": "Mount Ormond Resort",
    "Лечебный зал": "The Treatment Theatre",
    "Магазин Барахольщика": "Junker's Store",
    "Место Упокоения Азарова": "Azarov's Resting Place",
    "Морок Трюкача": "Trickster's Stare",
    "Обитель Матери": "Mother's Dwelling",
    "Отделение для Буйных": "The Wailing Ward",
    "Павший приют": "The Vanishing Orphanage",
    "Пиццерия Фредди Фазбера": "Freddy Fazbear's Pizza",
    "Площадка Тоба": "Toba Landing",
    "Площадь Гринвилла": "Greenville Square",
    "Разрушенная площадь": "The Shattered Square",
    "Разрушенный Хлев": "The Broken Barn",
    "Ручей Страданий": "The Grim Pantry",
    "Сгнившие Поля": "Rotten Fields",
    "Семейная Резиденция": "Family Residence",
    "Стонущий Склад": "The Groaning Storehouse",
    "Угольная Башня": "Coal Tower",
    "Удушающая Яма": "The Suffocation Pit",
    "Храм очищения": "The Temple of Purgation",
    "Шахта у озера Ормонд": "Ormond Lake Mine",
    "Матчей": "Matches",
    "Побег": "Escape",
    "Ср. счёт": "Avg Score",
    "Ср. время": "Avg Time",
    "Лучший:": "Best:",
    "Худший:": "Worst:",
    "Микаэла Рид": "Mikaela Reid",
    "Ренато Лира": "Renato Lyra",
    "Эйс Висконти": "Ace Visconti",
    "Ада Вонг": "Ada Wong",
    "Фенг Мин": "Feng Min",
    "Сейбл Уорд": "Sable Ward",
    "Кейт Денсон": "Kate Denson",
    "Нея Карлссон": "Nea Karlsson",
    "Дежавю": "Deja Vu",
    "На пять шагов впереди": "Windows of Opportunity",
    "Состояние потока": "Lithe",
    "До последнего": "Sole Survivor",
    "Сам себе доктор": "Self-Care",
    "Легковес": "Lightweight",
    "Эмпатическая связь": "Empathy",
    "Лидер": "Leader",
    "Гибкость": "Dexterity",
    "Жизнь в дороге": "Lucky Break",
    "Притеснение": "Oppression",
    "Добивание": "Hex: No One Escapes Death",
    "Сумеречные шпионы": "Spies from the Shadows",
    "Небрежный Мясник": "Sloppy Butcher",
    "Перк": "Perk",
    "Всего": "Total",
    "Выжил": "Escaped",
    "Умер": "Died",
    "Убил": "Killed",
    "Сбежали": "Escaped",
    "Встречи": "Encounters",
    "Победы": "Wins",
    "Мой побег": "My escape",
    "Мои смерти": "My deaths",
    "Мой рейтинг": "My rating",
    "Ср. убийств": "Avg kills",
    "за матч": "per match",
    "Ср. счёт": "Avg score",
    "Ср. время": "Avg time",
    "по матчам": "by matches",
    "Сбегает за матч:": "Escapes per match:",
    "Их побег": "Their escape",
    "Смерти": "Deaths",
    "Выживших:": "Survivors:",
    "данные ещё не загружены": "data not loaded yet",
    "Сводка подтянется сама после открытия stats.deadbydaylight.com. Если она не нужна — нажмите «Синхронизировать» вверху.": "Summary will load automatically after opening stats.deadbydaylight.com. If you don't need it, press 'Sync' at the top.",
    "за 256 матчей": "in 256 matches",
    "убийств/матч": "kills/match",

    /* Официальные имена персонажей (EN) */
    "Дуайт Фэйрфилд": "Dwight Fairfield",
    "Мэг Томас": "Meg Thomas",
    "Клодетт Морель": "Claudette Morel",
    "Талита Лира": "Talita Lyra",
    "Художница": "The Artist",
    "Палач": "The Executioner",
    "Медсестра": "The Nurse",
    "Грязь": "The Mud",
    "Кукловод": "The Puppeteer",
    "Ловчий": "The Trapper",
    "Призрак": "The Wraith",
    "Легион": "The Legion",
    "Гуль": "The Ghoul",
    "Мор": "The Plague",
    "Билл Овербек": "Bill Overbeck",
    "Нэнси Янг": "Nancy Young",
    "Стив Харрингтон": "Steve Harrington",

/* Составные хвосты */
    "· последняя синхронизация:": "· last sync:",
    "· прерванных:": "· interrupted:",
    "Прерванные матчи: скрыты": "Interrupted matches: hidden",
    "Матчей в архиве:": "Matches in archive:",
    "последняя синхронизация:": "last sync:",
    "прерванных:": "interrupted:",
    "Убийц:": "Killers:",
    "убили": "killed",
    "выживших": "survivors",
    " из ": " of ",
    "Убийств за матч:": "Kills per match:",
    "если я сбежал:": "if I escaped:",
    "если я умер:": "if I died:",
    "Лучший:": "Best:",
    "Худший:": "Worst:",
    "показано": "shown",
    "из": "of",
    "убийств/матч": "kills/match",

    /* Страница матча */
    "Подробности матча": "Match details",
    "Развернуть": "Expand",
    "Подробности: эмблемы, очки, состояние": "Details: emblems, points, state",
    "Моя кровь": "My bloodpoints",
    "Мои эмблемы": "My emblems",
    "крови": "bloodpoints",
    "кровь": "bloodpoints",
    "уровень": "level",
    "престиж": "prestige",
    "счёт": "score",
    "в матче": "in match",
    "платформа": "platform",
    "Убит": "Killed",
    "Отключился": "Disconnected",
    "Радужный": "Iridescent",
    "Золото": "Gold",
    "Серебро": "Silver",
    "Бронзовый": "Bronze",
    "Альтруизм": "Altruism",
    "Храбрость": "Boldness",
    "Цели": "Objectives",
    "Выживание": "Survival",
    "Жестокость": "Brutality",
    "Коварство": "Deviousness",
    "Охота": "Hunter",
    "Эмблемы не записаны": "Emblems not recorded",
    "Нет предмета": "No item",
    "Аддон не выбран": "No addon",
    "Эмблемы": "Emblems",
    "Карты": "Maps"
  };

  const MONTHS_GEN = {
    "января": "January", "февраля": "February", "марта": "March", "апреля": "April",
    "мая": "May", "июня": "June", "июля": "July", "августа": "August",
    "сентября": "September", "октября": "October", "ноября": "November", "декабря": "December"
  };

  const MONTHS_SHORT_RU = {
    "янв.": "Jan", "фев.": "Feb", "марта": "Mar", "апр.": "Apr", "мая": "May", "июн.": "Jun",
    "июл.": "Jul", "авг.": "Aug", "сент.": "Sep", "окт.": "Oct", "нояб.": "Nov", "дек.": "Dec"
  };

  let lang = "ru";
  try { lang = localStorage.getItem(LS_LANG) || "ru"; } catch (e) {}

function translate(text) {
    if (!text) return text;
    let out = RU_TO_EN[text];
    if (out) return stripTheIfAll(out);
    /* Точное совпадение было быстрее, но падаем на частичные: «Показать все (42)» */
    out = RU_TO_EN[text.trim()];
    if (out) return stripTheIfAll(out);

    /* Даты: «18 ноября 2026 г. в 21:31» -> "November 18, 2026, 21:31" */
    if (/^\d{1,2} (января|февраля|марта|апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря) \d{4} г\. в \d{2}:\d{2}$/.test(text.trim())) {
      const m = text.trim().match(/^(\d{1,2}) (\S+) (\d{4}) г\. в (\d{2}:\d{2})$/);
      if (m) return MONTHS_GEN[m[2]] + " " + m[1] + ", " + m[3] + ", " + m[4];
    }

    /* Даты-подстроки: «Лучший: Клодетт Морель — 52,1% · Худший: …» и «18 ноября 2026 г.» */
    const bestWorst = text.match(/^Лучший: (.+?) · Худший: (.+)$/);
    if (bestWorst) return "Best: " + bestWorst[1] + " · Worst: " + bestWorst[2];
    if (/^\d{1,2} (января|февраля|марта|апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря) \d{4} г\./.test(text)) {
      return text.replace(/^(\d{1,2}) (\S+) (\d{4}) г\./, (m2, d, mo, y) => MONTHS_GEN[mo] + " " + d + ", " + y);
    }

    /* Сокращённые даты: «19 нояб., 03:26» -> "Nov 19, 03:26" */
    if (/^\d{1,2} (янв\.|фев\.|марта|апр\.|мая|июн\.|июл\.|авг\.|сент\.|окт\.|нояб\.|дек\.), \d{2}:\d{2}$/.test(text.trim())) {
      const m = text.trim().match(/^(\d{1,2}) (\S+), (\d{2}:\d{2})$/);
      if (m) return MONTHS_SHORT_RU[m[2]] + " " + m[1] + ", " + m[3];
    }

    /* «N матчей» / «N побегов» — составные с числом */
    const numMatch = text.match(/^(\d+[\s\u00A0]?\d*)\s+(матчей|матча|матч|побегов|побега|побег|убийств|ничьих|ничьи|ничья)$/);
    if (numMatch) {
      const n = numMatch[1].replace(/\s/g, "");
      const unit = numMatch[2];
      if (/^матч/.test(unit)) return n + " match" + (n === "1" ? "" : "es");
      if (/^побег/.test(unit)) return n + " escape" + (n === "1" ? "" : "s");
      if (unit === "убийств") return n + " kills";
      if (/^ничь/.test(unit)) return n + " draw" + (n === "1" ? "" : "s");
    }

    /* «19 матчей · Пробирающий холод» — строка периода в настройках */
    const seasonRow = text.match(/^(\d+)\s+(?:матч|матча|матчей)\s+·\s+(.+)$/);
    if (seasonRow) {
      const n = seasonRow[1];
      const tail = RU_TO_EN[seasonRow[2]] || seasonRow[2];
      return n + " match" + (n === "1" ? "" : "es") + " · " + tail;
    }

    /* «Убийц: 41 · убили 578 из 1 024 выживших (56,4%)» */
    if (/^Убийц: /.test(text)) {
      return text
        .replace(/^Убийц: /, "Killers: ")
        .replace(/убили/, "killed")
        .replace(/из/, "of")
        .replace(/выживших/, "survivors");
    }

    /* Хвосты в строке статистики kill rate */
    if (/· убили /.test(text)) {
      return text
        .replace(/Убийц: /, "Killers: ")
        .replace(/убили/, "killed")
        .replace(/выживших/, "survivors");
    }

    /* «· если я сбежал: 1,06 · если я умер: 3,33» */
    if (/если я сбежал/.test(text)) {
      return text
        .replace(/из/, "of")
        .replace(/если я сбежал/, "if I escaped")
        .replace(/если я умер/, "if I died");
    }

    /* Best/Worst строки */
    const bw = text.match(/^Best: (.+) — ([\d,]+%|\d+,\d+) · Worst: (.+) — (.+)$/);
    if (bw) return text;

    /* Разные составные хвосты */
    if (text === "· если я умер:") return "· if I died:";
    if (text === "· сбежало") return "· escaped";
    if (text === "· выжило") return "· survived";
    if (text === "из 4 · когда убил 4+:") return "of 4 · when killed 4+:";
    if (text === "· когда убил 3:") return "· when killed 3:";
    if (text === "· когда меньше:") return "· when fewer:";
    if (text === "из 3 · если я умер:") return "of 3 · if I died:";
    if (text === "· если сбежал:") return "· if escaped:";
    if (/^Выживает за матч:$/.test(text)) return "Escapes per match:";
    if (/^Тиммейтов:$/.test(text)) return "Teammates:";
    if (/^Сбегает за матч:$/.test(text)) return "Escapes per match:";
    if (/^выживших \(\d+[.,]?\d*%\)$/.test(text)) return text.replace("выживших", "survivors");
    if (/^\d+ из \d+ последних$/.test(text)) return text.replace("из", "of").replace("последних", "last");
    if (/^убийств: \d+$/.test(text)) return text.replace("убийств:", "kills:");
    if (/^[\d,]+\s+убийств$/.test(text)) return text.replace("убийств", "kills");
    if (/^[\d,]+\s+убийств\/матч$/.test(text)) return text.replace("убийств/матч", "kills/match");
    if (/^выживших$/.test(text)) return "survivors";
    if (/^убийств$/.test(text)) return "kills";
    if (/^из \d+/.test(text)) return text.replace("из", "of");

    /* «121 из 256», «39 из 50 последних», «8 из 9 последних», «убийств: 27», «2,9 убийств», «4,0 убийств» */
    const numOf = text.match(/^(\d+[\s\u00A0]?\d*)\s+из\s+(\d+[\s\u00A0]?\d*)$/);
    if (numOf) return numOf[1].replace(/\s/g, "") + " of " + numOf[2].replace(/\s/g, "");
    const killsNum = text.match(/^(\d+[\s\u00A0]?\d*)\s+убийств(?:[а-яё]*)?$/);
    if (killsNum) return killsNum[1].replace(/\s/g, "") + " kills";
    if (/^[\d,]+\s+убийств$/.test(text)) return text.replace("убийств", "kills");
    if (/^Ср\. убийств$/.test(text)) return "Avg kills";
    if (/^за матч$/.test(text)) return "per match";

    /* Универсальные паттерны */
    if (/^Показать все \(\d+\)$/.test(text)) return "Show all (" + text.match(/\d+/)[0] + ")";
    if (/^Показать ещё \d+$/.test(text)) return "Show " + text.match(/\d+/)[0] + " more";
    if (/^Матчей в архиве: \d+/.test(text)) return text.replace("Матчей в архиве:", "Matches in archive:");
    if (/^показано \d+ из \d+/.test(text)) return text.replace("показано", "shown").replace("из", "of");
    return null;
  }

  function swapTextNode(node) {
    const t = node.nodeValue;
    if (!t || !/[\u0400-\u04FF]/.test(t)) return;
    const translated = translate(t);
    if (translated) node.nodeValue = translated;
  }

  function swapAttrs(el) {
    for (const attr of ["data-tip", "title", "aria-label", "placeholder"]) {
      const v = el.getAttribute && el.getAttribute(attr);
      if (v && /[\u0400-\u04FF]/.test(v)) {
        const tr = translate(v);
        if (tr) el.setAttribute(attr, tr);
      }
    }
  }

  function swapElement(el) {
    /* Атрибуты самого элемента и вложенных: подсказки, заголовки, placeholder */
    swapAttrs(el);
    if (el.querySelectorAll) {
      for (const child of el.querySelectorAll("[data-tip], [title], [aria-label], [placeholder]")) {
        swapAttrs(child);
      }
    }
    /* Текстовые дети */
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        return node.nodeValue && /[\u0400-\u04FF]/.test(node.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    let node;
    const toSwap = [];
    while ((node = walker.nextNode())) toSwap.push(node);
    for (const n of toSwap) swapTextNode(n);
  }

  let observer = null;

  function apply() {
    if (lang === "ru") {
      if (observer) { observer.disconnect(); observer = null; }
      return;
    }
    document.documentElement.setAttribute("lang", "en");

    /* Пройтись по уже отрисованному */
    swapElement(document.body);

    if (!observer) {
      observer = new MutationObserver((muts) => {
        for (const m of muts) {
          if (m.type === "attributes" && m.target.nodeType === Node.ELEMENT_NODE) {
            swapAttrs(m.target);
            continue;
          }
          for (const n of m.addedNodes) {
            if (n.nodeType === Node.TEXT_NODE) swapTextNode(n);
            else if (n.nodeType === Node.ELEMENT_NODE) swapElement(n);
          }
        }
      });
      observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-tip", "title", "aria-label", "placeholder"] });
    }
  }

  function refreshLangButton() {
    const btn = document.getElementById("langBtn");
    if (btn) {
      btn.textContent = lang === "en" ? "EN" : "RU";
      btn.setAttribute("data-tip", lang === "en" ? "Язык / Language" : "Язык / Language");
    }
  }

  function setLang(next) {
    lang = next;
    try {
      if (lang === "ru") localStorage.removeItem(LS_LANG);
      else localStorage.setItem(LS_LANG, lang);
    } catch (e) {}
    location.reload();
  }

  window.dbdI18n = {
    getLang: () => lang,
    setLang,
    t: translate
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      refreshLangButton();
      apply();
    });
  } else {
    refreshLangButton();
    apply();
  }
})();

(function () {
  if (window.__dbdImportJsonInstalled) return;
  window.__dbdImportJsonInstalled = true;

  const btn = document.getElementById("jsonImport");
  if (!btn) return;

  btn.addEventListener("click", () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.addEventListener("change", async () => {
      const file = input.files && input.files[0];
      if (!file) return;
      try {
        const text = await file.text();
        const data = JSON.parse(text);
        const incoming = Array.isArray(data) ? data : data.matches;
        if (!Array.isArray(incoming)) throw new Error("В файле нет массива matches");

        /* Импорт ЗАМЕНЯЕТ базу данными из файла. Файл — источник истины:
           его матчи становятся архивом целиком, без слияния по ключам. */
        const stored = await chrome.storage.local.get(["matches", "official"]);
        const current = Array.isArray(stored.matches) ? stored.matches : [];

        const merged = incoming
          .slice()
          .sort((a, b) => (b.start || 0) - (a.start || 0));

        const patch = {
          matches: merged,
          lastSync: Math.max(
            Number(stored.lastSync) || 0,
            Date.parse(data.exportedAt || "") || 0,
            Date.now()
          ),
          lastError: null,
          authRequired: false
        };
        if (data.official && typeof data.official === "object") {
          patch.official = data.official;
        }
        await chrome.storage.local.set(patch);

        const msg =
          "Импорт готов: матчей было " + current.length +
          ", из файла " + incoming.length +
          ", теперь в базе " + merged.length;
        if (typeof window.alert === "function") {
          try { window.alert(msg); } catch (e) {}
        }
        location.reload();
      } catch (e) {
        alert("Не удалось импортировать: " + (e && e.message ? e.message : e));
      }
    });
    input.click();
  });
})();

/* ==========================================================================
   Сезонные события внутри режима SeasonalEvent.
   Режим у всех ивентов один и названия события не несёт, поэтому событие
   узнаём по подношению-маркеру: ивентовое подношение нельзя получить вне
   своего события. Периоды строятся по датам: первый матч с маркером —
   начало, последний — конец, разрыв в датах начинает новый период.
   Матчи между ними, где подношения нет, относятся к тому же событию.
   Своё имя игрока важнее автоматического и переживает обновления архива.
   ========================================================================== */

/* Маркеры: id подношения → название события. Список пополняется вручную:
   в данных есть только id, имени события там нет. */
const SEASON_MARKERS = {
  Winter2024Offering: { ru: "Пробирающий холод", en: "Bone Chill" }
};

/* Край события: за пределами своих матчей с подношением матч примыкает к
   событию только в пределах двух недель. Внутри события перерыв значения
   не имеет: событие может идти месяц, и матч без подношения посередине
   всё равно относится к нему. */
const SEASON_GAP = 14 * 86400;
/* Свои названия периодов: ключ «первый_день..последний_день» → имя. */
const SEASON_STORE = "dbdSeasonNames";

/* Язык интерфейса фиксируется на загрузке страницы (переключение языка
   перезагружает её), поэтому кэш периодов не смешивает ru и en. */
function seasonLang() {
  return window.dbdI18n && window.dbdI18n.getLang ? window.dbdI18n.getLang() : "ru";
}

function seasonMarkerName(marker) {
  const def = SEASON_MARKERS[marker];
  if (!def) return "";
  return def[seasonLang()] || def.ru;
}

function seasonFallbackName(start) {
  const date = dayLabel(dayKey(start));
  return seasonLang() === "en" ? "Seasonal Event " + date : "Сезонное событие " + date;
}

let seasonNames = null;
let seasonCache = null;

function seasonsOn() {
  const api = window.dbdSettings;
  if (api && typeof api.get === "function") {
    const value = api.get("smartSeasons");
    if (value !== undefined) return value !== false;
  }
  try {
    const raw = localStorage.getItem("dbdSettings");
    const saved = raw ? JSON.parse(raw) : null;
    return !saved || saved.smartSeasons !== false;
  } catch (_) {
    return true;
  }
}

function seasonNamesMap() {
  if (seasonNames) return seasonNames;
  seasonNames = {};
  try {
    const raw = localStorage.getItem(SEASON_STORE);
    if (raw) seasonNames = JSON.parse(raw) || {};
  } catch (_) {
    seasonNames = {};
  }
  return seasonNames;
}

function seasonNamesSave() {
  try {
    localStorage.setItem(SEASON_STORE, JSON.stringify(seasonNamesMap()));
  } catch (_) {}
  if (window.chrome && chrome.storage && chrome.storage.local) {
    try {
      chrome.storage.local.set({ [SEASON_STORE]: seasonNamesMap() });
    } catch (_) {}
  }
}

function seasonOfferingsOf(m) {
  const out = [];
  const push = (p) => {
    const o = p && p.loadout && p.loadout.offering;
    if (o && o.id) out.push(o.id);
  };
  push(m.me);
  for (const p of m.players || []) push(p);
  return out;
}

function seasonMarkerOf(m) {
  for (const id of seasonOfferingsOf(m)) {
    if (SEASON_MARKERS[id]) return id;
  }
  return "";
}

/* Периоды собираются по подношениям.
   Матч с подношением относится к событию этого подношения. Матч без
   подношения примыкает к событию, если стоит между матчами с тем же
   подношением; на краях события — только в пределах двух недель, потому
   что дальше это уже другое, ещё не названное событие. */
function seasonSplit(matches) {
  const rows = matches
    .filter((m) => modeOf(m) === "SeasonalEvent" && !isVoid(m))
    .sort((a, b) => a.start - b.start);

  const parts = [];
  const owner = new Map();
  for (const m of rows) {
    const marker = seasonMarkerOf(m);
    if (!marker) continue;
    let part = parts[parts.length - 1];
    if (!part || part.marker !== marker) {
      part = { marker, rows: [] };
      parts.push(part);
    }
    part.rows.push(m);
    owner.set(m.key, part);
  }

  const unnamed = [];
  let i = 0;
  while (i < rows.length) {
    if (owner.has(rows[i].key)) {
      i += 1;
      continue;
    }
    let end = i;
    while (end < rows.length && !owner.has(rows[end].key)) end += 1;
    const run = rows.slice(i, end);
    const before = i > 0 ? rows[i - 1] : null;
    const after = end < rows.length ? rows[end] : null;
    const partBefore = before ? owner.get(before.key) : null;
    const partAfter = after ? owner.get(after.key) : null;

    if (partBefore && partBefore === partAfter) {
      for (const m of run) partBefore.rows.push(m);
    } else {
      const dBefore = before ? run[0].start - before.start : Infinity;
      const dAfter = after ? after.start - run[run.length - 1].start : Infinity;
      if (dBefore <= SEASON_GAP && dBefore <= dAfter) {
        for (const m of run) partBefore.rows.push(m);
      } else if (dAfter <= SEASON_GAP) {
        for (const m of run) partAfter.rows.push(m);
      } else {
        for (const m of run) unnamed.push(m);
      }
    }
    i = end;
  }

  for (const part of parts) part.rows.sort((a, b) => a.start - b.start);
  const list = parts.slice();
  if (unnamed.length) {
    unnamed.sort((a, b) => a.start - b.start);
    list.push({ marker: "", rows: unnamed });
  }
  list.sort((a, b) => a.rows[0].start - b.rows[0].start);
  return list;
}

function seasonPeriods() {
  if (!seasonsOn()) return [];
  if (seasonCache && seasonCache.src === state.matches) return seasonCache.list;

  const names = seasonNamesMap();
  const list = seasonSplit(state.matches).map((p) => {
    const start = p.rows[0].start;
    const end = p.rows[p.rows.length - 1].start;
    const key = `${dayKey(start)}..${dayKey(end)}`;
    const auto = p.marker ? seasonMarkerName(p.marker) : "";
    return {
      key,
      marker: p.marker,
      auto,
      name: names[key] || auto,
      start,
      end,
      count: p.rows.length,
      rows: p.rows
    };
  });

  const index = new Map();
  for (const p of list) {
    for (const m of p.rows) index.set(m.key, p);
  }
  seasonCache = { src: state.matches, list, index };
  return list;
}

function seasonOf(m) {
  if (!m) return null;
  seasonPeriods();
  return (seasonCache && seasonCache.index.get(m.key)) || null;
}

function seasonLabel(m) {
  const p = seasonOf(m);
  return p && p.name ? p.name : "";
}

function seasonRename(key, value) {
  const names = seasonNamesMap();
  const text = String(value || "").trim();
  if (text) names[key] = text;
  else delete names[key];
  seasonNamesSave();
  seasonCache = null;
  if (typeof render === "function") render();
}
