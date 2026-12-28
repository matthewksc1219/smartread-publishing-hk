const CACHE = "smartread-v3.1.0";
const ASSETS = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "mascot/pagewise-3d-main-transparent.webp",
  "mascot/pagewise-exam.webp",
  "mascot/pagewise-novel.webp",
  "mascot/pagewise-children.webp",
  "mascot/pagewise-christian.webp",
  "mascot/pagewise-logo.svg",
  "mascot/pagewise-logo-on-dark.svg",
  "mascot/favicon-32.png",
  "mascot/favicon-16.png",
  "mascot/apple-touch-icon.png",
  "mascot/icon-512.png",
  "mascot/icon-192.png",
  "mascot/icon-180.png"
];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || (url.pathname.endsWith(".pdf")||url.pathname.endsWith(".epub"))) return; // never cache large book files (PDF/EPUB)
  e.respondWith(
    fetch(e.request).then(res => {
      if (res.ok && url.origin === location.origin) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match(e.request).then(r => r || caches.match("index.html")))
  );
});
