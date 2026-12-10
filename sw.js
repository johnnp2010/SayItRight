const CACHE = "sayitright-v75";

const SCRIPTS = [
  "config/firebase-config.js",
  "data/lessons.js",
  "data/audio-clips.js",
  "data/rubric.js",
  "services/analysis.js",
  "services/voice.js",
  "services/auth.js",
  "services/recorder.js",
  "services/features.js",
  "modules/test.js",
  "modules/pron.js",
  "modules/talk.js",
  "app.js",
  "modules/guide.js",
];

const LESSON_IMAGES = [
  "./images/lessons/unit1.jpg",
  "./images/lessons/unit2.jpg",
  "./images/lessons/unit3.jpg",
  "./images/lessons/unit4.jpg",
  "./images/lessons/unit5.jpg",
];

const cacheUrl = (url) => {
  const key = new URL(url, self.location.href);
  key.searchParams.set("__cache", CACHE);
  return key.href;
};

const FILES = [
  "./",
  "./index.html",
  "./manifest.json",
  "./css/main.css",
  "./css/animations.css",
  ...SCRIPTS.map((file) => `./js/${file}`),
  "./images/icon-192.png",
  "./images/icon-512.png",
  ...LESSON_IMAGES,
];

const isAppCode = (url) =>
  url.pathname === "/" ||
  url.pathname.endsWith("/") ||
  /\.(html|js|css|json)$/i.test(url.pathname);

async function precache() {
  const cache = await caches.open(CACHE);
  await Promise.all(
    FILES.map(async (file) => {
      try {
        const url = new URL(file, self.location.href);
        url.searchParams.set("__update", CACHE);
        const response = await fetch(url.href, { cache: "no-cache" });
        if (response.ok && response.status === 200) {
          await cache.put(cacheUrl(file), response);
        }
      } catch (e) {
        console.warn("Bỏ qua file lỗi khi precache:", file, e);
      }
    }),
  );
}

self.addEventListener("install", (e) => {
  e.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return; // không đụng tới Firebase/Google
  if (url.pathname.startsWith("/.netlify/") || url.pathname.startsWith("/api/")) return; // không cache Serverless Functions
  if (e.request.headers.has("range")) return; // để Netlify CDN trả 206 Partial Content chuẩn cho audio iOS Safari

  // Network-First cho HTML/JS/CSS/JSON để bản deploy mới trên Netlify cập nhật ngay trên điện thoại
  if (e.request.mode === "navigate" || isAppCode(url)) {
    e.respondWith(
      (async () => {
        const cache = await caches.open(CACHE);
        const key = cacheUrl(e.request.url);
        try {
          const response = await fetch(e.request);
          if (response.ok && response.status === 200) {
            try {
              await cache.put(key, response.clone());
            } catch (err) {}
          }
          return response;
        } catch (error) {
          const cached = await cache.match(key);
          if (cached) return cached;
          if (e.request.mode === "navigate") {
            const fallback = await cache.match(cacheUrl("./index.html"));
            if (fallback) return fallback;
          }
          return new Response("Offline and this resource is not cached.", {
            status: 503,
            statusText: "Service Unavailable",
            headers: { "Content-Type": "text/plain; charset=utf-8" },
          });
        }
      })(),
    );
    return;
  }

  // Cache-First cho ảnh và tài nguyên tĩnh (không cache partial 206)
  e.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const key = cacheUrl(e.request.url);
      const cached = await cache.match(key);
      if (cached) return cached;

      let response;
      try {
        response = await fetch(e.request);
      } catch (error) {
        return new Response("Offline and this resource is not cached.", {
          status: 503,
          statusText: "Service Unavailable",
          headers: { "Content-Type": "text/plain; charset=utf-8" },
        });
      }

      if (response.status === 200 && !/\.mp3$/i.test(url.pathname)) {
        try {
          await cache.put(key, response.clone());
        } catch (error) {
          console.warn("Không lưu được tài nguyên vào bộ nhớ đệm:", e.request.url, error);
        }
      }
      return response;
    })(),
  );
});
