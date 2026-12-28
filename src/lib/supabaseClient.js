import { createClient } from '@supabase/supabase-js'

// Values come from .env.local on your computer, and from the project's
// Environment Variables on Vercel (never commit real keys).
// Vite only exposes variables that start with VITE_ to the browser.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!supabaseUrl || !supabasePublishableKey) {
  console.warn(
    'Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY ' +
      'to .env.local (or to Vercel → Settings → Environment Variables), then restart or redeploy.',
  )
}

// While the keys are missing this is null instead of crashing the whole site.
export const supabase =
  supabaseUrl && supabasePublishableKey ? createClient(supabaseUrl, supabasePublishableKey) : null

export default supabase
