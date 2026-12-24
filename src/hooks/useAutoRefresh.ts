import { useEffect } from 'react'
import { APP_RESUMED_EVENT } from '@/lib/platform'
import { refreshInterval, type RefreshAllowance } from '@/lib/refreshTiming'

/**
 * Keeps something up to date alongside live updates: regularly, and when the
 * player comes back to the app or back online. `connected` is whether live
 * updates are working. Live updates do most of the work: checking covers anything they miss, and
 * takes over if they can't connect. `allowance` is "browse" for lists the database counts as
 * browsing, which check less often without live updates: see src/lib/refreshTiming.ts.
 */
export function useAutoRefresh(
  refresh: () => Promise<void>,
  connected: boolean,
  allowance: RefreshAllowance = 'standard',
) {
  useEffect(() => {
    let lastRefresh = 0

    function refreshIfVisible() {
      if (document.hidden) return
      // Coming back to the native apps can be announced twice: by the web view,
      // and by the app. One refresh is enough.
      if (Date.now() - lastRefresh < 1_000) return
      lastRefresh = Date.now()
      void refresh()
    }

    const timer = setInterval(refreshIfVisible, refreshInterval(connected, allowance))
    document.addEventListener('visibilitychange', refreshIfVisible)
    window.addEventListener('online', refreshIfVisible)
    window.addEventListener(APP_RESUMED_EVENT, refreshIfVisible)

    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refreshIfVisible)
      window.removeEventListener('online', refreshIfVisible)
      window.removeEventListener(APP_RESUMED_EVENT, refreshIfVisible)
    }
  }, [refresh, connected, allowance])
}
