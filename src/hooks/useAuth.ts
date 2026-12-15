import type { User } from '@supabase/supabase-js'
import { createContext, use } from 'react'

/** "recovering" means logged in from a password reset link, with no new password chosen yet. */
export type AuthStatus = 'loading' | 'loggedOut' | 'loggedIn' | 'recovering'

export interface Auth {
  status: AuthStatus
  user: User | null
  /** Whether the app logged out because the account had been deleted, on another device say. */
  accountGone: boolean
  /** Call once a new password has been saved. */
  finishRecovery: () => void
}

export const AuthContext = createContext<Auth | null>(null)

export function useAuth(): Auth {
  const auth = use(AuthContext)
  if (!auth) throw new Error('useAuth must be used inside AuthProvider')
  return auth
}
