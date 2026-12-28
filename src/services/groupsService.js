import { change, localData } from '../lib/offline/sync'

const cleanName = (name) => {
    const value = name.trim()
    if (!value) throw new Error('Name is required')
    return value
}

const byName = (a, b) => a.name.localeCompare(b.name)

// Groups A to Z, each with its photo, its people A to Z and its positions in the order they were made.
export const getGroups = async () => {
    const data = await localData()
    const people = data.members
        .map((m) => ({ ...m, family: data.families.find((f) => f.id === m.family_id)?.family_name ?? '' }))
        .sort(byName)
    const groups = [...data.groups].sort(byName).map((g) => ({
        id: g.id,
        name: g.name,
        photo: data.photos[g.id]?.data ?? null,
        members: people.filter((m) => m.group_id === g.id),
        positions: data.positions
            .filter((p) => p.group_id === g.id)
            .sort(byName)
            .map((p) => ({ ...p, holders: people.filter((m) => p.member_ids.includes(m.id)) })),
    }))
    const ungrouped = people.filter((m) => !groups.some((g) => g.id === m.group_id))
    return { groups, ungrouped, people }
}

// New records get their final ID on the phone. The photo is a second change: data, or null to remove it.
export const saveGroup = async ({ id = crypto.randomUUID(), name, photo }) => {
    const saved = await change({ type: 'saveGroup', id, name: cleanName(name) })
    if (photo === undefined) return saved
    const sent = await change({ type: 'savePhoto', id, version: crypto.randomUUID(), data: photo })
    return { queued: saved.queued || sent.queued }
}

export const deleteGroup = (id) => change({ type: 'deleteGroup', id })

export const setGroupMembers = (id, memberIds) => change({ type: 'setGroupMembers', id, memberIds })

export const savePosition = async ({ id = crypto.randomUUID(), groupId, name, memberIds }) =>
    change({ type: 'savePosition', id, groupId, name: cleanName(name), memberIds })

export const deletePosition = (id) => change({ type: 'deletePosition', id })
