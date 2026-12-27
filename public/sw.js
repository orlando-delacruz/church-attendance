// The build puts the list of this release's files above this line (see vite.config.js).
const RELEASE = self.__RELEASE || { version: 'dev', files: [] }
const CACHE_NAME = `att-tracker-${RELEASE.version}`
const SLOW_NETWORK_MS = 3000

// Store the whole release at once, so the app can open with no internet.
// If any file fails, the install fails and the previous version stays in charge.
const storeRelease = async () => {
    const cache = await caches.open(CACHE_NAME)
    await Promise.all(['/', ...RELEASE.files].map(async (url) => {
        const response = await fetch(url, { cache: 'no-cache' })
        // A missing file is answered with index.html (vercel.json).
        const page = response.headers.get('content-type')?.includes('text/html')
        if (!response.ok || (url !== '/' && page)) throw new Error(`Could not store ${url}`)
        await cache.put(url, response)
    }))
}

self.addEventListener('install', (e) => {
    e.waitUntil(storeRelease())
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

const stored = async (key) =>
    (await (await caches.open(CACHE_NAME)).match(key)) || caches.match(key)

// Fresh copy when the internet is good; the stored one when it is missing or too slow.
const networkFirst = async (request, key) => {
    const cached = await stored(key)
    const network = fetch(request)
    if (!cached) return network
    const slow = new Promise((resolve) => setTimeout(() => resolve(cached), SLOW_NETWORK_MS))
    return Promise.race([
        network.then((response) => (response.ok ? response : cached), () => cached),
        slow,
    ])
}

// Built files have a content hash in the name, so a stored copy never goes stale.
const cacheFirst = async (request) => (await stored(request)) || fetch(request)

self.addEventListener('fetch', (e) => {
    const { request } = e
    const url = new URL(request.url)
    if (request.method !== 'GET' || url.origin !== self.location.origin) return

    if (url.pathname.startsWith('/assets/')) {
        e.respondWith(cacheFirst(request))
    } else {
        e.respondWith(networkFirst(request, request.mode === 'navigate' ? '/' : request))
    }
})
