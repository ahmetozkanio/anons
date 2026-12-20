const allowed = url => {
  try {
    const parsed = new URL(url);
    return ["http://127.0.0.1:8137", "http://localhost:8137"].includes(parsed.origin) ||
      (parsed.origin === "https://ahmetozkanio.github.io" && parsed.pathname.startsWith("/anons/"));
  } catch { return false; }
};
const send = (tab, message) => chrome.tabs.sendMessage(tab, { channel: "anons-source", ...message });
chrome.action.onClicked.addListener(async tab => {
  if (!tab.id || allowed(tab.url)) return;
  try {
    const { musicTab } = await chrome.storage.session.get("musicTab");
    if (musicTab != null) await send(musicTab, { action: "reset" }).catch(() => {});
    await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["source.js"] });
    await chrome.storage.session.set({ musicTab: tab.id });
    await chrome.action.setBadgeText({ tabId: tab.id, text: "ON" });
    if (musicTab != null && musicTab !== tab.id)
      await chrome.action.setBadgeText({ tabId: musicTab, text: "" }).catch(() => {});
  } catch {
    await chrome.action.setBadgeText({ tabId: tab.id, text: "!" }).catch(() => {});
  }
});
chrome.runtime.onMessage.addListener((message, sender, reply) => {
  if (message.channel !== "anons-bridge" || !allowed(sender.url) || sender.frameId !== 0) return;
  (async () => {
    if (message.action === "ping") return { ok: true };
    if (!["connect", "level", "disconnect"].includes(message.action) ||
        typeof message.session !== "string" || message.session.length > 100)
      return { ok: false, error: "invalid" };
    const { musicTab } = await chrome.storage.session.get("musicTab");
    if (!musicTab || musicTab === sender.tab?.id) return { ok: false, error: "notPaired" };
    return send(musicTab, { action: message.action, session: message.session, level: message.level });
  })().then(reply, () => reply({ ok: false, error: "notPaired" }));
  return true;
});
