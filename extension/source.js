(() => {
  if (globalThis.__anonsSource) return;
  globalThis.__anonsSource = true;
  const originals = new Map();
  let session = null, lease, factor = 1;
  const media = () => [...document.querySelectorAll("audio,video")];
  const same = (a, b) => Math.abs(a - b) < 0.00001;
  function restore() {
    clearTimeout(lease);
    for (const [element, state] of originals) {
      if (same(element.volume, state.applied)) element.volume = state.base;
    }
    originals.clear();
    factor = 1;
  }
  function apply() {
    for (const element of media()) {
      if (element.paused || element.ended) continue;
      let state = originals.get(element);
      // A user change while ducked is the new desired normal volume.
      if (!state || !same(element.volume, state.applied)) {
        state = { base: element.volume, applied: element.volume };
        originals.set(element, state);
      }
      state.applied = state.base * factor;
      element.volume = state.applied;
    }
    clearTimeout(lease);
    // If Anons disappears unexpectedly, release the ducking lease.
    lease = setTimeout(restore, 30000);
  }
  document.addEventListener("play", () => { if (session && factor < 1) apply(); }, true);
  window.addEventListener("pagehide", () => { restore(); session = null; });
  chrome.runtime.onMessage.addListener((message, sender, reply) => {
    if (sender.id !== chrome.runtime.id || message.channel !== "anons-source") return;
    const playing = media().filter(el => !el.paused && !el.ended);
    if (message.action === "reset") {
      restore();
      session = null;
      reply({ ok: true });
    } else if (message.action === "connect") {
      if (!playing.length) return reply({ ok: false, error: "noMedia" });
      restore();
      session = message.session;
      reply({ ok: true, players: playing.length });
    } else if (session !== message.session) {
      reply({ ok: false, error: "notPaired" });
    } else if (message.action === "level") {
      if (!Number.isFinite(message.level) || message.level < 0 || message.level > 1)
        return reply({ ok: false, error: "invalid" });
      factor = message.level;
      if (factor === 1) restore();
      else apply();
      reply({ ok: true });
    } else if (message.action === "disconnect") {
      restore();
      session = null;
      reply({ ok: true });
    } else {
      reply({ ok: false, error: "invalid" });
    }
  });
})();
