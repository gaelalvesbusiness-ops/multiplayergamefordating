import { paths } from '../routes/paths.ts'

/**
 * How links into the Android and iOS apps start. The scheme is the app ID in
 * capacitor.config.ts. AndroidManifest.xml and the iOS Info.plist register it,
 * and Supabase only sends players back to it if its redirect URLs allow it:
 * see docs/native-apps.md.
 */
export const APP_LINK_START = 'com.multiplayergamefordating.app://app'

/** The pages a link from outside the app may open. Anything else is ignored. */
const LINKABLE_PAGES: readonly string[] = [
  paths.home,
  paths.login,
  paths.resetPassword,
  paths.invite,
  paths.coupleInvite,
]

/**
 * Turns a link that opened the app into the page it asks for, keeping what
 * comes after the "?" and "#". Returns null if it isn't one of the app's links,
 * or asks for a page that links may not open.
 */
export function readAppLink(url: string): string | null {
  if (url.slice(0, APP_LINK_START.length).toLowerCase() !== APP_LINK_START) return null
  const parts = /^(\/[^?#]*)?(\?[^#]*)?(#.*)?$/.exec(url.slice(APP_LINK_START.length))
  if (!parts) return null

  const [, path = paths.home, search = '', hash = ''] = parts
  const page = path.length > 1 ? path.replace(/\/+$/, '') : path
  return LINKABLE_PAGES.includes(page) ? page + search + hash : null
}
