// Read common Turkish retail amounts and percentages as words before synthesis.
function turkishNumber(raw) {
  if (raw.length > 12) return raw;
  const ones = ["", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz"];
  const tens = ["", "on", "yirmi", "otuz", "kırk", "elli", "altmış", "yetmiş", "seksen", "doksan"];
  const groups = ["", "bin", "milyon", "milyar"];
  const out = [];
  let n = Number(raw);
  for (let i = 0; n; i++, n = Math.floor(n / 1000)) {
    const v = n % 1000;
    if (!v) continue;
    const h = Math.floor(v / 100);
    out.unshift(
      i === 1 && v === 1
        ? "bin"
        : [h > 1 ? ones[h] : "", h ? "yüz" : "", tens[Math.floor(v / 10) % 10], ones[v % 10], groups[i]]
            .filter(Boolean)
            .join(" "),
    );
  }
  return out.join(" ") || "sıfır";
}
function prepareSpeech(copy, lang) {
  if (lang === "en") return spokenText(copy, lang).replace(/%\s*(\d+)/g, "$1 percent");
  let text = copy
    .replace(/\b\d{1,3}(?:\.\d{3})+\b/g, (n) => n.replaceAll(".", ""))
    .replace(/₺\s*(\d+(?:[.,]\d{1,2})?)/g, "$1 TL")
    .replace(
      /(\d+)[,.](\d{1,2})\s*(?:TL\b|₺)/gi,
      (_, price, kurus) => price + " lira" + (Number(kurus) ? " " + kurus.padEnd(2, "0") + " kuruş" : ""),
    )
    .replace(/(\d+)%/g, "%$1");
  return spokenText(text, lang)
    .replace(/(\d+)[.,](\d+)/g, "$1 virgül $2")
    .replace(/\d+/g, turkishNumber);
}

// A recording is valid for exactly one language, script and delivery.
// Never infer the spoken language from the UI or use a stale sample index alone.
function exampleFor(copy) {
  for (const code of ["tr", "en"]) {
    const index = examples[code].findIndex(([, text]) => text === copy.trim());
    if (index !== -1) return { code, index };
  }
  return null;
}
function preparedClip(item) {
  if (item.mode !== "text" || item.voice) return null;
  const match = exampleFor(item.copy);
  if (!match || match.code !== item.speech || item.style !== examples[match.code][match.index][2]) return null;
  return "./samples/" + match.code + "-" + match.index + ".wav";
}
function matchingVoice(voices, code, preferred) {
  if (!preferred) return null;
  return voices.find(v => v.voiceURI === preferred && v.lang.toLowerCase().split(/[-_]/)[0] === code) || null;
}

const defaultVoice = "F2";
const narrationCache = new Map();
function narrationKey(item) {
  return JSON.stringify([defaultVoice, item.speech, item.copy, item.style]);
}
// Device voices are opt-in. Keep recent F2 renders in memory for repeated broadcasts.
function localNarration(task, item) {
  const key = narrationKey(item);
  if (narrationCache.has(key)) return Promise.resolve(narrationCache.get(key));
  return new Promise((resolve, reject) => {
    const worker = task.narrator = new Worker("./voices.worker.mjs", { type: "module" });
    task.cancelNarration = () => reject("engineError");
    worker.onerror = () => reject("engineError");
    worker.onmessage = ({ data }) => {
      if (data.type === "error") reject(data.code === "noPack" ? "noVoice" : data.code);
      if (data.type === "created") {
        if (narrationCache.size >= 8) narrationCache.delete(narrationCache.keys().next().value);
        narrationCache.set(key, data.blob);
        resolve(data.blob);
      }
    };
    worker.postMessage({
      action: "create", lang: item.speech, text: prepareSpeech(item.copy, item.speech),
      voice: defaultVoice, style: item.style,
    });
  });
}
