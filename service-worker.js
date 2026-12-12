
const CACHE_PREFIX = "betjeman-park-";
const CACHE_NAME = CACHE_PREFIX + "26633466234d";

const ASSETS = [
    "./icon-192.png",
    "./icon-512.png",
    "./index.html",
    "./manifest.json",
    "./terrain-part-000-000.js",
    "./terrain-part-000-001.js",
    "./terrain-part-002-000.js",
    "./terrain-part-002-001.js",
    "./terrain-part-002-002.js",
    "./terrain-part-002-003.js",
    "./terrain-part-002-004.js",
    "./terrain-part-002-005.js",
    "./terrain-part-002-006.js",
    "./terrain-part-002-007.js",
    "./terrain-part-002-008.js"
];

self.addEventListener("install", event => {

    event.waitUntil(
        caches.open(CACHE_NAME)
        .then(cache => cache.addAll(ASSETS))
        .then(() => self.skipWaiting())
    );

});

self.addEventListener("activate", event => {

    event.waitUntil(
        caches.keys().then(keys =>
            Promise.all(
                keys
                .filter(key =>
                    key.startsWith(CACHE_PREFIX) &&
                    key !== CACHE_NAME
                )
                .map(key => caches.delete(key))
            )
        ).then(() => self.clients.claim())
    );

});

self.addEventListener("fetch", event => {

    if (event.request.method !== "GET") {
        return;
    }

    event.respondWith(
        caches.open(CACHE_NAME).then(async cache => {

            if (event.request.mode === "navigate") {

                try {
                    return await fetch(event.request);
                } catch {
                    return await cache.match("./index.html");
                }

            }

            const cached = await cache.match(event.request);

            return cached || fetch(event.request);

        })
    );

});
