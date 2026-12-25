// The shop's Edge Function (supabase/functions/_shared/shop/), with the database in memory and
// the stores' servers replaced by stand-ins: what the app gets back, what's recorded, how a
// purchase is checked with Google and Apple, how notifications are handled, and that the test
// store answers only synthetic accounts when the owner allowed it. Nothing here calls Google,
// Apple or any outside service.
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { after, test } from 'node:test'
import {
  createApnsTokenSource,
  createAppStoreTokenSource,
} from '../supabase/functions/_shared/apple/auth.ts'
import {
  base64url,
  fromBase64url,
  readJwsPayload,
  sameSecret,
  sha256Hex,
} from '../supabase/functions/_shared/crypto/jwt.ts'
import {
  createGoogleTokenSource,
  parseServiceAccount,
} from '../supabase/functions/_shared/google/auth.ts'
import {
  appleAccountToken as serverApple,
  googleAccountToken as serverGoogle,
} from '../supabase/functions/_shared/shop/account.ts'
import { readShopConfig, type ShopConfig } from '../supabase/functions/_shared/shop/config.ts'
import {
  createShopHandler,
  type ShopItem,
  type ShopStore,
} from '../supabase/functions/_shared/shop/handler.ts'
import {
  createAppleVerifier,
  createGoogleVerifier,
  createTestVerifier,
  StoreUnavailable,
  type StoreName,
  type StoreVerifier,
  type VerifiedPurchase,
} from '../supabase/functions/_shared/shop/stores.ts'
import { appleAccountToken, googleAccountToken } from '../src/lib/shopAccount.ts'
import { createDatabase } from './database.ts'

const db = await createDatabase()
after(() => db.close())

const ORIGIN = 'https://app.example'
const SECRET = 'n'.repeat(40)

// --- The database through the secret key, as the function's index.ts connects it ---------------

const tokens = new Map<string, { id: string; email: string | null }>()
async function player(email = `${randomUUID().slice(0, 8)}@example.com`) {
  const id = await db.addPlayer()
  const token = randomUUID()
  tokens.set(token, { id, email })
  return { id, token }
}

const COLUMN: Record<StoreName, string> = {
  google: 'google_product_id',
  apple: 'apple_product_id',
  test: 'id',
}

const store: ShopStore = {
  // eslint-disable-next-line @typescript-eslint/require-await
  async playerFor(token) {
    return tokens.get(token) ?? null
  },
  async settings() {
    const [row] = await db.asService<{ shop_on: boolean; test_store: boolean }>(
      'select * from shop_settings_for_service()',
    )
    return { shopOn: row.shop_on, testStore: row.test_store }
  },
  async itemFor(storeName, productId) {
    const [row] = await db.asService<{ id: string; kind: ShopItem['kind']; days: number | null }>(
      `select id, kind, extract(day from test_period)::int as days from shop_items where ${COLUMN[storeName]} = $1`,
      [productId],
    )
    return row ? { id: row.id, kind: row.kind, testPeriodDays: row.days } : null
  },
  async record({ playerId, itemId, store: storeName, purchase }) {
    const [row] = await db.asService<{ outcome: 'recorded' | 'updated' | 'other_account' }>(
      `select shop_record_purchase($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) as outcome`,
      [
        playerId,
        itemId,
        storeName,
        purchase.storePurchaseId,
        purchase.tokenHash,
        purchase.environment,
        purchase.status,
        purchase.purchasedAt,
        purchase.expiresAt,
        purchase.autoRenews,
      ],
    )
    return row.outcome
  },
  async update(change) {
    const [row] = await db.asService<{ found: boolean }>(
      `select shop_update_purchase($1, $2, $3, $4, $5, $6) as found`,
      [
        change.store,
        change.storePurchaseId,
        change.tokenHash,
        change.status,
        change.expiresAt,
        change.autoRenews,
      ],
    )
    return row.found
  },
}

const owns = async (playerId: string, item: string) =>
  (
    await db.owner<{ owns: boolean }>('select private.owns_item($1, $2) as owns', [playerId, item])
  )[0].owns

function config(changes: Partial<ShopConfig> = {}): ShopConfig {
  return {
    allowedOrigins: [ORIGIN],
    testStore: true,
    testAccountSuffix: '@example.com',
    google: null,
    apple: null,
    notificationSecret: SECRET,
    problems: [],
    ...changes,
  }
}

