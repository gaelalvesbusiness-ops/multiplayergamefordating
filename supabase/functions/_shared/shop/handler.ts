// The shop's Edge Function, apart from Deno and Supabase (../../shop/index.ts connects them).
//
// Two kinds of request:
//
// 1. From the app, after the store's purchase sheet: { store, productId, token | transactionId }
//    with the player's session. The purchase is checked with the store itself, tied to the
//    account that made it, recorded, and acknowledged to Google. The answer says whether the
//    player now owns the item. "Restore purchases" sends each of the store's purchases this way.
//
// 2. From the stores, when something changes (a renewal, an expiry, a refund): Google's real-time
//    developer notifications (?notify=google) and Apple's App Store Server Notifications
//    (?notify=apple), each with the secret in the address. What a notification says is never
//    trusted by itself: it only says which purchase to ask the store about again.
//
// Nothing personal is logged: no tokens, e-mails or purchase ids.

import { readJwsPayload, sameSecret, sha256Hex } from '../crypto/jwt.ts'
import { appleAccountToken, googleAccountToken } from './account.ts'
import type { ShopConfig } from './config.ts'
import {
  StoreUnavailable,
  type PurchaseStatus,
  type StoreName,
  type StoreVerifier,
  type VerifiedPurchase,
} from './stores.ts'

export interface ShopItem {
  id: string
  kind: 'subscription' | 'card_design' | 'avatar_pack' | 'theme_pack'
  /** How many days a subscription bought in the test store lasts. */
  testPeriodDays: number | null
}

export interface RecordedPurchase {
  playerId: string
  itemId: string
  store: StoreName
  purchase: VerifiedPurchase
}

export interface PurchaseChange {
  store: StoreName
  storePurchaseId: string | null
  tokenHash: string | null
  status: PurchaseStatus
  expiresAt: string | null
  autoRenews: boolean | null
}

/** The database, through the secret key. */
export interface ShopStore {
  playerFor(token: string): Promise<{ id: string; email: string | null } | null>
  settings(): Promise<{ shopOn: boolean; testStore: boolean }>
  /** The item a store's product id is for; for the test store, the item's own id. */
  itemFor(store: StoreName, productId: string): Promise<ShopItem | null>
  record(purchase: RecordedPurchase): Promise<'recorded' | 'updated' | 'other_account'>
  update(change: PurchaseChange): Promise<boolean>
}

export interface ShopHandlerOptions {
  config: ShopConfig
  store: ShopStore
  verifiers: Partial<Record<StoreName, StoreVerifier>>
  log?: (event: string, details: Record<string, string | number | boolean>) => void
}

const MAX_BODY_BYTES = 64 * 1024
const PRODUCT_ID = /^[A-Za-z0-9][A-Za-z0-9._]{0,98}[A-Za-z0-9]$/

interface Claim {
  store: StoreName
  productId: string
  token?: string
  transactionId?: string
}

function parseClaim(body: unknown): Claim | null {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null
  const value = body as Record<string, unknown>
  if (value.store !== 'google' && value.store !== 'apple' && value.store !== 'test') return null
  if (typeof value.productId !== 'string' || !PRODUCT_ID.test(value.productId)) return null
  const token = typeof value.token === 'string' ? value.token : undefined
  const transactionId = typeof value.transactionId === 'string' ? value.transactionId : undefined
  if (value.store === 'apple' ? !transactionId : !token) return null
  if (token && token.length > 1000) return null
  if (transactionId && !/^\d{1,30}$/.test(transactionId)) return null
  return { store: value.store, productId: value.productId, token, transactionId }
}

const resultOf = (status: PurchaseStatus) =>
  status === 'active' ? 'owned' : status === 'pending' ? 'pending' : 'not_owned'

