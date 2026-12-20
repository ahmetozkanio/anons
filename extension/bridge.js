(() => {
  if (window !== window.top) return;
  const local = ["http://127.0.0.1:8137", "http://localhost:8137"].includes(location.origin);
  if (!local && !(location.origin === "https://ahmetozkanio.github.io" && location.pathname.startsWith("/anons/"))) return;
  window.addEventListener("message", event => {
    const message = event.data;
    if (event.source !== window || event.origin !== location.origin || message?.channel !== "anons-request") return;
    const { id, action, session, level } = message;
    if (typeof id !== "string" || id.length > 100 || !["ping", "connect", "level", "disconnect"].includes(action)) return;
    chrome.runtime.sendMessage({ channel: "anons-bridge", action, session, level }).then(
      result => window.postMessage({ channel: "anons-response", id, result }, location.origin),
      () => window.postMessage({ channel: "anons-response", id, result: { ok: false, error: "notPaired" } }, location.origin)
    );
  });
})();
