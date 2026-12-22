/* Kagaz Qalam Dawaat service worker: caches the app so it works offline after the first visit. */
const C = "kqd-v28";
const FILES = ["./", "index.html", "data.js", "data2.js", "data3.js", "data-modules.js", "data-mod-story.js", "data-mod-novel.js", "data-mod-film.js", "data-mod-radio.js", "data-mod-micro.js", "data-mod-tv.js", "data-mod-doc.js", "data-methods2.js", "data-writers2.js", "data-writers3.js", "data-mod-creative.js", "data-mod-poetry.js", "data-mod-copy.js", "data-mod-reels.js", "data-mod-viral.js", "data-mod-content.js", "data-mod-short.js", "data-mod-standup.js", "data-mod-indian.js", "data-money.js", "data-psych.js", "ex-story.js", "ex-novel.js", "ex-film.js", "ex-radio.js", "ex-micro.js", "ex-tv.js", "ex-doc.js", "ex-creative.js", "ex-poetry.js", "ex-copy.js", "ex-reels.js", "ex-viral.js", "ex-content.js", "ex-short.js", "ex-standup.js", "ex-indian.js", "data-mod-lang.js", "data-mod-grammar.js", "ex-grammar.js", "data-grammar.js", "data-mod-society.js", "ex-society.js", "ex-lang.js", "data-lang-lens.js", "data-hi.js", "data-beats.js", "data-arabic.js", "data-saathi.js", "i18n.js", "logo.js", "icons.js", "data-top100.js", "data-research-hi.js", "data-quotes.js", "data-compass.js", "app.js", "manifest.webmanifest", "img/logo-emblem.jpg", "img/logo-full.jpg", "img/icon-64.png", "img/icon-192.jpg", "img/icon-192.png", "img/icon-512.png", "img/kqd-icon-192.png", "img/kqd-icon-512.png", "img/kqd-maskable-512.png", "img/kqd-apple-180.png", "img/kqd-mark-a.png", "img/kqd-mark-b.png", "img/kqd-mark-c.png", "img/kqd-fav-64.png", "fonts/fonts.css", "fonts/amiri-arabic-400-normal.woff2", "fonts/amiri-arabic-700-normal.woff2", "fonts/amiri-latin-400-normal.woff2", "fonts/amiri-latin-700-normal.woff2", "fonts/atkinson-hyperlegible-latin-400-normal.woff2", "fonts/atkinson-hyperlegible-latin-700-normal.woff2", "fonts/cormorant-garamond-latin-400-normal.woff2", "fonts/cormorant-garamond-latin-700-normal.woff2", "fonts/courier-prime-latin-400-normal.woff2", "fonts/courier-prime-latin-700-normal.woff2", "fonts/hind-devanagari-400-normal.woff2", "fonts/hind-devanagari-700-normal.woff2", "fonts/hind-latin-400-normal.woff2", "fonts/hind-latin-700-normal.woff2", "fonts/kalam-devanagari-400-normal.woff2", "fonts/kalam-devanagari-700-normal.woff2", "fonts/kalam-latin-400-normal.woff2", "fonts/kalam-latin-700-normal.woff2", "fonts/lora-latin-400-normal.woff2", "fonts/lora-latin-700-normal.woff2", "fonts/mukta-devanagari-400-normal.woff2", "fonts/mukta-devanagari-700-normal.woff2", "fonts/mukta-latin-400-normal.woff2", "fonts/mukta-latin-700-normal.woff2", "fonts/noto-nastaliq-urdu-arabic-400-normal.woff2", "fonts/noto-nastaliq-urdu-arabic-700-normal.woff2", "fonts/noto-nastaliq-urdu-latin-400-normal.woff2", "fonts/noto-nastaliq-urdu-latin-700-normal.woff2", "fonts/tiro-devanagari-hindi-devanagari-400-normal.woff2", "fonts/tiro-devanagari-hindi-latin-400-normal.woff2"];
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.startsWith("/.netlify/")) return;
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { const copy = res.clone(); caches.open(C).then(c => c.put(e.request, copy)); return res; }).catch(() => e.request.mode === "navigate" ? caches.match("index.html") : Response.error())));
});

/* Daily spark: on Android Chrome with the app installed, the browser wakes this worker about once a day (periodic background sync). */
try { importScripts("data-quotes.js"); } catch(e) {}
const ymdL = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
async function dailySpark(){
  const c = await caches.open("kqd-prefs"); const r = await c.match("prefs"); const p = r ? await r.json() : {};
  if (!p.on) return; const t = ymdL(new Date()); if (p.last === t) return;
  const Q = ((self.KK && self.KK.inspire) || []).filter(q => q && q.t); if (!Q.length) return;
  const q = Q[(Math.floor((new Date(t) - new Date("2024-01-01"))/864e5) % Q.length + Q.length) % Q.length];
  const hi = p.lang === "hi", line = (hi && q.o === "en") ? (q.hi || q.t) : q.t;
  const sub = hi ? ((q.o === "hi" || q.o === "ur") ? "" : (q.o === "en" ? "" : q.hi)) : (q.o === "en" ? "" : q.en);
  await self.registration.showNotification(hi ? "✍️ आज की चिंगारी" : "✍️ Today's spark", {
    body: `“${line}” — ${q.by}${sub ? "\n" + sub : ""}\n${hi ? (p.name ? p.name + ", आज 10 मिनट लिखिए।" : "आज 10 मिनट लिखिए।") : (p.name ? p.name + ", write for 10 minutes today." : "Write for 10 minutes today.")}`,
    icon: "img/kqd-icon-192.png", badge: "img/icon-64.png", tag: "kqd-daily", data: {url: "./#/home"}});
  p.last = t; await c.put("prefs", new Response(JSON.stringify(p), {headers: {"Content-Type": "application/json"}}));
}
self.addEventListener("periodicsync", e => { if (e.tag === "kqd-daily") e.waitUntil(dailySpark().catch(() => {})); });
self.addEventListener("notificationclick", e => { e.notification.close();
  e.waitUntil(clients.matchAll({type: "window", includeUncontrolled: true}).then(ws => { for (const w of ws) if ("focus" in w) return w.focus(); return clients.openWindow("./#/home"); })); });
