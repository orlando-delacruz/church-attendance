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
