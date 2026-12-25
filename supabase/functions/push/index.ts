// The push function. Everything it does is in ../_shared/push/handler.ts; this file only connects
// it to Supabase, to Firebase and Apple, and to Deno.
//
// It runs on Supabase's servers, called by a scheduler with PUSH_CRON_SECRET; players never call
// it. Its settings are secrets (supabase/functions/.env.example lists them); with none set it
// sends nothing. Not deployed: deploying it, and scheduling it, need the owner's approval
// (docs/milestone-2/remaining-features/push-notifications.md).
//
// Checked with `deno check`, not with the app's TypeScript, as the AI companion's function.

import { createClient } from 'npm:@supabase/supabase-js@2.120.0'

import { createApnsTokenSource } from '../_shared/apple/auth.ts'
import { createGoogleTokenSource } from '../_shared/google/auth.ts'
import { readPushConfig } from '../_shared/push/config.ts'
import { createPushHandler, type ClaimedPush, type PushStore } from '../_shared/push/handler.ts'
import {
  createApnsSender,
  createFcmSender,
  createTestSender,
  type PushSender,
} from '../_shared/push/senders.ts'

const env = (name: string) => Deno.env.get(name)
const config = readPushConfig(env)

/** The project's secret key: the new kind if there is one, or the older service-role key. */
function secretKey(): string | undefined {
  const keys = env('SUPABASE_SECRET_KEYS')
  if (keys) {
    try {
      const parsed = JSON.parse(keys) as Record<string, unknown>
      if (typeof parsed.default === 'string') return parsed.default
    } catch {
      // Falls back to the older key below.
    }
  }
  return env('SUPABASE_SERVICE_ROLE_KEY')
}

const url = env('SUPABASE_URL')
const key = secretKey()
if (!url || !key) config.problems.push('SUPABASE_URL and a secret key are needed')

const database = createClient(url ?? 'http://localhost', key ?? 'missing', {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
})

const store: PushStore = {
  async claim(batch) {
    const { data, error } = await database.rpc('push_claim', { batch })
    if (error || !Array.isArray(data)) throw new Error('claim_failed')
    return (
      data as {
        outbox_id: number | string
        kind: ClaimedPush['kind']
        language: string
        devices: ClaimedPush['devices']
      }[]
    ).map((row) => ({
      outboxId: String(row.outbox_id),
      kind: row.kind,
      language: row.language,
      devices: Array.isArray(row.devices) ? row.devices : [],
    }))
  },
  async report(outboxId, delivered, badTokens) {
    const { error } = await database.rpc('push_report', {
      outbox_id: Number(outboxId),
      delivered,
      bad_tokens: badTokens,
    })
    if (error) throw new Error('report_failed')
  },
}

const senders: { android?: PushSender; ios?: PushSender } = {}
if (config.provider === 'test') {
  senders.android = createTestSender()
  senders.ios = createTestSender()
}
if (config.provider === 'live' && config.fcm) {
  senders.android = createFcmSender({
    projectId: config.fcm.projectId,
    accessToken: createGoogleTokenSource(
      config.fcm.serviceAccount,
      'https://www.googleapis.com/auth/firebase.messaging',
    ),
  })
}
if (config.provider === 'live' && config.apns) {
  senders.ios = createApnsSender({
    bundleId: config.apns.bundleId,
    sandbox: config.apns.sandbox,
    token: createApnsTokenSource(config.apns),
  })
}

const handle = createPushHandler({
  config,
  store,
  senders,
  log: (event, details) => console.log(JSON.stringify({ event, ...details })),
})

if (config.problems.length > 0) {
  // The names of the settings that need fixing, never their values.
  console.error(JSON.stringify({ event: 'not_configured', problems: config.problems }))
}

Deno.serve(handle)
