'use strict';
// Change this name whenever the cached terrain assets or site code change.
const NAME = 'betjeman-park-drone-local-v4';
const ASSETS = [
  'index.html', 'drone-viewer.js?v=4', 'settings.json', 'plotly.min.js', 'regional.png',
  'manifest.json', 'icon-192.png', 'icon-512.png',
  ...['native', 'linear', 'cubic'].flatMap(type => [
    `figure-${type}.json`,
    ...Array.from({ length: 6 }, (_, n) => `mode-${type}-${n}.json`)
  ])
];
const base = self.registration.scope;
const cachedURLs = new Set(ASSETS.map(asset => new URL(asset, base).href));
const indexURL = new URL('index.html', base).href;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(NAME);
    await cache.addAll(ASSETS.map(asset => new Request(new URL(asset, base), { cache: 'reload' })));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('betjeman-park-') && key !== NAME) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.headers.has('range')) return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !url.href.startsWith(base)) return;
  // Never precache or intercept the large drone model; the browser loads it on demand.
  if (url.pathname.toLowerCase().endsWith('.glb')) return;
  if (request.mode === 'navigate' && (url.pathname === new URL(base).pathname || url.pathname === new URL(indexURL).pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(NAME);
      // Network first for HTML so deployments become visible without clearing storage.
      try {
        const response = await fetch(request, { cache: 'no-cache' });
        if (!response.ok) throw new Error('HTTP ' + response.status);
        try { await cache.put(indexURL, response.clone()); } catch (_) { /* offline cache may be full */ }
        return response;
      } catch (error) {
        return (await cache.match(indexURL)) || Response.error();
      }
    })());
    return;
  }
  if (!cachedURLs.has(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(NAME);
    return (await cache.match(request)) || fetch(request);
  })());
});
