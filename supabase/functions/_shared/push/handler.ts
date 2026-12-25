// The push function, apart from Deno and Supabase (../../push/index.ts connects them).
//
// A scheduler (Supabase Cron, every minute) calls it with the secret PUSH_CRON_SECRET as a
// bearer token. It takes what's waiting in the database (push_claim), sends each notification
// to the player's phones in their language, and says what happened (push_report): sent, or to be
// tried again, and which tokens are no longer valid. Players never call it.
//
// Nothing personal is logged: no tokens, no player ids, only counts.

import { sameSecret } from '../crypto/jwt.ts'
import type { PushConfig } from './config.ts'
import type { PushSender, SendResult } from './senders.ts'
import { pushText, type PushKind } from './texts.ts'

export interface ClaimedPush {
  outboxId: string
  kind: PushKind
  language: string
  devices: { platform: 'android' | 'ios'; token: string }[]
}

export interface PushStore {
  claim: (batch: number) => Promise<ClaimedPush[]>
  report: (outboxId: string, delivered: boolean, badTokens: string[]) => Promise<void>
}

export interface PushHandlerOptions {
  config: PushConfig
  store: PushStore
  senders: { android?: PushSender; ios?: PushSender }
  log?: (event: string, details: Record<string, number | string>) => void
  batch?: number
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  })

export function createPushHandler({
  config,
  store,
  senders,
  log = () => {},
  batch = 100,
}: PushHandlerOptions) {
  return async function handle(request: Request): Promise<Response> {
    if (request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405)
    const bearer = /^Bearer (.+)$/i.exec(request.headers.get('authorization') ?? '')?.[1] ?? ''
    if (!config.cronSecret || !sameSecret(bearer, config.cronSecret)) {
      return json({ error: 'not_allowed' }, 401)
    }
    if (config.problems.length > 0) {
      log('push_not_configured', { problems: config.problems.length })
      return json({ error: 'push_not_configured' }, 503)
    }
    if (config.provider === 'none') return json({ claimed: 0, sent: 0, retry: 0, forgotten: 0 })

    let claimed: ClaimedPush[]
    try {
      claimed = await store.claim(batch)
    } catch {
      log('push_claim_failed', {})
      return json({ error: 'database_unavailable' }, 503)
    }

    let sent = 0
    let retry = 0
    let forgotten = 0
    for (const push of claimed) {
      const text = pushText(push.kind, push.language)
      const results: SendResult[] = []
      const badTokens: string[] = []
      for (const device of push.devices) {
        const sender = senders[device.platform]
        const result = sender
          ? await sender({ token: device.token, kind: push.kind, text })
          : 'failed'
        results.push(result)
        if (result === 'bad_token') badTokens.push(device.token)
      }
      const delivered = results.includes('sent')
      // Nowhere left to send it: done, rather than tried again.
      const nowhere = push.devices.length === badTokens.length
      try {
        await store.report(push.outboxId, delivered || nowhere, badTokens)
      } catch {
        log('push_report_failed', {})
      }
      if (delivered) sent++
      else if (!nowhere) retry++
      forgotten += badTokens.length
    }
    log('push_sent', { claimed: claimed.length, sent, retry, forgotten })
    return json({ claimed: claimed.length, sent, retry, forgotten })
  }
}
