const CACHE_NAME = 'fm-pwa-v1';
const APP_SHELL = [
  './',
  './index.html',
  './masuk.html',
  './beranda.html',
  './analitik.html',
  './riwayat.html',
  './tambah-transaksi.html',
  './anggaran-bulanan.html',
  './profil.html',
  './manifest.webmanifest',
  './assets/css/app.css',
  './assets/js/tailwind-config.js',
  './assets/js/config.js',
  './assets/js/api.js',
  './assets/js/auth.js',
  './assets/js/login.js',
  './assets/js/pwa.js',
  './assets/js/components/ui.js',
  './assets/js/components/bottom-nav.js',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(APP_SHELL);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.map(function (k) {
          if (k !== CACHE_NAME) return caches.delete(k);
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', function (event) {
  const req = event.request;
  if (req.method !== 'GET') return;

  // Jangan cache request ke Google Apps Script API
  if (req.url.indexOf('script.google.com') !== -1 || req.url.indexOf('script.googleusercontent.com') !== -1) {
    return;
  }

  // Network-first untuk HTML agar pembaruan UI langsung tampil, fallback ke cache jika offline
  if (req.headers.get('accept') && req.headers.get('accept').indexOf('text/html') !== -1) {
    event.respondWith(
      fetch(req)
        .then(function (res) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put(req, copy);
          });
          return res;
        })
        .catch(function () {
          return caches.match(req).then(function (cached) {
            return cached || caches.match('./index.html');
          });
        })
    );
    return;
  }

  // Cache-first untuk aset statis
  event.respondWith(
    caches.match(req).then(function (cached) {
      return (
        cached ||
        fetch(req).then(function (res) {
          if (res && res.status === 200 && req.url.indexOf(self.location.origin) === 0) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then(function (cache) {
              cache.put(req, copy);
            });
          }
          return res;
        })
      );
    })
  );
});
