// Dates are stored as yyyy-MM-dd; the time part stops a time zone shift.
export const formatDate = (date) =>
    new Date(`${date}T00:00:00`).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
    })

export const countByGroup = (members) => {
    const of = (category) => members.filter((m) => m?.category === category).length
    return { total: members.length, adult: of('Adult'), youth: of('Youth'), children: of('Children') }
}

export const sessionTotals = (session) =>
    countByGroup((session.attendance_records || []).filter((r) => r.present).map((r) => r.members))

// A date from the address bar: only a real yyyy-MM-dd that is not in the future.
export const dateFromParam = (value) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return null
    const date = new Date(`${value}T00:00:00`)
    // new Date rolls 2026-02-31 over to March, so compare the day back.
    const real = date.getDate() === Number(value.slice(8))
    return real && date <= new Date() ? date : null
}

export const cameText = (n) => (n === 1 ? 'person came' : 'people came')
