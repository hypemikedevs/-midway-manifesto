const topics = {
  news: "Bears news",
  kickoff: "Kickoff reminders",
  playoffs: "Playoff race",
  injuries: "Injury reports",
  games: "New games",
  updates: "App releases",
};
const $ = (s) => document.querySelector(s);
const save = (k, v) => localStorage.setItem("mm-" + k, JSON.stringify(v));
function saved(k, fallback) {
  try {
    return JSON.parse(localStorage.getItem("mm-" + k)) ?? fallback;
  } catch {
    return fallback;
  }
}
const home =
  matchMedia("(display-mode: standalone)").matches || !!navigator.standalone;
const ios =
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const settings = saved("topics", ["news", "playoffs", "updates"]);
const base = new URL("./", location.href);
let service,
  os,
  loader,
  active = false;
function script(src) {
  const s = document.createElement("script");
  s.async = true;
  s.src = src;
  document.head.append(s);
  return s;
}
function event(name, params = {}) {
  if (active) window.gtag("event", name, params);
}
function analytics(on) {
  if (!service.ga4) return;
  save("analytics", on);
  window["ga-disable-" + service.ga4] = !on;
  active = on;
  if (!on) {
    for (const cookie of document.cookie.split(";")) {
      const key = cookie.trim().split("=")[0];
      if (/^_ga($|_)/.test(key)) document.cookie = key + "=; Max-Age=0; path=/";
    }
    return;
  }
  if (!window.gtag) {
    window.dataLayer = [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", service.ga4, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_domain: "none",
      cookie_expires: 7776000,
    });
    script("https://www.googletagmanager.com/gtag/js?id=" + service.ga4);
  }
  view();
}
function view() {
  const route = location.hash.slice(1) || "tunnel";
  if (
    !/^(tunnel|war|field|vault|huddle|hall|lake|manifesto|arcade(\/(grate|chug|hail))?)$/.test(
      route,
    )
  )
    return;
  event("page_view", {
    page_location: base.href + "#" + route,
    page_title: route,
    launch_mode: home ? "standalone" : "browser",
  });
}
function loadPush() {
  if (loader) return loader;
  loader = new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(Error("Push unavailable")), 15000);
    window.OneSignalDeferred = window.OneSignalDeferred || [];
    window.OneSignalDeferred.push(async (sdk) => {
      try {
        await sdk.init({
          appId: service.oneSignalAppId,
          serviceWorkerPath:
            base.pathname.slice(1) + "push/OneSignalSDKWorker.js",
          serviceWorkerParam: { scope: base.pathname + "push/" },
          autoResubscribe: false,
          notifyButton: { enable: false },
          promptOptions: { slidedown: { prompts: [] } },
        });
        os = sdk;
        sdk.User.PushSubscription.addEventListener("change", syncPush);
        resolve();
      } catch (e) {
        reject(e);
      } finally {
        clearTimeout(timeout);
      }
    });
    script(
      "https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js",
    ).onerror = reject;
  });
  return loader;
}
function choices() {
  return [...document.querySelectorAll("#topics input:checked")].map(
    (i) => i.value,
  );
}
function syncPush() {
  const enabled = os?.User.PushSubscription.optedIn;
  if (enabled && saved("push", false))
    os.User.addTags(
      Object.fromEntries(
        Object.keys(topics).map((k) => [k, choices().includes(k) ? "1" : "0"]),
      ),
    );
  $("#enableAlerts").textContent = enabled ? "Disable alerts" : "Enable alerts";
  $("#delivery").textContent = enabled
    ? "Alerts on for selected topics."
    : Notification.permission === "denied"
      ? "Notifications blocked. Allow them in device settings."
      : "Alerts off.";
}
export function initIntel(config, items) {
  service = config;
  const dialog = $("#inbox"),
    bell = $("#bell");
  const latest = items[0];
  const unread = saved("seen", "") !== latest.id;
  bell.classList.toggle("unread", unread);
  bell.setAttribute(
    "aria-label",
    unread ? "Loop Alerts, new updates" : "Loop Alerts",
  );
  const escape = (value) =>
    String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll('"', "&quot;");
  $("#stories").innerHTML = items
    .map(
      (m) =>
        `<a href="${base.pathname}#${escape(m.route)}"><small>${topics[m.topic]} • ${escape(m.date)}</small><h3>${escape(m.title)}</h3><p>${escape(m.body)}</p></a>`,
    )
    .join("");
  $("#stories").onclick = () => dialog.close();
  $("#topics").innerHTML = Object.entries(topics)
    .map(
      ([k, v]) =>
        `<label><input type="checkbox" value="${k}" ${settings.includes(k) ? "checked" : ""}>${v}</label>`,
    )
    .join("");
  $("#topics").onchange = () => {
    save("topics", choices());
    if (os) syncPush();
  };
  $("#installHelp").textContent = home
    ? "Running from your Home Screen."
    : ios
      ? "On iPhone or iPad, open in Safari, tap Share → Add to Home Screen, then open the icon. Alerts require iOS or iPadOS 16.4 or later."
      : "To install, open your browser menu and choose Install app or Add to Home Screen where available.";
  const push = $("#enableAlerts");
  const available =
    service.oneSignalAppId &&
    "Notification" in window &&
    "PushManager" in window &&
    (!ios || home);
  push.disabled = !available;
  $("#delivery").textContent = !service.oneSignalAppId
    ? "Device alerts are coming soon. Your choices are saved here."
    : !available
      ? "Install on a supported device to enable alerts."
      : "Alerts off.";
  async function prepare() {
    try {
      await loadPush();
      syncPush();
    } catch {
      $("#delivery").textContent =
        "Couldn’t connect to OneSignal. Reopen online to retry.";
    }
  }
  push.onclick = async () => {
    if (!os) {
      await prepare();
      if (os)
        $("#delivery").textContent = "Tap again to confirm on this device.";
      return;
    }
    try {
      if (os.User.PushSubscription.optedIn) {
        save("push", false);
        await os.User.PushSubscription.optOut();
      } else {
        if (!choices().length) {
          $("#delivery").textContent = "Choose at least one topic.";
          return;
        }
        save("push", true);
        await os.User.PushSubscription.optIn();
      }
      syncPush();
    } catch {
      $("#delivery").textContent =
        "Check notification permissions and try again.";
    }
  };
  if (available && saved("push", false)) prepare();
  $("#privacy").hidden = !service.ga4;
  $("#measure").checked = !!service.ga4 && saved("analytics", false);
  $("#measure").onchange = (e) => analytics(e.target.checked);
  if ($("#measure").checked) analytics(true);
  window.addEventListener("hashchange", view);
  document.addEventListener("click", (e) => {
    if (e.target.closest("#tap,#game button,.grater button,.ice canvas"))
      event("game_action", { game: location.hash.split("/")[1] });
  });
  document.addEventListener("change", (e) => {
    if (e.target.closest(".sim")) event("scenario_change");
  });
  dialog.addEventListener("keydown", (e) => e.stopPropagation());
  bell.onclick = () => {
    dialog.showModal();
    dialog.scrollTop = 0;
    save("seen", latest.id);
    bell.classList.remove("unread");
    bell.setAttribute("aria-label", "Loop Alerts");
    $("#whatsNew").hidden = true;
    event("inbox_open");
  };
  $("#closeInbox").onclick = () => dialog.close();
  $("#whatsNew").hidden = !unread;
  $("#whatsNew").textContent = latest.title + " →";
  $("#whatsNew").onclick = () => bell.click();
}
