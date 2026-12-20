const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const vm = require("node:vm");
const Queue = vm.runInNewContext(readFileSync(join(__dirname, "../queue.js"), "utf8") + "\nCampaignQueue");
const entries = ["A", "B", "C", "D"].map(id => ({id}));
const links = [{from:"A",to:"B",seconds:0},{from:"B",to:"C",seconds:120}];
const plan = (last, at, now, allowed = () => true, groups = links, list = entries) =>
  Queue.next(list, groups, last, at, now, 900, allowed);
const ids = list => Array.from(list, e => e.id);
test("legacy ungrouped campaigns preserve the 15-minute start-to-start interval", () => {
  assert.equal(plan("",0,1).item.id,"A");
  const next = plan("A",1000,2000,()=>true,[]);
  assert.equal(next.item.id,"B");
  assert.equal(next.due,901000);
});
test("zero-gap continuation is ready at completion; custom and global gaps remain distinct", () => {
  const next = plan("A",1000,10000);
  assert.equal(next.item.id,"B");
  assert.equal(next.seconds,0);
  assert.equal(next.linked,true);
  assert.equal(plan("B",10000,20000).due,130000);
  assert.equal(plan("C",130000,135000).due,1030000);
  assert.equal(plan("D",1030000,1035000).due,1930000);
  assert.equal(plan("D",1030000,1035000).linked,false);
});
test("skipping disabled or already-played members does not introduce another group wait", () => {
  const next = plan("A",1000,10000,e=>e.id!=="B");
  assert.equal(next.item.id,"C");
  assert.equal(next.due,121000);
  assert.equal(next.linked,true);
  const outside = plan("A",1000,10000,e=>e.id==="D");
  assert.equal(outside.item.id,"D");
  assert.equal(outside.due,901000);
  assert.equal(outside.linked,false);
});
test("eligibility is evaluated at each candidate's actual scheduled time", () => {
  const next=plan("A",1000,2000,(e,when)=>e.id==="C" && when.getTime()===121000);
  assert.equal(next.item.id,"C");
  assert.equal(next.due,121000);
});
test("no eligible campaigns and one-item repeat", () => {
  assert.equal(plan("A",1000,2000,()=>false),null);
  const next=plan("A",1000,2000,e=>e.id==="A");
  assert.equal(next.linked,false);
  assert.equal(next.due,901000);
});
test("linked groups move together without changing internal order or intervals", () => {
  assert.deepEqual(ids(Queue.move(entries,links,"B",3)),["D","A","B","C"]);
  assert.deepEqual(ids(Queue.move(entries,links,"D",1)),["D","A","B","C"]);
  assert.equal(Queue.move(entries,links,"A",1),entries);
  const moved=Queue.move(entries,links,"B",3);
  assert.equal(Queue.normalize(moved,links).length,2);
});
test("two adjacent groups can exchange positions", () => {
  const edges=[{from:"A",to:"B",seconds:0},{from:"C",to:"D",seconds:30}];
  assert.deepEqual(ids(Queue.move(entries,edges,"A",3)),["C","D","A","B"]);
  assert.deepEqual(ids(Queue.move(entries,edges,"D",0)),["C","D","A","B"]);
});
test("links can be edited or removed; deleting campaigns clears only stale edges", () => {
  const changed=Queue.setLink(entries,links,"A","B",60);
  assert.equal(Queue.edge(changed,"A","B").seconds,60);
  assert.equal(Queue.setLink(entries,changed,"A","B",null).length,1);
  assert.equal(Queue.normalize(entries.filter(e=>e.id!=="A"),links).length,1);
  assert.equal(Queue.normalize(entries.filter(e=>e.id!=="B"),links).length,0);
  assert.equal(Queue.normalize(entries,[{from:"A",to:"B",seconds:-1}]).length,0);
  assert.equal(Queue.normalize(entries,[{from:"A",to:"B",seconds:86401}]).length,0);
});
test("members can be reordered within a group while preserving the positional gaps", () => {
  const result = Queue.moveItem(entries, links, "C", 0);
  assert.deepEqual(ids(result.entries), ["C","A","B","D"]);
  assert.equal(Queue.edge(result.links,"C","A").seconds,0);
  assert.equal(Queue.edge(result.links,"A","B").seconds,120);
  assert.equal(Queue.normalize(result.entries,result.links).length,2);
});
test("a member dropped onto a standalone campaign leaves its group without joining the target", () => {
  const result = Queue.moveItem(entries,links,"B",3);
  assert.deepEqual(ids(result.entries),["A","C","D","B"]);
  assert.equal(Queue.edge(result.links,"A","C").seconds,120);
  assert.equal(result.links.length,1);
});
test("a standalone member dropped on a group joins it with one immediate transition", () => {
  const result=Queue.moveItem(entries,links,"D",1);
  assert.deepEqual(ids(result.entries),["A","D","B","C"]);
  assert.equal(Queue.edge(result.links,"A","D").seconds,0);
  assert.equal(Queue.edge(result.links,"D","B").seconds,0);
  assert.equal(Queue.edge(result.links,"B","C").seconds,120);
});
test("dragging members between groups preserves remaining group intervals", () => {
  const list=["A","B","C","D","E"].map(id=>({id}));
  const edges=[{from:"A",to:"B",seconds:30},{from:"C",to:"D",seconds:60},{from:"D",to:"E",seconds:120}];
  const result=Queue.moveItem(list,edges,"A",3);
  assert.deepEqual(ids(result.entries),["B","C","D","A","E"]);
  assert.equal(Queue.edge(result.links,"C","D").seconds,60);
  assert.equal(Queue.edge(result.links,"D","A").seconds,0);
  assert.equal(Queue.edge(result.links,"A","E").seconds,120);
  assert.equal(result.links.length,3);
});
test("standalone campaign sorting still works and invalid drops are ignored", () => {
  const result=Queue.moveItem(entries,[],"A",3);
  assert.deepEqual(ids(result.entries),["B","C","D","A"]);
  assert.equal(result.links.length,0);
  assert.equal(Queue.moveItem(entries,links,"Q",1).entries,entries);
  assert.equal(Queue.moveItem(entries,links,"A",0).entries,entries);
});
test("existing campaigns retain their visible color when migrating and moving", () => {
  const items = ["A", "B", "C", "D"].map(id => ({id}));
  assert.equal(Queue.assignTones(items), true);
  const tones = Object.fromEntries(items.map(item => [item.id, item.tone]));
  assert.deepEqual(tones, {A:0, B:1, C:2, D:0});
  const moved = Queue.moveItem(items, links, "C", 0);
  const blockMoved = Queue.move(moved.entries, moved.links, "D", 0);
  const reloaded = JSON.parse(JSON.stringify(blockMoved));
  assert.equal(Queue.assignTones(reloaded), false);
  assert.deepEqual(Object.fromEntries(reloaded.map(item => [item.id, item.tone])), tones);
});
test("new campaigns use a least-used color and do not recolor old campaigns", () => {
  const items = [{id:"A",tone:2}, {id:"B",tone:2}, {id:"C",tone:0}];
  assert.equal(Queue.nextTone(items),1);
  assert.equal(Queue.assignTones(items),false);
  assert.deepEqual(items.map(item => item.tone),[2,2,0]);
  assert.equal(Queue.nextTone([]),0);
});
test("group names and collapsed state survive member and group reordering", () => {
  let counter = 0;
  const newId = () => "group-" + ++counter;
  const original = Queue.groupRecords(entries,links,[],newId);
  original[0].name = "Morning offers";
  original[0].collapsed = true;
  const moved = Queue.moveItem(entries,links,"C",0);
  const reordered = Queue.move(moved.entries,moved.links,"D",0);
  const updated = Queue.groupRecords(reordered,moved.links,original,newId);
  assert.equal(updated[0].id,original[0].id);
  assert.equal(updated[0].name,"Morning offers");
  assert.equal(updated[0].collapsed,true);
  assert.equal(counter,1);
  assert.deepEqual(Array.from(updated[0].members),["C","A","B"]);
});
test("detaching a middle member places it after the group and bridges the remaining members", () => {
  const result = Queue.detach(entries,links,"B");
  assert.deepEqual(ids(result.entries),["A","C","B","D"]);
  assert.equal(Queue.edge(result.links,"A","C").seconds,120);
  assert.equal(result.links.length,1);
  assert.equal(Queue.detach(entries,links,"D").entries,entries);
});
test("detaching first or last member preserves remaining link and groups of two dissolve", () => {
  let result = Queue.detach(entries,links,"A");
  assert.deepEqual(ids(result.entries),["B","C","A","D"]);
  assert.equal(Queue.edge(result.links,"B","C").seconds,120);
  result = Queue.detach(entries,links,"C");
  assert.deepEqual(ids(result.entries),["A","B","C","D"]);
  assert.equal(Queue.edge(result.links,"A","B").seconds,0);
  result = Queue.detach(result.entries,result.links,"B");
  assert.equal(result.links.length,0);
});
test("a named group survives detachment but groups of two disappear on ungrouping", () => {
  const old = [{id:"g",name:"Daily",collapsed:true,members:["A","B","C"]}];
  const a = Queue.detach(entries, links, "A");
  const updated = Queue.groupRecords(a.entries,a.links,old);
  assert.equal(updated[0].id,"g");
  assert.equal(updated[0].name,"Daily");
  assert.equal(updated[0].collapsed,true);
  const b = Queue.detach(a.entries,a.links,"B");
  assert.equal(Queue.groupRecords(b.entries,b.links,updated).length,0);
});
test("large groups and split/merge keep unique metadata records", () => {
  const list = Array.from({length:50},(_,i)=>({id:String(i)}));
  const edges = list.slice(1).map((item,i)=>({from:list[i].id,to:item.id,seconds:i}));
  let count=0; const makeId=()=>String(++count);
  const old=Queue.groupRecords(list,edges,[],makeId);
  old[0].name="Offers"; old[0].collapsed=true;
  const split=Queue.setLink(list,edges,"24","25",null);
  const groups=Queue.groupRecords(list,split,old,makeId);
  assert.deepEqual(Array.from(groups,g=>g.members.length),[25,25]);
  assert.equal(groups[0].name,"Offers");
  assert.notEqual(groups[1].id,groups[0].id);
  assert.equal(Queue.groupRecords(list,edges,groups,makeId)[0].name,"Offers");
});

test("group accent colors migrate, stay attached to group IDs, and distinguish multiple groups", () => {
  const edges=[{from:"A",to:"B",seconds:0},{from:"C",to:"D",seconds:30}];
  let n=0; const id=()=> "g" + ++n;
  const initial=Queue.groupRecords(entries,edges,[],id);
  assert.notEqual(initial[0].tone,initial[1].tone);
  const moved=Queue.move(entries,edges,"C",0);
  const again=Queue.groupRecords(moved,edges,initial,id);
  assert.equal(again[0].id,initial[1].id);
  assert.equal(again[0].tone,initial[1].tone);
  assert.equal(again[1].tone,initial[0].tone);
  assert.equal(n,2);
  const extended=[...entries,{id:"E"},{id:"F"}];
  const newGroups=Queue.groupRecords(extended,[...edges,{from:"E",to:"F",seconds:0}],initial,id);
  assert.equal(new Set(newGroups.map(g=>g.tone)).size,3);
});
