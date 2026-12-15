/* DBDVibe — починка входа через внешнего провайдера.
 * Живёт только на странице редиректа account.bhvr.com/account/<провайдер>/redirect/.
 *
 * Сайт открывает Twitch/Steam/... в попапе и передаёт результат в родительскую
 * вкладку через postMessage. Передача ломается (нет window.opener, не совпал
 * state, модалка входа уже закрыта), попап закрывается, и вход молча висит.
 * Здесь мы забираем одноразовый code из адреса раньше SPA, отдаём его service
 * worker'у и чистим URL: иначе сайт отправит тот же код вторым запросом и
 * получит ошибку уже после успешного входа.
 *
 * Фикс работает только когда вкладка входа не авторизована: привязка и
 * обновление платформы в настройках аккаунта идут тем же адресом и их
 * трогать нельзя.
 */

(() => {
  if (window.__dbdAuthFix) return;
  window.__dbdAuthFix = true;

  const redirect = location.pathname.match(/^\/account\/([a-z0-9_-]+)\/redirect\/?$/i);
  if (!redirect) return;

  const provider = redirect[1].toLowerCase();
  const search = new URLSearchParams(location.search);
  const hash = new URLSearchParams(location.hash.replace(/^#/, ""));

  const code =
    search.get("code") ||
    search.get("access_token") ||
    hash.get("access_token") ||
    hash.get("code");

  if (!code) {
    const error = search.get("error") || hash.get("error");
    if (error) {
      send({
        type: "authFixFail",
        provider,
        error,
        description:
          search.get("error_description") || hash.get("error_description")
      });
    }
    return;
  }

  if (!shouldFix()) return;

  const sent = send({
    type: "authFix",
    provider,
    code,
    clientId: ssoClientId(search)
  });

  /* Расширение недоступно (перезагрузили его, не обновив страницу) —
     оставляем код сайту, пусть пробует сам. */
  if (!sent) return;

  try {
    history.replaceState(null, "", location.pathname);
  } catch (_) {}
})();

/* Вход или привязка? Вход идёт со страницы `/` и из SSO, привязка — из
   настроек аккаунта (`/account/...`), где сессия уже есть. Страховка на
   случай, если разметка поменяется: в настройках без токена всё равно чиним. */
function shouldFix() {
  let opener = null;
  try {
    opener = window.opener;
  } catch (_) {
    return false;
  }
  if (!opener) return true; // редирект открылся вкладкой, а не попапом
  try {
    if (opener.closed) return true;
  } catch (_) {
    return true;
  }

  let path = "";
  try {
    path = new URL(opener.location.href).pathname;
  } catch (_) {
    return false; // родитель недоступен — не мешаем его сценарию
  }
  if (!path.startsWith("/account")) return true;

  try {
    const ls = opener.localStorage;
    const token = ls.getItem("token");
    if (!token) return true;
    const expires = Number(ls.getItem("expirationDate")) || 0;
    return !!expires && expires <= Date.now();
  } catch (_) {
    return false;
  }
}

/* Клиент, от имени которого идёт вход: во время SSO это `client_id` из адреса
   вкладки (`DBDStats`), иначе `bhvr-account`, как у сайта по умолчанию. */
function ssoClientId(search) {
  let raw = null;
  try {
    raw = sessionStorage.getItem("ssoQueryString");
  } catch (_) {}
  try {
    if (!raw && window.opener && !window.opener.closed) {
      raw = window.opener.location.search;
    }
  } catch (_) {}
  if (raw) {
    const params = new URLSearchParams(raw.replace(/^\?/, ""));
    const id = params.get("client_id") || params.get("clientId");
    if (id) return id;
  }
  return search.get("client_id") || search.get("clientId") || null;
}

function send(message) {
  try {
    if (!chrome.runtime || !chrome.runtime.id) return false;
    chrome.runtime.sendMessage(message, () => void chrome.runtime.lastError);
    return true;
  } catch (_) {
    return false;
  }
}
