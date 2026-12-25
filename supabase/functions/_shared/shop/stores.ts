// Checking a purchase with the store that sold it: Google Play, the App Store, or the test store.
// The answer always comes from the store's own servers, never from what the app says: the app
// only says which purchase to ask about.

import type { AppStoreKey } from '../apple/auth.ts'
import { readJwsPayload, sha256Hex } from '../crypto/jwt.ts'
import type { Fetch } from '../google/auth.ts'

export type StoreName = 'google' | 'apple' | 'test'
export type PurchaseStatus = 'active' | 'pending' | 'expired' | 'refunded' | 'revoked'

/** What the app asks the server to check. */
export interface PurchaseClaim {
  store: StoreName
  /** The store's product id (the item's id for the test store). */
  productId: string
  subscription: boolean
  /** Google's purchase token, or the test store's. */
  token?: string
  /** Apple's transaction id. */
  transactionId?: string
  /** The test store only: how many days a test subscription lasts (the item's test_period). */
  periodDays?: number | null
}

/** What the store confirmed. */
export interface VerifiedPurchase {
  storePurchaseId: string
  environment: 'production' | 'sandbox' | 'test'
  status: PurchaseStatus
  purchasedAt: string
  expiresAt: string | null
  autoRenews: boolean | null
  /** The account the app tied the purchase to when it was made, if the store kept one. */
  accountToken: string | null
  /** SHA-256 of Google's token, to find the purchase again from a notification. */
  tokenHash: string | null
  /** For Google: tells the store the purchase was delivered, or it refunds it after 3 days. */
  acknowledge?: () => Promise<void>
}

/** The store couldn't be reached or answered with an error: try again later. */
export class StoreUnavailable extends Error {
  constructor(message = 'store_unavailable') {
    super(message)
    this.name = 'StoreUnavailable'
  }
}

export interface StoreVerifier {
  /** The purchase as the store sees it, or null if the store doesn't know it. */
  verify(claim: PurchaseClaim): Promise<VerifiedPurchase | null>
}

const iso = (milliseconds: unknown): string | null => {
  const value = typeof milliseconds === 'string' ? Number(milliseconds) : milliseconds
  return typeof value === 'number' && Number.isFinite(value) && value > 0
    ? new Date(value).toISOString()
    : null
}

// --- Google Play -------------------------------------------------------------------------------

const PLAY = 'https://androidpublisher.googleapis.com/androidpublisher/v3/applications'

interface PlayProduct {
  purchaseTimeMillis?: string
  purchaseState?: number
  acknowledgementState?: number
  orderId?: string
  purchaseType?: number
  obfuscatedExternalAccountId?: string
}

interface PlaySubscription {
  startTime?: string
  subscriptionState?: string
  latestOrderId?: string
  acknowledgementState?: string
  externalAccountIdentifiers?: { obfuscatedExternalAccountId?: string }
  testPurchase?: object
  lineItems?: {
    productId?: string
    expiryTime?: string
    autoRenewingPlan?: { autoRenewEnabled?: boolean }
  }[]
}

