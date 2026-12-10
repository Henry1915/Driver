// Caches the app shell only. API calls are never cached, so trip data is always live.
var C = "br-driver-v2", SHELL = ["./", "app.css", "app.js", "api.js", "map.js", "icon.svg"];
self.addEventListener("install", function (e) { e.waitUntil(caches.open(C).then(function (c) { return c.addAll(SHELL) })); self.skipWaiting() });
self.addEventListener("activate", function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x !== C }).map(function (x) { return caches.delete(x) })) })) });
self.addEventListener("fetch", function (e) {
  var u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.indexOf("/api/") === 0) return;
  e.respondWith(fetch(e.request).then(function (r) { var cp = r.clone(); caches.open(C).then(function (c) { c.put(e.request, cp) }); return r }).catch(function () { return caches.match(e.request) }));
});

// ride alerts (Web Push)
self.addEventListener("push", function (e) {
  var d = {}; try { d = e.data ? e.data.json() : {} } catch (x) {}
  e.waitUntil(self.registration.showNotification(d.title || "Best Ride", { body: d.body || "", tag: d.tag || "best-ride", renotify: true, requireInteraction: !!d.requireInteraction, vibrate: [200, 100, 200], data: { url: d.url || "./" }, icon: "icon.svg", badge: "icon.svg" }));
});
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (cl) { for (var i = 0; i < cl.length; i++) if ("focus" in cl[i]) return cl[i].focus(); return self.clients.openWindow((e.notification.data && e.notification.data.url) || "./") }));
});
