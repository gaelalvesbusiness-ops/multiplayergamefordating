// The push function (supabase/functions/_shared/push/), with the database in memory and Google's
// and Apple's servers replaced by stand-ins: who may call it, what each service is sent, what
// their answers mean, and that nothing private is sent or logged. Nothing here calls Firebase,
// Apple or any outside service.
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { readPushConfig, type PushConfig } from '../supabase/functions/_shared/push/config.ts'
import {
  createPushHandler,
  type ClaimedPush,
  type PushStore,
} from '../supabase/functions/_shared/push/handler.ts'
import {
  createApnsSender,
  createFcmSender,
  createTestSender,
} from '../supabase/functions/_shared/push/senders.ts'
import { PUSH_LANGUAGES, pushText } from '../supabase/functions/_shared/push/texts.ts'
import { createDatabase } from './database.ts'

const db = await createDatabase()
after(() => db.close())
before(() => db.openDiscovery())

const SECRET = 'c'.repeat(40)
const call = (handle: (request: Request) => Promise<Response>, secret: string | null = SECRET) =>
  handle(
    new Request('https://project.example/functions/v1/push', {
      method: 'POST',
      headers: secret ? { Authorization: `Bearer ${secret}` } : {},
    }),
  )

function config(changes: Partial<PushConfig> = {}): PushConfig {
  return { provider: 'test', cronSecret: SECRET, fcm: null, apns: null, problems: [], ...changes }
}

