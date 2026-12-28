// Screens read the phone's copy. Changes wait in a list and are sent in order.
import { supabase } from '../supabase'
import { applyAll, applyOp } from './apply'
import { read, update, wipe } from './store'

const PAGE = 1000 // the server returns at most this many rows per request
const PATIENCE_MS = 4000 // how long a screen waits for a change to reach the server
const STALE_MS = 15_000

// ---- what the screens can watch

let status = { waiting: 0, failed: [], sending: false, offline: !navigator.onLine, lastSync: null }
const watchers = new Set()
const dataWatchers = new Set()

export const getStatus = () => status
export const watchStatus = (fn) => {
    watchers.add(fn)
    return () => watchers.delete(fn)
}
export const onNewData = (fn) => {
    dataWatchers.add(fn)
    return () => dataWatchers.delete(fn)
}

const publish = (changes = {}) => {
    status = { ...status, ...changes }
    watchers.forEach((fn) => fn())
}

async function refreshStatus(changes) {
    const { queue, lastSync } = await read()
    publish({
        waiting: queue.filter((op) => !op.error).length,
        failed: queue.filter((op) => op.error),
        lastSync,
        ...changes,
    })
}

// ---- talking to the server

// No answer, a server problem or an expired login: keep the change and try later.
// Anything else means the database said no.
const canRetry = (status) => !status || status >= 500 || [401, 408, 429].includes(status)

async function unwrap(request) {
    const { data, error, status: code } = await request
    if (error) throw Object.assign(new Error(error.message), { retry: canRetry(code) })
    return data
}

// Each request is safe to repeat, because a weak signal can lose the reply.
const send = {
    saveFamily: (op) => supabase.from('families').upsert({ id: op.id, family_name: op.name }),
    deleteFamily: (op) => supabase.from('families').delete().eq('id', op.id),
    // An upsert only writes the columns sent, so an old change without a group leaves it alone.
    saveMember: (op) =>
        supabase.from('members').upsert({
            id: op.id, family_id: op.familyId, name: op.name, category: op.category,
            ...(op.groupId !== undefined && { group_id: op.groupId }),
        }),
    saveCategory: (op) =>
        supabase.from('categories').upsert({
            id: op.id, name: op.name, plural: op.plural, color: op.color, icon: op.icon, sort: op.sort,
        }),
    sortCategories: (op) => supabase.rpc('sort_categories', { p_ids: op.ids }),
    deleteCategory: (op) => supabase.rpc('delete_category', { p_id: op.id, p_move_to: op.moveTo }),
    saveGroup: (op) => supabase.from('groups').upsert({ id: op.id, name: op.name }),
    deleteGroup: (op) => supabase.from('groups').delete().eq('id', op.id),
    savePhoto: (op) =>
        supabase.rpc('save_group_photo', { p_group_id: op.id, p_version: op.version, p_data: op.data }),
    setGroupMembers: (op) => supabase.rpc('set_group_members', { p_group_id: op.id, p_member_ids: op.memberIds }),
    savePosition: (op) =>
        supabase.rpc('save_position', {
            p_id: op.id, p_group_id: op.groupId, p_name: op.name, p_member_ids: op.memberIds,
        }),
    deletePosition: (op) => supabase.from('positions').delete().eq('id', op.id),
    deleteMember: (op) => supabase.from('members').delete().eq('id', op.id),
    saveAttendance: (op) => supabase.rpc('save_attendance', { p_date: op.date, p_present_ids: op.presentIds }),
    deleteSession: (op) => supabase.from('attendance_sessions').delete().eq('date', op.date),
}

async function fetchAll(table, columns, key = 'id') {
    const rows = []
    for (let from = 0; ; from += PAGE) {
        const page = await unwrap(supabase.from(table).select(columns).order(key).range(from, from + PAGE - 1))
        rows.push(...page)
        if (page.length < PAGE) return rows
    }
}

let lastPull = 0

// Photos are the only large part, so one is downloaded only when its version changed.
async function fetchPhotos(groups, have = {}) {
    const photos = {}
    for (const { id, photo_version } of groups) {
        if (!photo_version) continue
        if (have[id]?.version === photo_version) {
            photos[id] = have[id]
            continue
        }
        const [row] = await unwrap(supabase.from('group_photos').select('data').eq('group_id', id))
        if (row) photos[id] = { version: photo_version, data: row.data }
    }
    return photos
}

async function pull() {
    lastPull = Date.now()
    const [families, members, sessions, groups, positions, categories] = await Promise.all([
        fetchAll('families', 'id, family_name'),
        fetchAll('members', 'id, family_id, name, category, group_id'),
        fetchAll('attendance_sessions', 'id, date, attendance_records (member_id, present)'),
        fetchAll('groups', 'id, name, photo_version'),
        fetchAll('positions', 'id, group_id, name, position_holders (member_id)'),
        fetchAll('categories', 'id, name, plural, color, icon, sort'),
    ])
    const photos = await fetchPhotos(groups, (await read()).snapshot?.photos)
    const snapshot = {
        families: families.map(({ id, family_name }) => ({ id, family_name })),
        members: members.map(({ id, family_id, name, category, group_id }) =>
            ({ id, family_id, name, category, group_id: group_id ?? null })),
        groups: groups.map(({ id, name, photo_version }) => ({ id, name, photo_version: photo_version ?? null })),
        positions: positions.map(({ id, group_id, name, position_holders }) =>
            ({ id, group_id, name, member_ids: (position_holders ?? []).map((h) => h.member_id) })),
        photos,
        categories: categories.map(({ id, name, plural, color, icon, sort }) => ({ id, name, plural, color, icon, sort })),
        sessions: sessions.map((s) => ({
            date: s.date,
            records: s.attendance_records.map(({ member_id, present }) => ({ member_id, present })),
        })),
    }
    let changed = false
    await update((d) => {
        changed = Boolean(d.snapshot) && JSON.stringify(d.snapshot) !== JSON.stringify(snapshot)
        return { ...d, snapshot, lastSync: new Date().toISOString() }
    })
    if (changed) dataWatchers.forEach((fn) => fn())
}

