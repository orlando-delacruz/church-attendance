// A small in-memory stand-in for Supabase, shared by all tests.
import { test as base, expect } from '@playwright/test'
import { DEFAULT_CATEGORIES } from '../../src/lib/categories.js'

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
        groups: [], positions: [], position_holders: [], group_photos: [],
        categories: DEFAULT_CATEGORIES.map((c) => ({ ...c })),
        log: [], nextId: 100,
        fail: () => null, // (method, table, url) => { status, message }
        delay: () => 0, // (method, table, url) => milliseconds
    }
}

// Two groups. Finn Cruz has none. Ana is the secretary of Emerald.
export function createGroupDb() {
    const db = createDb()
    db.groups = [{ id: 'g2', name: 'Sapphire', photo_version: null }, { id: 'g1', name: 'Emerald', photo_version: null }]
    const of = { m1: 'g1', m2: 'g1', m3: 'g1', m4: 'g2', m5: 'g2' }
    db.members.forEach((m) => (m.group_id = of[m.id] ?? null))
    db.positions = [{ id: 'p1', group_id: 'g1', name: 'Secretary' }]
    db.position_holders = [{ position_id: 'p1', member_id: 'm1' }]
    return db
}

// Who holds each position, by position name.
export const officers = (db) =>
    Object.fromEntries(db.positions.map((p) => [
        p.name,
        db.position_holders.filter((h) => h.position_id === p.id).map((h) => h.member_id).sort().join(),
    ]))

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
    // The group functions, with the rules the database keeps.
    const keepHolders = () => {
        db.position_holders = db.position_holders.filter((h) => {
            const position = db.positions.find((p) => p.id === h.position_id)
            return position && db.members.some((m) => m.id === h.member_id && m.group_id === position.group_id)
        })
    }
    if (table === 'save_position') {
        db.positions = [...db.positions.filter((p) => p.id !== body.p_id), { id: body.p_id, group_id: body.p_group_id, name: body.p_name }]
        db.position_holders = [
            ...db.position_holders.filter((h) => h.position_id !== body.p_id),
            ...body.p_member_ids.map((member_id) => ({ position_id: body.p_id, member_id })),
        ]
        keepHolders()
        return empty()
    }
    if (table === 'set_group_members') {
        if (!db.groups.some((g) => g.id === body.p_group_id)) return json(400, { message: 'This group was deleted.' })
        db.members.forEach((m) => {
            if (body.p_member_ids.includes(m.id)) m.group_id = body.p_group_id
            else if (m.group_id === body.p_group_id) m.group_id = null
        })
        keepHolders()
        return empty()
    }
    if (table === 'save_group_photo') {
        const group = db.groups.find((g) => g.id === body.p_group_id)
        if (!group) return json(400, { message: 'This group was deleted.' })
        group.photo_version = body.p_data ? body.p_version : null
        db.group_photos = db.group_photos.filter((p) => p.group_id !== group.id)
        if (body.p_data) db.group_photos.push({ group_id: group.id, data: body.p_data })
        return empty()
    }
    if (table === 'sort_categories') {
        db.categories.forEach((c) => { if (body.p_ids.includes(c.id)) c.sort = body.p_ids.indexOf(c.id) + 1 })
        return empty()
    }
    if (table === 'delete_category') {
        if (!db.categories.some((c) => c.id === body.p_id)) return empty()
        if (db.categories.length < 2) return json(400, { message: 'The last category cannot be deleted.' })
        const people = db.members.filter((m) => m.category === body.p_id)
        if (people.length && !db.categories.some((c) => c.id === body.p_move_to && c.id !== body.p_id)) {
            return json(400, { message: 'Choose another category for these people.' })
        }
        people.forEach((m) => (m.category = body.p_move_to))
        db.categories = db.categories.filter((c) => c.id !== body.p_id)
        return empty()
    }
    if (!Array.isArray(db[table])) return json(404, { message: 'no table' })
    const filters = [...url.searchParams].filter(([, v]) => v.startsWith('eq.')).map(([k, v]) => [k, v.slice(3)])
    const matches = (row) => filters.every(([k, v]) => String(row[k]) === v)
    const withFamily = (m) => ({ ...m, families: db.families.find((f) => f.id === m.family_id) || null })
    const embed = (row) => {
        if (table === 'families') return { ...row, members: db.members.filter((m) => m.family_id === row.id) }
        if (table === 'members') return withFamily(row)
        if (table === 'positions') {
            return { ...row, position_holders: db.position_holders.filter((h) => h.position_id === row.id) }
        }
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
        // Upsert: sending the same record again updates the columns sent and keeps the others.
        const merged = rows.map((row) => ({ ...db[table].find((old) => old.id === row.id), ...row }))
        db[table] = [...db[table].filter((old) => !rows.some((row) => row.id && row.id === old.id)), ...merged]
        if (table === 'members') keepHolders()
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
        if (table === 'groups') {
            db.members.forEach((m) => { if (removed.includes(m.group_id)) m.group_id = null })
            db.positions = db.positions.filter((p) => !removed.includes(p.group_id))
            db.group_photos = db.group_photos.filter((p) => !removed.includes(p.group_id))
        }
        keepHolders()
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
