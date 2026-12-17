const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const vm = require("node:vm");
const read = path => readFileSync(join(__dirname, "..", path), "utf8");
const html = read("index.html");
const samples = html.slice(html.indexOf("const examples ="), html.indexOf("function makeEntry("));
const { preparedClip, matchingVoice, examples, translateExample, localNarration } =
  vm.runInNewContext('let language="tr";'+samples+read("speech.js")+
    "\n({preparedClip, matchingVoice, examples, translateExample, localNarration})");

test("all six localized examples use playable offline WAVs and respect edits", () => {
  for (const [speech, items] of Object.entries(examples)) {
    assert.equal(items.length, 3);
    items.forEach(([, copy, style], i) => {
      const item = { copy, style, speech, mode: "text" };
      const clip = preparedClip(item);
      assert.equal(clip, "./samples/" + speech + "-" + i + ".wav");
      const file = readFileSync(join(__dirname, "..", clip));
      assert.equal(file.toString("ascii", 0, 4), "RIFF");
      assert.ok(file.length > 44100);
      assert.ok(read("offline.js").includes(clip.slice(2)));
      for (const change of [{copy: copy+"!"}, {style: "custom"}, {voice: "device"}, {mode:"ai"},
        {speech: speech === "tr" ? "en" : "tr"}]) assert.equal(preparedClip({...item, ...change}), null);
    });
  }
});
test("English-only devices never speak Turkish with an English voice", () => {
  const en = { lang: "en-US", voiceURI: "default" };
  const tr = { lang: "tr_TR", voiceURI: "turkish" };
  assert.equal(matchingVoice([en], "tr", "default"), null);
  assert.equal(matchingVoice([en, tr], "tr", "default"), null);
  assert.equal(matchingVoice([en, tr], "en", "turkish"), null);
  assert.equal(matchingVoice([en, tr], "tr", "turkish"), tr);
  assert.equal(matchingVoice([en, tr], "en", "default"), en);
  assert.equal(matchingVoice([], "tr"), null);
});
test("language changes replace sample text and speech but preserve custom campaigns", () => {
  const item = { mode:"text", sample:0, speech:"en", copy:examples.en[0][1], voice:"default" };
  translateExample(item);
  assert.equal(item.speech, "tr");
  assert.equal(item.copy, examples.tr[0][1]);
  assert.equal(item.voice, "");
  const custom = {mode:"text", speech:"en", copy:"Daily offer"};
  translateExample(custom);
  assert.equal(custom.copy, "Daily offer");
  assert.equal(custom.speech, "en");
});

test("Yelda is opt-in, even when it is the only available voice", () => {
  const yelda = { name: "Yelda", voiceURI: "com.apple.Yelda", lang: "tr-TR" };
  assert.equal(matchingVoice([yelda], "tr", ""), null);
  assert.equal(matchingVoice([yelda], "tr", "com.apple.Yelda"), yelda);
});
test("F2 synthesizes edits, language and pace changes, then reuses exact matches", async () => {
  const calls = [];
  const mock = {
    spokenText: text => text,
    Worker: class {
      postMessage(data) {
        calls.push(data);
        this.onmessage({data: {type: "created", blob: data.text}});
      }
    },
  };
  const speak = vm.runInNewContext(read("speech.js")+"\nlocalNarration", mock);
  const item = {copy:"Bugün %20 indirim", speech:"tr", style:"normal"};
  await speak({}, item);
  await speak({}, item);
  assert.equal(calls.length, 1);
  await speak({}, {...item, copy: "Bugün %30 indirim"});
  await speak({}, {...item, style: "bright"});
  await speak({}, {...item, speech:"en"});
  assert.equal(calls.length, 4);
  assert.ok(calls.every(job => job.voice === "F2"));
  assert.notEqual(calls[0].text, calls[1].text);
});
