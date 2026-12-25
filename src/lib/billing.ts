import { Capacitor } from '@capacitor/core'
import type { Transaction } from '@capgo/native-purchases'
import type { Failure, Result } from '@/services/failures'
import {
  claimPurchase,
  failureFor,
  type ClaimResult,
  type PurchaseClaim,
  type ShopItem,
} from '@/services/shop'
import { isNativeApp } from './platform'
import { appleAccountToken, googleAccountToken } from './shopAccount'

/**
 * Where this build buys from:
 *
 * - `test`: the shop's test store, with no money, in test builds only (__TEST_PURCHASES__, see
 *   lib/nativeBuild.ts). The store build never has it.
 * - `google`, `apple`: Google Play Billing in the Android app, StoreKit 2 in the iOS app, through
 *   the @capgo/native-purchases plugin.
 * - null: a website build, which offers nothing to buy. Purchases are made in the apps.
 *
 * The app only starts a purchase. The shop's server function checks every one with its store,
 * and is what records it (services/shop.ts).
 */
export type Checkout = 'test' | 'google' | 'apple'

export const checkout: Checkout | null = __TEST_PURCHASES__
  ? 'test'
  : !isNativeApp
    ? null
    : Capacitor.getPlatform() === 'ios'
      ? 'apple'
      : 'google'

const plugin = () => import('@capgo/native-purchases')

/** The item's product in this build's store, or null if it isn't sold there yet. */
export function productIdFor(item: ShopItem, where = checkout): string | null {
  if (where === 'test') return item.id
  if (where === 'google') {
    // A Google subscription is bought through its base plan.
    if (item.kind === 'subscription' && !item.googleBasePlanId) return null
    return item.googleProductId
  }
  if (where === 'apple') return item.appleProductId
  return null
}

/**
 * The store's price for each item it sells, in the player's currency, as the store writes it.
 * The test store has none: its purchases are free. Items the store doesn't know are left out.
 */
export async function loadPrices(items: ShopItem[]): Promise<Map<string, string>> {
  const prices = new Map<string, string>()
  if (checkout !== 'google' && checkout !== 'apple') return prices
  const { NativePurchases, PURCHASE_TYPE } = await plugin()
  for (const subscriptions of [true, false]) {
    const wanted = items.filter((item) => (item.kind === 'subscription') === subscriptions)
    const ids = new Map<string, string>()
    for (const item of wanted) {
      const id = productIdFor(item)
      if (id) ids.set(id, item.id)
    }
    if (ids.size === 0) continue
    try {
      const { products } = await NativePurchases.getProducts({
        productIdentifiers: [...ids.keys()],
        productType: subscriptions ? PURCHASE_TYPE.SUBS : PURCHASE_TYPE.INAPP,
      })
      for (const product of products) {
        // Google lists a subscription once per offer: its base plan's id is in `identifier`.
        const itemId =
          ids.get(product.identifier) ??
          wanted.find((item) => item.googleBasePlanId === product.identifier)?.id
        if (itemId && !prices.has(itemId)) prices.set(itemId, product.priceString)
      }
    } catch {
      // Without prices the shop still shows what the player owns; buying waits for them.
    }
  }
  return prices
}

/**
 * Buys `item` for the logged-in player `playerId`, and has the server record it. The store's
 * own sheet asks the player to confirm and pay; the test store's purchases ask nothing and cost
 * nothing, so the page asks first.
 */
export async function buy(item: ShopItem, playerId: string): Promise<Result<ClaimResult>> {
  const productId = productIdFor(item)
  if (!checkout || !productId) return { data: null, failure: failureFor('unknown_product') }
  if (checkout === 'test') {
    return claimPurchase({ store: 'test', productId, token: `test-${crypto.randomUUID()}` })
  }

  const { NativePurchases, PURCHASE_TYPE } = await plugin()
  const subscription = item.kind === 'subscription'
  let transaction: Transaction
  try {
    const supported = await NativePurchases.isBillingSupported()
    if (!supported.isBillingSupported) {
      return { data: null, failure: failureFor('billing_unavailable') }
    }
    transaction = await NativePurchases.purchaseProduct({
      productIdentifier: productId,
      productType: subscription ? PURCHASE_TYPE.SUBS : PURCHASE_TYPE.INAPP,
      ...(checkout === 'google' && subscription && item.googleBasePlanId
        ? { planIdentifier: item.googleBasePlanId }
        : {}),
      // Ties the purchase to this account: the server refuses it for any other.
      appAccountToken:
        checkout === 'apple'
          ? await appleAccountToken(playerId)
          : await googleAccountToken(playerId),
      // Finished or acknowledged only once the server has recorded it. Google refunds a purchase
      // that's never acknowledged, so a player isn't charged for something they didn't get.
      autoAcknowledgePurchases: false,
    })
  } catch (error) {
    return { data: null, failure: storeFailure(error) }
  }
  return send(transaction, productId)
}