function request(token: string | null, body: unknown, options: { origin?: string | null } = {}) {
  const origin = options.origin === undefined ? ORIGIN : options.origin
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (token) headers.Authorization = `Bearer ${token}`
  if (origin) headers.Origin = origin
  return new Request('https://project.example/functions/v1/shop', {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  })
}

async function answer(response: Response) {
  return { status: response.status, body: (await response.json()) as Record<string, unknown> }
}

const testToken = () => `test-${randomUUID()}`

// --- The settings ------------------------------------------------------------------------------

test('with no settings, no store is set and nothing is wrong; half a store is refused', () => {
  const empty = readShopConfig(() => undefined)
  assert.deepEqual(
    { test: empty.testStore, google: empty.google, apple: empty.apple, problems: empty.problems },
    { test: false, google: null, apple: null, problems: [] },
  )
  const env = (values: Record<string, string>) => (name: string) => values[name]
  assert.ok(
    readShopConfig(env({ SHOP_TEST_STORE: 'on', SHOP_ALLOWED_ORIGINS: ORIGIN })).problems.some(
      (problem) => problem.startsWith('SHOP_TEST_ACCOUNT_SUFFIX'),
    ),
  )
  assert.ok(
    readShopConfig(
      env({ SHOP_TEST_STORE: 'on', SHOP_TEST_ACCOUNT_SUFFIX: '@example.com' }),
    ).problems.includes('SHOP_ALLOWED_ORIGINS is needed'),
  )
  assert.ok(
    readShopConfig(
      env({
        SHOP_TEST_STORE: 'on',
        SHOP_TEST_ACCOUNT_SUFFIX: '@example.com',
        SHOP_ALLOWED_ORIGINS: '*',
      }),
    ).problems.some((problem) => problem.includes('never *')),
  )
  const google = readShopConfig(env({ GOOGLE_PLAY_PACKAGE_NAME: 'com.example.app' }))
  assert.equal(google.google, null)
  assert.ok(google.problems.some((problem) => problem.startsWith('GOOGLE_PLAY_SERVICE_ACCOUNT')))
  const apple = readShopConfig(env({ APPLE_BUNDLE_ID: 'com.example.app' }))
  assert.equal(apple.apple, null)
  assert.ok(apple.problems.some((problem) => problem.startsWith('APPLE_BUNDLE_ID')))
  assert.ok(
    readShopConfig(env({ SHOP_NOTIFICATION_SECRET: 'short' })).problems.some((problem) =>
      problem.startsWith('SHOP_NOTIFICATION_SECRET'),
    ),
  )
})

// --- The test store ----------------------------------------------------------------------------

test('the test store answers only synthetic accounts, and only while the owner allows it twice', async () => {
  const handle = createShopHandler({
    config: config(),
    store,
    verifiers: { test: createTestVerifier() },
  })
  const synthetic = await player()
  const real = await player('someone@gmail.test')
  const buy = (who: { token: string }, productId = 'card_back_noir') =>
    handle(request(who.token, { store: 'test', productId, token: testToken() })).then(answer)

  // The shop is off.
  assert.deepEqual(await buy(synthetic), { status: 403, body: { error: 'shop_unavailable' } })
  await db.setSwitch('shop')
  try {
    // On, but the database's setting is off.
    assert.deepEqual(await buy(synthetic), { status: 403, body: { error: 'test_store_refused' } })
    await db.owner('update private.shop_settings set test_store = true')
    // The function's own setting is off.
    const off = createShopHandler({
      config: config({ testStore: false }),
      store,
      verifiers: { test: createTestVerifier() },
    })
    assert.deepEqual(
      await off(
        request(synthetic.token, {
          store: 'test',
          productId: 'card_back_noir',
          token: testToken(),
        }),
      ).then(answer),
      { status: 403, body: { error: 'test_store_refused' } },
    )
    // A real player never gets a test purchase.
    assert.deepEqual(await buy(real), { status: 403, body: { error: 'test_store_refused' } })
    assert.equal(await owns(real.id, 'card_back_noir'), false)

    // A synthetic account does.
    assert.deepEqual(await buy(synthetic), {
      status: 200,
      body: { result: 'owned', item: 'card_back_noir', until: null },
    })
    assert.equal(await owns(synthetic.id, 'card_back_noir'), true)

    // A test subscription lasts its test period.
    const premium = await buy(synthetic, 'premium_monthly')
    assert.equal(premium.status, 200)
    const days = (Date.parse(premium.body.until as string) - Date.now()) / 86_400_000
    assert.ok(days > 29.9 && days <= 30, String(days))
    assert.equal(await owns(synthetic.id, 'avatar_pack_joias'), true)

    // The same test purchase claimed by another synthetic account is refused.
    const token = testToken()
    const other = await player()
    assert.equal(
      (
        await handle(
          request(synthetic.token, { store: 'test', productId: 'card_back_rubi', token }),
        )
      ).status,
      200,
    )
    assert.deepEqual(
      await handle(
        request(other.token, { store: 'test', productId: 'card_back_rubi', token }),
      ).then(answer),
      { status: 409, body: { error: 'purchase_belongs_to_another_account' } },
    )
    assert.equal(await owns(other.id, 'card_back_rubi'), false)
  } finally {
    await db.setSwitch('shop', false)
    await db.owner('update private.shop_settings set test_store = false')
  }
})

