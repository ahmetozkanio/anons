const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");

function environment(initial = 0.12) {
  const track = { volume: initial, paused: false, ended: false };
  const elements = [track];
  const timers = new Map(); let i = 0, listener;
  const documentEvents = {}, windowEvents = {};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../extension/source.js"), "utf8"), {
    document: { querySelectorAll: () => elements, addEventListener: (event, fn) => documentEvents[event] = fn },
    window: { addEventListener: (event, fn) => windowEvents[event] = fn },
    chrome: { runtime: { id: "extension", onMessage: { addListener: fn => listener = fn } } },
    setTimeout: (fn, delay) => (timers.set(++i, {fn,delay}), i),
    clearTimeout: id => timers.delete(id),
  });
  function send(action, level, session="test") {
    let reply;
    listener({ channel: "anons-source", session, action, level }, {id:"extension"}, result => reply=result);
    return reply;
  }
  return { track, elements, send, timers, documentEvents, windowEvents };
}
test("connection leaves the source music at its exact original volume", () => {
  const e = environment();
  assert.equal(e.send("connect").ok, true);
  assert.equal(e.track.volume, .12);
  assert.equal(e.send("level", 1).ok, true);
  assert.equal(e.track.volume, .12);
});
test("ducking multiplies the original player volume and heartbeat does not compound it", () => {
  const e = environment();
  e.send("connect");
  e.send("level", .2);
  assert.equal(e.track.volume, .024);
  for (let i=0;i<10;i++) e.send("level", .2);
  assert.equal(e.track.volume, .024);
  e.send("level", 1);
  assert.equal(e.track.volume, .12);
});
test("changing tracks and disconnecting restores both original volumes", () => {
  const e = environment();
  e.send("connect");
  e.send("level", .2);
  const next = {volume: .5, paused: false, ended: false};
  e.elements.push(next); e.documentEvents.play();
  assert.equal(next.volume, .1);
  e.send("disconnect");
  assert.equal(e.track.volume, .12);
  assert.equal(next.volume, .5);
  assert.equal(e.timers.size, 0);
});
test("lease expiry and navigation release ducking", () => {
  const e = environment(); e.send("connect"); e.send("level", .2);
  const lease = [...e.timers.values()][0];
  assert.equal(lease.delay, 30000); lease.fn();
  assert.equal(e.track.volume,.12);
  e.send("level", .1); e.windowEvents.pagehide();
  assert.equal(e.track.volume,.12);
});
test("invalid and unrelated sessions cannot alter player's volume", () => {
  const e = environment(); e.send("connect");
  assert.equal(e.send("level", .2, "another").ok, false);
  assert.equal(e.send("level", -1).ok, false);
  assert.equal(e.track.volume,.12);
});
test("no playing source does not claim a connection", () => {
  const e = environment(); e.track.paused=true;
  assert.equal(e.send("connect").error,"noMedia");
});
