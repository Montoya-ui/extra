const CACHE_NAME = "taskflow-cache-v1";
const APP_SHELL = ["./", "./index.html", "./manifest.json", "./assets/css/styles.css", "./assets/js/app.js", "icon-192.png", "./assets/icons/icon-512.png"];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});


self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))));
  self.clients.claim();
});


self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || url.pathname.includes("/api/")) return;
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
    if (response && response.ok) { const copy = response.clone(); caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy)); }
    return response;
  }).catch(() => caches.match("./index.html"))));
});

self.addEventListener("push", event => {
  let data = {title:"TaskFlow", body:"Tienes una nueva notificación.", url:"./"};
  if (event.data) { try { data = {...data, ...event.data.json()}; } catch { data.body = event.data.text(); } }
  event.waitUntil(self.registration.showNotification(data.title, {
    body:data.body, icon:"assets/icons/icon-192.png", badge:"assets/icons/icon-192.png",
    data:{url:data.url || "./"}, vibrate:[100,50,100], tag:"taskflow-notification"
  }));
});

self.addEventListener("notificationclick", event => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || "./", self.location.origin).href;
  event.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(clientList => {
    for (const client of clientList) { if (client.url.startsWith(self.location.origin) && "focus" in client) { client.navigate(target); return client.focus(); } }
    return clients.openWindow(target);
  }));
});