test('the function refuses what it shouldn’t answer', async () => {
  const handle = createShopHandler({
    config: config(),
    store,
    verifiers: { test: createTestVerifier() },
  })
  const who = await player()
  await db.setSwitch('shop')
  await db.owner('update private.shop_settings set test_store = true')
  try {
    const good = { store: 'test', productId: 'card_back_noir', token: testToken() }
    assert.equal((await handle(request(null, good))).status, 401)
    assert.equal((await handle(request('not-a-session', good))).status, 401)
    assert.equal(
      (await handle(request(who.token, good, { origin: 'https://elsewhere.example' }))).status,
      403,
    )
    assert.deepEqual(await handle(request(who.token, { store: 'shop' })).then(answer), {
      status: 400,
      body: { error: 'invalid_request' },
    })
    assert.deepEqual(
      await handle(
        request(who.token, { store: 'test', productId: 'nothing_here', token: testToken() }),
      ).then(answer),
      { status: 404, body: { error: 'unknown_product' } },
    )
    assert.deepEqual(
      await handle(
        request(who.token, { store: 'test', productId: 'card_back_noir', token: 'test-short' }),
      ).then(answer),
      { status: 422, body: { error: 'purchase_not_valid' } },
    )
    // A store that isn't set up.
    assert.deepEqual(
      await handle(
        request(who.token, {
          store: 'google',
          productId: 'premium.monthly',
          token: 'x'.repeat(20),
        }),
      ).then(answer),
      { status: 503, body: { error: 'shop_not_configured' } },
    )
    // Settings with a problem answer no one.
    const broken = createShopHandler({
      config: config({ problems: ['SHOP_ALLOWED_ORIGINS is needed'] }),
      store,
      verifiers: { test: createTestVerifier() },
    })
    assert.deepEqual(await broken(request(who.token, good)).then(answer), {
      status: 503,
      body: { error: 'shop_not_configured' },
    })
    // The browser's preflight: only the app's origins are told they may call.
    const preflight = await handle(
      new Request('https://project.example/functions/v1/shop', {
        method: 'OPTIONS',
        headers: { Origin: ORIGIN },
      }),
    )
    assert.equal(preflight.status, 204)
    assert.equal(preflight.headers.get('access-control-allow-origin'), ORIGIN)
    const foreign = await handle(
      new Request('https://project.example/functions/v1/shop', {
        method: 'OPTIONS',
        headers: { Origin: 'https://elsewhere.example' },
      }),
    )
    assert.equal(foreign.status, 403)
    assert.equal(foreign.headers.get('access-control-allow-origin'), null)
  } finally {
    await db.setSwitch('shop', false)
    await db.owner('update private.shop_settings set test_store = false')
  }
})

// --- Tying a purchase to its account ------------------------------------------------------------

