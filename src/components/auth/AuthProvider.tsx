import type { User } from '@supabase/supabase-js'
import { useEffect, useState, type ReactNode } from 'react'
import { AuthContext, type AuthStatus } from '@/hooks/useAuth'
import { forgetRecoveryLink, isRecoveringPassword } from '@/lib/authLink'
import { forgetReceivedInvitation, forgetSentInvitations } from '@/lib/invitationLink'
import { getSupabase } from '@/lib/supabase'
import { SetupNeededPage } from '@/pages/SetupNeededPage'
import { onUserChange } from '@/services/auth'

/** Holds who is logged in. Shows a setup message instead of the app if Supabase isn't configured. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [setupProblem] = useState(findSetupProblem)
  // Undefined until Supabase has checked for a saved session.
  const [user, setUser] = useState<User | null>()
  const [recovering, setRecovering] = useState(isRecoveringPassword)

  function finishRecovery() {
    forgetRecoveryLink()
    setRecovering(false)
  }

  useEffect(() => {
    if (setupProblem) return

    let wasLoggedIn = false
    return onUserChange((nextUser) => {
      if (!nextUser) {
        forgetRecoveryLink()
        // Whoever uses this device next shouldn't find the player's invitations.
        // Visitors keep theirs, because they have to log in to answer it.
        forgetSentInvitations()
        if (wasLoggedIn) forgetReceivedInvitation()
      }
      wasLoggedIn = nextUser !== null
      setUser(nextUser)
      setRecovering(isRecoveringPassword())
    })
  }, [setupProblem])

  if (setupProblem) return <SetupNeededPage problem={setupProblem} />

  return (
    <AuthContext
      value={{ status: getStatus(user, recovering), user: user ?? null, finishRecovery }}
    >
      {children}
    </AuthContext>
  )
}

function getStatus(user: User | null | undefined, recovering: boolean): AuthStatus {
  if (user === undefined) return 'loading'
  if (user === null) return 'loggedOut'
  return recovering ? 'recovering' : 'loggedIn'
}

function findSetupProblem(): string | null {
  try {
    getSupabase()
    return null
  } catch (error) {
    return error instanceof Error ? error.message : 'Supabase could not start.'
  }
}
