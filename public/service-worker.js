// Dreamiric's notification worker: shows morning reminders and opens the app when one is tapped.
// It has no fetch handler and caches nothing, so it never serves pages or files.
// It lives at the address the earlier offline worker used, so browsers that still hold
// that worker replace it with this one and keep their reminder subscription.

// Cache Storage is origin-scoped; only delete the earlier worker's own Workbox caches.
function isWorkboxCacheForThisRegistration(name) {
  const hasWorkboxBucket = /(^|-)precache-v\d+-|(^|-)runtime-|(^|-)googleAnalytics-/.test(name);
  return hasWorkboxBucket && name.endsWith(self.registration.scope);
}

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      const cacheNames = await caches.keys();
      await Promise.allSettled(cacheNames.filter(isWorkboxCacheForThisRegistration).map((name) => caches.delete(name)));
      await self.clients.claim();
    })(),
  ),
);

self.addEventListener("push", (event) => {
  if (!event.data) return;

  let data;
  try {
    data = event.data.json();
  } catch {
    data = { title: "Dreamiric", body: event.data.text() };
  }

  event.waitUntil(
    self.registration.showNotification(data.title || "Dreamiric 🌙", {
      body: data.body || "Time to record your dream before it fades...",
      icon: "/pwa-icon-192.png",
      badge: "/pwa-icon-192.png",
      data: { url: data.url || "/" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || "/";

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url === targetUrl && "focus" in client) return client.focus();
      }
      return self.clients.openWindow(targetUrl);
    }),
  );
});
