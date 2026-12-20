"use strict";
// Independent, hold-to-talk and explicit hands-free mic. No recording or persistent capture.
// Each request has its own lifetime so a late permission grant cannot turn on the mic.
const LiveMicrophone = (() => {
  const maxDuration = 60000;
  function create({ media, makeAudio, getVolume, onState, onLive, onStop, onError }) {
    let attempt = null;
    const stopTracks = stream => stream?.getTracks().forEach(track => track.stop());
    function stop(reason = "release") {
      const current = attempt;
      if (!current) return;
      attempt = null;
      clearTimeout(current.timer);
      if (current.audio) {
        current.audio.pause();
        current.audio.srcObject = null;
      }
      stopTracks(current.stream);
      if (current.live) onStop(reason);
      onState("idle");
    }
    async function start() {
      if (attempt) return;
      const current = attempt = { live: false, ready: false, locked: false };
      onState("requesting");
      try {
        if (!media?.getUserMedia) throw Error("unsupported");
        const stream = await media.getUserMedia({
          audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: false },
          video: false,
        });
        if (attempt !== current) { stopTracks(stream); return; }
        current.stream = stream;
        const track = stream.getAudioTracks()[0];
        if (!track) throw Error("missing track");
        track.addEventListener("ended", () => {
          if (attempt === current) { stop("ended"); onError("micEnded"); }
        });
        // Never open the audio output until permission and the hold are both established.
        current.audio = makeAudio();
        current.audio.srcObject = stream;
        current.audio.volume = getVolume();
        current.live = true;
        onLive();
        current.deadline = Date.now() + maxDuration;
        current.timer = setTimeout(() => {
          if (attempt === current) { stop("timeout"); onError("micTimeout"); }
        }, maxDuration);
        await current.audio.play();
        if (attempt !== current) { current.audio.pause(); return; }
        current.ready = true;
        onState("live");
      } catch (err) {
        if (attempt !== current) return;
        stop("error");
        onError(err.name === "NotAllowedError" ? "micDenied" : "micError");
      }
    }
    function lock() {
      // A drag can never latch a pending permission request.
      if (!attempt?.ready) return false;
      attempt.locked = true;
      onState("locked");
      return true;
    }
    function release() { if (!attempt?.locked) stop(); }
    return {
      start, stop, lock, release,
      get active() { return !!attempt; },
      get live() { return !!attempt?.live; },
      get ready() { return !!attempt?.ready; },
      get locked() { return !!attempt?.locked; },
      get remaining() { return attempt?.deadline ? Math.max(0, Math.ceil((attempt.deadline - Date.now()) / 1000)) : 0; },
    };
  }
  return { create };
})();
