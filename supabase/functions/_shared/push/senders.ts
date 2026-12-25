// Sending one notification to one phone: through Firebase Cloud Messaging (Android), Apple's push
// service (iOS), or the test sender, which calls no one. Each says what happened, so the function
// can tell the database: sent; the token is no longer valid (forget it); or failed for now (try
// again later).

import type { Fetch } from '../google/auth.ts'
import type { PushKind, PushText } from './texts.ts'

export type SendResult = 'sent' | 'bad_token' | 'failed'

export interface PushMessage {
  token: string
  kind: PushKind
  text: PushText
}

export type PushSender = (message: PushMessage) => Promise<SendResult>

/** FCM's HTTP v1 API, with an access token from the Firebase service account. */
export function createFcmSender({
  projectId,
  accessToken,
  fetchFn = fetch,
}: {
  projectId: string
  accessToken: () => Promise<string>
  fetchFn?: Fetch
}): PushSender {
  return async ({ token, kind, text }) => {
    let response: Response
    try {
      response = await fetchFn(
        `https://fcm.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/messages:send`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${await accessToken()}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: {
              token,
              notification: { title: text.title, body: text.body },
              data: { kind },
              android: { priority: 'HIGH', ttl: '86400s' },
            },
          }),
        },
      )
    } catch {
      return 'failed'
    }
    if (response.ok) return 'sent'
    if (response.status === 404) return 'bad_token'
    if (response.status === 400) {
      const body = (await response.json().catch(() => null)) as {
        error?: { details?: { errorCode?: string }[] }
      } | null
      const codes = (body?.error?.details ?? []).map(({ errorCode }) => errorCode)
      if (codes.includes('UNREGISTERED') || codes.includes('INVALID_ARGUMENT')) return 'bad_token'
    }
    return 'failed'
  }
}

/** Apple's push service (APNs), with a token signed by the .p8 key. */
export function createApnsSender({
  bundleId,
  sandbox,
  token: authorization,
  fetchFn = fetch,
  now = Date.now,
}: {
  bundleId: string
  sandbox: boolean
  token: () => Promise<string>
  fetchFn?: Fetch
  now?: () => number
}): PushSender {
  const host = sandbox ? 'api.sandbox.push.apple.com' : 'api.push.apple.com'
  return async ({ token, kind, text }) => {
    if (!/^[0-9a-fA-F]{32,200}$/.test(token)) return 'bad_token'
    let response: Response
    try {
      response = await fetchFn(`https://${host}/3/device/${token}`, {
        method: 'POST',
        headers: {
          authorization: `bearer ${await authorization()}`,
          'apns-topic': bundleId,
          'apns-push-type': 'alert',
          'apns-priority': '10',
          'apns-expiration': String(Math.floor(now() / 1000) + 86_400),
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          aps: { alert: { title: text.title, body: text.body }, sound: 'default' },
          kind,
        }),
      })
    } catch {
      return 'failed'
    }
    if (response.ok) return 'sent'
    if (response.status === 410) return 'bad_token'
    if (response.status === 400) {
      const body = (await response.json().catch(() => null)) as { reason?: string } | null
      if (body?.reason === 'BadDeviceToken' || body?.reason === 'DeviceTokenNotForTopic') {
        return 'bad_token'
      }
    }
    return 'failed'
  }
}

/**
 * For the test project: pretends to send to the tokens the test apps make up (`test-…`), and
 * calls no one. Any other token fails, so a real phone is never told it was reached.
 */
export function createTestSender(): PushSender {
  return ({ token }) => Promise.resolve(token.startsWith('test-') ? 'sent' : 'failed')
}
