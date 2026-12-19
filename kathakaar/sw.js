/* Kagaz Qalam Dawaat service worker: caches the app so it works offline after the first visit. */
const C = "kqd-v3";
const FILES = ["./", "index.html", "data.js", "data2.js", "data3.js", "data-hi.js", "i18n.js", "app.js", "manifest.webmanifest", "icon.svg"];
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { const copy = res.clone(); caches.open(C).then(c => c.put(e.request, copy)); return res; }).catch(() => caches.match("index.html"))));
});
