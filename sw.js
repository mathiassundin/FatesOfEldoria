/**
 * sw.js – Service Worker för 100 % offline-spel (Cache-First).
 * Höj CACHE_VERSION vid varje release så att gamla cacher rensas.
 */
const CACHE_VERSION = 'foe-v0.3.1';

const PRECACHE = [
  './',
  'index.html',
  'manifest.json',
  'css/main.css',
  'css/responsive.css',
  'css/battle.css',
  'js/i18n.js',
  'js/data/classes.js',
  'js/data/items.js',
  'js/data/skills.js',
  'js/data/roster.js',
  'js/data/terrain.js',
  'js/data/enemies.js',
  'js/data/battles.js',
  'js/game.js',
  'js/storage.js',
  'js/audio.js',
  'js/renderer.js',
  'js/portraits.js',
  'js/dice.js',
  'js/partyScreen.js',
  'js/battle.js',
  'js/battleAI.js',
  'js/battleRenderer.js',
  'js/battleScreen.js',
  'js/main.js',
  'locales/sv.js',
  'locales/data.sv.js',
  'locales/en.js',
  'locales/data.en.js',
  'locales/story.sv.js',
  'locales/story.en.js',
  'icons/icon.svg',
  'icons/icon-maskable.svg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;

  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response.ok && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy));
        }
        return response;
      }).catch(() => {
        // Offline och inte cachat: navigeringar faller tillbaka på startsidan
        if (request.mode === 'navigate') return caches.match('index.html');
        return Response.error();
      });
    }),
  );
});
