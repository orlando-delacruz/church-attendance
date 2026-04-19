import { create } from 'zustand'
import { supabase } from '../lib/supabase'

const useAuthStore = create((set) => ({
    // State
    user: null,
    loading: false,
    error: null,

    // Actions
    login: async (email, password) => {
        set({ loading: true, error: null })

        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
        })

        if (error) {
            set({ error: error.message, loading: false })
            return false
        }

        set({ user: data.user, loading: false })
        return true
    },

    logout: async () => {
        await supabase.auth.signOut()
        set({ user: null })
    },

    setUser: (user) => set({ user }),
}))

export default useAuthStore