export function createGoogleVerifier({
  packageName,
  accessToken,
  fetchFn = fetch,
  now = Date.now,
}: {
  packageName: string
  accessToken: () => Promise<string>
  fetchFn?: Fetch
  now?: () => number
}): StoreVerifier {
  const base = `${PLAY}/${encodeURIComponent(packageName)}/purchases`

  async function call<T>(url: string, method = 'GET'): Promise<T | null> {
    let response: Response
    try {
      response = await fetchFn(url, {
        method,
        headers: {
          Authorization: `Bearer ${await accessToken()}`,
          ...(method === 'POST' ? { 'Content-Type': 'application/json' } : {}),
        },
        body: method === 'POST' ? '{}' : undefined,
      })
    } catch {
      throw new StoreUnavailable()
    }
    // Google answers 400 or 404 for a token it doesn't know, or that isn't this app's.
    if (response.status === 400 || response.status === 404 || response.status === 410) return null
    if (!response.ok) throw new StoreUnavailable(`google_${response.status}`)
    return method === 'POST' ? ({} as T) : ((await response.json()) as T)
  }

  return {
    async verify(claim) {
      const token = claim.token
      if (!token || !/^[A-Za-z0-9._:-]{10,1000}$/.test(token)) return null
      const tokenHash = await sha256Hex(token)
      const product = encodeURIComponent(claim.productId)
      const encodedToken = encodeURIComponent(token)

      if (!claim.subscription) {
        const found = await call<PlayProduct>(`${base}/products/${product}/tokens/${encodedToken}`)
        if (!found) return null
        const status: PurchaseStatus =
          found.purchaseState === 0 ? 'active' : found.purchaseState === 2 ? 'pending' : 'revoked'
        return {
          storePurchaseId: found.orderId ?? `token:${tokenHash}`,
          environment: found.purchaseType === 0 ? 'sandbox' : 'production',
          status,
          purchasedAt: iso(found.purchaseTimeMillis) ?? new Date(now()).toISOString(),
          expiresAt: null,
          autoRenews: null,
          accountToken: found.obfuscatedExternalAccountId ?? null,
          tokenHash,
          acknowledge:
            status === 'active' && found.acknowledgementState === 0
              ? async () => {
                  await call(
                    `${base}/products/${product}/tokens/${encodedToken}:acknowledge`,
                    'POST',
                  )
                }
              : undefined,
        }
      }

      const found = await call<PlaySubscription>(`${base}/subscriptionsv2/tokens/${encodedToken}`)
      if (!found) return null
      const line = found.lineItems?.find((each) => each.productId === claim.productId)
      // A token for another product is not the purchase the app said.
      if (!line) return null
      const expiresAt = line.expiryTime ? new Date(line.expiryTime).toISOString() : null
      const state = found.subscriptionState ?? ''
      const stillPaid = expiresAt !== null && Date.parse(expiresAt) > now()
      const status: PurchaseStatus =
        state === 'SUBSCRIPTION_STATE_PENDING'
          ? 'pending'
          : (state === 'SUBSCRIPTION_STATE_ACTIVE' ||
                state === 'SUBSCRIPTION_STATE_IN_GRACE_PERIOD' ||
                state === 'SUBSCRIPTION_STATE_CANCELED') &&
              stillPaid
            ? 'active'
            : 'expired'
      // Renewals add "..0", "..1" to the first order's id: the purchase is the first order.
      const orderId = found.latestOrderId?.replace(/\.\.\d+$/, '')
      return {
        storePurchaseId: orderId ?? `token:${tokenHash}`,
        environment: found.testPurchase ? 'sandbox' : 'production',
        status,
        purchasedAt: found.startTime
          ? new Date(found.startTime).toISOString()
          : new Date(now()).toISOString(),
        expiresAt,
        autoRenews: line.autoRenewingPlan?.autoRenewEnabled ?? false,
        accountToken: found.externalAccountIdentifiers?.obfuscatedExternalAccountId ?? null,
        tokenHash,
        acknowledge:
          status === 'active' && found.acknowledgementState === 'ACKNOWLEDGEMENT_STATE_PENDING'
            ? async () => {
                await call(
                  `${base}/subscriptions/${product}/tokens/${encodedToken}:acknowledge`,
                  'POST',
                )
              }
            : undefined,
      }
    },
  }
}

// --- The App Store ------------------------------------------------------------------------------

const APP_STORE = {
  production: 'https://api.storekit.itunes.apple.com',
  sandbox: 'https://api.storekit-sandbox.itunes.apple.com',
}

interface AppleTransaction {
  transactionId?: string
  originalTransactionId?: string
  bundleId?: string
  productId?: string
  purchaseDate?: number
  originalPurchaseDate?: number
  expiresDate?: number
  revocationDate?: number
  revocationReason?: number
  environment?: string
  appAccountToken?: string
}

