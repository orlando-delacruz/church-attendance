import { change, localData } from '../lib/offline/sync'

const cleanName = (name) => {
    const value = name.trim()
    if (!value) throw new Error('Name is required')
    return value
}

export const getFamilies = async () => {
    const { families, members, groups } = await localData()
    const named = members.map((m) => ({ ...m, group: groups.find((g) => g.id === m.group_id)?.name ?? null }))
    return families
        .map((f) => ({ ...f, members: named.filter((m) => m.family_id === f.id) }))
        .sort((a, b) => a.family_name.localeCompare(b.family_name))
}

// New records get their final ID on the phone, so they work before they are sent.
export const addFamily = async (name) =>
    change({ type: 'saveFamily', id: crypto.randomUUID(), name: cleanName(name) })

export const editFamily = async (id, name) => change({ type: 'saveFamily', id, name: cleanName(name) })

export const addMember = async (familyId, name, category, groupId = null) =>
    change({ type: 'saveMember', id: crypto.randomUUID(), familyId, name: cleanName(name), category, groupId })

export const editMember = async (id, name, category, familyId, groupId) =>
    change({ type: 'saveMember', id, familyId, name: cleanName(name), category, groupId })

export const deleteMember = (id) => change({ type: 'deleteMember', id })

export const deleteFamily = (id) => change({ type: 'deleteFamily', id })
