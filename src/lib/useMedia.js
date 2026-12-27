import { useCallback, useSyncExternalStore } from 'react'

// True while the screen matches the CSS media query.
export function useMedia(query) {
    const subscribe = useCallback(
        (changed) => {
            const list = window.matchMedia(query)
            list.addEventListener('change', changed)
            return () => list.removeEventListener('change', changed)
        },
        [query]
    )
    return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches)
}