test('the app and the server tie a purchase to the account the same way, and the server checks it', async () => {
  const id = randomUUID()
  assert.equal(await googleAccountToken(id), await serverGoogle(id))
  assert.equal(await appleAccountToken(id), await serverApple(id))
  assert.match(await googleAccountToken(id), /^[0-9a-f]{64}$/)
  assert.match(
    await appleAccountToken(id),
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
  )
  assert.notEqual(await googleAccountToken(id), await googleAccountToken(randomUUID()))

  // A Google purchase tied to another account is refused; one tied to this account is recorded.
  const who = await player()
  const stranger = randomUUID()
  let accountToken = await googleAccountToken(stranger)
  const google: StoreVerifier = {
    // eslint-disable-next-line @typescript-eslint/require-await
    async verify() {
      return {
        storePurchaseId: `GPA.${randomUUID()}`,
        environment: 'sandbox',
        status: 'active',
        purchasedAt: new Date().toISOString(),
        expiresAt: null,
        autoRenews: null,
        accountToken,
        tokenHash: null,
      } satisfies VerifiedPurchase
    },
  }
  await db.owner(
    `update shop_items set google_product_id = 'cards.noir' where id = 'card_back_noir'`,
  )
  await db.setSwitch('shop')
  try {
    const handle = createShopHandler({ config: config(), store, verifiers: { google } })
    const buy = () =>
      handle(
        request(who.token, { store: 'google', productId: 'cards.noir', token: 'x'.repeat(30) }),
      ).then(answer)
    assert.deepEqual(await buy(), {
      status: 409,
      body: { error: 'purchase_belongs_to_another_account' },
    })
    assert.equal(await owns(who.id, 'card_back_noir'), false)
    accountToken = await googleAccountToken(who.id)
    assert.equal((await buy()).status, 200)
    assert.equal(await owns(who.id, 'card_back_noir'), true)
  } finally {
    await db.setSwitch('shop', false)
    await db.owner(`update shop_items set google_product_id = null where id = 'card_back_noir'`)
  }
})

// --- Google Play ---------------------------------------------------------------------------------

