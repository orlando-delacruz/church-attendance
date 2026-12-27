import { change, localData } from '../lib/offline/sync'

const cleanName = (name) => {
    const value = name.trim()
    if (!value) throw new Error('Name is required')
    return value
}

export const getFamilies = async () => {
    const { families, members } = await localData()
    return families
        .map((f) => ({ ...f, members: members.filter((m) => m.family_id === f.id) }))
        .sort((a, b) => a.family_name.localeCompare(b.family_name))
}

// New records get their final ID on the phone, so they work before they are sent.
export const addFamily = async (name) =>
    change({ type: 'saveFamily', id: crypto.randomUUID(), name: cleanName(name) })

export const editFamily = async (id, name) => change({ type: 'saveFamily', id, name: cleanName(name) })

export const addMember = async (familyId, name, category) =>
    change({ type: 'saveMember', id: crypto.randomUUID(), familyId, name: cleanName(name), category })

export const editMember = async (id, name, category, familyId) =>
    change({ type: 'saveMember', id, familyId, name: cleanName(name), category })

export const deleteMember = (id) => change({ type: 'deleteMember', id })

export const deleteFamily = (id) => change({ type: 'deleteFamily', id })
