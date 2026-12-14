const CACHE_NAME = 'op-grand-odyssey-v4';
const ASSETS = [
    './', './index.html', './style.css', './manifest.json', './icon.png', './icon-192.png',
    './data.js', './sprites.js', './jolly.js', './management.js', './combat.js', './world.js', './story.js', './main.js'
];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => { e.respondWith(caches.match(e.request).then(cached => cached || fetch(e.request))); });
