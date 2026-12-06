const CACHE = "sayitright-v53";
const SCRIPTS = ["firebase-config.js", "lessons.js", "audio.js", "rubric.js", "analysis.js", "voice.js", "auth.js", "rec.js", "feat.js", "test.js", "pron.js", "talk.js", "app.js", "guide.js"];
const cacheUrl = url => {
  const key = new URL(url, self.location.href);
  key.searchParams.set("__cache", CACHE);
  return key.href;
};
const FILES = [
  "./", "./index.html", "./manifest.json", "./CSS/upgrade.css",
  ...SCRIPTS.map(file => `./js/${file}`),
  "./images/icon-192.png", "./images/icon-512.png"
];
async function precache(){
  const cache = await caches.open(CACHE);
  await Promise.all(FILES.map(async file => {
    const url = new URL(file, self.location.href);
    url.searchParams.set("__update", CACHE);
    const response = await fetch(url.href);
    if (!response.ok) throw new Error(`Failed to cache ${file}: HTTP ${response.status}`);
    await cache.put(cacheUrl(file), response);
  }));
}
self.addEventListener("install", e => {
  e.waitUntil(precache().then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  if (new URL(e.request.url).origin !== self.location.origin) return; // không đụng tới Firebase/Google
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const key = cacheUrl(e.request.url);
    const cached = await cache.match(key);
    if (cached) return cached;
    let response;
    try {
      response = await fetch(e.request);
    } catch (error) {
      if (e.request.mode === "navigate") {
        const fallback = await cache.match("./index.html");
        if (fallback) return fallback;
      }
      return new Response("Offline and this resource is not cached.", {
        status: 503,
        statusText: "Service Unavailable",
        headers: {"Content-Type": "text/plain; charset=utf-8"}
      });
    }
    if (response.status === 200) {
      try {
        await cache.put(key, response.clone());
      } catch (error) {
        console.warn("Không lưu được tài nguyên vào bộ nhớ đệm:", e.request.url, error);
      }
    }
    return response;
  })());
});