// The shop's Edge Function. Everything it does is in ../_shared/shop/handler.ts; this file only
// connects it to Supabase, to the stores and to Deno.
//
// It runs on Supabase's servers, never in the app: the stores' keys and the secret key stay
// here. Its settings are secrets (supabase/functions/.env.example lists them); with none set,
// every store is unavailable and nothing is called. Not deployed: deploying it needs the owner's
// approval (docs/milestone-2/remaining-features/shop.md).
//
// Checked with `deno check`, not with the app's TypeScript, as the AI companion's function.

import { createClient } from 'npm:@supabase/supabase-js@2.120.0'

import { createAppStoreTokenSource } from '../_shared/apple/auth.ts'
import { createGoogleTokenSource } from '../_shared/google/auth.ts'
import { readShopConfig } from '../_shared/shop/config.ts'
import { createShopHandler, type ShopItem, type ShopStore } from '../_shared/shop/handler.ts'
import {
  createAppleVerifier,
  createGoogleVerifier,
  createTestVerifier,
  type StoreName,
  type StoreVerifier,
} from '../_shared/shop/stores.ts'

const env = (name: string) => Deno.env.get(name)
const config = readShopConfig(env)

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

const PRODUCT_COLUMN: Record<StoreName, string> = {
  google: 'google_product_id',
  apple: 'apple_product_id',
  test: 'id',
}

/** Postgres' interval as days, from the text it sends: "30 days", "1 year", "365 days". */
function days(interval: unknown): number | null {
  if (typeof interval !== 'string') return null
  const match = /^(\d+) (day|days|year|years|mon|mons)$/.exec(interval.trim())
  if (!match) return null
  const count = Number(match[1])
  return match[2].startsWith('year') ? count * 365 : match[2].startsWith('mon') ? count * 30 : count
}

const store: ShopStore = {
  async playerFor(token) {
    const { data, error } = await database.auth.getUser(token)
    if (error) {
      if (typeof error.status === 'number' && error.status >= 400 && error.status < 500) return null
      throw new Error('login_check_failed')
    }
    return data.user ? { id: data.user.id, email: data.user.email ?? null } : null
  },
  async settings() {
    const { data, error } = await database.rpc('shop_settings_for_service')
    if (error || !Array.isArray(data) || data.length !== 1) throw new Error('settings_failed')
    const row = data[0] as { shop_on: boolean; test_store: boolean }
    return { shopOn: row.shop_on === true, testStore: row.test_store === true }
  },
  async itemFor(storeName, productId) {
    const { data, error } = await database
      .from('shop_items')
      .select('id, kind, test_period')
      .eq(PRODUCT_COLUMN[storeName], productId)
      .maybeSingle()
    if (error) throw new Error('catalogue_failed')
    if (!data) return null
    const row = data as { id: string; kind: ShopItem['kind']; test_period: unknown }
    return { id: row.id, kind: row.kind, testPeriodDays: days(row.test_period) }
  },
  async record({ playerId, itemId, store: storeName, purchase }) {
    const { data, error } = await database.rpc('shop_record_purchase', {
      player: playerId,
      item: itemId,
      store_name: storeName,
      purchase_id: purchase.storePurchaseId,
      token_sha256: purchase.tokenHash,
      environment_name: purchase.environment,
      status_now: purchase.status,
      bought_at: purchase.purchasedAt,
      paid_until: purchase.expiresAt,
      renews: purchase.autoRenews,
    })
    if (error) throw new Error('record_failed')
    return data as 'recorded' | 'updated' | 'other_account'
  },
  async update(change) {
    const { data, error } = await database.rpc('shop_update_purchase', {
      store_name: change.store,
      purchase_id: change.storePurchaseId,
      token_sha256: change.tokenHash,
      status_now: change.status,
      paid_until: change.expiresAt,
      renews: change.autoRenews,
    })
    if (error) throw new Error('update_failed')
    return data === true
  },
}

const verifiers: Partial<Record<StoreName, StoreVerifier>> = { test: createTestVerifier() }
if (config.google) {
  verifiers.google = createGoogleVerifier({
    packageName: config.google.packageName,
    accessToken: createGoogleTokenSource(
      config.google.serviceAccount,
      'https://www.googleapis.com/auth/androidpublisher',
    ),
  })
}
if (config.apple) {
  verifiers.apple = createAppleVerifier({
    key: config.apple,
    token: createAppStoreTokenSource(config.apple),
  })
}

const handle = createShopHandler({
  config,
  store,
  verifiers,
  log: (event, details) => console.log(JSON.stringify({ event, ...details })),
})

if (config.problems.length > 0) {
  // The names of the settings that need fixing, never their values.
  console.error(JSON.stringify({ event: 'not_configured', problems: config.problems }))
}

Deno.serve(handle)
