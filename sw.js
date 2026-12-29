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

// [휴가 신청 알림] 받은 알림을 화면에 띄우고, 누르면 승인 화면을 엶
self.addEventListener("push", e => {
  let d = {};
  try { d = e.data.json().data || {}; } catch (err) { /* 내용이 없으면 기본 문구 */ }
  e.waitUntil(self.registration.showNotification(d.title || "휴가 신청", {
    body: d.body || "승인할 휴가 신청이 있습니다.",
    tag: d.tag || "leave",
    icon: "icons/icon-192.png?v=2",
    data: { test: d.tag === "test" }
  }));
});

self.addEventListener("notificationclick", e => {
  e.notification.close();
  const test = e.notification.data && e.notification.data.test;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(async list => {
    if (!list.length) return self.clients.openWindow(test ? "./" : "./#approve");
    await list[0].focus();
    if (!test) list[0].postMessage("open-approve");
  }));
});
