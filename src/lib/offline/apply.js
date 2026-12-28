// How one waiting change alters the phone's copy of the data. It mirrors what the database does.
// data: { families: [{id, family_name}], members: [{id, family_id, name, category, group_id}],
//         sessions: [{date, records: [{member_id, present}]}],
//         groups: [{id, name, photo_version}], positions: [{id, group_id, name, member_ids}],
//         photos: {[group id]: {version, data}} }

// A copy stored by an older release has no groups yet.
const full = (data) => ({ groups: [], positions: [], photos: {}, ...data })
const without = (list, id) => list.filter((x) => x.id !== id)
const put = (list, row) => [...without(list, row.id), row]

// Only people of a position's own group can hold it, as in the database.
const keepHolders = (data) => ({
    ...data,
    positions: data.positions.map((p) => ({
        ...p,
        member_ids: p.member_ids.filter((id) => data.members.some((m) => m.id === id && m.group_id === p.group_id)),
    })),
})

const dropMembers = (data, ids) => keepHolders({
    ...data,
    members: data.members.filter((m) => !ids.includes(m.id)),
    sessions: data.sessions.map((s) => ({ ...s, records: s.records.filter((r) => !ids.includes(r.member_id)) })),
})

export function applyOp(stored, op) {
    const data = full(stored)
    switch (op.type) {
        case 'saveFamily':
            return { ...data, families: put(data.families, { id: op.id, family_name: op.name }) }
        case 'deleteFamily': {
            const gone = data.members.filter((m) => m.family_id === op.id).map((m) => m.id)
            return { ...dropMembers(data, gone), families: without(data.families, op.id) }
        }
        case 'saveMember': {
            // A change queued before groups existed says nothing about the group, so it stays.
            const before = data.members.find((m) => m.id === op.id)
            const group_id = op.groupId === undefined ? before?.group_id ?? null : op.groupId
            const row = { id: op.id, family_id: op.familyId, name: op.name, category: op.category, group_id }
            return keepHolders({ ...data, members: put(data.members, row) })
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
        case 'saveGroup': {
            const before = data.groups.find((g) => g.id === op.id)
            const row = { id: op.id, name: op.name, photo_version: before?.photo_version ?? null }
            return { ...data, groups: put(data.groups, row) }
        }
        case 'deleteGroup': {
            const { [op.id]: _gone, ...photos } = data.photos
            return {
                ...data,
                groups: without(data.groups, op.id),
                members: data.members.map((m) => (m.group_id === op.id ? { ...m, group_id: null } : m)),
                positions: data.positions.filter((p) => p.group_id !== op.id),
                photos,
            }
        }
        case 'savePhoto': {
            const version = op.data ? op.version : null
            const { [op.id]: _old, ...photos } = data.photos
            return {
                ...data,
                groups: data.groups.map((g) => (g.id === op.id ? { ...g, photo_version: version } : g)),
                photos: op.data ? { ...photos, [op.id]: { version, data: op.data } } : photos,
            }
        }
        case 'setGroupMembers':
            return keepHolders({
                ...data,
                members: data.members.map((m) => {
                    if (op.memberIds.includes(m.id)) return { ...m, group_id: op.id }
                    return m.group_id === op.id ? { ...m, group_id: null } : m
                }),
            })
        case 'savePosition': {
            const row = { id: op.id, group_id: op.groupId, name: op.name, member_ids: op.memberIds }
            return keepHolders({ ...data, positions: put(data.positions, row) })
        }
        case 'deletePosition':
            return { ...data, positions: without(data.positions, op.id) }
        default:
            return data
    }
}

export const applyAll = (data, ops) => ops.reduce(applyOp, full(data))
