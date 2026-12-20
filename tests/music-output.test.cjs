const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const vm = require("node:vm");

function environment() {
  let now = 0;
  let id = 0;
  const timers = new Map();
  class Audio {
    volume = 1;
    async play() { this.playing = true; }
    pause() { this.playing = false; }
  }
  class AudioContext {
    constructor(options) { this.options = options; }
    setSinkId() {}
  }
  const source = readFileSync(join(__dirname, "../music-output.js"), "utf8");
  const output = vm.runInNewContext(source + "\nMusicOutput", {
    Audio, AudioContext, performance: { now: () => now },
    setInterval: fn => (timers.set(++id, fn), id),
    clearInterval: id => timers.delete(id),
  });
  return { output, timers, advance(ms) {
    now += ms;
    for (const fn of [...timers.values()]) fn();
  }};
}

test("tab capture requests 48 kHz stereo and disables speech processing", () => {
  const options = environment().output.captureOptions();
  assert.equal(options.audio.channelCount, 2);
  assert.equal(options.audio.sampleRate, 48000);
  for (const key of ["echoCancellation", "noiseSuppression", "autoGainControl"])
    assert.equal(options.audio[key], false);
  assert.equal(options.audio.suppressLocalAudioPlayback, true);
});
test("the stereo quality test and production connection use one capture configuration", () => {
  const probe = readFileSync(join(__dirname, "capture-quality.html"), "utf8");
  const page = readFileSync(join(__dirname, "../index.html"), "utf8");
  assert.ok(probe.includes("const options=MusicOutput.captureOptions();"));
  assert.ok(probe.includes("getDisplayMedia(options)"));
  assert.ok(page.includes("getDisplayMedia(MusicOutput.captureOptions())"));
});
test("measurement uses a silent sink and playback latency", () => {
  const ctx = environment().output.measurementContext();
  assert.equal(ctx.options.sinkId.type, "none");
  assert.equal(ctx.options.latencyHint, "playback");
});
test("music uses the original stream and full volume when idle", async () => {
  const stream = {};
  const { output, timers } = environment();
  const player = output.create(stream);
  await player.start();
  assert.equal(player.audio.srcObject, stream);
  assert.equal(player.audio.volume, 1);
  assert.equal(player.audio.playing, true);
  assert.equal(timers.size, 0);
  player.stop();
  assert.equal(player.audio.playing, false);
  assert.equal(player.audio.srcObject, null);
});
test("ducking and restoring leave the stream unchanged", () => {
  const { output, advance, timers } = environment();
  const stream = {};
  const player = output.create(stream);
  player.setLevel(0.2);
  advance(140);
  assert.ok(player.audio.volume > 0.2 && player.audio.volume < 1);
  advance(140);
  assert.ok(Math.abs(player.audio.volume - 0.2) < 1e-9);
  player.setLevel(1);
  advance(450);
  assert.equal(player.audio.volume, 1);
  assert.equal(player.audio.srcObject, stream);
  assert.equal(timers.size, 0);
});
test("interrupted fades and background timers cannot leave music ducked", () => {
  const { output, advance, timers } = environment();
  const player = output.create({}, 0.4);
  assert.equal(player.audio.volume, 0.4);
  player.setLevel(1);
  advance(80);
  player.setLevel(0.2, true);
  assert.equal(player.audio.volume, 0.2);
  assert.equal(timers.size, 0);
  player.setLevel(1);
  player.stop();
  advance(1000);
  assert.equal(timers.size, 0);
  assert.equal(player.audio.srcObject, null);
});

