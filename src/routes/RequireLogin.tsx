import { Navigate, Outlet, useLocation } from 'react-router'
import { LoadingScreen } from '@/components/LoadingScreen'
import { useAuth } from '@/hooks/useAuth'
import { paths } from './paths'

/** Wraps screens that need an account. Visitors are sent to log in, then brought back. */
export function RequireLogin() {
  const { status, accountGone } = useAuth()
  const { pathname, search } = useLocation()

  if (status === 'loading') return <LoadingScreen />
  if (status === 'loggedOut') {
    // An account that has gone has nothing to come back to: the login page says what happened.
    const state = accountGone ? { accountDeleted: 'elsewhere' } : { returnTo: pathname + search }
    return <Navigate to={paths.login} replace state={state} />
  }
  return <Outlet />
}
