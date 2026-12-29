// 앱 설치용. 화면 파일은 항상 서버에서 최신으로 받고, 인사 자료는 기기에 저장하지 않음
const CACHE = "uanmedi-offline-v2";

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(["offline.html", "icons/icon-192.png?v=2"])).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith("uanmedi-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  if (e.request.mode !== "navigate") return;
  e.respondWith(fetch(e.request.url, { cache: "no-cache", credentials: "same-origin" }).catch(() => caches.match("offline.html")));
});
