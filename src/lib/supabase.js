import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// While the login cannot be renewed (no internet), requests would go out without it and the
// database would answer with empty lists, which looks like lost data. Fail them instead.
const fetchWithLogin = (input, init) => {
    const url = typeof input === 'string' ? input : input.url
    const login = new Headers(init?.headers).get('Authorization')
    if (url.includes('/rest/v1/') && (!login || login === `Bearer ${supabaseAnonKey}`)) {
        // Named AbortError so the database library does not retry it several times.
        const error = new Error('No internet, or you need to log in again.')
        error.name = 'AbortError'
        return Promise.reject(error)
    }
    return fetch(input, init)
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    global: { fetch: fetchWithLogin },
})
