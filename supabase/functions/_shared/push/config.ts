// The push function's settings, from its secrets (supabase/functions/.env.example lists them).
// With none set it sends nothing and calls no one.

import type { ApnsKey } from '../apple/auth.ts'
import { parseServiceAccount, type ServiceAccount } from '../google/auth.ts'

export interface PushConfig {
  /**
   * none: sends nothing. test: pretends to, for tokens the test apps make up, and calls no one.
   * live: sends through Firebase Cloud Messaging and Apple's push service, whichever is set.
   */
  provider: 'none' | 'test' | 'live'
  /** What the scheduler sends, as a bearer token, to have the function send what's waiting. */
  cronSecret: string
  fcm: { projectId: string; serviceAccount: ServiceAccount } | null
  apns: (ApnsKey & { bundleId: string; sandbox: boolean }) | null
  problems: string[]
}

const BUNDLE = /^[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/

export function readPushConfig(env: (name: string) => string | undefined): PushConfig {
  const problems: string[] = []
  const text = (name: string) => (env(name) ?? '').trim()

  const provider = (text('PUSH_PROVIDER').toLowerCase() || 'none') as PushConfig['provider']
  if (!['none', 'test', 'live'].includes(provider))
    problems.push('PUSH_PROVIDER must be none, test or live')

  const cronSecret = text('PUSH_CRON_SECRET')
  if (provider !== 'none' && !/^[A-Za-z0-9_-]{32,200}$/.test(cronSecret)) {
    problems.push('PUSH_CRON_SECRET must be 32 or more letters, digits, - or _')
  }

  let fcm: PushConfig['fcm'] = null
  const serviceAccountJson = env('FCM_SERVICE_ACCOUNT')
  if (serviceAccountJson?.trim()) {
    const serviceAccount = parseServiceAccount(serviceAccountJson)
    let projectId = ''
    try {
      const parsed = JSON.parse(serviceAccountJson) as { project_id?: unknown }
      if (typeof parsed.project_id === 'string') projectId = parsed.project_id
    } catch {
      // parseServiceAccount has said so.
    }
    if (!serviceAccount || !/^[a-z][a-z0-9-]{4,61}[a-z0-9]$/.test(projectId)) {
      problems.push('FCM_SERVICE_ACCOUNT is not a Firebase service account key')
    } else {
      fcm = { projectId, serviceAccount }
    }
  }

  let apns: PushConfig['apns'] = null
  const apple = {
    teamId: text('APNS_TEAM_ID'),
    keyId: text('APNS_KEY_ID'),
    privateKey: env('APNS_PRIVATE_KEY') ?? '',
    bundleId: text('APNS_BUNDLE_ID'),
  }
  const environment = text('APNS_ENVIRONMENT').toLowerCase() || 'production'
  if (Object.values(apple).some((value) => value.trim() !== '')) {
    const complete =
      /^[A-Z0-9]{10}$/.test(apple.teamId) &&
      /^[A-Z0-9]{10}$/.test(apple.keyId) &&
      apple.privateKey.includes('PRIVATE KEY') &&
      BUNDLE.test(apple.bundleId) &&
      (environment === 'production' || environment === 'sandbox')
    if (complete) apns = { ...apple, sandbox: environment === 'sandbox' }
    else {
      problems.push(
        'APNS_TEAM_ID, APNS_KEY_ID, APNS_PRIVATE_KEY and APNS_BUNDLE_ID are all needed, and APNS_ENVIRONMENT is production or sandbox',
      )
    }
  }
  if (provider === 'live' && !fcm && !apns) {
    problems.push('PUSH_PROVIDER=live needs FCM_SERVICE_ACCOUNT or the APNS_ settings')
  }

  return { provider, cronSecret, fcm, apns, problems }
}
