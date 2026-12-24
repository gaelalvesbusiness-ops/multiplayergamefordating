import { useEffect } from 'react'
import { APP_PAUSED_EVENT } from '@/lib/platform'

/**
 * Calls `onLeave` when the player leaves: the tab is hidden or the page closed, in a browser, or
 * the Android or iOS app goes into the background. The private camera turns off then, and an open
 * view-once photo closes.
 */
export function useOnLeave(onLeave: () => void) {
  useEffect(() => {
    const hidden = () => {
      if (document.visibilityState === 'hidden') onLeave()
    }
    document.addEventListener('visibilitychange', hidden)
    window.addEventListener('pagehide', onLeave)
    window.addEventListener(APP_PAUSED_EVENT, onLeave)
    return () => {
      document.removeEventListener('visibilitychange', hidden)
      window.removeEventListener('pagehide', onLeave)
      window.removeEventListener(APP_PAUSED_EVENT, onLeave)
    }
  }, [onLeave])
}