export function createShopHandler({
  config,
  store,
  verifiers,
  log = () => {},
}: ShopHandlerOptions) {
  const originAllowed = (origin: string | null) =>
    origin === null || config.allowedOrigins.includes(origin)

  function headersFor(request: Request): Record<string, string> {
    const origin = request.headers.get('origin')
    const headers: Record<string, string> = {
      Vary: 'Origin',
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    }
    if (origin !== null && config.allowedOrigins.includes(origin)) {
      headers['Access-Control-Allow-Origin'] = origin
      headers['Access-Control-Allow-Headers'] = 'authorization, x-client-info, apikey, content-type'
      headers['Access-Control-Allow-Methods'] = 'POST, OPTIONS'
    }
    return headers
  }

  async function readJson(request: Request): Promise<unknown> {
    const raw = await request.text()
    if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) return undefined
    try {
      return JSON.parse(raw) as unknown
    } catch {
      return undefined
    }
  }

  /** Asks the store again about a purchase a notification named, and updates it. */
  async function refresh(
    storeName: StoreName,
    productId: string,
    ids: { token?: string; transactionId?: string },
  ): Promise<void> {
    const item = await store.itemFor(storeName, productId)
    const verifier = verifiers[storeName]
    if (!item || !verifier) return
    const verified = await verifier.verify({
      store: storeName,
      productId,
      subscription: item.kind === 'subscription',
      periodDays: item.testPeriodDays,
      ...ids,
    })
    if (!verified) return
    await store.update({
      store: storeName,
      storePurchaseId: verified.storePurchaseId,
      tokenHash: verified.tokenHash,
      status: verified.status,
      expiresAt: verified.expiresAt,
      autoRenews: verified.autoRenews,
    })
  }

  async function notification(request: Request, source: string): Promise<Response> {
    const reply = (status: number, body: object = {}) =>
      new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json' },
      })
    const secret = new URL(request.url).searchParams.get('secret') ?? ''
    if (!config.notificationSecret) return reply(503, { error: 'shop_not_configured' })
    if (!sameSecret(secret, config.notificationSecret)) {
      log('notification_refused', { source })
      return reply(401, { error: 'not_allowed' })
    }
    const body = (await readJson(request)) as Record<string, unknown> | undefined
    if (!body) return reply(400, { error: 'invalid_request' })

    try {
      if (source === 'google' && config.google) {
        const data = (body.message as { data?: unknown } | undefined)?.data
        if (typeof data !== 'string') return reply(400, { error: 'invalid_request' })
        let event: Record<string, unknown>
        try {
          event = JSON.parse(atob(data)) as Record<string, unknown>
        } catch {
          return reply(400, { error: 'invalid_request' })
        }
        if (event.packageName !== config.google.packageName) return reply(200, { ignored: true })
        const subscription = event.subscriptionNotification as
          { purchaseToken?: string; subscriptionId?: string } | undefined
        const oneTime = event.oneTimeProductNotification as
          { purchaseToken?: string; sku?: string } | undefined
        const voided = event.voidedPurchaseNotification as
          { purchaseToken?: string; orderId?: string } | undefined
        if (subscription?.purchaseToken && subscription.subscriptionId) {
          await refresh('google', subscription.subscriptionId, {
            token: subscription.purchaseToken,
          })
        } else if (oneTime?.purchaseToken && oneTime.sku) {
          await refresh('google', oneTime.sku, { token: oneTime.purchaseToken })
        } else if (voided?.purchaseToken) {
          await store.update({
            store: 'google',
            storePurchaseId: voided.orderId?.replace(/\.\.\d+$/, '') ?? null,
            tokenHash: await sha256Hex(voided.purchaseToken),
            status: 'refunded',
            expiresAt: null,
            autoRenews: false,
          })
        }
        log('notification_handled', { source })
        return reply(200, { ok: true })
      }

      if (source === 'apple' && config.apple) {
        const payload =
          typeof body.signedPayload === 'string' ? readJwsPayload(body.signedPayload) : null
        const data = payload?.data as
          { bundleId?: string; signedTransactionInfo?: string } | undefined
        if (!data) return reply(400, { error: 'invalid_request' })
        if (data.bundleId !== config.apple.bundleId) return reply(200, { ignored: true })
        const transaction = data.signedTransactionInfo
          ? readJwsPayload(data.signedTransactionInfo)
          : null
        if (
          transaction &&
          typeof transaction.transactionId === 'string' &&
          typeof transaction.productId === 'string'
        ) {
          await refresh('apple', transaction.productId, {
            transactionId: transaction.transactionId,
          })
        }
        log('notification_handled', { source })
        return reply(200, { ok: true })
      }
    } catch (error) {
      // The stores send it again when the answer isn't a success.
      log('notification_failed', { source, store_down: error instanceof StoreUnavailable })
      return reply(error instanceof StoreUnavailable ? 503 : 500, { error: 'try_again' })
    }
    return reply(503, { error: 'shop_not_configured' })
  }

  return async function handle(request: Request): Promise<Response> {
    const source = new URL(request.url).searchParams.get('notify')
    if (source !== null) {
      if (request.method !== 'POST') return new Response(null, { status: 405 })
      return notification(request, source)
    }

    const headers = headersFor(request)
    const reply = (status: number, body: object) =>
      new Response(JSON.stringify(body), { status, headers })
    const originOk = originAllowed(request.headers.get('origin'))
    if (request.method === 'OPTIONS')
      return new Response(null, { status: originOk ? 204 : 403, headers })
    if (request.method !== 'POST') return reply(405, { error: 'invalid_request' })
    if (!originOk) {
      log('origin_refused', {})
      return reply(403, { error: 'invalid_request' })
    }

    const token = /^Bearer\s+(\S+)$/i.exec(request.headers.get('authorization') ?? '')?.[1]
    if (!token) return reply(401, { error: 'not_logged_in' })
    const claim = parseClaim(await readJson(request))
    if (!claim) return reply(400, { error: 'invalid_request' })

    let player: { id: string; email: string | null } | null
    try {
      player = await store.playerFor(token)
    } catch {
      return reply(503, { error: 'shop_unavailable' })
    }
    if (!player) return reply(401, { error: 'not_logged_in' })

    if (config.problems.length > 0) {
      log('not_configured', { problems: config.problems.length })
      return reply(503, { error: 'shop_not_configured' })
    }

    let settings: { shopOn: boolean; testStore: boolean }
    try {
      settings = await store.settings()
    } catch {
      return reply(503, { error: 'shop_unavailable' })
    }
    if (!settings.shopOn) return reply(403, { error: 'shop_unavailable' })

    // The test store: only when the owner allowed it in both places, and only for made-up test
    // accounts, never a real player.
    if (claim.store === 'test') {
      const synthetic = (player.email ?? '').toLowerCase().endsWith(config.testAccountSuffix)
      if (!config.testStore || !settings.testStore || !config.testAccountSuffix || !synthetic) {
        log('test_store_refused', {})
        return reply(403, { error: 'test_store_refused' })
      }
    }

    const verifier = verifiers[claim.store]
    if (!verifier) return reply(503, { error: 'shop_not_configured' })

    try {
      const item = await store.itemFor(claim.store, claim.productId)
      if (!item) return reply(404, { error: 'unknown_product' })

      const verified = await verifier.verify({
        store: claim.store,
        productId: claim.productId,
        subscription: item.kind === 'subscription',
        periodDays: item.testPeriodDays,
        token: claim.token,
        transactionId: claim.transactionId,
      })
      if (!verified) {
        log('purchase_not_valid', { store: claim.store })
        return reply(422, { error: 'purchase_not_valid' })
      }

      // The store kept the account the app tied the purchase to: it must be this one.
      if (verified.accountToken !== null) {
        const expected =
          claim.store === 'apple'
            ? await appleAccountToken(player.id)
            : await googleAccountToken(player.id)
        if (verified.accountToken.toLowerCase() !== expected) {
          log('purchase_other_account', { store: claim.store })
          return reply(409, { error: 'purchase_belongs_to_another_account' })
        }
      }

      const outcome = await store.record({
        playerId: player.id,
        itemId: item.id,
        store: claim.store,
        purchase: verified,
      })
      if (outcome === 'other_account') {
        log('purchase_other_account', { store: claim.store })
        return reply(409, { error: 'purchase_belongs_to_another_account' })
      }

      if (verified.acknowledge) {
        try {
          await verified.acknowledge()
        } catch {
          // Restoring purchases sends it again, and tries again.
          log('acknowledge_failed', { store: claim.store })
        }
      }
      log('purchase_checked', { store: claim.store, outcome, status: verified.status })
      return reply(200, {
        result: resultOf(verified.status),
        item: item.id,
        until: verified.expiresAt,
      })
    } catch (error) {
      log('store_failed', { store: claim.store, store_down: error instanceof StoreUnavailable })
      return reply(503, { error: 'store_unavailable' })
    }
  }
}
