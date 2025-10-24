const CACHE_NAME = 'lotus-cache-v1';
const ASSETS_TO_CACHE = [
    '/',
    '/index.html',
    '/style.css',
    '/script.js',
    '/manifest.json',
    '/lotus_logo.jpg',
    '/bottle.jpg',
    '/privacy.html',
    '/terms.html'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS_TO_CACHE))
    );
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then(keys => Promise.all(
            keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
        ))
    );
    self.clients.claim();
});

// Navigation requests: network first with cache fallback for offline
self.addEventListener('fetch', (event) => {
    if (event.request.mode === 'navigate') {
        event.respondWith(
            fetch(event.request).then(resp => {
                // Put a copy in cache for offline use
                const copy = resp.clone();
                caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
                return resp;
            }).catch(() => caches.match('/index.html'))
        );
        return;
    }

    // For other requests, try cache first, then network
    event.respondWith(
        caches.match(event.request).then(cached => cached || fetch(event.request).catch(() => {
            // If both fail and the request is for an image, return a tiny transparent PNG data URI
            if (event.request.destination === 'image') {
                return new Response(
                    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAE0lEQVR42mP8z/CfPwMDAwMjAQAADpUB9z0gk0AAAAASUVORK5CYII=',
                    { headers: { 'Content-Type': 'image/png' } }
                );
            }
        }))
    );
});

