/*
 * Service worker Mahatma Academy.
 * Tugasnya HANYA satu: jika halaman gagal dimuat karena koneksi terputus,
 * tampilkan halaman offline + game "Tangkap Ilmu". Konten lain selalu diambil dari internet
 * (tidak di-cache), sehingga website tidak pernah menampilkan versi lama.
 */
const CACHE = 'mahatma-offline-v1';
const OFFLINE_ASSETS = ['/offline.html', '/offline-game.js'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(OFFLINE_ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('mahatma-offline-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Navigasi halaman: utamakan internet, jika gagal tampilkan halaman offline
  if (req.mode === 'navigate') {
    event.respondWith(fetch(req).catch(() => caches.match('/offline.html')));
    return;
  }

  // Aset halaman offline (termasuk saat dibuka di pop-up website): ambil dari cache dulu
  if (OFFLINE_ASSETS.includes(url.pathname)) {
    event.respondWith(caches.match(url.pathname).then((hit) => hit || fetch(req)));
  }
});
