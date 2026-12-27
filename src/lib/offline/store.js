// The phone's own database. One record holds the copy of the data and the waiting list,
// so every change to them happens in a single transaction.
const EMPTY = { owner: null, snapshot: null, queue: [], lastSync: null }

let database
const open = () => {
    database ??= new Promise((resolve, reject) => {
        const request = indexedDB.open('attendance', 1)
        request.onupgradeneeded = () => request.result.createObjectStore('kv')
        request.onsuccess = () => {
            // Phones can close it while the app sleeps; the next call opens it again.
            request.result.onclose = () => (database = undefined)
            resolve(request.result)
        }
        request.onerror = () => {
            database = undefined
            reject(request.error)
        }
    })
    return database
}

const transaction = async (mode) => {
    try {
        return (await open()).transaction('kv', mode)
    } catch (error) {
        if (error.name !== 'InvalidStateError') throw error
        database = undefined
        return (await open()).transaction('kv', mode)
    }
}

// change(current) returns the new record, or nothing to only read.
export async function update(change) {
    const tx = await transaction(change ? 'readwrite' : 'readonly')
    return new Promise((resolve, reject) => {
        const store = tx.objectStore('kv')
        const get = store.get('data')
        let value
        get.onsuccess = () => {
            value = get.result ?? EMPTY
            if (change) {
                value = change(value)
                store.put(value, 'data')
            }
        }
        tx.oncomplete = () => resolve(value)
        tx.onerror = () => reject(tx.error)
        tx.onabort = () => reject(tx.error)
    })
}

export const read = () => update()
export const wipe = () => update(() => EMPTY)
