/* Phonics Check Buddy: sw.js. Keeps the app working without a connection.
   Always tries the network first, so a new release shows straight away. */
var CACHE = 'pcb-v6';
var SHELL = ['index.html', 'screen.html', 'class.html', 'styles.css', 'app.css', 'class.css', 'site-config.js', 'consent.js', 'kofi.js', 'data.js', 'sounds.js', 'monsters.js', 'world.js', 'blend.js', 'cert.js', 'cards.html', 'cards.js', 'store.js', 'app.js', 'screen.js', 'class.js', 'icon-192.png', 'manifest.webmanifest'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (n) { return n.indexOf('pcb-') === 0 && n !== CACHE; }).map(function (n) { return caches.delete(n); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url), font = /(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (e.request.method !== 'GET' || (u.origin !== location.origin && !font)) return;
  function keep(r) { if (r.ok || r.type === 'opaque') { var copy = r.clone(); e.waitUntil(caches.open(CACHE).then(function (c) { return c.put(e.request, copy); })); } return r; }
  function stored() { return caches.match(e.request, { ignoreSearch: !font }).then(function (r) { return r || (e.request.mode === 'navigate' ? caches.match(u.pathname === '/' ? 'index.html' : u.pathname.slice(1)).then(function (x) { return x || caches.match('index.html'); }) : Response.error()); }); }
  e.respondWith(font ? caches.match(e.request).then(function (r) { return r || fetch(e.request).then(keep); }) : fetch(e.request).then(keep).catch(stored));
});
