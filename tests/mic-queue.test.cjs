const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");
const read = name => fs.readFileSync(path.join(__dirname,"..",name),"utf8");
function env({linked=false, playing=false, preview=false, first=false}={}) {
  const html=read("index.html");
  const functions=html.slice(html.indexOf("      function pauseCampaignQueue("),html.indexOf("      function reorder("));
  const source=read("queue.js")+ `\nlet entries=[{id:"A",enabled:true},{id:"B",enabled:true},{id:"C",enabled:true}];
  let lastId="${playing ? "B" : "A"}",lastStartedAt=1000,micPausedAt=null,interruptedCampaignId="",running=true,played=new Set();
  let busy=${playing ? `{id:"B",preview:${preview},resumeFrom:{id:"${first ? "" : "A"}",at:${first ? 0 : 1000}}}` : "null"};
  const settings={interval:1,repeat:true,links:${linked ? '[{from:"A",to:"B",seconds:20}]' : '[]'}};
  const eligible=e=>e.enabled;
  `+ functions + `\n({pauseCampaignQueue,resumeCampaignQueue,nextCampaign,stopAudio(){busy=null;},disable(id){entries.find(e=>e.id===id).enabled=false;},getLast(){return lastId;}})`;
  return vm.runInNewContext(source);
}
for(const linked of [false,true]) test("waiting campaign freezes remaining time: "+(linked?"linked":"global"),()=>{
  const e=env({linked});
  const pause=6000;
  const remaining=e.nextCampaign(pause).due-pause;
  e.pauseCampaignQueue(pause);
  assert.equal(e.nextCampaign(16000).due-16000,remaining);
  e.resumeCampaignQueue(26000);
  assert.equal(e.nextCampaign(26000).due-26000,remaining);
});
test("interrupted campaign restarts immediately rather than advancing to next item",()=>{
  const e=env({playing:true});
  e.pauseCampaignQueue(7000); e.stopAudio();
  assert.equal(e.getLast(),"A");
  assert.equal(e.nextCampaign(15000).item.id,"B");
  e.resumeCampaignQueue(20000);
  assert.equal(e.nextCampaign(20000).item.id,"B"); assert.equal(e.nextCampaign(20000).due,20000);
});
test("interrupted first campaign restarts; an expired/disabled retry is skipped",()=>{
  const e=env({playing:true,first:true});
  e.pauseCampaignQueue(7000); e.stopAudio(); e.resumeCampaignQueue(20000);
  assert.equal(e.getLast(),"");
  assert.equal(e.nextCampaign(20000).item.id,"B");
  e.disable("B");
  assert.equal(e.nextCampaign(20000).item.id,"A");
});
