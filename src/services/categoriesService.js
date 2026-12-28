import { change, localData } from '../lib/offline/sync'
import { inOrder } from '../lib/categories'

const cleanName = (name) => {
    const value = name.trim()
    if (!value) throw new Error('Name is required')
    return value
}

// In the user's order, each with the number of people in it.
export const getCategories = async () => {
    const { categories, members } = await localData()
    return inOrder(categories).map((c) => ({ ...c, total: members.filter((m) => m.category === c.id).length }))
}

export const saveCategory = async ({ id = crypto.randomUUID(), name, plural, color, icon, sort }) =>
    change({ type: 'saveCategory', id, name: cleanName(name), plural: cleanName(plural), color, icon, sort })

export const sortCategories = (ids) => change({ type: 'sortCategories', ids })

// moveTo: where its people go; not needed when it has none.
export const deleteCategory = ({ id, moveTo = null }) => change({ type: 'deleteCategory', id, moveTo })
