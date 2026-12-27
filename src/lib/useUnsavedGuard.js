import { useCallback, useEffect } from 'react'
import { useBlocker } from 'react-router-dom'
import { confirmDiscard } from './dialogs'

let unsaved = false

// For exits the router cannot block, such as logout (a full page load).
export async function confirmLeave() {
    if (unsaved && !(await confirmDiscard())) return false
    unsaved = false
    return true
}

export function useUnsavedGuard(dirty) {
    useEffect(() => {
        unsaved = dirty
        if (!dirty) return

        const warn = (e) => {
            if (!unsaved) return
            e.preventDefault()
            e.returnValue = ''
        }
        window.addEventListener('beforeunload', warn)
        return () => {
            unsaved = false
            window.removeEventListener('beforeunload', warn)
        }
    }, [dirty])

    const blocker = useBlocker(
        useCallback(
            ({ currentLocation, nextLocation }) =>
                unsaved &&
                nextLocation.pathname !== '/login' &&
                nextLocation.pathname !== currentLocation.pathname,
            []
        )
    )

    useEffect(() => {
        if (blocker.state !== 'blocked') return
        confirmDiscard().then((discard) => (discard ? blocker.proceed() : blocker.reset()))
    }, [blocker])
}