function connectionEnvironment({ startFails = false, valid = true } = {}) {
  const tracks = [
    { getSettings: () => ({ suppressLocalAudioPlayback: true, channelCount: 2 }), stop() { this.stopped = true; } },
    { getSettings: () => ({ displaySurface: valid ? "browser" : "window" }), stop() { this.stopped = true; } },
  ];
  const captured = {
    getAudioTracks: () => [tracks[0]],
    getVideoTracks: () => [tracks[1]],
    getTracks: () => tracks,
  };
  const player = {
    audio: {},
    start: async () => { if (startFails) throw Error("blocked"); },
    setLevel(value) { this.level = value; },
    stop() { this.stopped = true; },
  };
  const measurement = {
    resume: async () => true,
    close: async function () { this.closed = true; },
    createMediaStreamSource: () => ({}),
  };
  const meter = { stop() { this.stopped = true; } };
  const elements = {};
  const reports = [];
  const html = readFileSync(join(__dirname, "../index.html"), "utf8");
  const connection = html.slice(html.indexOf("      function musicLevel("), html.indexOf("      function spokenText("));
  const sandbox = {
    microphone: { live: false, stop() { this.live = false; } },
    micConnection: () => {},
    $: key => elements[key] ??= { close() {}, classList: { add() {}, remove() {} } },
    MusicOutput: {
      acquireCapture: async () => () => { measurement.released = true; },
      measurementContext: () => measurement,
      captureOptions: environment().output.captureOptions,
      create: (_, volume) => { player.level = volume; return player; },
    },
    Balance: { watch: () => meter },
    navigator: {
      mediaDevices: {
        getDisplayMedia: async () => captured,
        getSupportedConstraints: () => ({ suppressLocalAudioPlayback: true }),
      },
    },
    MediaStream: class { constructor(tracks) { this.tracks = tracks; } },
    setTimeout, clearTimeout, t: key => key,
    report: (message, error) => reports.push({ message, error }),
    outputs: () => {}, console,
  };
  const api = vm.runInNewContext(
    'let stream=null, releaseCapture, ctx, musicOutput, musicMeter, busy=null; const settings={duck:80};\n' +
      connection + '\n({connect:$("connect").onclick, disconnect, musicLevel, startDucked(){busy={ducking:true};}})',
    sandbox);
  return { ...api, tracks, player, measurement, meter, reports, elements };
}

test("connection initializes one playback path; disconnect stops both capture tracks", async () => {
  const env = connectionEnvironment();
  await env.connect();
  assert.equal(env.player.level, 1);
  assert.equal(env.reports.at(-1).message, "connected");
  env.musicLevel(0.2);
  assert.equal(env.player.level, 0.2);
  env.musicLevel(1);
  assert.equal(env.player.level, 1);
  env.disconnect();
  assert.ok(env.tracks.every(track => track.stopped));
  assert.ok(env.player.stopped && env.measurement.closed && env.meter.stopped && env.measurement.released);
});

test("connection during an announcement starts ducked", async () => {
  const env = connectionEnvironment();
  env.startDucked();
  await env.connect();
  assert.ok(Math.abs(env.player.level - 0.2) < 1e-9);
  env.disconnect();
});

test("failed playback releases the shared tab instead of leaving it muted", async () => {
  const env = connectionEnvironment({ startFails: true });
  await env.connect();
  assert.ok(env.tracks.every(track => track.stopped));
  assert.ok(env.player.stopped && env.measurement.closed);
  assert.equal(env.reports.at(-1).message, "musicPlaybackError");
  assert.equal(env.elements.connect.disabled, false);
});

test("invalid share selection releases all tracks", async () => {
  const env = connectionEnvironment({ valid: false });
  await env.connect();
  assert.ok(env.tracks.every(track => track.stopped));
  assert.equal(env.reports.at(-1).message, "pickTab");
  assert.equal(env.elements.connect.disabled, false);
});

test("a second audio capture in the same origin is rejected until the first releases the lock", async () => {
  let locked = false;
  const navigator = {locks: {async request(name, options, callback) {
    assert.equal(name, "anons-tab-audio");
    assert.equal(options.ifAvailable, true);
    if (locked) return callback(null);
    locked = true;
    try { await callback({name}); } finally { locked = false; }
  }}};
  const source = readFileSync(join(__dirname, "../music-output.js"), "utf8");
  const output = vm.runInNewContext(source + "\nMusicOutput", {navigator});
  const release = await output.acquireCapture();
  assert.equal(typeof release,"function");
  assert.equal(await output.acquireCapture(),null);
  release();
  await new Promise(resolve => setImmediate(resolve));
  const again=await output.acquireCapture();
  assert.equal(typeof again,"function");
  again();
});