/** A stand-in for Google's servers: answers by address, and remembers what was asked. */
function fakeServer(routes: Record<string, () => Response>) {
  const calls: { url: string; method: string; authorization: string | null }[] = []
  const fetchFn = (url: string, init?: RequestInit) => {
    const headers = new Headers(init?.headers)
    calls.push({ url, method: init?.method ?? 'GET', authorization: headers.get('authorization') })
    const route = Object.keys(routes).find((path) => url.endsWith(path))
    return Promise.resolve(route ? routes[route]() : new Response('{}', { status: 404 }))
  }
  return { fetchFn, calls }
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

const GOOGLE_TOKEN = 'purchase-token-' + 'a'.repeat(30)
const PLAY = '/applications/com.example.app/purchases'

test('Google: a one-time purchase is checked, acknowledged once, and its test purchases known', async () => {
  const server = fakeServer({
    [`${PLAY}/products/cards.noir/tokens/${GOOGLE_TOKEN}`]: () =>
      json({
        purchaseTimeMillis: '1767225600000',
        purchaseState: 0,
        acknowledgementState: 0,
        orderId: 'GPA.3300-1111-2222-33333',
        purchaseType: 0,
        obfuscatedExternalAccountId: 'abc',
      }),
    [`${PLAY}/products/cards.noir/tokens/${GOOGLE_TOKEN}:acknowledge`]: () => json({}),
  })
  const verifier = createGoogleVerifier({
    packageName: 'com.example.app',
    accessToken: () => Promise.resolve('access-token'),
    fetchFn: server.fetchFn,
  })
  const found = await verifier.verify({
    store: 'google',
    productId: 'cards.noir',
    subscription: false,
    token: GOOGLE_TOKEN,
  })
  assert.ok(found)
  assert.equal(found.storePurchaseId, 'GPA.3300-1111-2222-33333')
  assert.equal(found.environment, 'sandbox')
  assert.equal(found.status, 'active')
  assert.equal(found.accountToken, 'abc')
  assert.equal(found.tokenHash, await sha256Hex(GOOGLE_TOKEN))
  assert.equal(found.purchasedAt, '2026-01-01T00:00:00.000Z')
  assert.ok(found.acknowledge)
  await found.acknowledge()
  assert.deepEqual(
    server.calls.map(({ method, url }) => `${method} ${url.split('/purchases/')[1]}`),
    [
      `GET products/cards.noir/tokens/${GOOGLE_TOKEN}`,
      `POST products/cards.noir/tokens/${GOOGLE_TOKEN}:acknowledge`,
    ],
  )
  assert.ok(server.calls.every(({ authorization }) => authorization === 'Bearer access-token'))

  // Pending, cancelled, unknown, and Google being down.
  const states = async (purchaseState: number) =>
    (
      await createGoogleVerifier({
        packageName: 'com.example.app',
        accessToken: () => Promise.resolve('t'),
        fetchFn: fakeServer({
          [`tokens/${GOOGLE_TOKEN}`]: () => json({ purchaseState, orderId: 'GPA.1' }),
        }).fetchFn,
      }).verify({
        store: 'google',
        productId: 'cards.noir',
        subscription: false,
        token: GOOGLE_TOKEN,
      })
    )?.status
  assert.equal(await states(2), 'pending')
  assert.equal(await states(1), 'revoked')
  const unknown = createGoogleVerifier({
    packageName: 'com.example.app',
    accessToken: () => Promise.resolve('t'),
    fetchFn: fakeServer({}).fetchFn,
  })
  assert.equal(
    await unknown.verify({
      store: 'google',
      productId: 'cards.noir',
      subscription: false,
      token: GOOGLE_TOKEN,
    }),
    null,
  )
  const down = createGoogleVerifier({
    packageName: 'com.example.app',
    accessToken: () => Promise.resolve('t'),
    fetchFn: fakeServer({ [`tokens/${GOOGLE_TOKEN}`]: () => json({}, 500) }).fetchFn,
  })
  await assert.rejects(
    down.verify({
      store: 'google',
      productId: 'cards.noir',
      subscription: false,
      token: GOOGLE_TOKEN,
    }),
    StoreUnavailable,
  )
})

test('Google: a subscription follows its state and date, and must be the product the app said', async () => {
  const future = new Date(Date.now() + 10 * 86_400_000).toISOString()
  const past = new Date(Date.now() - 86_400_000).toISOString()
  const subscription = (state: string, expiryTime: string, productId = 'premium.monthly') =>
    createGoogleVerifier({
      packageName: 'com.example.app',
      accessToken: () => Promise.resolve('t'),
      fetchFn: fakeServer({
        [`${PLAY}/subscriptionsv2/tokens/${GOOGLE_TOKEN}`]: () =>
          json({
            startTime: '2026-12-01T10:00:00Z',
            subscriptionState: state,
            latestOrderId: 'GPA.1234-5678-9012-34567..3',
            acknowledgementState: 'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED',
            lineItems: [{ productId, expiryTime, autoRenewingPlan: { autoRenewEnabled: true } }],
          }),
      }).fetchFn,
    }).verify({
      store: 'google',
      productId: 'premium.monthly',
      subscription: true,
      token: GOOGLE_TOKEN,
    })

  const active = await subscription('SUBSCRIPTION_STATE_ACTIVE', future)
  assert.equal(active?.status, 'active')
  // Renewals share the first order's id, so they update the same purchase.
  assert.equal(active?.storePurchaseId, 'GPA.1234-5678-9012-34567')
  assert.equal(active?.expiresAt, future)
  assert.equal(active?.autoRenews, true)
  assert.equal(active?.environment, 'production')
  assert.equal(active?.acknowledge, undefined)
  // Cancelled still lasts until its date; then it's over.
  assert.equal((await subscription('SUBSCRIPTION_STATE_CANCELED', future))?.status, 'active')
  assert.equal((await subscription('SUBSCRIPTION_STATE_CANCELED', past))?.status, 'expired')
  assert.equal((await subscription('SUBSCRIPTION_STATE_ON_HOLD', future))?.status, 'expired')
  assert.equal((await subscription('SUBSCRIPTION_STATE_PENDING', future))?.status, 'pending')
  // A token for another product isn't this purchase.
  assert.equal(await subscription('SUBSCRIPTION_STATE_ACTIVE', future, 'premium.yearly'), null)
})

/** A PEM block, as a key file holds it. */
function pem(label: string, der: ArrayBuffer) {
  const text = Buffer.from(der).toString('base64')
  return `-----BEGIN ${label}-----\n${text.match(/.{1,64}/g)?.join('\n')}\n-----END ${label}-----\n`
}

test('Google: the service account signs its request for an access token, which is kept until near its end', async () => {
  const keys = await crypto.subtle.generateKey(
    {
      name: 'RSASSA-PKCS1-v1_5',
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: 'SHA-256',
    },
    true,
    ['sign', 'verify'],
  )
  const account = parseServiceAccount(
    JSON.stringify({
      client_email: 'shop@project.iam.example',
      private_key: pem('PRIVATE KEY', await crypto.subtle.exportKey('pkcs8', keys.privateKey)),
      token_uri: 'https://oauth2.googleapis.com/token',
    }),
  )
  assert.ok(account)
  assert.equal(parseServiceAccount('{"client_email": "x"}'), null)
  let asked = 0
  let assertion = ''
  let time = 1_800_000_000_000
  const source = createGoogleTokenSource(
    account,
    'https://www.googleapis.com/auth/androidpublisher',
    (_url, init) => {
      asked++
      assertion = new URLSearchParams(init?.body as string).get('assertion') ?? ''
      return Promise.resolve(json({ access_token: `token-${asked}`, expires_in: 3600 }))
    },
    () => time,
  )
  assert.equal(await source(), 'token-1')
  assert.equal(await source(), 'token-1')
  time += 3_559_000
  assert.equal(await source(), 'token-2')

  const [header, payload, signature] = assertion.split('.')
  assert.deepEqual(JSON.parse(new TextDecoder().decode(fromBase64url(header))), {
    alg: 'RS256',
    typ: 'JWT',
  })
  const claims = readJwsPayload(assertion)
  assert.equal(claims?.iss, 'shop@project.iam.example')
  assert.equal(claims?.scope, 'https://www.googleapis.com/auth/androidpublisher')
  assert.equal(claims?.aud, 'https://oauth2.googleapis.com/token')
  assert.ok(
    await crypto.subtle.verify(
      'RSASSA-PKCS1-v1_5',
      keys.publicKey,
      fromBase64url(signature) as Uint8Array<ArrayBuffer>,
      new TextEncoder().encode(`${header}.${payload}`),
    ),
  )
})

// --- The App Store -------------------------------------------------------------------------------

/** A JWS as Apple sends it: only its payload is read, from Apple's own server. */
const jws = (payload: object) =>
  `${base64url('{"alg":"ES256"}')}.${base64url(JSON.stringify(payload))}.c2ln`

test('Apple: a purchase is read from the App Store Server API, production first, then the sandbox', async () => {
  const transaction = {
    transactionId: '2000000123',
    originalTransactionId: '2000000100',
    bundleId: 'com.example.app',
    productId: 'cards.noir',
    purchaseDate: 1767225600000,
    environment: 'Sandbox',
    appAccountToken: 'abc',
  }
  const server = fakeServer({
    'storekit-sandbox.itunes.apple.com/inApps/v1/transactions/2000000123': () =>
      json({ signedTransactionInfo: jws(transaction) }),
  })
  const verifier = createAppleVerifier({
    key: { bundleId: 'com.example.app' },
    token: () => Promise.resolve('apple-token'),
    fetchFn: server.fetchFn,
  })
  const found = await verifier.verify({
    store: 'apple',
    productId: 'cards.noir',
    subscription: false,
    transactionId: '2000000123',
  })
  assert.deepEqual(
    { ...found, acknowledge: undefined },
    {
      storePurchaseId: '2000000100',
      environment: 'sandbox',
      status: 'active',
      purchasedAt: '2026-01-01T00:00:00.000Z',
      expiresAt: null,
      autoRenews: null,
      accountToken: 'abc',
      tokenHash: null,
      acknowledge: undefined,
    },
  )
  assert.deepEqual(
    server.calls.map(({ url }) => new URL(url).host),
    ['api.storekit.itunes.apple.com', 'api.storekit-sandbox.itunes.apple.com'],
  )

  // Another app's transaction, another product, or a refund.
  const answerWith = (changes: object, productId = 'cards.noir') =>
    createAppleVerifier({
      key: { bundleId: 'com.example.app' },
      token: () => Promise.resolve('t'),
      fetchFn: fakeServer({
        'transactions/2000000123': () =>
          json({ signedTransactionInfo: jws({ ...transaction, ...changes }) }),
      }).fetchFn,
    }).verify({ store: 'apple', productId, subscription: false, transactionId: '2000000123' })
  assert.equal(await answerWith({ bundleId: 'com.other.app' }), null)
  assert.equal(await answerWith({}, 'cards.rubi'), null)
  assert.equal(
    (await answerWith({ revocationDate: 1767300000000, revocationReason: 1 }))?.status,
    'refunded',
  )
  assert.equal(
    (await answerWith({ revocationDate: 1767300000000, revocationReason: 0 }))?.status,
    'revoked',
  )
})

test('Apple: a subscription takes its state from the latest transaction', async () => {
  const future = Date.now() + 10 * 86_400_000
  const first = {
    transactionId: '3000000001',
    originalTransactionId: '3000000001',
    bundleId: 'com.example.app',
    productId: 'premium.monthly',
    purchaseDate: 1767225600000,
    expiresDate: 1769904000000,
    environment: 'Production',
  }
  const subscription = (status: number, expiresDate: number) =>
    createAppleVerifier({
      key: { bundleId: 'com.example.app' },
      token: () => Promise.resolve('t'),
      fetchFn: fakeServer({
        'transactions/3000000001': () => json({ signedTransactionInfo: jws(first) }),
        'subscriptions/3000000001': () =>
          json({
            data: [
              {
                lastTransactions: [
                  {
                    originalTransactionId: '3000000001',
                    status,
                    signedTransactionInfo: jws({
                      ...first,
                      transactionId: '3000000009',
                      expiresDate,
                    }),
                    signedRenewalInfo: jws({ autoRenewStatus: 0 }),
                  },
                ],
              },
            ],
          }),
      }).fetchFn,
    }).verify({
      store: 'apple',
      productId: 'premium.monthly',
      subscription: true,
      transactionId: '3000000001',
    })
  const active = await subscription(1, future)
  assert.equal(active?.status, 'active')
  assert.equal(active?.expiresAt, new Date(future).toISOString())
  assert.equal(active?.autoRenews, false)
  assert.equal(active?.environment, 'production')
  assert.equal((await subscription(4, future))?.status, 'active', 'grace period')
  assert.equal((await subscription(2, future))?.status, 'expired')
  assert.equal((await subscription(5, future))?.status, 'revoked')
  assert.equal((await subscription(1, Date.now() - 1000))?.status, 'expired')
})

test('Apple: the API and APNs tokens are ES256, signed with the .p8 key, and say who is asking', async () => {
  const keys = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, [
    'sign',
    'verify',
  ])
  const privateKey = pem('PRIVATE KEY', await crypto.subtle.exportKey('pkcs8', keys.privateKey))
  const check = async (token: string) => {
    const [header, payload, signature] = token.split('.')
    assert.ok(
      await crypto.subtle.verify(
        { name: 'ECDSA', hash: 'SHA-256' },
        keys.publicKey,
        fromBase64url(signature) as Uint8Array<ArrayBuffer>,
        new TextEncoder().encode(`${header}.${payload}`),
      ),
    )
    return {
      header: JSON.parse(new TextDecoder().decode(fromBase64url(header))) as Record<
        string,
        unknown
      >,
      payload: readJwsPayload(token),
    }
  }
  const api = await check(
    await createAppStoreTokenSource({
      issuerId: '57246542-96fe-1a63-e053-0824d011072a',
      keyId: 'ABCDEFGHIJ',
      bundleId: 'com.example.app',
      privateKey,
    })(),
  )
  assert.deepEqual(api.header, { alg: 'ES256', kid: 'ABCDEFGHIJ', typ: 'JWT' })
  assert.equal(api.payload?.aud, 'appstoreconnect-v1')
  assert.equal(api.payload?.bid, 'com.example.app')
  assert.ok(Number(api.payload?.exp) - Number(api.payload?.iat) <= 3600)
  const apns = await check(
    await createApnsTokenSource({ teamId: 'TEAM123456', keyId: 'KEY1234567', privateKey })(),
  )
  assert.deepEqual(apns.header, { alg: 'ES256', kid: 'KEY1234567' })
  assert.equal(apns.payload?.iss, 'TEAM123456')
})

