import { FunctionsFetchError, FunctionsHttpError } from '@supabase/supabase-js'
import { hasMessage, translate } from '@/i18n/translate'
import type { Language } from '@/i18n/languages'
import { getSupabase } from '@/lib/supabase'
import { ACCOUNT_DELETED, doubtAccount, MAYBE_ACCOUNT_GONE, noticeAccountGone } from './accountGone'
import { themeLabel, toLabels, type ThemeLabel } from './experiences'
import {
  describeStatus,
  isMissingFromDatabase,
  toFailure,
  type Failure,
  type Result,
} from './failures'

/**
 * The shop: Premium, card designs, avatar packs and theme packs, bought in Google Play or the
 * App Store (or, in test builds only, the test store, with no money: lib/nativeBuild.ts).
 *
 * The app never decides what a player owns. After the store takes a purchase, the app sends it
 * to the Edge Function `shop` (supabase/functions), which asks the store itself, checks the
 * purchase was made for this account, and records it. What the player owns is then read from
 * the database. Everything here is off while the shop's switch is (features.ts).
 */

export type ShopItemKind = 'subscription' | 'card_design' | 'avatar_pack' | 'theme_pack'
export type PurchaseStore = 'google' | 'apple' | 'test'
export type PurchaseStatus = 'active' | 'pending' | 'expired' | 'refunded' | 'revoked'

const KINDS: ShopItemKind[] = ['subscription', 'card_design', 'avatar_pack', 'theme_pack']
const STORES: PurchaseStore[] = ['google', 'apple', 'test']
const STATUSES: PurchaseStatus[] = ['active', 'pending', 'expired', 'refunded', 'revoked']

export interface ShopItem {
  id: string
  kind: ShopItemKind
  labels: Partial<Record<Language, ThemeLabel>>
  /** The product in each store, or null where it isn't sold yet. */
  googleProductId: string | null
  googleBasePlanId: string | null
  appleProductId: string | null
  /** Premium subscribers have it while their subscription lasts. */
  includedInPremium: boolean
  onSale: boolean
  owned: boolean
  /** Until when, for something that ends: a subscription, or what Premium includes. */
  ownedUntil: string | null
  /** Owned only because Premium includes it. */
  fromPremium: boolean
}

export interface Purchase {
  itemId: string
  store: PurchaseStore
  status: PurchaseStatus
  purchasedAt: string
  expiresAt: string | null
  autoRenews: boolean | null
}

/** An item's name and description in the player's language, or another if it has none. */
export function itemLabel(item: ShopItem, language: Language): ThemeLabel {
  return themeLabel(item, language)
}

export async function getShop(): Promise<Result<ShopItem[]>> {
  const { data, error, status } = await getSupabase().rpc('get_shop')
  if (error) return { data: null, failure: shopFailure(error, status) }
  return {
    data: data.flatMap((row) => {
      const kind = KINDS.find((known) => known === row.kind)
      // A kind this app doesn't know is one it can't show.
      if (!kind) return []
      return [
        {
          id: row.item_id,
          kind,
          labels: toLabels(row.labels),
          googleProductId: row.google_product_id ?? null,
          googleBasePlanId: row.google_base_plan_id ?? null,
          appleProductId: row.apple_product_id ?? null,
          includedInPremium: row.included_in_premium,
          onSale: row.on_sale,
          owned: row.owned,
          ownedUntil: row.owned_until ?? null,
          fromPremium: row.from_premium,
        },
      ]
    }),
    failure: null,
  }
}

export async function getMyPurchases(): Promise<Result<Purchase[]>> {
  const { data, error, status } = await getSupabase().rpc('get_my_purchases')
  if (error && isMissingFromDatabase(error)) return { data: [], failure: null }
  if (error) return { data: null, failure: toFailure(error, status) }
  return {
    data: data.map((row) => ({
      itemId: row.item_id,
      store: STORES.find((known) => known === row.store) ?? 'test',
      status: STATUSES.find((known) => known === row.status) ?? 'revoked',
      purchasedAt: row.purchased_at,
      expiresAt: row.expires_at ?? null,
      autoRenews: row.auto_renews ?? null,
    })),
    failure: null,
  }
}

/** The card design the player chose and still owns, or null for the usual back. */
export async function getMyCardDesign(): Promise<Result<string | null>> {
  const { data, error, status } = await getSupabase().rpc('get_my_cosmetics').maybeSingle()
  // A database without the shop has no designs.
  if (error && isMissingFromDatabase(error)) return { data: null, failure: null }
  if (error) return { data: null, failure: toFailure(error, status) }
  return { data: data?.card_design ?? null, failure: null }
}

/** Chooses a card design the player owns, or the usual back with null. */
export async function setCardDesign(design: string | null): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('set_card_design', design ? { design } : {})
  return error ? toFailure(error, status) : null
}

/** What the app sends the shop's function after a store took a purchase. */
export interface PurchaseClaim {
  store: PurchaseStore
  /** The store's product id; the test store's is the item's id. */
  productId: string
  /** Google's purchase token, or the test store's. */
  token?: string
  /** Apple's transaction id. */
  transactionId?: string
}

export interface ClaimResult {
  /** owned: recorded, and the player owns it now. pending: paid later. not_owned: it ended. */
  result: 'owned' | 'pending' | 'not_owned'
  item: string
  until: string | null
}

const RESULTS: ClaimResult['result'][] = ['owned', 'pending', 'not_owned']

/** Has the shop's function check a purchase with its store, and record it for this account. */
export async function claimPurchase(
  claim: PurchaseClaim,
  signal?: AbortSignal,
): Promise<Result<ClaimResult>> {
  const answer = await getSupabase().functions.invoke<Partial<ClaimResult>>('shop', {
    body: claim,
    signal,
  })
  const data = answer.data
  const error: unknown = answer.error
  if (error) return { data: null, failure: await describeFunctionError(error) }
  const result = RESULTS.find((known) => known === data?.result)
  if (!data || !result || typeof data.item !== 'string') {
    return { data: null, failure: failureFor('store_unavailable') }
  }
  return {
    data: { result, item: data.item, until: typeof data.until === 'string' ? data.until : null },
    failure: null,
  }
}

/** A failure with one of the shop's codes, such as purchase_cancelled. */
export function failureFor(code: string, status = 500): Failure {
  if (code === ACCOUNT_DELETED) noticeAccountGone()
  else if (MAYBE_ACCOUNT_GONE.has(code)) doubtAccount()
  const key = `failures.codes.${code}`
  return hasMessage(key)
    ? { code, message: translate(key) }
    : { code: 'unknown', message: describeStatus(status) }
}

function shopFailure(error: Parameters<typeof toFailure>[0], status: number): Failure {
  // A database without the shop has it switched off.
  if (isMissingFromDatabase(error)) return failureFor('shop_unavailable')
  return toFailure(error, status)
}

/** The function answers with { error: code }. Anything else means it isn't there or working. */
async function describeFunctionError(error: unknown): Promise<Failure> {
  if (error instanceof FunctionsFetchError) {
    return { code: 'no_connection', message: translate('failures.noConnection') }
  }
  if (error instanceof FunctionsHttpError) {
    const response = error.context as Response
    try {
      const body = (await response.json()) as { error?: unknown }
      if (typeof body.error === 'string') return failureFor(body.error, response.status)
    } catch {
      // Not the function's own answer: it isn't deployed, or the platform refused.
    }
    if (response.status === 401) return failureFor('not_logged_in', 401)
  }
  return failureFor('shop_not_configured')
}
