"use strict";

// Linear signal amplitudes, independent of the system output volume.
const Balance = (() => {
  const targetRatio = 10 ** (3 / 20);
  const referenceVoice = 0.15; // Device speech has no readable waveform.
  const levels = new WeakMap();

  class History {
    blocks = [];
    last = null;

    add(power) {
      this.blocks.push(Number.isFinite(power) ? Math.max(0, power) : 0);
      if (this.blocks.length > 100) this.blocks.shift();
      const recent = this.rms(this.blocks.slice(-10));
      // Follow a lowered player quickly, without raising the voice on a sudden peak.
      if (recent !== null) this.last = Math.min(this.rms(this.blocks), recent * 1.25);
    }

    rms(blocks) {
      const active = blocks.filter((power) => power > 1e-10);
      if (!active.length) return null;
      // Cap isolated bursts at the 90th percentile before averaging power.
      active.sort((a, b) => a - b);
      const cap = active[Math.ceil(active.length * 0.9) - 1];
      return Math.sqrt(active.reduce((sum, value) => sum + Math.min(value, cap), 0) / active.length);
    }

    get silent() {
      return this.rms(this.blocks.slice(-10)) === null;
    }
  }

  function watch(context, source) {
    const history = new History();
    let node, interval, closed = false;
    function fallback() {
      if (closed || interval) return;
      if (node) source.disconnect(node);
      node = context.createAnalyser();
      node.fftSize = 4096;
      source.connect(node);
      const data = new Float32Array(node.fftSize);
      interval = setInterval(() => {
        node.getFloatTimeDomainData(data);
        let sum = 0;
        for (const value of data) sum += value * value;
        history.add(sum / data.length);
      }, 100);
    }
    async function start() {
      await context.audioWorklet.addModule("./level-meter.js");
      if (closed) return;
      node = new AudioWorkletNode(context, "anons-level", { numberOfOutputs: 0 });
      node.port.onmessage = ({ data }) => history.add(data);
      node.onprocessorerror = fallback;
      source.connect(node);
    }
    start().catch(fallback);
    return {
      history,
      stop() {
        closed = true;
        clearInterval(interval);
        if (node) {
          node.port?.close();
          source.disconnect(node);
        }
      },
    };
  }

  function measure(buffer) {
    const size = Math.round(buffer.sampleRate / 10);
    const powers = new Float64Array(Math.ceil(buffer.length / size));
    let peak = 0;
    for (let c = 0; c < buffer.numberOfChannels; c++) {
      const channel = buffer.getChannelData(c);
      for (let start = 0; start < channel.length; start += size) {
        const end = Math.min(start + size, channel.length);
        let sum = 0;
        for (let i = start; i < end; i++) {
          peak = Math.max(peak, Math.abs(channel[i]));
          sum += channel[i] * channel[i];
        }
        powers[start / size] += sum / ((end - start) * buffer.numberOfChannels);
      }
    }
    // Exclude pauses so long silences don't cause over-amplification.
    const gate = Math.max(...powers) * 0.001;
    const active = powers.filter((power) => power > gate);
    if (!active.length) return null;
    return { peak, rms: Math.sqrt(active.reduce((a, b) => a + b, 0) / active.length) };
  }

  async function recording(blob, audio) {
    if (levels.has(blob)) return levels.get(blob);
    if (audio.readyState < 1) {
      await new Promise((resolve, reject) => {
        audio.addEventListener("loadedmetadata", resolve, { once: true });
        audio.addEventListener("error", reject, { once: true });
        audio.addEventListener("abort", reject, { once: true });
      });
    }
    // Keep long, compressed uploads streaming instead of decoding them entirely into RAM.
    if (!(audio.duration > 0 && audio.duration <= 120)) return null;
    const decoder = new OfflineAudioContext(1, 1, 24000);
    const result = measure(await decoder.decodeAudioData(await blob.arrayBuffer()));
    levels.set(blob, result);
    return result;
  }

  function volume(ceiling, history, voice) {
    if (!history) return ceiling;
    // A silent tab retains the last usable level. Start quietly if it has never played.
    const target = (history.last ?? 0.02) * targetRatio;
    const rms = voice?.rms || referenceVoice;
    const peak = voice?.peak || 1;
    return Math.min(ceiling, target / rms, 0.85 / peak, (target * 9) / peak);
  }

  return { watch, recording, volume, History, measure };
})();
