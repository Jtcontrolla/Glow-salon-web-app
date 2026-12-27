import { createClient } from '@supabase/supabase-js'

// Values come from .env.local (never commit that file).
// Vite only exposes variables that start with VITE_ to the browser.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!supabaseUrl || !supabasePublishableKey) {
  console.warn(
    'Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY ' +
      'to .env.local, then restart the dev server.',
  )
}

// While the keys are missing this is null instead of crashing the whole site.
export const supabase =
  supabaseUrl && supabasePublishableKey ? createClient(supabaseUrl, supabasePublishableKey) : null

export default supabase
