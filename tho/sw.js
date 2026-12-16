// Giúp Chrome cài app thợ như app thật. Không lưu dữ liệu, luôn lấy bản mới trên mạng.
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {});
