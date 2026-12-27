// A small in-memory stand-in for Supabase, shared by all tests.
import { test as base, expect } from '@playwright/test'

export const APP = 'http://127.0.0.1:4329'
export const API = 'http://127.0.0.1:54329'
export { expect }

export const day = (offset) => {
    const d = new Date()
    d.setDate(d.getDate() + offset)
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// Three families, six members, and seven past sessions (s1 is a week ago).
export function createDb() {
    const families = [['f1', 'Santos'], ['f2', 'Reyes'], ['f3', 'Cruz']]
        .map(([id, family_name]) => ({ id, family_name }))
    const members = [
        ['m1', 'f1', 'Ana Santos', 'Adult'], ['m2', 'f1', 'Ben Santos', 'Youth'],
        ['m3', 'f1', 'Cara Santos', 'Children'], ['m4', 'f2', 'Dan Reyes', 'Adult'],
        ['m5', 'f2', 'Ella Reyes', 'Youth'], ['m6', 'f3', 'Finn Cruz', 'Children'],
    ].map(([id, family_id, name, category]) => ({ id, family_id, name, category }))
    const sessions = []
    const records = []
    for (let i = 1; i <= 7; i++) {
        sessions.push({ id: `s${i}`, date: day(-7 * i) })
        members.forEach((m, k) => records.push({ session_id: `s${i}`, member_id: m.id, present: k <= i % 6 }))
    }
    return {
        families, members, attendance_sessions: sessions, attendance_records: records,
        log: [], nextId: 100,
        fail: () => null, // (method, table, url) => { status, message }
        delay: () => 0, // (method, table, url) => milliseconds
    }
}

// Today already saved with everyone present.
export function createFullDb() {
    const db = createDb()
    db.attendance_sessions.push({ id: 't', date: day(0) })
    db.members.forEach((m) => db.attendance_records.push({ session_id: 't', member_id: m.id, present: true }))
    return db
}

export const present = (db, sessionId) =>
    db.attendance_records.filter((r) => r.session_id === sessionId && r.present).map((r) => r.member_id).sort().join()

const token = (data) => Buffer.from(JSON.stringify(data)).toString('base64url')
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' }

async function handle(route, db) {
    const request = route.request()
    const url = new URL(request.url())
    const method = request.method()
    const json = (status, body) =>
        route.fulfill({ status, headers: { ...CORS, 'content-type': 'application/json' }, body: JSON.stringify(body) }).catch(() => {})
    const empty = () => route.fulfill({ status: 204, headers: CORS }).catch(() => {})

    if (method === 'OPTIONS') return empty()
    const body = request.postData() ? JSON.parse(request.postData()) : null
    const table = url.pathname.split('/').pop()
    db.log.push(`${method} ${table}${url.search}`)

    const wait = db.delay(method, table, url)
    if (wait) await new Promise((r) => setTimeout(r, wait))
    const failure = db.fail(method, table, url)
    // abort: the request never reaches the server, as with no internet.
    if (failure?.abort) return route.abort()
    if (failure) return json(failure.status || 500, { message: failure.message || 'boom', code: 'X' })

    if (url.pathname.startsWith('/auth/')) {
        const user = { id: 'u1', email: 'leader@example.test', aud: 'authenticated', app_metadata: {}, user_metadata: {} }
        if (table === 'logout') return empty()
        if (table !== 'token') return json(200, user)
        if (body.password !== 'good-pass') {
            return json(400, { code: 'invalid_credentials', error_code: 'invalid_credentials', msg: 'Invalid login credentials' })
        }
        const expires_at = Math.floor(Date.now() / 1000) + 3600
        const access_token = `${token({ alg: 'HS256', typ: 'JWT' })}.${token({ sub: 'u1', exp: expires_at })}.c2ln`
        return json(200, { access_token, token_type: 'bearer', expires_in: 3600, expires_at, refresh_token: 'r', user })
    }

    // The database function: a whole date is replaced at once.
    if (table === 'save_attendance') {
        let session = db.attendance_sessions.find((s) => s.date === body.p_date)
        if (!session) db.attendance_sessions.push((session = { id: `n${db.nextId++}`, date: body.p_date }))
        db.attendance_records = db.attendance_records.filter((r) => r.session_id !== session.id)
        db.members.forEach((m) => db.attendance_records.push({ session_id: session.id, member_id: m.id, present: body.p_present_ids.includes(m.id) }))
        return json(200, session.id)
    }
    if (!Array.isArray(db[table])) return json(404, { message: 'no table' })
    const filters = [...url.searchParams].filter(([, v]) => v.startsWith('eq.')).map(([k, v]) => [k, v.slice(3)])
    const matches = (row) => filters.every(([k, v]) => String(row[k]) === v)
    const withFamily = (m) => ({ ...m, families: db.families.find((f) => f.id === m.family_id) || null })
    const embed = (row) => {
        if (table === 'families') return { ...row, members: db.members.filter((m) => m.family_id === row.id) }
        if (table === 'members') return withFamily(row)
        if (table !== 'attendance_sessions') return row
        const attendance_records = db.attendance_records
            .filter((r) => r.session_id === row.id)
            .map((r) => ({ ...r, members: withFamily(db.members.find((m) => m.id === r.member_id) || {}) }))
        return { ...row, attendance_records }
    }
    const single = (request.headers().accept || '').includes('pgrst.object')
    const reply = (rows, status = 200) => {
        if (!single) return json(status, rows)
        if (rows.length === 1) return json(status, rows[0])
        return json(406, { code: 'PGRST116', message: 'Cannot coerce the result to a single JSON object' })
    }

    if (method === 'GET') {
        let rows = db[table].filter(matches).map(embed)
        const [key, direction] = (url.searchParams.get('order') || '').split('.')
        if (key) rows.sort((a, b) => (a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0) * (direction === 'desc' ? -1 : 1))
        const offset = Number(url.searchParams.get('offset') || 0)
        const limit = Number(url.searchParams.get('limit') || rows.length)
        return reply(rows.slice(offset, offset + limit))
    }
    if (method === 'POST') {
        const rows = [body].flat().map((row) => ({ id: `n${db.nextId++}`, ...row }))
        // Upsert: sending the same record again replaces it.
        db[table] = [...db[table].filter((old) => !rows.some((row) => row.id && row.id === old.id)), ...rows]
        return reply(rows, 201)
    }
    if (method === 'PATCH') {
        const rows = db[table].filter(matches)
        rows.forEach((row) => Object.assign(row, body))
        return reply(rows)
    }
    if (method === 'DELETE') {
        const removed = db[table].filter(matches).map((r) => r.id)
        db[table] = db[table].filter((r) => !matches(r))
        const dropRecords = (key, ids) => { db.attendance_records = db.attendance_records.filter((r) => !ids.includes(r[key])) }
        if (table === 'families') {
            const gone = db.members.filter((m) => removed.includes(m.family_id)).map((m) => m.id)
            db.members = db.members.filter((m) => !gone.includes(m.id))
            dropRecords('member_id', gone)
        }
        if (table === 'members') dropRecords('member_id', removed)
        if (table === 'attendance_sessions') dropRecords('session_id', removed)
        return empty()
    }
}

export async function mockBackend(context, db) {
    // Nothing outside this computer may be contacted during a test.
    await context.route((url) => url.hostname !== '127.0.0.1', (route) => route.abort())
    await context.route(`${API}/**`, (route) => handle(route, db))
}

export async function logIn(page) {
    await page.goto('/login')
    await page.getByLabel('Email').fill('leader@example.test')
    await page.getByLabel('Password', { exact: true }).fill('good-pass')
    await page.click('button[type=submit]')
    await page.waitForURL('**/dashboard')
}

// Page helpers. These are the only places that depend on the screen design.
export const goTo = (page, label) => page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: label }).click()
export const logOut = async (page) => {
    await goTo(page, 'Account')
    await page.getByRole('button', { name: /Log out/ }).click()
    await page.getByRole('button', { name: 'Yes, log out' }).click()
}
export const popup = (page) => page.locator('.swal2-popup:visible')
export const count = (page) => page.getByTestId('present-count')
export const dateButton = (page) => page.getByRole('button', { name: /Change$/ })
export const saveButton = (page) => page.getByRole('button', { name: /Save attendance|Saving/ })
export const person = (page, name) => page.getByRole('checkbox', { name: new RegExp(name) })
export const tap = (page, name) => page.locator('label', { hasText: name }).click()

export const dateAt = (offset) => {
    const d = new Date()
    d.setDate(d.getDate() + offset)
    return d
}

// Opens the calendar and taps the day that is `offset` days from today.
export async function pickDate(page, offset) {
    await dateButton(page).click()
    const sheet = page.getByRole('dialog', { name: 'Pick a date' })
    const target = dateAt(offset)
    const month = (d) => d.getFullYear() * 12 + d.getMonth()
    for (let i = month(new Date()) - month(target); i > 0; i--) await sheet.getByRole('button', { name: /previous month/i }).click()
    await sheet.locator(`.react-datepicker__day--0${String(target.getDate()).padStart(2, '0')}:not(.react-datepicker__day--outside-month)`).click()
}

export const test = base.extend({
    db: async ({}, use) => { await use(createDb()) }, // eslint-disable-line no-empty-pattern
    context: async ({ context, db }, use) => {
        await mockBackend(context, db)
        await use(context)
    },
    errors: async ({ page }, use) => {
        const errors = []
        page.on('pageerror', (e) => errors.push(e.message))
        await use(errors)
    },
})

export async function openAttendance(page) {
    await logIn(page)
    await goTo(page, 'Attendance')
    await page.getByText('Ana Santos').waitFor()
}
