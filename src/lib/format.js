// Dates are stored as yyyy-MM-dd; the time part stops a time zone shift.
export const formatDate = (date) =>
    new Date(`${date}T00:00:00`).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
    })

// How many in all, and in each category by its id.
export const countByCategory = (members) => {
    const by = {}
    for (const member of members) {
        if (member) by[member.category] = (by[member.category] ?? 0) + 1
    }
    return { total: members.length, by }
}

export const sessionTotals = (session) =>
    countByCategory((session.attendance_records || []).filter((r) => r.present).map((r) => r.members))

// A date from the address bar: only a real yyyy-MM-dd that is not in the future.
export const dateFromParam = (value) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return null
    const date = new Date(`${value}T00:00:00`)
    // new Date rolls 2026-02-31 over to March, so compare the day back.
    const real = date.getDate() === Number(value.slice(8))
    return real && date <= new Date() ? date : null
}

export const NO_GROUP = 'No group'

// Present and total per group, for people with a `group` name. Empty when nobody has one.
export const groupTallies = (records) => {
    const tallies = new Map()
    for (const { present, members: m } of records) {
        if (!m) continue
        const name = m.group ?? NO_GROUP
        const tally = tallies.get(name) ?? { name, here: 0, all: 0 }
        tallies.set(name, { name, here: tally.here + (present ? 1 : 0), all: tally.all + 1 })
    }
    if (tallies.size === 1 && tallies.has(NO_GROUP)) return []
    return [...tallies.values()].sort((a, b) =>
        (a.name === NO_GROUP) - (b.name === NO_GROUP) || a.name.localeCompare(b.name))
}

export const cameText = (n) => (n === 1 ? 'person came' : 'people came')
