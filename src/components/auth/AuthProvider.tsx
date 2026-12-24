import type { User } from '@supabase/supabase-js'
import { useEffect, useState, type ReactNode } from 'react'
import { AuthContext, type AuthStatus } from '@/hooks/useAuth'
import { forgetRecoveryLink, isRecoveringPassword } from '@/lib/authLink'
import {
  forgetReceivedCoupleLink,
  forgetReceivedInvitation,
  forgetSentInvitations,
} from '@/lib/invitationLink'
import { APP_RESUMED_EVENT } from '@/lib/platform'
import { getSupabase } from '@/lib/supabase'
import { SetupNeededPage } from '@/pages/SetupNeededPage'
import { onAccountDoubted, onAccountGone } from '@/services/accountGone'
import { checkAccountStillThere, logOut, onUserChange } from '@/services/auth'

/** How long to wait before asking again whether the account is still there, at the soonest. */
const ACCOUNT_CHECK_GAP = 60_000
/** The same, when an answer from the database raised a doubt. */
const DOUBTED_CHECK_GAP = 10_000

/** Holds who is logged in. Shows a setup message instead of the app if Supabase isn't configured. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [setupProblem] = useState(findSetupProblem)
  // Undefined until Supabase has checked for a saved session.
  const [user, setUser] = useState<User | null>()
  const [recovering, setRecovering] = useState(isRecoveringPassword)
  const [accountGone, setAccountGone] = useState(false)
  const userId = user?.id ?? null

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
        if (wasLoggedIn) {
          forgetReceivedInvitation()
          forgetReceivedCoupleLink()
        }
      }
      wasLoggedIn = nextUser !== null
      if (nextUser) setAccountGone(false)
      setUser(nextUser)
      setRecovering(isRecoveringPassword())
    })
  }, [setupProblem])

  // The account was deleted while this device was logged in to it: log out here, and say why.
  useEffect(() => {
    if (setupProblem) return
    return onAccountGone(() => {
      setAccountGone(true)
      void logOut()
    })
  }, [setupProblem])

  // Whether it's still there, when the app opens, each time it comes back to the front, and soon
  // after an answer that a deleted account would get too.
  useEffect(() => {
    if (!userId) return
    let checkedAt = 0
    const checkAfter = (gap: number) => {
      if (document.visibilityState !== 'visible') return
      if (Date.now() - checkedAt < gap) return
      checkedAt = Date.now()
      void checkAccountStillThere()
    }
    const check = () => {
      checkAfter(ACCOUNT_CHECK_GAP)
    }
    check()
    document.addEventListener('visibilitychange', check)
    window.addEventListener(APP_RESUMED_EVENT, check)
    window.addEventListener('online', check)
    const stopDoubting = onAccountDoubted(() => {
      checkAfter(DOUBTED_CHECK_GAP)
    })
    return () => {
      document.removeEventListener('visibilitychange', check)
      window.removeEventListener(APP_RESUMED_EVENT, check)
      window.removeEventListener('online', check)
      stopDoubting()
    }
  }, [userId])

  if (setupProblem) return <SetupNeededPage problem={setupProblem} />

  return (
    <AuthContext
      value={{
        status: getStatus(user, recovering),
        user: user ?? null,
        accountGone,
        finishRecovery,
      }}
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
