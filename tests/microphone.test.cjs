const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");
function environment({deferred = false, fail = false, denied = false} = {}) {
  let resolve, nextTimer, end;
  const states = [], events = [], errors = [];
  const track = { stopped: false, stop(){ this.stopped=true; }, addEventListener(_, fn) { end=fn; } };
  const stream = { getTracks:()=>[track], getAudioTracks:()=>[track] };
  const audio = { async play(){ if(fail) throw Error("blocked"); this.playing=true; }, pause(){ this.playing=false; } };
  const api = vm.runInNewContext(fs.readFileSync(path.join(__dirname,"../microphone.js"),"utf8")+"\nLiveMicrophone", {
    setTimeout(fn, ms){ nextTimer={fn,ms}; return 1; }, clearTimeout(){ nextTimer=null; }
  });
  const mic=api.create({
    media: { getUserMedia: () => denied ? Promise.reject(Object.assign(Error("denied"),{name:"NotAllowedError"})) : deferred ? new Promise(r=>resolve=r) : Promise.resolve(stream) },
    makeAudio:()=>audio, getVolume:()=>.7,
    onState:s=>states.push(s), onLive:()=>events.push("duck"), onStop:()=>events.push("restore"), onError:e=>errors.push(e)
  });
  return { mic, track, audio, stream, states, events, errors, grant:()=>resolve(stream), timeout:()=>nextTimer.fn(), limit:()=>nextTimer.ms, ended:()=>end() };
}
test("mic starts on hold, restores music and stops all tracks on release", async()=>{
  const e=environment(); await e.mic.start();
  assert.equal(e.audio.srcObject,e.stream); assert.equal(e.audio.volume,.7);
  assert.deepEqual(e.states,["requesting","live"]); assert.deepEqual(e.events,["duck"]);
  e.mic.stop(); assert.equal(e.track.stopped,true); assert.equal(e.audio.srcObject,null);
  assert.deepEqual(e.events,["duck","restore"]); assert.equal(e.mic.active,false);
});
test("permission granted after release never activates mic",async()=>{
  const e=environment({deferred:true}); const pending=e.mic.start(); e.mic.stop(); e.grant(); await pending;
  assert.equal(e.track.stopped,true); assert.deepEqual(e.events,[]); assert.equal(e.mic.active,false);
});
test("playback failure restores music and stops capture",async()=>{
  const e=environment({fail:true}); await e.mic.start();
  assert.deepEqual(e.events,["duck","restore"]); assert.equal(e.track.stopped,true); assert.deepEqual(e.errors,["micError"]);
});
test("permission denied never ducks music",async()=>{
  const e=environment({denied:true}); await e.mic.start();
  assert.deepEqual(e.events,[]); assert.deepEqual(e.errors,["micDenied"]);
});
test("60-second timeout disables mic even if the button is still held",async()=>{
  const e=environment(); await e.mic.start(); assert.equal(e.limit(),60000); e.timeout();
  assert.deepEqual(e.errors,["micTimeout"]); assert.deepEqual(e.events,["duck","restore"]); assert.equal(e.track.stopped,true);
});
test("device disconnection stops capture and restores music",async()=>{
  const e=environment(); await e.mic.start(); e.ended();
  assert.deepEqual(e.events,["duck","restore"]); assert.deepEqual(e.errors,["micEnded"]); assert.equal(e.mic.active,false);
});
test("explicit lock keeps capture and ducking active after releasing; stop still restores music", async ()=>{
  const e=environment(); await e.mic.start();
  assert.equal(e.mic.lock(),true);
  e.mic.release();
  assert.equal(e.mic.locked,true);
  assert.equal(e.track.stopped,false);
  assert.deepEqual(e.events,["duck"]);
  e.mic.stop();
  assert.equal(e.track.stopped,true);
  assert.deepEqual(e.events,["duck","restore"]);
});
test("locked microphone is still subject to the original sixty-second safety timer", async ()=>{
  const e=environment(); await e.mic.start(); e.mic.lock(); e.mic.release();
  e.timeout(); assert.equal(e.mic.locked,false); assert.equal(e.track.stopped,true);
  assert.deepEqual(e.events,["duck","restore"]);
});
test("a slide cannot latch a pending permission request",async()=>{
  const e=environment({deferred:true}); const pending=e.mic.start();
  assert.equal(e.mic.lock(),false); e.mic.release(); e.grant(); await pending;
  assert.equal(e.mic.active,false); assert.equal(e.track.stopped,true); assert.deepEqual(e.events,[]);
});
test("production microphone callbacks duck connected music at configured percentage and restore on stop", async()=>{
  const html=fs.readFileSync(path.join(__dirname,"../index.html"),"utf8");
  const callbacks=html.slice(html.indexOf("      const microphone = LiveMicrophone.create("), html.indexOf('      $("openMic").onclick'));
  const sandbox={
    navigator:{mediaDevices:{getUserMedia:async()=>({getTracks:()=>[track],getAudioTracks:()=>[track]})}},
    Audio:class {volume=1;async play(){} pause(){}},
    setTimeout,clearTimeout,setInterval,clearInterval,
    stopSample(){},pauseCampaignQueue(){},resumeCampaignQueue(){},stopAudio(){},
    micDisplay(){},voiceVolume:()=>0.8,render(){},updatePlayer(){},
    $:()=>({}),t:key=>key,
  };
  const track={stop(){},addEventListener(){}};
  const source=fs.readFileSync(path.join(__dirname,"../music-output.js"),"utf8")+"\n"+
    fs.readFileSync(path.join(__dirname,"../microphone.js"),"utf8")+"\n"+
    'const settings={duck:80}; const musicOutput=MusicOutput.create({}); function musicLevel(v,immediate){musicOutput.setLevel(v,immediate);}\n'+callbacks+'\n({microphone,musicOutput,settings})';
  const {microphone,musicOutput,settings}=vm.runInNewContext(source,sandbox);
  assert.equal(musicOutput.audio.volume,1);
  await microphone.start();
  assert.ok(Math.abs(musicOutput.audio.volume-.2)<1e-9);
  microphone.lock(); microphone.release();
  assert.ok(Math.abs(musicOutput.audio.volume-.2)<1e-9);
  microphone.stop();
  assert.equal(musicOutput.audio.volume,1);
  settings.duck=50;
  await microphone.start();
  assert.equal(musicOutput.audio.volume,.5);
  microphone.release();
  assert.equal(musicOutput.audio.volume,1);
});