// --- Notifications -------------------------------------------------------------------------------

function notify(source: string, body: unknown, secret = SECRET) {
  return new Request(
    `https://project.example/functions/v1/shop?notify=${source}&secret=${secret}`,
    {
      method: 'POST',
      body: JSON.stringify(body),
    },
  )
}

test('notifications need the secret, and are never trusted: the store is asked again', async () => {
  assert.equal(sameSecret(SECRET, SECRET), true)
  assert.equal(sameSecret('x' + SECRET.slice(1), SECRET), false)
  assert.equal(sameSecret('', ''), false)

  const who = await player()
  await db.owner(
    `update shop_items set google_product_id = 'premium.monthly', apple_product_id = 'premium.monthly' where id = 'premium_monthly'`,
  )
  const token = 'renewal-token-' + 'b'.repeat(30)
  const tokenHash = await sha256Hex(token)
  await db.asService(
    `select shop_record_purchase($1, 'premium_monthly', 'google', 'GPA.9', $2, 'sandbox', 'active', now(), now() + interval '2 days', true)`,
    [who.id, tokenHash],
  )
  let asked: { productId: string; token?: string; transactionId?: string }[] = []
  let answerStatus: VerifiedPurchase['status'] = 'expired'
  const verifier: StoreVerifier = {
    // eslint-disable-next-line @typescript-eslint/require-await
    async verify(claim) {
      asked.push({
        productId: claim.productId,
        token: claim.token,
        transactionId: claim.transactionId,
      })
      return {
        storePurchaseId: 'GPA.9',
        environment: 'sandbox',
        status: answerStatus,
        purchasedAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() - 1000).toISOString(),
        autoRenews: false,
        accountToken: null,
        tokenHash,
      }
    },
  }
  const handle = createShopHandler({
    config: config({
      google: {
        packageName: 'com.example.app',
        serviceAccount: {
          client_email: 'a@b',
          private_key: 'PRIVATE KEY',
          token_uri: 'https://oauth2.googleapis.com/token',
        },
      },
      apple: { bundleId: 'com.example.app', issuerId: 'i', keyId: 'k', privateKey: 'p' },
    }),
    store,
    verifiers: { google: verifier, apple: verifier },
  })
  const google = (event: object) => ({
    message: {
      data: Buffer.from(JSON.stringify({ packageName: 'com.example.app', ...event })).toString(
        'base64',
      ),
    },
  })
  await db.setSwitch('shop')
  try {
    assert.equal(await owns(who.id, 'card_back_noir'), true)
    // Without the secret, or with the wrong one, nothing happens.
    assert.equal((await handle(notify('google', google({}), 'wrong'))).status, 401)
    const unset = createShopHandler({
      config: config({ notificationSecret: '' }),
      store,
      verifiers: {},
    })
    assert.equal((await unset(notify('google', google({})))).status, 503)
    assert.deepEqual(asked, [])

    // Google says the subscription changed: the server asks Google, which says it expired.
    const response = await handle(
      notify(
        'google',
        google({
          subscriptionNotification: { purchaseToken: token, subscriptionId: 'premium.monthly' },
        }),
      ),
    )
    assert.equal(response.status, 200)
    assert.deepEqual(asked, [{ productId: 'premium.monthly', token, transactionId: undefined }])
    assert.equal(await owns(who.id, 'card_back_noir'), false)

    // Another app's notification is ignored.
    asked = []
    assert.deepEqual(
      await handle(
        notify('google', {
          message: { data: Buffer.from('{"packageName":"com.other"}').toString('base64') },
        }),
      ).then(answer),
      { status: 200, body: { ignored: true } },
    )
    assert.deepEqual(asked, [])

    // A refund (voided purchase) is recorded by the token's hash.
    answerStatus = 'active'
    await handle(
      notify(
        'google',
        google({
          subscriptionNotification: { purchaseToken: token, subscriptionId: 'premium.monthly' },
        }),
      ),
    )
    await handle(
      notify(
        'google',
        google({ voidedPurchaseNotification: { purchaseToken: token, orderId: 'GPA.9..1' } }),
      ),
    )
    const [row] = await db.owner<{ status: string }>(
      `select status from private.purchases where store_purchase_id = 'GPA.9'`,
    )
    assert.equal(row.status, 'refunded')

    // Apple's notification names the transaction; the server asks Apple about it.
    asked = []
    const apple = await handle(
      notify('apple', {
        signedPayload: jws({
          notificationType: 'DID_RENEW',
          data: {
            bundleId: 'com.example.app',
            signedTransactionInfo: jws({
              transactionId: '4000000001',
              productId: 'premium.monthly',
            }),
          },
        }),
      }),
    )
    assert.equal(apple.status, 200)
    assert.deepEqual(asked, [
      { productId: 'premium.monthly', token: undefined, transactionId: '4000000001' },
    ])

    // The store being down: the store sends it again later.
    const down = createShopHandler({
      config: config({
        google: {
          packageName: 'com.example.app',
          serviceAccount: {
            client_email: 'a@b',
            private_key: 'PRIVATE KEY',
            token_uri: 'https://oauth2.googleapis.com/token',
          },
        },
      }),
      store,
      verifiers: {
        google: {
          verify() {
            return Promise.reject(new StoreUnavailable())
          },
        },
      },
    })
    assert.equal(
      (
        await down(
          notify(
            'google',
            google({
              subscriptionNotification: { purchaseToken: token, subscriptionId: 'premium.monthly' },
            }),
          ),
        )
      ).status,
      503,
    )
  } finally {
    await db.setSwitch('shop', false)
    await db.owner(
      `update shop_items set google_product_id = null, apple_product_id = null where id = 'premium_monthly'`,
    )
  }
})
