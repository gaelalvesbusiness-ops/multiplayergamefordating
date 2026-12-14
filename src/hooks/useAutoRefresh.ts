import { useEffect } from 'react'
import { APP_RESUMED_EVENT } from '@/lib/platform'

// Live updates do most of the work. Checking regularly covers anything they miss,
// and takes over if they can't connect.
const CHECK_EVERY = { connected: 60_000, disconnected: 5_000 }

/**
 * Keeps something up to date alongside live updates: regularly, and when the
 * player comes back to the app or back online. `connected` is whether live
 * updates are working.
 */
export function useAutoRefresh(refresh: () => Promise<void>, connected: boolean) {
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

    const timer = setInterval(
      refreshIfVisible,
      connected ? CHECK_EVERY.connected : CHECK_EVERY.disconnected,
    )
    document.addEventListener('visibilitychange', refreshIfVisible)
    window.addEventListener('online', refreshIfVisible)
    window.addEventListener(APP_RESUMED_EVENT, refreshIfVisible)

    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refreshIfVisible)
      window.removeEventListener('online', refreshIfVisible)
      window.removeEventListener(APP_RESUMED_EVENT, refreshIfVisible)
    }
  }, [refresh, connected])
}
