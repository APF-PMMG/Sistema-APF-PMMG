/* Service worker: guarda o site e os modelos no aparelho para funcionar sem internet. */
var CACHE = 'apf-pmmg-v5';
var ARQUIVOS = [
  './', 'index.html', 'css/estilo.css', 'js/app.js', 'js/fluxo.js', 'js/modelos.js', 'js/unidades.js',
  'lib/pizzip.min.js', 'lib/docxtemplater.js', 'img/escudo_pmmg.png', 'img/icon-192.png', 'img/icon-512.png',
  'manifest.webmanifest', 'imprimir.html'
];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ARQUIVOS.map(function (a) { return new Request(a, { cache: 'reload' }); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }).then(function (r) {
      var copia = r.clone();
      caches.open(CACHE).then(function (c) { c.put(e.request, copia); });
      return r;
    }).catch(function () { return caches.match(e.request, { ignoreSearch: true }); })
  );
});