export function createAppleVerifier({
  key,
  token,
  fetchFn = fetch,
  now = Date.now,
}: {
  key: Pick<AppStoreKey, 'bundleId'>
  token: () => Promise<string>
  fetchFn?: Fetch
  now?: () => number
}): StoreVerifier {
  /** Asks production first, then the sandbox (TestFlight and testers' purchases live there). */
  async function get(path: string): Promise<{ body: Record<string, unknown> } | null> {
    for (const environment of ['production', 'sandbox'] as const) {
      let response: Response
      try {
        response = await fetchFn(`${APP_STORE[environment]}${path}`, {
          headers: { Authorization: `Bearer ${await token()}` },
        })
      } catch {
        throw new StoreUnavailable()
      }
      if (response.status === 404) continue
      if (response.status === 400) return null
      if (!response.ok) throw new StoreUnavailable(`apple_${response.status}`)
      return { body: (await response.json()) as Record<string, unknown> }
    }
    return null
  }

  return {
    async verify(claim) {
      const id = claim.transactionId
      if (!id || !/^\d{1,30}$/.test(id)) return null
      const found = await get(`/inApps/v1/transactions/${id}`)
      const signed = found?.body.signedTransactionInfo
      if (typeof signed !== 'string') return null
      const transaction = readJwsPayload(signed) as AppleTransaction | null
      if (
        !transaction ||
        transaction.bundleId !== key.bundleId ||
        transaction.productId !== claim.productId
      ) {
        return null
      }
      const original = transaction.originalTransactionId ?? transaction.transactionId
      if (!original) return null
      let latest = transaction
      let autoRenews: boolean | null = null
      let subscriptionStatus: number | null = null

      if (claim.subscription) {
        // The transaction asked about may be an old renewal: the status endpoint has the latest.
        const status = await get(`/inApps/v1/subscriptions/${original}`)
        const groups = (status?.body.data ?? []) as {
          lastTransactions?: {
            originalTransactionId?: string
            status?: number
            signedTransactionInfo?: string
            signedRenewalInfo?: string
          }[]
        }[]
        const last = groups
          .flatMap((group) => group.lastTransactions ?? [])
          .find((each) => each.originalTransactionId === original)
        if (last?.signedTransactionInfo) {
          const newer = readJwsPayload(last.signedTransactionInfo) as AppleTransaction | null
          if (newer && newer.bundleId === key.bundleId) latest = newer
          subscriptionStatus = typeof last.status === 'number' ? last.status : null
          const renewal = last.signedRenewalInfo ? readJwsPayload(last.signedRenewalInfo) : null
          autoRenews = renewal ? renewal.autoRenewStatus === 1 : null
        }
      }

      const expiresAt = iso(latest.expiresDate)
      let status: PurchaseStatus
      if (latest.revocationDate) status = latest.revocationReason === 1 ? 'refunded' : 'revoked'
      else if (!claim.subscription) status = 'active'
      else if (subscriptionStatus === 5) status = 'revoked'
      else
        status =
          (subscriptionStatus === null || subscriptionStatus === 1 || subscriptionStatus === 4) &&
          expiresAt !== null &&
          Date.parse(expiresAt) > now()
            ? 'active'
            : 'expired'

      return {
        storePurchaseId: original,
        environment: latest.environment === 'Production' ? 'production' : 'sandbox',
        status,
        purchasedAt:
          iso(transaction.originalPurchaseDate ?? transaction.purchaseDate) ??
          new Date(now()).toISOString(),
        expiresAt: claim.subscription ? expiresAt : null,
        autoRenews: claim.subscription ? autoRenews : null,
        accountToken: latest.appAccountToken ?? transaction.appAccountToken ?? null,
        tokenHash: null,
      }
    },
  }
}

// --- The test store -----------------------------------------------------------------------------

/**
 * Made-up purchases, without money, for trying the shop before the client's stores exist. The
 * handler lets it answer only when the owner allowed it, and only for synthetic test accounts.
 */
export function createTestVerifier({ now = Date.now }: { now?: () => number } = {}): StoreVerifier {
  return {
    // eslint-disable-next-line @typescript-eslint/require-await
    async verify(claim) {
      if (!claim.token || !/^test-[0-9a-f-]{36}$/.test(claim.token)) return null
      const days = claim.subscription ? (claim.periodDays ?? null) : null
      if (claim.subscription && !days) return null
      return {
        storePurchaseId: claim.token,
        environment: 'test',
        status: 'active',
        purchasedAt: new Date(now()).toISOString(),
        expiresAt: days ? new Date(now() + days * 86_400_000).toISOString() : null,
        autoRenews: days ? true : null,
        accountToken: null,
        tokenHash: null,
      }
    },
  }
}
