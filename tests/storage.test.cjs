const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");
test("reset persists an empty queue, clears installed model, preserves unrelated browser data", async () => {
  const panel = new Map([["panel", { entries:[{ id:"saved", blob:"audio" }], settings:{ groups:[1] } }]]);
  const voices = new Map([["model", "voice pack"]]);
  const database = map => ({
    transaction() {
      const tx = {
        objectStore: () => ({ clear:()=>map.clear(), put:(value,key)=>map.set(key,value) })
      };
      queueMicrotask(()=>tx.oncomplete());
      return tx;
    },
    close(){}
  });
  const localStorage = { "anons.language":"tr", "anons.theme":"dark", "other-site":"keep" };
  Object.defineProperty(localStorage, "removeItem", {value:key=>delete localStorage[key]});
  const indexedDB = {open(){ const req={result:database(voices)}; queueMicrotask(()=>req.onsuccess()); return req; }};
  const storage = vm.runInNewContext(fs.readFileSync(path.join(__dirname,"../storage.js"),"utf8")+"\nAnonsStorage",{localStorage,indexedDB});
  const defaults = { interval:15, autoBalance:true, groups:[], links:[] };
  await storage.reset(database(panel), defaults);
  assert.equal(panel.get("panel").entries.length,0);
  assert.equal(panel.get("panel").settings,defaults);
  assert.equal(voices.size,0);
  assert.deepEqual(Object.keys(localStorage),["other-site"]);
});
