const CACHE_NAME = 'att-tracker-v2'

self.addEventListener('install', (e) => {
    e.waitUntil(
        caches.open(CACHE_NAME).then((cache) => cache.add('/'))
    )
    self.skipWaiting()
})

self.addEventListener('activate', (e) => {
    e.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
        )
    )
    self.clients.claim()
})

const save = async (key, response) => {
    const cache = await caches.open(CACHE_NAME)
    await cache.put(key, response)
}

// Fresh copy when online, cached copy when offline.
const networkFirst = async (e, key) => {
    try {
        const response = await fetch(e.request)
        if (response.ok) e.waitUntil(save(key, response.clone()))
        return response
    } catch (error) {
        const cached = await caches.match(key)
        if (cached) return cached
        throw error
    }
}

// Built files have a content hash in the name, so a cached copy never goes stale.
// shortcut: old builds stay cached until CACHE_NAME changes, prune if storage grows.
const cacheFirst = async (e) => {
    const cached = await caches.match(e.request)
    if (cached) return cached
    const response = await fetch(e.request)
    // A missing file is answered with index.html (vercel.json); never cache that as an asset.
    if (response.ok && !response.headers.get('content-type')?.includes('text/html')) {
        e.waitUntil(save(e.request, response.clone()))
    }
    return response
}

self.addEventListener('fetch', (e) => {
    const { request } = e
    const url = new URL(request.url)
    if (request.method !== 'GET' || url.origin !== self.location.origin) return

    if (url.pathname.startsWith('/assets/')) {
        e.respondWith(cacheFirst(e))
    } else {
        e.respondWith(networkFirst(e, request.mode === 'navigate' ? '/' : request))
    }
})
