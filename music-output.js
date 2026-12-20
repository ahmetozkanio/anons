"use strict";

// Keep the captured music on the browser's native media playback path.
// Web Audio is used separately for level measurement, never to render music.
const MusicOutput = (() => {
  function captureOptions() {
    return {
      video: true,
      audio: {
        suppressLocalAudioPlayback: true,
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false,
        channelCount: 2,
        sampleRate: 48000,
      },
      selfBrowserSurface: "exclude",
      systemAudio: "exclude",
      surfaceSwitching: "exclude",
      monitorTypeSurfaces: "exclude",
    };
  }

  // At most one Anons page or diagnostic may capture audio at a time.
  function acquireCapture() {
    if (!globalThis.navigator?.locks) return Promise.resolve(() => {});
    return new Promise((resolve, reject) => {
      navigator.locks.request("anons-tab-audio", { ifAvailable: true }, lock => {
        if (!lock) { resolve(null); return; }
        return new Promise(release => resolve(release));
      }).catch(reject);
    });
  }

  function measurementContext() {
    const options = { latencyHint: "playback" };
    if ("setSinkId" in AudioContext.prototype) options.sinkId = { type: "none" };
    try {
      return new AudioContext(options);
    } catch {
      // Older browsers may not support a silent output device.
      return new AudioContext({ latencyHint: "playback" });
    }
  }

  function create(mediaStream, initialVolume = 1) {
    const audio = new Audio();
    audio.srcObject = mediaStream;
    audio.volume = initialVolume;
    let timer, closed = false;

    function setLevel(value, immediate = false) {
      if (closed) return;
      clearInterval(timer);
      const from = audio.volume;
      const to = Math.min(1, Math.max(0, value));
      if (immediate || from === to) {
        audio.volume = to;
        return;
      }
      // Use elapsed time so a delayed callback does not stretch the fade.
      const duration = to < from ? 280 : 450;
      const start = performance.now();
      const step = () => {
        const progress = Math.min(1, Math.max(20, performance.now() - start) / duration);
        audio.volume = from + (to - from) * progress;
        if (progress === 1) clearInterval(timer);
      };
      timer = setInterval(step, 20);
      step();
    }

    return {
      audio,
      start: () => audio.play(),
      setLevel,
      stop() {
        closed = true;
        clearInterval(timer);
        audio.pause();
        audio.srcObject = null;
      },
    };
  }

  return { captureOptions, acquireCapture, measurementContext, create };
})();
