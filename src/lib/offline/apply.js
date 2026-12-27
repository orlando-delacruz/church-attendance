// How one waiting change alters the phone's copy of the data. It mirrors what the database does.
// data: { families: [{id, family_name}], members: [{id, family_id, name, category}],
//         sessions: [{date, records: [{member_id, present}]}] }
const without = (list, id) => list.filter((x) => x.id !== id)
const put = (list, row) => [...without(list, row.id), row]

const dropMembers = (data, ids) => ({
    ...data,
    members: data.members.filter((m) => !ids.includes(m.id)),
    sessions: data.sessions.map((s) => ({ ...s, records: s.records.filter((r) => !ids.includes(r.member_id)) })),
})

export function applyOp(data, op) {
    switch (op.type) {
        case 'saveFamily':
            return { ...data, families: put(data.families, { id: op.id, family_name: op.name }) }
        case 'deleteFamily': {
            const gone = data.members.filter((m) => m.family_id === op.id).map((m) => m.id)
            return { ...dropMembers(data, gone), families: without(data.families, op.id) }
        }
        case 'saveMember':
            return {
                ...data,
                members: put(data.members, { id: op.id, family_id: op.familyId, name: op.name, category: op.category }),
            }
        case 'deleteMember':
            return dropMembers(data, [op.id])
        case 'saveAttendance': {
            const records = data.members.map((m) => ({ member_id: m.id, present: op.presentIds.includes(m.id) }))
            const others = data.sessions.filter((s) => s.date !== op.date)
            return { ...data, sessions: [...others, { date: op.date, records }] }
        }
        case 'deleteSession':
            return { ...data, sessions: data.sessions.filter((s) => s.date !== op.date) }
        default:
            return data
    }
}

export const applyAll = (data, ops) => ops.reduce(applyOp, data)
