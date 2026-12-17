const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const vm = require("node:vm");
const code = file => readFileSync(join(__dirname, "..", file), "utf8");
const { History, volume, measure, recording } = vm.runInNewContext(code("balance.js") + "\nBalance");
const near = (value, target) => assert.ok(Math.abs(value - target) < 1e-6, value + " vs " + target);
const music = (level, count = 100, history = new History()) => {
  for (let i = 0; i < count; i++) history.add(level ** 2);
  return history;
};
const voice = { peak: 0.7, rms: 0.12 };

test("12% player amplitude follows proportionally, even at a fixed system volume", () => {
  const full = volume(0.8, music(0.06), voice);
  near(volume(0.8, music(0.06 * 0.12), voice), full * 0.12);
  near(20 * Math.log10(full * voice.rms / 0.06), 3);
});
test("one loud burst is ignored and a sustained drop is followed within a second", () => {
  const history = music(0.01);
  history.add(1);
  near(history.last, 0.01);
  music(0.15, 100, history);
  music(0.015, 10, history);
  assert.ok(history.last < 0.02);
  music(0.015, 90, history);
  near(history.last, 0.015);
  assert.equal(history.blocks.length, 100);
});
test("silence starts quietly and preserves a previous reading", () => {
  const history = music(0);
  assert.ok(volume(0.8, history) < 0.2);
  music(0.008, 30, history);
  music(0, 140, history);
  near(history.last, 0.008);
  assert.ok(history.silent);
});
test("manual, disconnected, peak and user limits", () => {
  assert.equal(volume(0.8, null), 0.8);
  assert.equal(volume(0.8, false), 0.8);
  assert.equal(volume(0.35, music(0.5), voice), 0.35);
  assert.ok(volume(1, music(1), { peak: 1.1, rms: 0.2 }) * 1.1 <= 0.85);
  assert.ok(volume(1, music(0.01), { peak: 1, rms: 0.01 }) < 0.13);
});
test("voice analysis excludes pauses and handles silent / long clips", async () => {
  const channel = new Float32Array(200);
  const buffer = { length: 200, sampleRate: 100, numberOfChannels: 1, getChannelData: () => channel };
  assert.equal(measure(buffer), null);
  channel.fill(0.12, 100);
  near(measure(buffer).rms, 0.12);
  assert.equal(await recording({}, { readyState: 1, duration: 180 }), null);
});
test("actual sample WAVs produce consistent output levels at low music volume", () => {
  for (const name of ["M1", "F1", "en"]) {
    const wav = readFileSync(join(__dirname, "../samples", name + ".wav"));
    const pcm = new Int16Array(wav.buffer, wav.byteOffset + 44, (wav.length - 44) / 2);
    const measured = measure({ length: pcm.length, sampleRate: wav.readUInt32LE(24),
      numberOfChannels: 1, getChannelData: () => Float32Array.from(pcm, n => n / 32768) });
    const gain = volume(0.8, music(0.012), measured);
    near(gain * measured.rms, 0.012 * 10 ** (3 / 20));
  }
});
test("stereo worklet measures power without phase cancellation", () => {
  let Meter;
  vm.runInNewContext(code("level-meter.js"), {
    sampleRate: 48000, AudioWorkletProcessor: class {}, registerProcessor: (_, cls) => Meter = cls,
  });
  const meter = new Meter();
  const power = [];
  meter.port = { postMessage: value => power.push(value) };
  const data = [new Float32Array(128).fill(0.1), new Float32Array(128).fill(-0.1)];
  for (let i = 0; i < 38; i++) meter.process([data]);
  assert.equal(power.length, 1);
  near(power[0], 0.01);
});