/**
 * Sends the store's purchases on this device to the server again: after a reinstall, on a new
 * phone, or if the app closed before a purchase was recorded. Only this account's: the store
 * filters by the account token, and the server refuses any other. Answers how many it found.
 */
export async function restorePurchases(
  items: ShopItem[],
  playerId: string,
): Promise<Result<number>> {
  if (checkout !== 'google' && checkout !== 'apple') return { data: 0, failure: null }
  const { NativePurchases } = await plugin()
  const products = new Map<string, ShopItem>()
  for (const item of items) {
    const id = productIdFor(item)
    if (id) products.set(id, item)
  }
  let purchases: Transaction[]
  try {
    if (checkout === 'apple') await NativePurchases.restorePurchases()
    purchases = (
      await NativePurchases.getPurchases({
        appAccountToken:
          checkout === 'apple'
            ? await appleAccountToken(playerId)
            : await googleAccountToken(playerId),
      })
    ).purchases
  } catch (error) {
    return { data: null, failure: storeFailure(error) }
  }
  let found = 0
  let failure: Failure | null = null
  for (const transaction of purchases) {
    const item = products.get(transaction.productIdentifier)
    if (!item) continue
    const sent = await send(transaction, transaction.productIdentifier)
    if (sent.failure) failure ??= sent.failure
    else found++
  }
  return failure && found === 0 ? { data: null, failure } : { data: found, failure: null }
}

/** Opens the store's page where the player manages or cancels their subscriptions. */
export async function manageSubscriptions(): Promise<Failure | null> {
  if (checkout !== 'google' && checkout !== 'apple') return null
  try {
    const { NativePurchases } = await plugin()
    await NativePurchases.manageSubscriptions()
    return null
  } catch (error) {
    return storeFailure(error)
  }
}

/** Has the server record a store's transaction, then finishes it in the store. */
async function send(transaction: Transaction, productId: string): Promise<Result<ClaimResult>> {
  const claim: PurchaseClaim =
    checkout === 'apple'
      ? { store: 'apple', productId, transactionId: transaction.transactionId }
      : {
          store: 'google',
          productId,
          token: transaction.purchaseToken ?? transaction.transactionId,
        }
  const answer = await claimPurchase(claim)
  if (answer.data && answer.data.result !== 'pending') {
    // Recorded, or over: either way the store may let go of it. Google purchases are
    // acknowledged by the server itself, once recorded; finishing again does no harm.
    try {
      const { NativePurchases } = await plugin()
      await NativePurchases.finishTransaction({ transactionId: transaction.transactionId })
    } catch {
      // The store gives it again next time; the server records it once.
    }
  }
  return answer
}

/** What a store's refusal means for the player. */
function storeFailure(error: unknown): Failure {
  const code = (error as { code?: unknown } | null)?.code
  const message = error instanceof Error ? error.message : ''
  if (code === 'USER_CANCELED' || /user cancel/i.test(message)) {
    return failureFor('purchase_cancelled')
  }
  if (code === 'PURCHASE_PENDING' || /pending/i.test(message)) {
    return failureFor('purchase_pending')
  }
  if (code === 'BILLING_UNAVAILABLE' || code === 'FEATURE_NOT_SUPPORTED') {
    return failureFor('billing_unavailable')
  }
  if (code === 'ITEM_UNAVAILABLE' || code === 'PRODUCT_NOT_FOUND') {
    return failureFor('unknown_product')
  }
  return failureFor('store_unavailable')
}
