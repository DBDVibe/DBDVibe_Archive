/* DBDVibe — content script
 * Живёт только на stats.deadbydaylight.com.
 * Забирает токен из localStorage сайта, сообщает service worker'у, что сайт
 * просит вход, и умеет нажать его кнопку «Войти» (SSO без ввода данных).
 */

(() => {
  if (window.__dbdArchiveLoaded) return;
  window.__dbdArchiveLoaded = true;

  let lastSentToken = null;
  let lastSiteState = null;

  function readAuth() {
    try {
      const raw = localStorage.getItem("auth-store");
      if (!raw) return null;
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

      const refreshToken =
        rt &&
        (rt.token || rt.refresh_token || rt.accessToken || (typeof rt === "string" ? rt : null));

      return {
        accessToken,
        accessExpires: Number(at && (at.expirationDate || at.expiresAt)) || 0,
        refreshToken: refreshToken || null,
        refreshExpires: Number(rt && (rt.expirationDate || rt.expiresAt)) || 0
      };
    } catch (_) {
      return null;
    }
  }

  function send(type, payload) {
    try {
      const msg = Object.assign({ type }, payload || {});
      chrome.runtime.sendMessage(msg, () => void chrome.runtime.lastError);
    } catch (_) {
      /* расширение перезагружено — молча выходим */
    }
  }

  function pushAuth() {
    const auth = readAuth();
    if (!auth) return;
    if (auth.accessToken === lastSentToken) return;
    lastSentToken = auth.accessToken;
    send("auth", { auth });
  }

  /* Кнопка входа сайта: сначала стабильный `data-cy="login-btn"`, затем
     кнопка/ссылка с локализованным «Sign In» (сайт живёт на 9 языках).
     Скрытая разметка не считается: проверяем rect. */
  const LOGIN_TEXT =
    /^(sign\s*-?\s*in|log\s*-?\s*in|войти|вход|anmelden|einloggen|connexion|se connecter|iniciar sesión|entrar|inloggen|ログイン|登录|登入)$/i;

  function visible(el) {
    if (!el) return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  function loginButton() {
    const primary = document.querySelector('[data-cy="login-btn"]');
    if (visible(primary)) return primary;

    for (const el of document.querySelectorAll('button, a[role="button"], a')) {
      if (!visible(el)) continue;
      if (el.closest('[data-cy="sign-up-btn"]')) continue;
      const href = el.getAttribute("href") || "";
      if (/sign-?up|register|join/i.test(href)) continue;
      if (LOGIN_TEXT.test((el.textContent || "").trim())) return el;
    }

    return null;
  }

  /* Сайт показывает вход, а токена в localStorage нет — синхронизация
     остановится, пока пользователь не войдёт. Сообщаем это сразу, не ожидая
     ошибки 401 от API. */
  function siteState() {
    const button = loginButton();
    const auth = readAuth();
    return { required: !!button && !auth, hasButton: !!button, hasToken: !!auth };
  }

  function reportSiteAuth() {
    const state = siteState();
    const same =
      lastSiteState &&
      lastSiteState.required === state.required &&
      lastSiteState.hasButton === state.hasButton &&
      lastSiteState.hasToken === state.hasToken;
    if (same) return;
    lastSiteState = state;
    send("siteAuth", state);
  }

  pushAuth();
  reportSiteAuth();
  send("visit");

  /* Страница — SPA: и токен, и экран входа появляются без перезагрузки.
     Next.js меняет адрес через history.pushState, поэтому слушаем и его. */
  for (const method of ["pushState", "replaceState"]) {
    const original = history[method];
    if (typeof original !== "function") continue;
    history[method] = function patchedHistory(...args) {
      const result = original.apply(this, args);
      setTimeout(() => {
        pushAuth();
        reportSiteAuth();
        send("visit");
      }, 400);
      return result;
    };
  }

  window.addEventListener("popstate", () => {
    setTimeout(() => {
      pushAuth();
      reportSiteAuth();
      send("visit");
    }, 400);
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible") return;
    pushAuth();
    reportSiteAuth();
  });

  window.addEventListener("pageshow", () => {
    pushAuth();
    reportSiteAuth();
  });

  window.addEventListener("focus", () => {
    pushAuth();
    reportSiteAuth();
  });

  window.addEventListener("storage", (e) => {
    if (e.key === "auth-store") {
      pushAuth();
      reportSiteAuth();
    }
  });

  setInterval(() => {
    pushAuth();
    reportSiteAuth();
  }, 30000);

  /* Экран входа может появиться позже первого рендера. */
  setTimeout(reportSiteAuth, 1500);
  setTimeout(reportSiteAuth, 5000);

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (!msg) return;

    if (msg.type === "siteLogin") {
      const button = loginButton();
      if (!button) {
        sendResponse({ ok: false, clicked: false, reason: "no-button" });
        return;
      }
      try {
        button.click();
        sendResponse({ ok: true, clicked: true });
      } catch (e) {
        sendResponse({ ok: false, clicked: false, reason: String(e) });
      }
      return;
    }

    if (msg.type === "pullAuth") {
      const auth = readAuth();
      if (auth) {
        lastSentToken = auth.accessToken;
        send("auth", { auth });
      } else {
        reportSiteAuth();
        send("visit");
      }
      sendResponse({ ok: !!auth });
    }
  });
})();
