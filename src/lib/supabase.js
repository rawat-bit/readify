import { createClient } from '@supabase/supabase-js'

// Ye dono values .env file se aati hain (Vite mein VITE_ prefix zaroori hai)
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

// Agar .env galat ya khali ho to seedha samajh aane wala error mile
if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    'Supabase config missing: .env file mein VITE_SUPABASE_URL aur VITE_SUPABASE_PUBLISHABLE_KEY set karo, phir dev server restart karo.'
  )
}

export const supabase = createClient(supabaseUrl, supabaseKey)