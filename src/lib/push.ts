import { Capacitor } from '@capacitor/core'
import type { Failure } from '@/services/failures'
import { registerPushDevice, unregisterPushDevice, type PushPlatform } from '@/services/push'
import { isNativeApp } from './platform'

/**
 * Notifications on this phone (@capacitor/push-notifications), for the player's choice in their
 * profile. Only the Android and iOS apps built with VITE_PUSH_CONFIGURED=true can have them:
 * Android needs the Firebase project's google-services.json in android/app, and asking Firebase
 * for a token without it stops the app; iOS needs the Push Notifications capability. Any other
 * build never loads the plugin, and never asks the player anything.
 *
 * The phone is asked for permission only when the player turns notifications on. Its token is
 * kept on this phone, with whose it is, so the app can register it again as it starts (tokens
 * change) and take it back when the player logs out.
 */
export const pushSupported = isNativeApp && import.meta.env.VITE_PUSH_CONFIGURED === 'true'

export type PushPermission = 'granted' | 'denied' | 'prompt' | 'unsupported'

export type TurnOnResult =
  | { status: 'on' }
  | { status: 'denied' }
  | { status: 'unsupported' }
  | { status: 'failed'; failure: Failure | null }

interface RegisteredPhone {
  token: string
  playerId: string
}

const PHONE_KEY = 'push-phone'
/** How long to wait for the phone's token. */
const TOKEN_WAIT_MS = 20_000
/** How long logging out waits for the database to forget the phone. */
const LOG_OUT_WAIT_MS = 4_000

async function loadPlugin() {
  return (await import('@capacitor/push-notifications')).PushNotifications
}

function platform(): PushPlatform {
  return Capacitor.getPlatform() === 'ios' ? 'ios' : 'android'
}

export async function getPushPermission(): Promise<PushPermission> {
  if (!pushSupported) return 'unsupported'
  try {
    const { receive } = await (await loadPlugin()).checkPermissions()
    if (receive === 'granted') return 'granted'
    return receive === 'denied' ? 'denied' : 'prompt'
  } catch {
    return 'unsupported'
  }
}

/** Whether this phone receives `playerId`'s notifications, as far as this phone knows. */
export function isPhoneRegisteredFor(playerId: string): boolean {
  return readPhone()?.playerId === playerId
}

/**
 * Asks for permission if the phone hasn't been asked yet, then registers the phone for the
 * player's notifications. Call it only from the player's own action.
 */
export async function turnOnPush(playerId: string): Promise<TurnOnResult> {
  if (!pushSupported) return { status: 'unsupported' }
  try {
    const push = await loadPlugin()
    let { receive } = await push.checkPermissions()
    if (receive !== 'granted' && receive !== 'denied') {
      ;({ receive } = await push.requestPermissions())
    }
    if (receive !== 'granted') return { status: 'denied' }
    return await registerPhone(playerId)
  } catch {
    return { status: 'failed', failure: null }
  }
}

/** Stops this phone's notifications for the player who turned them on. */
export async function turnOffPush(): Promise<Failure | null> {
  const phone = readPhone()
  if (!phone) return null
  const failure = await unregisterPushDevice(phone.token)
  if (failure) return failure
  forgetPhone()
  await releaseToken()
  return null
}

/**
 * As the app starts with a player logged in: registers the phone again if they turned
 * notifications on here, so the database has its latest token. Never asks anything.
 */
export async function refreshPush(playerId: string): Promise<void> {
  if (!pushSupported || !isPhoneRegisteredFor(playerId)) return
  if ((await getPushPermission()) !== 'granted') return
  await registerPhone(playerId)
}

/**
 * Before logging out: this phone stops receiving the player's notifications. If the database
 * can't be reached, the phone's token is still released, so whatever is sent to it is refused
 * and the push function forgets it. It never holds up logging out for more than a few seconds.
 */
export async function forgetPushOnLogOut(): Promise<void> {
  const phone = readPhone()
  if (!phone) return
  forgetPhone()
  const forgotten = unregisterPushDevice(phone.token)
    .catch(() => null)
    .then(releaseToken)
  await Promise.race([forgotten, new Promise((resolve) => setTimeout(resolve, LOG_OUT_WAIT_MS))])
}

/** Opens the Matches screen when a notification is tapped: every kind is about one of them. */
export async function openTappedNotifications(open: () => void): Promise<void> {
  if (!pushSupported) return
  const push = await loadPlugin()
  await push.addListener('pushNotificationActionPerformed', () => open())
}

async function registerPhone(playerId: string): Promise<TurnOnResult> {
  const token = await requestToken()
  if (!token) return { status: 'failed', failure: null }
  const previous = readPhone()
  const failure = await registerPushDevice(platform(), token)
  if (failure) return { status: 'failed', failure }
  // A token the phone replaced isn't sent to again.
  if (previous && previous.token !== token && previous.playerId === playerId) {
    await unregisterPushDevice(previous.token).catch(() => null)
  }
  rememberPhone({ token, playerId })
  return { status: 'on' }
}

async function requestToken(): Promise<string | null> {
  const push = await loadPlugin()
  let finish: (token: string | null) => void = () => undefined
  const answer = new Promise<string | null>((resolve) => {
    finish = resolve
  })
  const listeners = await Promise.all([
    push.addListener('registration', ({ value }) => finish(value)),
    push.addListener('registrationError', () => finish(null)),
  ])
  const timer = setTimeout(() => finish(null), TOKEN_WAIT_MS)
  try {
    await push.register()
    return await answer
  } catch {
    return null
  } finally {
    clearTimeout(timer)
    await Promise.all(listeners.map((listener) => listener.remove()))
  }
}

async function releaseToken() {
  if (!pushSupported) return
  try {
    await (await loadPlugin()).unregister()
  } catch {
    // The database no longer has it either way.
  }
}

function readPhone(): RegisteredPhone | null {
  try {
    const phone: unknown = JSON.parse(localStorage.getItem(PHONE_KEY) ?? 'null')
    if (
      phone &&
      typeof phone === 'object' &&
      'token' in phone &&
      'playerId' in phone &&
      typeof phone.token === 'string' &&
      typeof phone.playerId === 'string'
    ) {
      return { token: phone.token, playerId: phone.playerId }
    }
  } catch {
    // Unreadable: as if there were none.
  }
  return null
}

function rememberPhone(phone: RegisteredPhone) {
  localStorage.setItem(PHONE_KEY, JSON.stringify(phone))
}

function forgetPhone() {
  localStorage.removeItem(PHONE_KEY)
}