const database: PushStore = {
  async claim(batch) {
    const rows = await db.asService<{
      outbox_id: string
      kind: ClaimedPush['kind']
      language: string
      devices: ClaimedPush['devices']
    }>('select * from push_claim($1)', [batch])
    return rows.map((row) => ({
      outboxId: String(row.outbox_id),
      kind: row.kind,
      language: row.language,
      devices: row.devices,
    }))
  },
  async report(outboxId, delivered, badTokens) {
    await db.asService('select push_report($1, $2, $3)', [outboxId, delivered, badTokens])
  },
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

test('with no settings it sends nothing; a scheduler needs the secret; half a service is refused', async () => {
  const empty = readPushConfig(() => undefined)
  assert.deepEqual(empty, { provider: 'none', cronSecret: '', fcm: null, apns: null, problems: [] })
  const env = (values: Record<string, string>) => (name: string) => values[name]
  assert.ok(
    readPushConfig(env({ PUSH_PROVIDER: 'test' })).problems.some((problem) =>
      problem.startsWith('PUSH_CRON_SECRET'),
    ),
  )
  assert.ok(
    readPushConfig(env({ PUSH_PROVIDER: 'live', PUSH_CRON_SECRET: SECRET })).problems.some(
      (problem) => problem.startsWith('PUSH_PROVIDER=live'),
    ),
  )
  assert.ok(
    readPushConfig(env({ APNS_TEAM_ID: 'TEAM123456' })).problems.some((problem) =>
      problem.startsWith('APNS_TEAM_ID'),
    ),
  )
  assert.ok(
    readPushConfig(env({ FCM_SERVICE_ACCOUNT: '{"client_email": "x"}' })).problems.some((problem) =>
      problem.startsWith('FCM_SERVICE_ACCOUNT'),
    ),
  )
  const apns = readPushConfig(
    env({
      APNS_TEAM_ID: 'TEAM123456',
      APNS_KEY_ID: 'KEY1234567',
      APNS_PRIVATE_KEY: '-----BEGIN PRIVATE KEY-----\nx\n-----END PRIVATE KEY-----',
      APNS_BUNDLE_ID: 'com.example.app',
      APNS_ENVIRONMENT: 'sandbox',
    }),
  )
  assert.equal(apns.apns?.sandbox, true)

  let claimed = 0
  const counting: PushStore = {
    claim: () => {
      claimed++
      return Promise.resolve([])
    },
    report: () => Promise.resolve(),
  }
  const handle = createPushHandler({ config: config(), store: counting, senders: {} })
  assert.equal((await call(handle, null)).status, 401)
  assert.equal((await call(handle, 'x' + SECRET.slice(1))).status, 401)
  assert.equal((await handle(new Request('https://project.example/functions/v1/push'))).status, 405)
  const unset = createPushHandler({
    config: config({ cronSecret: '' }),
    store: counting,
    senders: {},
  })
  assert.equal((await call(unset, '')).status, 401)
  const broken = createPushHandler({
    config: config({ problems: ['PUSH_CRON_SECRET must be…'] }),
    store: counting,
    senders: {},
  })
  assert.equal((await call(broken)).status, 503)
  const none = createPushHandler({
    config: config({ provider: 'none' }),
    store: counting,
    senders: {},
  })
  assert.deepEqual(await (await call(none)).json(), { claimed: 0, sent: 0, retry: 0, forgotten: 0 })
  assert.equal(claimed, 0)
})

test('the sentences are generic, in every language: no names, nothing from the app', () => {
  assert.deepEqual(PUSH_LANGUAGES.sort(), ['en', 'es', 'pt-BR'])
  for (const language of PUSH_LANGUAGES) {
    for (const kind of ['match', 'invitation', 'message'] as const) {
      const { title, body } = pushText(kind, language)
      assert.ok(title.length > 0 && title.length <= 40, `${language} ${kind}`)
      assert.ok(body.length > 0 && body.length <= 120, `${language} ${kind}`)
      assert.doesNotMatch(title + body, /\{|\}/, `${language} ${kind}`)
    }
  }
  // A language it doesn't know gets Brazilian Portuguese.
  assert.deepEqual(pushText('match', 'fr'), pushText('match', 'pt-BR'))
})

test('FCM: the message goes to the project, with the token and the generic text; its answers are read', async () => {
  const calls: { url: string; init: RequestInit }[] = []
  let answer = () => json({ name: 'projects/demo/messages/1' })
  const send = createFcmSender({
    projectId: 'demo-project',
    accessToken: () => Promise.resolve('access-token'),
    fetchFn: (url, init) => {
      calls.push({ url, init: init ?? {} })
      return Promise.resolve(answer())
    },
  })
  const message = { token: 'fcm-token-123', kind: 'match' as const, text: pushText('match', 'en') }
  assert.equal(await send(message), 'sent')
  assert.equal(calls[0]?.url, 'https://fcm.googleapis.com/v1/projects/demo-project/messages:send')
  assert.equal(new Headers(calls[0]?.init.headers).get('authorization'), 'Bearer access-token')
  assert.deepEqual(JSON.parse(calls[0]?.init.body as string), {
    message: {
      token: 'fcm-token-123',
      notification: { title: 'New match', body: 'You have a new match. Open the app to see it.' },
      data: { kind: 'match' },
      android: { priority: 'HIGH', ttl: '86400s' },
    },
  })
  answer = () => json({ error: { status: 'NOT_FOUND' } }, 404)
  assert.equal(await send(message), 'bad_token')
  answer = () => json({ error: { details: [{ errorCode: 'UNREGISTERED' }] } }, 400)
  assert.equal(await send(message), 'bad_token')
  answer = () => json({ error: {} }, 500)
  assert.equal(await send(message), 'failed')
  answer = () => json({ error: {} }, 429)
  assert.equal(await send(message), 'failed')
})

test('APNs: the right host and headers for the app; its answers are read', async () => {
  const calls: { url: string; init: RequestInit }[] = []
  let answer = () => new Response(null, { status: 200 })
  const make = (sandbox: boolean) =>
    createApnsSender({
      bundleId: 'com.example.app',
      sandbox,
      token: () => Promise.resolve('apns-jwt'),
      now: () => 1_800_000_000_000,
      fetchFn: (url, init) => {
        calls.push({ url, init: init ?? {} })
        return Promise.resolve(answer())
      },
    })
  const token = 'ab'.repeat(32)
  const message = { token, kind: 'message' as const, text: pushText('message', 'es') }
  assert.equal(await make(false)(message), 'sent')
  assert.equal(await make(true)(message), 'sent')
  assert.deepEqual(
    calls.map(({ url }) => url),
    [
      `https://api.push.apple.com/3/device/${token}`,
      `https://api.sandbox.push.apple.com/3/device/${token}`,
    ],
  )
  const headers = new Headers(calls[0]?.init.headers)
  assert.equal(headers.get('authorization'), 'bearer apns-jwt')
  assert.equal(headers.get('apns-topic'), 'com.example.app')
  assert.equal(headers.get('apns-push-type'), 'alert')
  assert.equal(headers.get('apns-expiration'), String(1_800_000_000 + 86_400))
  assert.deepEqual(JSON.parse(calls[0]?.init.body as string), {
    aps: {
      alert: { title: 'Nuevo mensaje', body: 'Tienes un mensaje. Abre la app para leerlo.' },
      sound: 'default',
    },
    kind: 'message',
  })
  answer = () => new Response(null, { status: 410 })
  assert.equal(await make(false)(message), 'bad_token')
  answer = () => json({ reason: 'BadDeviceToken' }, 400)
  assert.equal(await make(false)(message), 'bad_token')
  answer = () => json({ reason: 'TooManyRequests' }, 429)
  assert.equal(await make(false)(message), 'failed')
  // A token that can't be Apple's is never sent anywhere.
  const before = calls.length
  assert.equal(await make(false)({ ...message, token: 'not/a/token' }), 'bad_token')
  assert.equal(calls.length, before)
})

test('the whole run: waiting notifications are sent once, bad tokens forgotten, and only counts logged', async () => {
  await db.setSwitch('push_notifications')
  try {
    const [one, two, three] = [await db.addMember(), await db.addMember(), await db.addMember()]
    const phone = (n: number) => `test-phone-${String(n).padStart(4, '0')}-xxxxxxxxxxxx`
    await db.as(one, 'select register_push_device($1, $2)', ['android', phone(1)])
    await db.as(one, 'select register_push_device($1, $2)', [
      'ios',
      'real-looking-token-' + 'f'.repeat(20),
    ])
    await db.as(two, 'select register_push_device($1, $2)', ['ios', phone(2)])
    await db.as(three, 'select register_push_device($1, $2)', [
      'android',
      'gone-token-' + 'g'.repeat(20),
    ])
    await db.makeMatch(one, two)
    await db.makeMatch(two, three)

    const logs: string[] = []
    const sent: { token: string; kind: string; title: string }[] = []
    const test = createTestSender()
    const handle = createPushHandler({
      config: config(),
      store: database,
      senders: {
        android: async (message) => {
          sent.push({ token: message.token, kind: message.kind, title: message.text.title })
          // Google says three's phone is gone.
          return message.token.startsWith('gone-') ? 'bad_token' : test(message)
        },
        ios: async (message) => {
          sent.push({ token: message.token, kind: message.kind, title: message.text.title })
          return test(message)
        },
      },
      log: (event, details) => logs.push(JSON.stringify({ event, ...details })),
    })
    const first = (await (await call(handle)).json()) as Record<string, number>
    // One: sent to the test phone, the other phone fails (tried again later, but it's sent).
    // Two: one notification for two matches. Three: the only phone is gone, so it's forgotten.
    assert.deepEqual(first, { claimed: 3, sent: 2, retry: 0, forgotten: 1 })
    assert.equal(sent.filter(({ kind }) => kind !== 'match').length, 0)
    assert.deepEqual(
      await db.owner('select 1 from private.push_devices where player_id = $1', [three]),
      [],
    )
    // Nothing more to send.
    assert.deepEqual(await (await call(handle)).json(), {
      claimed: 0,
      sent: 0,
      retry: 0,
      forgotten: 0,
    })
    // The logs have counts, never a token or a player.
    for (const line of logs) {
      assert.doesNotMatch(line, /phone|token-|gone-|[0-9a-f]{8}-[0-9a-f]{4}-/, line)
    }
  } finally {
    await db.setSwitch('push_notifications', false)
  }
})
