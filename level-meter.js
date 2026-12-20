// Side chain only. Send a power reading every 100 ms, never the captured audio.
class LevelMeter extends AudioWorkletProcessor {
  frames = 0;
  energy = 0;
  process([channels]) {
    if (!channels?.length) return true;
    const count = channels[0].length;
    let sum = 0;
    for (const channel of channels) {
      for (let i = 0; i < count; i++) sum += channel[i] * channel[i];
    }
    this.energy += sum / channels.length;
    this.frames += count;
    if (this.frames >= sampleRate / 10) {
      this.port.postMessage(this.energy / this.frames);
      this.energy = this.frames = 0;
    }
    return true;
  }
}
registerProcessor("anons-level", LevelMeter);
