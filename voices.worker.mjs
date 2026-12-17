// All model assets stay in this origin's IndexedDB. Never run code from imported archives.
const revision = "95618f5d61cef4923c3b802a332fd603723718f7";
const remote = "https://huggingface.co/askurios8/supertonic-3-int8/resolve/" + revision + "/";
const send = (type, extra = {}) => self.postMessage({ type, ...extra });
let synth, db, manifest;
async function storage(method, ...args) {
  if (!db)
    db = await new Promise((resolve, reject) => {
      const req = indexedDB.open("anons-voices", 1);
      req.onupgradeneeded = () => req.result.createObjectStore("supertonic");
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  return new Promise((resolve, reject) => {
    const tx = db.transaction("supertonic", method.startsWith("get") ? "readonly" : "readwrite");
    const request = tx.objectStore("supertonic")[method](...args);
    tx.oncomplete = () => resolve(request.result);
    tx.onabort = () => reject(tx.error);
  });
}
function invalid() {
  throw Error("invalidPack");
}
async function checked(bytes, [path, size, hash]) {
  if (!bytes || bytes.byteLength !== size) invalid();
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  if (Array.from(digest, (n) => n.toString(16).padStart(2, "0")).join("") !== hash) invalid();
}
async function unpack(blob) {
  if (!blob || blob.size > 120000000 || blob.size < 1000000) invalid();
  const { unzipSync } = await import("./vendor/fflate.mjs");
  const allowed = new Map(manifest.map(([path, size]) => [path, size]));
  const archive = new Uint8Array(await blob.arrayBuffer());
  try {
    const out = unzipSync(archive, {
      filter: (entry) => {
        if (entry.name.endsWith("/") || entry.name.startsWith("__MACOS/")) return false;
        if (allowed.get(entry.name) !== entry.originalSize || !allowed.delete(entry.name)) invalid();
        return true;
      },
    });
    if (allowed.size) invalid();
    return out;
  } catch {
    invalid();
  }
}
async function install(file) {
  if (!manifest) manifest = await (await fetch("manifest.json")).json();
  // Local preview ships a separate, ignored pack. A static deployment can use the pinned upstream files.
  let files;
  if (file) files = await unpack(file);
  else if (["localhost", "127.0.0.1"].includes(location.hostname)) {
    const res = await fetch("packs/supertonic-3-int8.zip");
    if (res.ok) files = await unpack(await res.blob());
  }
  if (!files) {
    files = {};
    const queue = manifest.slice();
    let progress = 0;
    async function download() {
      while (queue.length) {
        const [path] = queue.shift();
        const res = await fetch(remote + path, { credentials: "omit", referrerPolicy: "no-referrer" });
        if (!res.ok) throw Error("downloadError");
        files[path] = new Uint8Array(await res.arrayBuffer());
        send("progress", { label: "downloading", value: ++progress, max: manifest.length });
      }
    }
    await Promise.all([download(), download(), download()]);
  }
  for (const [i, entry] of manifest.entries()) {
    send("progress", { label: "verifying", value: i + 1, max: manifest.length });
    await checked(files[entry[0]], entry);
  }
  await storage("put", files, revision);
  synth = null;
}
async function storedFiles() {
  const files = await storage("get", revision);
  if (!files) throw Error("noPack");
  return files;
}
self.onmessage = async ({ data }) => {
  let initializing = false;
  try {
    switch (data.action) {
      case "status":
        send("status", { ready: !!(await storage("getKey", revision)) });
        break;
      case "install":
        await install(data.file);
        send("installed");
        break;
      case "remove":
        await storage("clear");
        synth = null;
        send("removed");
        break;
      case "export": {
        const { zipSync } = await import("./vendor/fflate.mjs");
        const bytes = zipSync(await storedFiles(), { level: 0 });
        send("exported", { blob: new Blob([bytes], { type: "application/zip" }) });
        break;
      }
      case "create": {
        if (!synth) {
          initializing = true;
          const { createSynth } = await import("./synthesis.mjs");
          synth = await createSynth(await storedFiles(), (value, max) =>
            send("progress", { label: "loading", value, max }),
          );
        }
        initializing = false;
        const buffer = await synth(data, (value, max) =>
          send("progress", { label: "generating", value, max }),
        );
        send("created", { blob: new Blob([buffer], { type: "audio/wav" }) });
        break;
      }
    }
  } catch (err) {
    console.error("Supertonic", err);
    const code = ["invalidPack", "noPack", "downloadError"].includes(err.message)
      ? err.message
      : err.name === "QuotaExceededError"
        ? "quota"
        : data.action === "install"
          ? "downloadError"
          : initializing
            ? "engineError"
            : "modelError";
    send("error", { code });
  }
};
