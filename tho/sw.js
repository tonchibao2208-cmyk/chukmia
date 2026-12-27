// App thợ TonGia: cài như app thật và báo đơn khi app đang đóng. Không lưu dữ liệu, luôn lấy bản mới trên mạng.
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {});
const API = 'https://script.google.com/macros/s/AKfycbzKoLhI0gffhjHVMRIYxhfWjAAKNUKe4lxh2FRXbJggER3MAv7l29sZ1MjGzTR4ACezXw/exec';
const cuaSo = () => self.clients.matchAll({ type: 'window', includeUncontrolled: true });
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch (x) {}
  e.waitUntil((async () => {
    const L = await cuaSo(); L.forEach(c => c.postMessage({ loai: 'tin', d }));
    if (d.k === 'chat' && L.some(c => c.visibilityState === 'visible' && c.focused)) return;   // đang mở app thì app tự hiện
    const don = d.k === 'don' || !d.k;
    await self.registration.showNotification(d.t || '🔔 TonGia có việc mới', {
      body: d.b || 'Bấm để mở app xem.', icon: 'icon-192.png', badge: 'badge.png', tag: (d.k || 'don') + (d.c || ''), renotify: true,
      requireInteraction: don, vibrate: don ? [500, 200, 500, 200, 500, 200, 900] : [200, 100, 200], timestamp: d.l || Date.now(),
      data: d, actions: don && d.c ? (d.x ? [{ action: 'nhan', title: '✅ Nhận đơn' }] : []).concat([{ action: 'mo', title: 'Xem đơn' }]) : []
    });
  })());
});
self.addEventListener('notificationclick', e => {
  const d = e.notification.data || {}; e.notification.close();
  if (e.action === 'nhan' && d.x) {
    const bao = (title, body) => self.registration.showNotification(title, { body, icon: 'icon-192.png', badge: 'badge.png', tag: 'don' + d.c, data: { k: 'don', c: d.c } });
    e.waitUntil(fetch(API, { method: 'POST', body: JSON.stringify({ type: 'nhan', tk: d.x }) }).then(r => r.json())
      .then(() => bao('👍 Đã nhận đơn ' + d.c, d.b || ''), () => bao('Chưa nhận được, mạng lỗi', 'Bấm để mở app rồi nhận lại.')));
    return;
  }
  const h = d.k === 'don' && d.c ? '#don=' + encodeURIComponent(d.c) : d.k === 'chat' ? '#chat=' + encodeURIComponent(d.c || '') : '';
  e.waitUntil((async () => {
    const L = await cuaSo(), c = L.find(x => x.url.startsWith(self.registration.scope));
    if (c) { try { await c.focus(); } catch (x) {} c.postMessage({ loai: 'mo', h }); return; }
    await self.clients.openWindow('./' + h);
  })());
});
self.addEventListener('pushsubscriptionchange', e => e.waitUntil(cuaSo().then(L => L.forEach(c => c.postMessage({ loai: 'doi' })))));
