// Uygulama kabuğunu önbellekte tutar: açılış hızlı olur, güncelleme varsa ağdan alınır.
// Veri istekleri (script.google.com) önbelleğe alınmaz.
var ONBELLEK = 'crm-mobil-v17';
var KABUK = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(ONBELLEK).then(function (c) { return c.addAll(KABUK); }));
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (adlar) {
    return Promise.all(adlar.filter(function (a) { return a !== ONBELLEK; }).map(function (a) { return caches.delete(a); }));
  }));
  self.clients.claim();
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // cache: 'no-cache' → tarayıcının HTTP önbelleği (GitHub Pages 10 dk) atlanır, sunucuya sorulur;
  // böylece yeni sürüm ilk açılışta gelir. Ağ yoksa son kaydedilen kopya açılır.
  e.respondWith(
    fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }).then(function (yanit) {
      var kopya = yanit.clone();
      caches.open(ONBELLEK).then(function (c) { c.put(e.request, kopya); });
      return yanit;
    }).catch(function () { return caches.match(e.request); })
  );
});
