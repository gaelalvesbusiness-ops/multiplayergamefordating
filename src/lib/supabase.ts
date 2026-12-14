import { createClient } from '@supabase/supabase-js'
import { acceptAuthLink } from '@/lib/authLink'
import { isSecretSupabaseKey } from '@/lib/supabaseKey'
import type { Database } from '@/types/database'

let client: ReturnType<typeof createSupabaseClient> | undefined

/**
 * Returns the shared Supabase client, creating it on first use.
 *
 * Creation is deferred so the app still runs before Supabase credentials exist.
 * Call this from `src/services`, not directly from components.
 */
export function getSupabase() {
  client ??= createSupabaseClient()
  return client
}

function createSupabaseClient() {
  const url = import.meta.env.VITE_SUPABASE_URL?.trim()
  const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()

  if (!url || !publishableKey) {
    throw new Error(
      'Supabase is not configured. Copy .env.example to .env.local, set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY, then restart the dev server.',
    )
  }

  // VITE_ variables ship to every visitor, so a secret key here would expose the whole database.
  if (isSecretSupabaseKey(publishableKey)) {
    throw new Error(
      'VITE_SUPABASE_PUBLISHABLE_KEY contains a secret key. Use the publishable key and rotate the secret one.',
    )
  }

  // Supabase's usual name for it.
  const sessionKey = `sb-${url.replace(/^https?:\/\//, '').split(/[.:/]/)[0]}-auth-token`

  return createClient<Database>(url, publishableKey, {
    auth: {
      storageKey: sessionKey,
      detectSessionInUrl: (_url, details) => acceptAuthLink(details, sessionKey),
    },
  })
}
