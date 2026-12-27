// Checks that an installed app moves to a new release instead of going blank.
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { test, expect } from './fixtures.js'

test.use({ serviceWorkers: 'allow' })

const BUILD = path.resolve('dist-e2e')
// The cache-first worker that was live before the fix.
const OLD_WORKER = `
const NAME = 'att-tracker-v1'
self.addEventListener('install', (e) => { e.waitUntil(caches.open(NAME).then((c) => c.addAll(['/', '/index.html']))); self.skipWaiting() })
self.addEventListener('activate', () => self.clients.claim())
self.addEventListener('fetch', (e) => e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request))))
`
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json' }

// Same as Vercel here: a missing file is answered with index.html.
async function serve(site, onRequest) {
    const server = http.createServer(async (req, res) => {
        if (site.delay) await new Promise((r) => setTimeout(r, site.delay))
        onRequest?.(req.url)
        let file = path.join(site.root, decodeURIComponent(req.url.split('?')[0]))
        if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(site.root, 'index.html')
        res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'text/plain', 'cache-control': 'no-store' })
        fs.createReadStream(file).pipe(res)
    })
    await new Promise((r) => server.listen(0, '127.0.0.1', r))
    return { url: `http://127.0.0.1:${server.address().port}`, close: () => { server.closeAllConnections(); server.close() } }
}

// A copy of the build whose main script has a new name, like a later release.
function release(dir, name, worker) {
    fs.cpSync(BUILD, dir, { recursive: true })
    const index = path.join(dir, 'index.html')
    const html = fs.readFileSync(index, 'utf8')
    const script = html.match(/index-[^"]+\.js/)[0]
    fs.renameSync(path.join(dir, 'assets', script), path.join(dir, 'assets', name))
    fs.writeFileSync(index, html.replace(script, name))
    const sw = path.join(dir, 'sw.js')
    // The worker lists the release's files and has its own version.
    fs.writeFileSync(sw, worker ?? fs.readFileSync(sw, 'utf8').replace(script, name).replace(/"version":"\w+"/, `"version":"${name}"`))
    return dir
}

async function upgrade({ page, context }, testInfo, firstWorker) {
    const site = { root: release(testInfo.outputPath('first'), 'index-first.js', firstWorker) }
    const server = await serve(site)
    const root = page.locator('#root > *').first()
    const script = page.locator('script[type=module]')

    // The app sends a signed-out visitor to /login, so wait for that before going on.
    await page.goto(server.url)
    await page.waitForURL('**/login')
    await page.evaluate(() => navigator.serviceWorker.ready)
    await page.reload()
    await expect(root).toBeVisible()

    site.root = release(testInfo.outputPath('second'), 'index-second.js')
    await expect(async () => {
        await page.goto(server.url)
        await expect(script).toHaveAttribute('src', /index-second\.js/, { timeout: 1000 })
        await expect(root).toBeVisible({ timeout: 1000 })
    }).toPass({ timeout: 20_000 })

    // A repaired page installs its worker again; wait for it before cutting the internet.
    await page.evaluate(() => navigator.serviceWorker.ready)
    await context.setOffline(true)
    await page.reload()
    await expect(root).toBeVisible()
    server.close()
}

test('a phone stuck on the old worker recovers', async ({ page, context }, testInfo) => {
    await upgrade({ page, context }, testInfo, OLD_WORKER)
})

test('a new release is picked up and still opens offline', async ({ page, context }, testInfo) => {
    await upgrade({ page, context }, testInfo)
})

test('after one visit the whole app opens with no internet', async ({ page, context }) => {
    const server = await serve({ root: BUILD })
    await page.goto(server.url)
    await page.waitForURL('**/login')
    await page.evaluate(() => navigator.serviceWorker.ready)
    server.close()
    await context.setOffline(true)

    for (const path of ['/login', '/history', '/']) {
        await page.goto(server.url + path)
        await expect(page.getByRole('heading', { name: 'Welcome!' })).toBeVisible()
    }
    // The font comes from the app itself.
    expect(await page.evaluate(() => document.fonts.ready.then(() => document.fonts.check('16px Figtree')))).toBe(true)
})

test('a slow connection opens the stored app instead of waiting', async ({ page }) => {
    const site = { root: BUILD, delay: 0 }
    const server = await serve(site)
    await page.goto(server.url)
    await page.waitForURL('**/login')
    await page.evaluate(() => navigator.serviceWorker.ready)
    site.delay = 20_000
    const started = Date.now()
    await page.goto(server.url + '/login')
    await expect(page.getByRole('heading', { name: 'Welcome!' })).toBeVisible()
    expect(Date.now() - started).toBeLessThan(12_000)
    server.close()
})

test('a missing app file repairs itself instead of staying blank', async ({ page }, testInfo) => {
    // The page asks for a script the server does not have, as an old stored page does.
    const broken = testInfo.outputPath('broken')
    fs.cpSync(BUILD, broken, { recursive: true })
    const index = path.join(broken, 'index.html')
    fs.writeFileSync(index, fs.readFileSync(index, 'utf8').replace(/index-[\w-]+\.js/, 'index-gone.js'))
    const site = { root: broken }
    let loads = 0
    const server = await serve(site, (url) => {
        // Fixed on the server by the time the app asks again.
        if (url === '/' && ++loads === 2) site.root = BUILD
    })
    await page.goto(server.url)
    await expect(page.getByRole('heading', { name: 'Welcome!' })).toBeVisible({ timeout: 20_000 })
    server.close()
})

test('with no internet a broken app says so and offers to try again', async ({ page }) => {
    await page.route('**/assets/*.js', (route) => route.abort())
    await page.addInitScript(() => Object.defineProperty(navigator, 'onLine', { get: () => false }))
    await page.goto('/login')
    await expect(page.getByText('No internet. Connect, then try again.')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible()
})
