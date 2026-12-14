import { Navigate, Outlet, useLocation } from 'react-router'
import { LoadingScreen } from '@/components/LoadingScreen'
import { useAuth } from '@/hooks/useAuth'
import { paths } from './paths'

/** Wraps screens that need an account. Visitors are sent to log in, then brought back. */
export function RequireLogin() {
  const { status } = useAuth()
  const { pathname, search } = useLocation()

  if (status === 'loading') return <LoadingScreen />
  if (status === 'loggedOut') {
    return <Navigate to={paths.login} replace state={{ returnTo: pathname + search }} />
  }
  return <Outlet />
}
