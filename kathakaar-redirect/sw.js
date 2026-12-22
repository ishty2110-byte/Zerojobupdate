/* Retires the app installed from the old address: clears its offline copy and moves open windows to the new address. */
const NEW = "https://kagaz-qalam-dawaat.netlify.app";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) await caches.delete(k);
  await self.registration.unregister();
  for (const c of await self.clients.matchAll({type: "window"})) { try { const u = new URL(c.url); c.navigate(NEW + u.pathname + u.search + u.hash); } catch (err) {} }
})()));
