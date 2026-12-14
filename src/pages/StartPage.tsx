import { Navigate } from 'react-router'
import { LoadingScreen } from '@/components/LoadingScreen'
import { useDiscovery } from '@/hooks/useDiscovery'
import { paths } from '@/routes/paths'

/**
 * Where players land after logging in. Those who can use discovery, and have chosen to, go
 * there. Everyone else goes to Play, as before discovery existed: while it's switched off, or
 * the database doesn't have it yet, nothing changes for them.
 */
export function StartPage() {
  const { state } = useDiscovery()

  if (state.status === 'loading') return <LoadingScreen />
  const ready = state.status === 'ready' && state.settings.status === 'ready'
  return <Navigate to={ready ? paths.discover : paths.play} replace />
}
