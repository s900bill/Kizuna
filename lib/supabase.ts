import 'react-native-url-polyfill/auto'
import { createClient } from '@supabase/supabase-js'
// Import MMKV using require to avoid TypeScript type-only error
const { MMKV } = require('react-native-mmkv')

const storage = new MMKV()

// Custom storage adapter for MMKV
const mmkvAdapter = {
    getItem: (key: string) => {
        const value = storage.getString(key)
        return value ?? null
    },
    setItem: (key: string, value: string) => {
        storage.set(key, value)
    },
    removeItem: (key: string) => {
        storage.delete(key)
    },
}

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
        storage: mmkvAdapter,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
    },
})
