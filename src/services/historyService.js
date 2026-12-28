import { change, localData } from '../lib/offline/sync'

// Each saved date with its records, shaped as the screens expect.
const withPeople = ({ members, families, groups }, session) => ({
  id: session.date,
  date: session.date,
  attendance_records: session.records.map((r) => {
    const member = members.find((m) => m.id === r.member_id)
    return {
      present: r.present,
      members: member
        ? {
            ...member,
            families: families.find((f) => f.id === member.family_id) ?? null,
            // The group the person is in now.
            group: groups.find((g) => g.id === member.group_id)?.name ?? null,
          }
        : null,
    }
  }),
})

export const getAllSessions = async () => {
  const data = await localData()
  return data.sessions
    .map((session) => withPeople(data, session))
    .sort((a, b) => b.date.localeCompare(a.date))
}

export const getRecentSessions = async () => (await getAllSessions()).slice(0, 5)

export const getSessionDetail = async (date) => {
  const data = await localData()
  const session = data.sessions.find((s) => s.date === date)
  if (!session) throw new Error('This date is not saved.')
  return withPeople(data, session)
}

export const deleteSession = (date) => change({ type: 'deleteSession', date })
