import { useSyncExternalStore } from 'react'
import { getStatus, watchStatus } from './sync'

export const useSyncStatus = () => useSyncExternalStore(watchStatus, getStatus)

export const changes = (n) => `${n} ${n === 1 ? 'change' : 'changes'}`
