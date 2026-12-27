import { change, localData } from '../lib/offline/sync'

export const getMembers = async () => {
    const { members, families } = await localData()
    return members
        .map((m) => ({ ...m, families: families.find((f) => f.id === m.family_id) ?? null }))
        .sort((a, b) => String(a.family_id).localeCompare(String(b.family_id)))
}

// null when nothing is saved for the date. A date has one session, so the date is its id.
export const getTodaySession = async (date) => {
    const session = (await localData()).sessions.find((s) => s.date === date)
    return session ? { id: date, date, attendance_records: session.records } : null
}

export const saveAttendance = (date, presentIds) => change({ type: 'saveAttendance', date, presentIds })
