const CACHE_NAME = 'jhinga-family-v1';
const assets = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './manifest.json',
  './jhinga_family_bg.jpg',
  './favicon.png',
  './icon_192.png',
  './icon_512.png',
  './icon1.png',
  './icon2.png',
  './icon3.png',
  './icon4.png',
  './icon5.png',
  './icon6.png',
  './icon7.png',
  './ooh-123103.mp3'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(assets))
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => response || fetch(event.request))
  );
});
