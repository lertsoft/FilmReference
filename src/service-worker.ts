/// <reference types="@sveltejs/kit" />
import { build, files, version } from '$service-worker';

const CACHE = `cache-${version}`;
// Never download photo archives or PDFs during installation.
const CORE_FILES = new Set(['/favicon.svg', '/manifest.json', '/apple-touch-icon.png', '/icon-192.png', '/icon-512.png']);
const ASSETS = [...build, ...files.filter(path => CORE_FILES.has(path))];
const assetPaths = new Set(ASSETS);
const ROUTES = ['/', '/about', '/research'];
const canCacheOnDemand = (path: string) => /^\/(films\/[^/]+\.webp|fonts\/[^/]+\.woff2|research-assets\/[^/]+\.webp)$/.test(path);
const worker = self as any;

worker.addEventListener('install', (event: any) => {
    event.waitUntil((async () => {
        const cache = await caches.open(CACHE);
        await cache.addAll(ASSETS);
        for (const route of ROUTES) {
            try {
                const response = await fetch(route);
                if (response.ok) await cache.put(route, response);
            } catch { /* The initial page still works if offline warmup fails. */ }
        }
        await worker.skipWaiting();
    })());
});

worker.addEventListener('activate', (event: any) => {
    event.waitUntil((async () => {
        for (const key of await caches.keys()) {
            if (key.startsWith('cache-') && key !== CACHE) await caches.delete(key);
        }
        await worker.clients.claim();
    })());
});

worker.addEventListener('fetch', (event: any) => {
    const url = new URL(event.request.url);
    if (event.request.method !== 'GET' || url.origin !== location.origin) return;
    const navigation = event.request.mode === 'navigate';
    const cacheableAsset = assetPaths.has(url.pathname) || canCacheOnDemand(url.pathname);
    if (!navigation && !cacheableAsset) return;

    event.respondWith((async () => {
        const cache = await caches.open(CACHE);
        if (cacheableAsset && !navigation) {
            const cached = await cache.match(event.request);
            if (cached) return cached;
        }
        try {
            const response = await fetch(event.request);
            if (response.status === 200) {
                // Avoid caching filtered states or a previously dismissed banner.
                const mayCache = !navigation || (!url.search && url.pathname !== '/');
                if (mayCache) event.waitUntil(cache.put(event.request, response.clone()));
            }
            // Preserve real HTTP errors, including 404s.
            return response;
        } catch {
            const cached = await cache.match(event.request);
            if (cached) return cached;
            return new Response('This page is unavailable offline. Reconnect and try again.', {
                status: 503,
                headers: { 'Content-Type': 'text/plain; charset=utf-8' }
            });
        }
    })());
});
