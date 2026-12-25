// The shop function's settings, from its secrets (supabase/functions/.env.example lists them).
// With none set, every store is unavailable and nothing is called.

import type { AppStoreKey } from '../apple/auth.ts'
import { parseServiceAccount, type ServiceAccount } from '../google/auth.ts'

export interface ShopConfig {
  /** The app's origins, as for the AI companion. Needed whenever any store is set. */
  allowedOrigins: string[]
  /** SHOP_TEST_STORE=on: the test store may answer, if the database's setting agrees too. */
  testStore: boolean
  /** With the test store: the end of every account's email it answers, such as @example.com. */
  testAccountSuffix: string
  google: { packageName: string; serviceAccount: ServiceAccount } | null
  apple: AppStoreKey | null
  /** The secret in the address the stores send their notifications to. */
  notificationSecret: string
  problems: string[]
}

const ORIGIN = /^(https?|capacitor):\/\/[a-z0-9]([a-z0-9.-]{0,251}[a-z0-9])?(:\d{1,5})?$/
const ACCOUNT_SUFFIX = /^[a-z0-9._+-]*@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/
const PACKAGE = /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/
const BUNDLE = /^[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/

export function readShopConfig(env: (name: string) => string | undefined): ShopConfig {
  const problems: string[] = []
  const text = (name: string) => (env(name) ?? '').trim()

  const testSetting = text('SHOP_TEST_STORE').toLowerCase() || 'off'
  if (testSetting !== 'on' && testSetting !== 'off')
    problems.push('SHOP_TEST_STORE must be on or off')
  const testStore = testSetting === 'on'
  const testAccountSuffix = text('SHOP_TEST_ACCOUNT_SUFFIX').toLowerCase()
  if (testStore && !ACCOUNT_SUFFIX.test(testAccountSuffix)) {
    problems.push('SHOP_TEST_ACCOUNT_SUFFIX is needed with the test store, such as @example.com')
  }

  let google: ShopConfig['google'] = null
  const packageName = text('GOOGLE_PLAY_PACKAGE_NAME')
  const serviceAccountJson = env('GOOGLE_PLAY_SERVICE_ACCOUNT')
  if (packageName || serviceAccountJson) {
    const serviceAccount = parseServiceAccount(serviceAccountJson)
    if (!PACKAGE.test(packageName)) problems.push('GOOGLE_PLAY_PACKAGE_NAME is not a package name')
    if (!serviceAccount) problems.push('GOOGLE_PLAY_SERVICE_ACCOUNT is not a service account key')
    if (PACKAGE.test(packageName) && serviceAccount) google = { packageName, serviceAccount }
  }

  let apple: AppStoreKey | null = null
  const appleSettings = {
    bundleId: text('APPLE_BUNDLE_ID'),
    issuerId: text('APPLE_ISSUER_ID'),
    keyId: text('APPLE_KEY_ID'),
    privateKey: env('APPLE_PRIVATE_KEY') ?? '',
  }
  if (Object.values(appleSettings).some((value) => value.trim() !== '')) {
    const complete =
      BUNDLE.test(appleSettings.bundleId) &&
      /^[0-9a-f-]{36}$/i.test(appleSettings.issuerId) &&
      /^[A-Z0-9]{10}$/.test(appleSettings.keyId) &&
      appleSettings.privateKey.includes('PRIVATE KEY')
    if (complete) apple = appleSettings
    else
      problems.push(
        'APPLE_BUNDLE_ID, APPLE_ISSUER_ID, APPLE_KEY_ID and APPLE_PRIVATE_KEY are all needed',
      )
  }

  const allowedOrigins = text('SHOP_ALLOWED_ORIGINS')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
  if ((testStore || google || apple) && allowedOrigins.length === 0) {
    problems.push('SHOP_ALLOWED_ORIGINS is needed')
  }
  if (allowedOrigins.some((origin) => !ORIGIN.test(origin))) {
    problems.push('SHOP_ALLOWED_ORIGINS must be full origins, such as https://example.com, never *')
  }

  const notificationSecret = text('SHOP_NOTIFICATION_SECRET')
  if (notificationSecret && !/^[A-Za-z0-9_-]{32,200}$/.test(notificationSecret)) {
    problems.push('SHOP_NOTIFICATION_SECRET must be 32 or more letters, digits, - or _')
  }

  return {
    allowedOrigins,
    testStore,
    testAccountSuffix,
    google,
    apple,
    notificationSecret,
    problems,
  }
}
