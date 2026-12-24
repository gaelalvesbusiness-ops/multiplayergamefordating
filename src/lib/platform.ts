import { Capacitor } from '@capacitor/core'
import { APP_LINK_START } from '@/lib/appLink'

/** Whether this is the Android or iOS app, rather than a web browser. */
export const isNativeApp = Capacitor.isNativePlatform()

/** Sent when the player comes back to the native app. useAutoRefresh listens for it. */
export const APP_RESUMED_EVENT = 'app-resumed'

/**
 * Sent when the native app goes into the background. The private camera turns off and an open
 * view-once photo closes then, as they do when a browser tab is hidden.
 */
export const APP_PAUSED_EVENT = 'app-paused'

/**
 * Where an email link should bring the player back to: this site on the web,
 * and the app itself in the Android and iOS apps.
 */
export function returnLink(path: string): string {
  return (isNativeApp ? APP_LINK_START : window.location.origin) + path
}

/**
 * A link to give to someone else, who may not have the app. The native apps
 * have no web address of their own, so they use the web app's, if
 * VITE_PUBLIC_APP_URL says where it is. Without it, the link only works for
 * someone who has the app installed.
 */
/**
 * Whether a link given to someone else opens by itself on their device: true on the web, and in
 * the native apps when VITE_PUBLIC_APP_URL gives them a website. Otherwise the link only works
 * when pasted into the app (PasteInvitationLink), since chats and browsers don't open the app's
 * own links.
 */
export const sharedLinksOpenByThemselves =
  !isNativeApp || !!import.meta.env.VITE_PUBLIC_APP_URL?.trim()

export function shareableLink(path: string): string {
  if (!isNativeApp) return window.location.origin + path
  const site = import.meta.env.VITE_PUBLIC_APP_URL?.trim().replace(/\/+$/, '')
  return (site || APP_LINK_START) + path
}