// ---- sending

const waiters = new Map()
const answer = (key, outcome) => {
    waiters.get(key)?.(outcome)
    waiters.delete(key)
}

// One sender at a time, also across tabs.
const exclusively = (task) =>
    navigator.locks ? navigator.locks.request('attendance-sync', task) : task()

async function sendAll() {
    await refreshStatus({ sending: true })
    try {
        for (;;) {
            const op = (await read()).queue.find((o) => !o.error)
            if (!op) break
            try {
                await unwrap(send[op.type](op))
            } catch (error) {
                if (error.retry !== false) throw error
                await update((d) => ({
                    ...d,
                    queue: d.queue.map((o) => (o.key === op.key ? { ...o, error: error.message } : o)),
                }))
                answer(op.key, { error })
                continue
            }
            await update((d) => ({
                ...d,
                snapshot: d.snapshot && applyOp(d.snapshot, op),
                queue: d.queue.filter((o) => o.key !== op.key),
            }))
            answer(op.key, { sent: true })
        }
        await pull()
        await refreshStatus({ sending: false, offline: false })
    } catch {
        ;[...waiters.keys()].forEach((key) => answer(key, {}))
        await refreshStatus({ sending: false, offline: true })
    }
}

let running = null
let again = false

export function sync() {
    if (running) {
        again = true
        return running
    }
    running = exclusively(sendAll).finally(() => {
        running = null
        if (again) {
            again = false
            sync()
        }
    })
    return running
}

// Records a change on the phone, then tries to send it.
// Resolves { queued } and throws only when the database refuses the change while we wait.
export async function change(op) {
    const key = crypto.randomUUID()
    await update((d) => ({ ...d, queue: [...d.queue, { ...op, key, at: new Date().toISOString() }] }))
    await refreshStatus()
    if (!navigator.onLine) {
        publish({ offline: true })
        return { queued: true }
    }

    const reply = new Promise((resolve) => waiters.set(key, resolve))
    sync()
    let timer
    const outcome = await Promise.race([
        reply,
        new Promise((resolve) => (timer = setTimeout(() => resolve({}), PATIENCE_MS))),
    ])
    clearTimeout(timer)
    waiters.delete(key)

    if (outcome.error) {
        // The person is still on the form and sees why, so do not keep it in the list.
        await discard(key)
        throw outcome.error
    }
    return { queued: !outcome.sent }
}

// ---- the list of refused changes

export async function discard(key) {
    await update((d) => ({ ...d, queue: d.queue.filter((o) => o.key !== key) }))
    await refreshStatus()
    dataWatchers.forEach((fn) => fn())
}

export async function retry(key) {
    await update((d) => ({ ...d, queue: d.queue.map((o) => (o.key === key ? { ...o, error: undefined } : o)) }))
    await sync()
    dataWatchers.forEach((fn) => fn())
}

// ---- reading

let firstDownload = null

// Screens ask at the same moment, so they share one first download.
const download = () => {
    firstDownload ??= exclusively(async () => {
        if (!(await read()).snapshot) await pull()
    }).finally(() => (firstDownload = null))
    return firstDownload
}

// The data as this phone knows it: the last download plus the changes still waiting.
export async function localData() {
    let d = await read()
    if (!d.snapshot) {
        // Nothing stored yet (first use): this one needs internet, and fails without it.
        await download()
        d = await read()
        refreshStatus()
    } else if (Date.now() - lastPull > STALE_MS && navigator.onLine) {
        sync()
    }
    return applyAll(d.snapshot, d.queue.filter((op) => !op.error))
}

// ---- owner and start

// Another account must never see or send this phone's data.
export async function claim(userId) {
    await update((d) =>
        d.owner && d.owner !== userId
            ? { owner: userId, snapshot: null, queue: [], lastSync: null }
            : { ...d, owner: userId }
    )
}

export const clearPhone = () => exclusively(wipe).then(() => refreshStatus())

export function startSync(isLoggedIn) {
    const run = () => isLoggedIn() && navigator.onLine && sync()

    window.addEventListener('online', () => {
        publish({ offline: false })
        run()
    })
    window.addEventListener('offline', () => publish({ offline: true }))
    document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && run())
    // Also while "offline": with no load the phone still says it is connected.
    setInterval(() => (status.waiting > 0 || status.offline) && run(), 60_000)
    // Ask the browser not to delete our data when space runs low.
    navigator.storage?.persist?.()
    refreshStatus().then(run)
}
