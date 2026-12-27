import { useSyncExternalStore } from 'react'

// The browser offers installing only once and early, so keep the offer here.
let offer = null
const listeners = new Set()
const set = (value) => {
    offer = value
    listeners.forEach((l) => l())
}

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    set(e)
})
window.addEventListener('appinstalled', () => set(null))

const subscribe = (listener) => {
    listeners.add(listener)
    return () => listeners.delete(listener)
}

export const isInstalled = () =>
    window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true

// iPhones and iPads never send the offer; they need written steps.
export const isIos = () =>
    /iphone|ipad|ipod/i.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)

export function useInstall() {
    const prompt = useSyncExternalStore(subscribe, () => offer)

    const install = async () => {
        if (!prompt) return
        prompt.prompt()
        await prompt.userChoice
        set(null) // an offer can be used only once
    }

    return { canInstall: Boolean(prompt), install }
}
