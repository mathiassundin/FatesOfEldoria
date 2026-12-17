/**
 * sw.js – Service Worker för 100 % offline-spel (Cache-First).
 * Höj CACHE_VERSION vid varje release så att gamla cacher rensas.
 *
 * Bilderna i assets/ förcachas inte (de läggs in i omgångar och vissa finns
 * inte än). De cachas när de laddas, i en egen cache som överlever nya
 * versioner: nätet först (så att en utbytt bild syns direkt), cachen offline.
 * Saknade filer (404) cachas aldrig och stoppar inte installationen.
 */
const CACHE_VERSION = 'foe-v1.0.0';
const ASSET_CACHE = 'foe-assets-v1';

const PRECACHE = [
  './',
  'index.html',
  'manifest.json',
  'css/main.css',
  'css/responsive.css',
  'css/battle.css',
  'css/world.css',
  'css/town.css',
  'css/camp.css',
  'css/tavern.css',
  'css/dungeon.css',
  'css/table.css',
  'js/i18n.js',
  'js/data/classes.js',
  'js/data/items.js',
  'js/data/skills.js',
  'js/data/roster.js',
  'js/data/terrain.js',
  'js/data/enemies.js',
  'js/data/battles.js',
  'js/data/world.js',
  'js/data/dungeons.js',
  'js/data/town.js',
  'js/data/tavernGames.js',
  'js/data/camp.js',
  'js/data/story.js',
  'js/data/bounties.js',
  'js/data/services.js',
  'js/data/table.js',
  'js/data/assetsBundle.js',
  'js/assetLoader.js',
  'js/game.js',
  'js/storage.js',
  'js/audio.js',
  'js/renderer.js',
  'js/portraits.js',
  'js/dice.js',
  'js/narrative.js',
  'js/partyScreen.js',
  'js/battle.js',
  'js/battleAI.js',
  'js/tableBattle.js',
  'js/battleRenderer.js',
  'js/battleScreen.js',
  'js/tableScreen.js',
  'js/storyIntro.js',
  'js/world.js',
  'js/dungeon.js',
  'js/story.js',
  'js/bounty.js',
  'js/bountyBoard.js',
  'js/services.js',
  'js/serviceScreen.js',
  'js/worldScreen.js',
  'js/town.js',
  'js/camp.js',
  'js/tavernGames.js',
  'js/recipeBook.js',
  'js/townScreen.js',
  'js/campScreen.js',
  'js/tavernGameScreen.js',
  'js/dungeonScreen.js',
  'js/chronicle.js',
  'js/codex.js',
  'js/main.js',
  'js/dev.js',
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
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_VERSION && k !== ASSET_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  // Bildfiler: nätet först, cachen som reserv offline
  if (url.pathname.includes('/assets/')) {
    event.respondWith(
      fetch(request).then((response) => {
        if (response.ok && response.type === 'basic') {
          const copy = response.clone();
          caches.open(ASSET_CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
        }
        return response;
      }).catch(() => caches.open(ASSET_CACHE)
        .then((cache) => cache.match(request, { ignoreSearch: true }))
        .then((cached) => cached || new Response('', { status: 404, statusText: 'Offline' }))),
    );
    return;
  }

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
