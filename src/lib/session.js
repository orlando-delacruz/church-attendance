// Who is logged in on this phone, so the app can open without asking the server first.
const KEY = 'app-user'

export const rememberedUser = () => {
    try {
        return JSON.parse(localStorage.getItem(KEY))
    } catch {
        return null
    }
}

export const rememberUser = (user) => {
    if (user) localStorage.setItem(KEY, JSON.stringify({ id: user.id, email: user.email }))
    else localStorage.removeItem(KEY)
}
