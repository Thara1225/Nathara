const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim()
const supabaseKey = (
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
  || import.meta.env.VITE_SUPABASE_ANON_KEY
)?.trim()

export const supabaseConfigured = Boolean(supabaseUrl && supabaseKey)

let supabaseClientPromise

export function getSupabaseClient() {
  if (!supabaseConfigured) return Promise.resolve(null)
  supabaseClientPromise ??= import('@supabase/supabase-js')
    .then(({ createClient }) => createClient(supabaseUrl, supabaseKey))
  return supabaseClientPromise
}