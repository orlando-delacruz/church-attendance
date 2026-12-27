// Working with no internet, and sending the work later.
import { test, expect, day, createDb, present, logIn, logOut, goTo, tap, popup, count, saveButton, openAttendance } from './fixtures.js'

const strip = (page) => page.getByRole('status')
const sheet = (page) => page.getByRole('dialog')

// The server cannot be reached, though the phone may still say it is connected.
const cutServer = (db) => { db.fail = () => ({ abort: true }) }
const restore = async (page, db) => {
    db.fail = () => null
    await page.evaluate(() => window.dispatchEvent(new Event('online')))
}

async function ready(page) {
    await logIn(page)
    await page.getByRole('region', { name: /Last/ }).waitFor()
}

async function add(page, what) {
    await page.getByRole('button', { name: 'Add', exact: true }).click()
    await sheet(page).getByRole('button', { name: new RegExp(what) }).click()
}

// Waits for the "saved" popup to appear and close again.
async function popupDone(page) {
    await expect(popup(page)).toBeVisible({ timeout: 15_000 })
    await expect(page.locator('.swal2-container')).toHaveCount(0)
}

test('everything works offline, survives a restart, and reaches the server once', async ({ page, context, db }) => {
    await ready(page)
    await context.setOffline(true)
    cutServer(db)
    await expect(strip(page)).toContainText('Offline')

    await goTo(page, 'People')
    await add(page, 'A family')
    await page.getByLabel('Family name').fill('Lopez')
    await sheet(page).getByRole('button', { name: 'Save' }).click()
    await expect(popup(page)).toContainText('Saved on this phone')
    await popupDone(page)
    await add(page, 'A person')
    await page.getByLabel('Name', { exact: true }).fill('Gina Lopez')
    await page.getByLabel('Family', { exact: true }).selectOption({ label: 'Lopez' })
    await sheet(page).getByRole('button', { name: 'Save' }).click()
    await popupDone(page)

    await goTo(page, 'Attendance')
    await tap(page, 'Gina Lopez')
    await tap(page, 'Ana Santos')
    await saveButton(page).click()
    await expect(page.getByRole('heading', { name: 'Saved!' })).toBeVisible()
    await expect(page.getByText('Saved on this phone. It will be sent')).toBeVisible()
    await page.getByRole('button', { name: 'Done' }).click()
    await expect(page.getByRole('heading', { name: 'Today is done' })).toBeVisible()

    await goTo(page, 'People')
    await page.getByRole('button', { name: /Ben Santos/ }).click()
    await page.getByRole('button', { name: 'Delete this person' }).click()
    await page.getByRole('button', { name: 'Yes, delete' }).click()
    await popupDone(page)
    await goTo(page, 'History')
    await page.locator(`main a[href="/history/${day(-7)}"]`).click()
    await page.getByRole('button', { name: 'Delete' }).click()
    await page.getByRole('button', { name: 'Yes, delete' }).click()
    await popupDone(page)
    await expect(strip(page)).toContainText('5 changes waiting')
    expect(db.members).toHaveLength(6)

    // Close and open again, still with no server.
    await context.setOffline(false)
    await page.reload()
    await goTo(page, 'People')
    await expect(page.getByText('Gina Lopez')).toBeVisible()
    await expect(page.getByText('Ben Santos')).toHaveCount(0)
    await expect(strip(page)).toContainText('5 changes waiting')

    await restore(page, db)
    await expect(strip(page)).toHaveText('')
    const family = db.families.find((f) => f.family_name === 'Lopez')
    const gina = db.members.find((m) => m.name === 'Gina Lopez')
    expect(gina.family_id).toBe(family.id)
    expect(db.members.map((m) => m.name)).not.toContain('Ben Santos')
    expect(db.members).toHaveLength(6)
    const today = db.attendance_sessions.filter((s) => s.date === day(0))
    expect(today).toHaveLength(1)
    expect(present(db, today[0].id)).toBe(['m1', gina.id].sort().join())
    expect(db.attendance_sessions.some((s) => s.date === day(-7))).toBe(false)
    expect(db.log.filter((l) => l.startsWith('POST save_attendance'))).not.toHaveLength(0)
})

test('a lost reply is sent again without doubling anything', async ({ page, db }) => {
    await openAttendance(page)
    await tap(page, 'Ana Santos')
    // The server saves, but the phone never hears back.
    let lost = true
    await page.route('**/rest/v1/rpc/save_attendance', async (route) => {
        if (!lost || route.request().method() !== 'POST') return route.fallback()
        lost = false
        const body = route.request().postDataJSON()
        db.attendance_sessions.push({ id: 'x', date: body.p_date })
        db.members.forEach((m) => db.attendance_records.push({ session_id: 'x', member_id: m.id, present: body.p_present_ids.includes(m.id) }))
        return route.abort()
    })
    await saveButton(page).click()
    await expect(page.getByRole('heading', { name: 'Saved!' })).toBeVisible()
    await restore(page, db)
    await expect.poll(() => db.log.filter((l) => l.startsWith('POST save_attendance')).length).toBeGreaterThan(0)
    expect(db.attendance_sessions.filter((s) => s.date === day(0))).toHaveLength(1)
    expect(db.attendance_records.filter((r) => r.session_id === 'x')).toHaveLength(6)
    expect(present(db, 'x')).toBe('m1')
})

