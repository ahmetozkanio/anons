"use strict";

// The extension changes only the source player's volume, never its audio stream.
const DirectMusic = (() => {
  const pending = new Map();
  window.addEventListener("message", event => {
    if (event.source !== window || event.origin !== location.origin || event.data?.channel !== "anons-response") return;
    pending.get(event.data.id)?.(event.data.result);
  });
  function send(action, session, level, timeout = 2200) {
    const id = crypto.randomUUID();
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => { pending.delete(id); reject("extensionMissing"); }, timeout);
      pending.set(id, result => {
        clearTimeout(timer);
        pending.delete(id);
        if (result?.ok) resolve(result);
        else reject(result?.error || "notPaired");
      });
      window.postMessage({ channel: "anons-request", id, action, session, level }, location.origin);
    });
  }
  async function connect(onLost) {
    const session = crypto.randomUUID();
    await send("connect", session);
    let level = 1, closed = false, updating = false, changed = false;
    async function update() {
      if (closed) return;
      if (updating) { changed = true; return; }
      updating = true;
      try {
        do {
          changed = false;
          await send("level", session, level);
        } while (changed && !closed);
      } catch {
        if (!closed) onLost();
      } finally {
        updating = false;
      }
    }
    const heartbeat = setInterval(update, 3000);
    return {
      direct: true,
      setLevel(value) { level = Math.max(0, Math.min(1, value)); update(); },
      stop() {
        if (closed) return;
        closed = true;
        clearInterval(heartbeat);
        send("disconnect", session).catch(() => {});
      },
    };
  }
  return { connect };
})();
