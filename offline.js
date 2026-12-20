// Only cache app files, never personal campaigns or the model ZIP.
const cacheName = "anons-app-" + self.registration.scope;
const index = new URL("./index.html", self.location).href;
const files = [
  "index.html", "studio.css", "studio.js", "guide.js", "speech.js",
  "queue.js", "storage.js", "microphone.js", "balance.js", "music-output.js", "level-meter.js", "voices.worker.mjs", "manifest.json",
  "synthesis.mjs", "supertonic.mjs", "vendor/fflate.mjs", "vendor/ort.wasm.min.mjs",
  "vendor/ort-wasm-simd-threaded.mjs", "vendor/ort-wasm-simd-threaded.wasm",
  "samples/tr-0.wav", "samples/tr-1.wav", "samples/tr-2.wav",
  "samples/en-0.wav", "samples/en-1.wav", "samples/en-2.wav",
  "samples/M1.wav", "samples/F1.wav", "samples/en.wav", "licenses/supertonic-model.txt",
].map(path => new URL(path, self.location).href);

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(files.map(url => new Request(url, { cache: "reload" })));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  url.search = "";
  const key = url.href === self.registration.scope ? index : url.href;
  if (!files.includes(key)) return;
  event.respondWith((async () => {
    // Prefer edits to local files while the server is running.
    try {
      const response = await fetch(request, { cache: "no-cache" });
      if (response.status === 200 && response.type === "basic") {
        try {
          const cache = await caches.open(cacheName);
          await cache.put(key, response.clone());
        } catch { /* A full cache must not block the live preview. */ }
      }
      return response;
    } catch {
      const cached = await caches.match(key, { cacheName });
      return cached || Response.error();
    }
  })());
});
