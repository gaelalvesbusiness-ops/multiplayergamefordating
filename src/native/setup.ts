import { App } from '@capacitor/app'
import { Keyboard } from '@capacitor/keyboard'
import { SplashScreen } from '@capacitor/splash-screen'
import { readAppLink } from '@/lib/appLink'
import { APP_PAUSED_EVENT, APP_RESUMED_EVENT } from '@/lib/platform'
import { openTappedNotifications } from '@/lib/push'
import { getSupabase } from '@/lib/supabase'
import { paths } from '@/routes/paths'
import type { router as appRouter } from '@/routes/router'

type Router = typeof appRouter

/**
 * What only the Android and iOS apps need. main.tsx loads this after the first
 * screen has rendered, and never in a browser.
 */
export function setUpNativeApp(router: Router) {
  void openAppLinks(router)
  // Only in builds that can receive notifications (src/lib/push.ts).
  void openTappedNotifications(() => void router.navigate(paths.matches))
  handleBackButton()
  followKeyboard()
  followAppState()
  void SplashScreen.hide()
}

/**
 * Opens com.multiplayergamefordating.app://app/... links: the ones in sign-up and password
 * reset emails, and invitations shared from the app.
 */
async function openAppLinks(router: Router) {
  // While the app is open.
  await App.addListener('appUrlOpen', ({ url }) => openAppLink(url, router))

  // The link that started the app. Android keeps reporting it after the page
  // reloads, and iOS reports the latest link that way, so skip it once opened.
  const launch = await App.getLaunchUrl()
  if (launch?.url && !wasOpened(launch.url)) openAppLink(launch.url, router)
}

function openAppLink(url: string, router: Router) {
  const page = readAppLink(url)
  if (!page) return
  rememberOpened(url)

  if (page.startsWith(paths.login) || page.startsWith(paths.resetPassword)) {
    // An email link: start again on its page, as a browser would. Supabase
    // reads the login from the address as it starts, and src/lib/authLink.ts
    // checks it and removes it, exactly as on the web.
    window.history.replaceState(null, '', page)
    window.location.reload()
  } else {
    void router.navigate(page)
  }
}

/*
 * Links are remembered by a fingerprint, never as they are: an email link
 * holds what's needed to log in.
 */
const OPENED_KEY = 'opened-app-links'

function wasOpened(url: string): boolean {
  return readOpened().includes(fingerprint(url))
}

function rememberOpened(url: string) {
  localStorage.setItem(OPENED_KEY, JSON.stringify([fingerprint(url), ...readOpened()].slice(0, 20)))
}

function readOpened(): string[] {
  try {
    const opened: unknown = JSON.parse(localStorage.getItem(OPENED_KEY) ?? '[]')
    return Array.isArray(opened) ? opened.filter((item) => typeof item === 'string') : []
  } catch {
    return []
  }
}

/** A 53-bit hash (cyrb53). It only has to tell links apart; it isn't a security measure. */
function fingerprint(text: string): string {
  let h1 = 0xdeadbeef
  let h2 = 0x41c6ce57
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i)
    h1 = Math.imul(h1 ^ code, 2654435761)
    h2 = Math.imul(h2 ^ code, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36)
}

/** Android's Back goes back a page, and leaves the app from Home or the first page opened. */
function handleBackButton() {
  void App.addListener('backButton', ({ canGoBack }) => {
    if (canGoBack && window.location.pathname !== paths.home) window.history.back()
    else void App.minimizeApp()
  })
}

/** Marks the page while the on-screen keyboard is up, so the tab bar can step out of its way. */
function followKeyboard() {
  const root = document.documentElement
  void Keyboard.addListener('keyboardWillShow', () => {
    root.dataset.keyboard = 'open'
  })
  void Keyboard.addListener('keyboardWillHide', () => {
    delete root.dataset.keyboard
  })
}

/**
 * Phones pause apps in the background. On the way back, refresh the login if
 * it's about to expire, check the live connection, and fetch anything missed.
 */
function followAppState() {
  // The private camera turns off, and an open view-once photo closes, configured or not.
  void App.addListener('pause', () => {
    window.dispatchEvent(new Event(APP_PAUSED_EVENT))
  })

  let supabase: ReturnType<typeof getSupabase>
  try {
    supabase = getSupabase()
  } catch {
    // Not configured, so the app only shows how to set it up.
    return
  }

  void App.addListener('pause', () => {
    void supabase.auth.stopAutoRefresh()
  })
  void App.addListener('resume', () => {
    void supabase.auth.startAutoRefresh()
    // If a check sent before the pause went unanswered, this reconnects
    // straight away instead of at the next regular check.
    void supabase.realtime.sendHeartbeat()
    window.dispatchEvent(new Event(APP_RESUMED_EVENT))
  })
}
