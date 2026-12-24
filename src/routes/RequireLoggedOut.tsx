import { Navigate, Outlet, useLocation } from 'react-router'
import { LoadingScreen } from '@/components/LoadingScreen'
import { useAuth } from '@/hooks/useAuth'
import { getReceivedCoupleLink, getReceivedInvitation } from '@/lib/invitationLink'
import { paths } from './paths'

/**
 * Wraps the login and registration screens. Anyone already logged in is sent on: to discovery if
 * they can use it, otherwise to the game (see StartPage).
 */
export function RequireLoggedOut() {
  const { status } = useAuth()
  const location = useLocation()

  if (status === 'loading') return <LoadingScreen />
  if (status === 'loggedIn') return <Navigate to={getReturnPath(location.state)} replace />
  return <Outlet />
}

/**
 * The screen RequireLogin turned the visitor away from, or an invitation they haven't answered: a
 * room's, or a partner link for Modo Casal.
 */
function getReturnPath(state: unknown): string {
  if (typeof state === 'object' && state !== null && 'returnTo' in state) {
    if (typeof state.returnTo === 'string') return state.returnTo
  }
  if (getReceivedInvitation()) return paths.invite
  return getReceivedCoupleLink() ? paths.coupleInvite : paths.start
}