test('very slow internet does not keep the person waiting', async ({ page, db }) => {
    await openAttendance(page)
    await tap(page, 'Ana Santos')
    db.delay = (method, table) => (table === 'save_attendance' ? 8000 : 0)
    const started = Date.now()
    await saveButton(page).click()
    await expect(page.getByRole('heading', { name: 'Saved!' })).toBeVisible()
    expect(Date.now() - started).toBeLessThan(7000)
    await expect.poll(() => db.attendance_sessions.filter((s) => s.date === day(0)).length, { timeout: 15_000 }).toBe(1)
})

test('a change the server refuses later is shown, and can be removed or retried', async ({ page, db }) => {
    await ready(page)
    cutServer(db)
    await goTo(page, 'People')
    for (const name of ['Keep', 'Drop']) {
        await add(page, 'A family')
        await page.getByLabel('Family name').fill(name)
        await sheet(page).getByRole('button', { name: 'Save' }).click()
        await popupDone(page)
    }
    db.fail = (method, table) => (method === 'POST' && table === 'families' ? { status: 403, message: 'not allowed' } : null)
    await page.evaluate(() => window.dispatchEvent(new Event('online')))
    await expect(strip(page)).toContainText('2 changes could not be saved')

    await strip(page).getByRole('link').click()
    await expect(page.getByText('Not accepted: not allowed')).toHaveCount(2)
    await page.getByRole('listitem').filter({ hasText: 'Family: Drop' }).getByRole('button', { name: 'Remove' }).click()
    await page.getByRole('button', { name: 'Yes, delete' }).click()
    db.fail = () => null
    await expect(page.getByText('Not accepted: not allowed')).toHaveCount(1)
    await page.getByRole('button', { name: 'Try again' }).click()
    await expect(strip(page)).toHaveText('')
    expect(db.families.map((f) => f.family_name)).toContain('Keep')
    expect(db.families.map((f) => f.family_name)).not.toContain('Drop')
})

test('logging out with unsent work asks twice, then leaves no names behind', async ({ page, db }) => {
    await ready(page)
    db.fail = (method, table) => (method === 'POST' && table === 'families' ? { abort: true } : null)
    await goTo(page, 'People')
    await add(page, 'A family')
    await page.getByLabel('Family name').fill('Unsent')
    await sheet(page).getByRole('button', { name: 'Save' }).click()
    await popupDone(page)

    await goTo(page, 'Account')
    await page.getByRole('button', { name: /Log out/ }).click()
    await expect(popup(page)).toContainText('1 change is still only on this phone')
    await page.getByRole('button', { name: 'Stay' }).click()
    await expect(page.locator('.swal2-container')).toHaveCount(0)
    await page.getByRole('button', { name: /Log out/ }).click()
    await page.getByRole('button', { name: 'Log out anyway' }).click()
    await page.getByRole('button', { name: 'Yes, delete' }).click()
    await expect(page).toHaveURL(/\/login$/)
    // Logout ends with a full page load; wait for it before looking at storage.
    await page.waitForTimeout(2000)
    const stored = await page.evaluate(() => new Promise((resolve) => {
        const open = indexedDB.open('attendance')
        open.onsuccess = () => {
            const get = open.result.transaction('kv').objectStore('kv').get('data')
            get.onsuccess = () => resolve(JSON.stringify(get.result))
        }
    }))
    expect(stored).not.toContain('Santos')
    expect(stored).not.toContain('Unsent')
})

test('two tabs send one change once', async ({ context, page, db }) => {
    await openAttendance(page)
    const second = await context.newPage()
    await second.goto('/dashboard')
    cutServer(db)
    await tap(page, 'Ana Santos')
    await saveButton(page).click()
    await expect(page.getByRole('heading', { name: 'Saved!' })).toBeVisible()
    db.log = []
    db.fail = () => null
    await Promise.all([page, second].map((p) => p.evaluate(() => window.dispatchEvent(new Event('online')))))
    await expect.poll(() => db.attendance_sessions.filter((s) => s.date === day(0)).length).toBe(1)
    await page.waitForTimeout(1500)
    expect(db.log.filter((l) => l.startsWith('POST save_attendance'))).toHaveLength(1)
})

test('a large history is downloaded in full', async ({ page, db }) => {
    for (let i = 0; i < 1005; i++) db.attendance_sessions.push({ id: `old${i}`, date: `1990-01-01-${i}` })
    await logIn(page)
    await expect.poll(() => db.log.some((l) => l.startsWith('GET attendance_sessions') && l.includes('offset=1000'))).toBe(true)
})

test.describe('first use', () => {
    test.use({ db: async ({}, use) => { await use(createDb()) } }) // eslint-disable-line no-empty-pattern

    test('needs internet once, and says so', async ({ page, db }) => {
        db.fail = (method) => (method === 'GET' ? { abort: true } : null)
        await logIn(page)
        await expect(page.getByText('Could not load')).toBeVisible({ timeout: 30_000 })
    })
})

test('logout helper still works when nothing is waiting', async ({ page }) => {
    await ready(page)
    await logOut(page)
    await expect(page).toHaveURL(/\/login$/)
    await expect(count(page)).toHaveCount(0)
})
