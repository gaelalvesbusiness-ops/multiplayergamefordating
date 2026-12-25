// The shop in the database (add_shop.sql), with synthetic players and made-up purchases: off, it
// refuses everything; only the Edge Function, with the secret key, records purchases; a purchase
// belongs to one account; what a player owns follows the store (renewals, expiry, refunds); card
// designs and theme packs need the item; and purchases go with the account.
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { after, test } from 'node:test'
import { createDatabase } from './database.ts'

const db = await createDatabase()
after(() => db.close())

interface ShopRow {
  item_id: string
  kind: string
  on_sale: boolean
  owned: boolean
  owned_until: Date | null
  from_premium: boolean
  included_in_premium: boolean
  google_base_plan_id: string | null
  labels: Record<string, { name: string; description: string }>
}

const shop = (player: string) => db.as<ShopRow>(player, 'select * from get_shop()')
const refusal = (promise: Promise<unknown>) =>
  promise.then(
    () => 'allowed',
    (error: Error) => error.message,
  )
const later = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString()

let purchases = 0
/** Records a purchase as the Edge Function would, after checking it with the store. */
async function record(
  player: string,
  item: string,
  {
    store = 'test',
    id = `test-${++purchases}`,
    status = 'active',
    until = null as string | null,
    token = null as string | null,
  } = {},
) {
  const [row] = await db.asService<{ outcome: string }>(
    `select shop_record_purchase($1, $2, $3, $4, $5, $6, $7, now(), $8, $9) as outcome`,
    [
      player,
      item,
      store,
      id,
      token,
      store === 'test' ? 'test' : 'sandbox',
      status,
      until,
      until ? true : null,
    ],
  )
  return { outcome: row.outcome, id }
}

const owns = async (player: string, item: string) =>
  (await db.owner<{ owns: boolean }>('select private.owns_item($1, $2) as owns', [player, item]))[0]
    .owns

test('off, the shop refuses everything and changes nothing for players', async () => {
  const player = await db.addPlayer()
  assert.equal(await refusal(shop(player)), 'shop_unavailable')
  assert.equal(
    await refusal(db.as(player, `select set_card_design('card_back_noir')`)),
    'shop_unavailable',
  )
  assert.deepEqual(await db.as(player, 'select * from get_my_cosmetics()'), [{ card_design: null }])
  const features = await db.as<{ feature: string; available: boolean }>(
    player,
    'select * from get_feature_availability()',
  )
  assert.deepEqual(
    features.find(({ feature }) => feature === 'shop'),
    { feature: 'shop', available: false },
  )
  const [settings] = await db.owner<{ enabled: boolean; test_store: boolean }>(
    `select s.enabled, t.test_store
     from private.feature_switches s, private.shop_settings t where s.name = 'shop'`,
  )
  assert.deepEqual(settings, { enabled: false, test_store: false })
})

test('players and visitors can read no purchase and record none', async () => {
  const player = await db.addPlayer()
  for (const sql of [
    'select * from private.purchases',
    'select * from shop_items',
    `select shop_record_purchase('${player}', 'premium_monthly', 'test', 'x', null, 'test', 'active', now(), now() + interval '30 days', true)`,
    `select shop_update_purchase('test', 'x', null, 'refunded', null, null)`,
    'select * from shop_settings_for_service()',
  ]) {
    assert.match(await refusal(db.as(player, sql)), /permission denied/, sql)
    assert.match(await refusal(db.as(null, sql)), /permission denied/, sql)
  }
  assert.match(await refusal(db.as(null, 'select * from get_shop()')), /permission denied/)
})

test('the catalogue: names in three languages, examples off the stores until the client adds them', async () => {
  await db.setSwitch('shop')
  try {
    const player = await db.addPlayer()
    const items = await shop(player)
    assert.deepEqual(
      items.map(({ item_id }) => item_id),
      [
        'premium_monthly',
        'premium_yearly',
        'card_back_noir',
        'card_back_rubi',
        'card_back_champagne',
        'avatar_pack_noite',
        'avatar_pack_joias',
      ],
    )
    for (const item of items) {
      assert.deepEqual(Object.keys(item.labels).sort(), ['en', 'es', 'pt-BR'])
      assert.equal(item.owned, false)
    }
    // No product exists in either store yet: only the test store could sell them.
    assert.deepEqual(
      await db.owner(
        'select id from shop_items where google_product_id is not null or apple_product_id is not null',
      ),
      [],
    )
    // A Google base plan belongs to a subscription, and has Play Console's format.
    await db.owner(
      `update shop_items set google_base_plan_id = 'monthly-plan' where id = 'premium_monthly'`,
    )
    assert.equal(
      (await shop(player)).find(({ item_id }) => item_id === 'premium_monthly')
        ?.google_base_plan_id,
      'monthly-plan',
    )
    await db.owner(`update shop_items set google_base_plan_id = null where id = 'premium_monthly'`)
    for (const [item, plan] of [
      ['card_back_noir', 'monthly-plan'],
      ['premium_monthly', 'Monthly_Plan'],
    ]) {
      assert.match(
        await refusal(
          db.owner(`update shop_items set google_base_plan_id = $1 where id = $2`, [plan, item]),
        ),
        /shop_items_base_plan_for_subscriptions/,
      )
    }
    // Bad names are refused.
    assert.match(
      await refusal(
        db.owner(
          `update shop_items set labels = '{"en": {"name": "x"}}' where id = 'premium_monthly'`,
        ),
      ),
      /shop_items_labels_valid/,
    )
  } finally {
    await db.setSwitch('shop', false)
  }
})

test('a purchase belongs to one account, and follows the store: renewal, expiry, refund', async () => {
  await db.setSwitch('shop')
  try {
    const one = await db.addPlayer()
    const two = await db.addPlayer()
    const bought = await record(one, 'card_back_rubi')
    assert.equal(bought.outcome, 'recorded')
    assert.equal(await owns(one, 'card_back_rubi'), true)
    // The same store purchase presented by another account changes nothing.
    assert.equal((await record(two, 'card_back_rubi', { id: bought.id })).outcome, 'other_account')
    assert.equal(await owns(two, 'card_back_rubi'), false)
    assert.equal(await owns(one, 'card_back_rubi'), true)
    // Presented again by its own account, it's updated, not doubled.
    assert.equal((await record(one, 'card_back_rubi', { id: bought.id })).outcome, 'updated')
    assert.equal(
      (await db.owner(`select 1 from private.purchases where store_purchase_id = $1`, [bought.id]))
        .length,
      1,
    )

    // Premium includes the cosmetics while it lasts.
    const token = 'a'.repeat(64)
    const premium = await record(two, 'premium_monthly', {
      store: 'google',
      id: 'GPA.0000-0000-0000-00001',
      until: later(30),
      token,
    })
    assert.equal(premium.outcome, 'recorded')
    const items = await shop(two)
    const noir = items.find(({ item_id }) => item_id === 'card_back_noir')
    assert.equal(noir?.owned, true)
    assert.equal(noir?.from_premium, true)
    assert.equal(items.find(({ item_id }) => item_id === 'premium_monthly')?.owned, true)
    assert.equal(await owns(two, 'avatar_pack_joias'), true)

    // A store notification expires it, found by the token's hash: the cosmetics go with it.
    const [found] = await db.asService<{ found: boolean }>(
      `select shop_update_purchase('google', null, $1, 'expired', now() - interval '1 minute', false) as found`,
      [token],
    )
    assert.equal(found.found, true)
    assert.equal(await owns(two, 'card_back_noir'), false)
    // An active row past its date owns nothing either.
    await record(two, 'premium_monthly', {
      store: 'google',
      id: premium.id,
      until: later(-1),
      token,
    })
    assert.equal(await owns(two, 'card_back_noir'), false)

    // A refund takes the item away.
    await db.asService(`select shop_update_purchase('test', $1, null, 'refunded', null, null)`, [
      bought.id,
    ])
    assert.equal(await owns(one, 'card_back_rubi'), false)
    // A notification about an unknown purchase finds nothing.
    const [unknown] = await db.asService<{ found: boolean }>(
      `select shop_update_purchase('apple', '1000000000000000', null, 'refunded', null, null) as found`,
    )
    assert.equal(unknown.found, false)
    // A pending purchase owns nothing yet.
    await record(one, 'card_back_champagne', { status: 'pending' })
    assert.equal(await owns(one, 'card_back_champagne'), false)
  } finally {
    await db.setSwitch('shop', false)
  }
})

test('the store and the environment must agree, and an unknown player or item is refused', async () => {
  const player = await db.addPlayer()
  assert.match(
    await refusal(
      db.asService(
        `select shop_record_purchase($1, 'card_back_noir', 'google', 'x1', null, 'test', 'active', now(), null, null)`,
        [player],
      ),
    ),
    /purchases_test_store_only_test/,
  )
  assert.equal(
    await refusal(
      db.asService(
        `select shop_record_purchase($1, 'card_back_noir', 'test', 'x2', null, 'test', 'active', now(), null, null)`,
        [randomUUID()],
      ),
    ),
    'unknown_player',
  )
  assert.equal(
    await refusal(
      db.asService(
        `select shop_record_purchase($1, 'nothing', 'test', 'x3', null, 'test', 'active', now(), null, null)`,
        [player],
      ),
    ),
    'unknown_item',
  )
})

test('a card design needs the item, and goes back to the usual one when it is no longer owned', async () => {
  await db.setSwitch('shop')
  try {
    const player = await db.addPlayer()
    assert.equal(
      await refusal(db.as(player, `select set_card_design('card_back_noir')`)),
      'item_not_owned',
    )
    assert.equal(
      await refusal(db.as(player, `select set_card_design('premium_monthly')`)),
      'unknown_item',
    )
    const bought = await record(player, 'card_back_noir')
    await db.as(player, `select set_card_design('card_back_noir')`)
    assert.deepEqual(await db.as(player, 'select * from get_my_cosmetics()'), [
      { card_design: 'card_back_noir' },
    ])
    await db.asService(`select shop_update_purchase('test', $1, null, 'refunded', null, null)`, [
      bought.id,
    ])
    assert.deepEqual(await db.as(player, 'select * from get_my_cosmetics()'), [
      { card_design: null },
    ])
    // The usual back is always allowed.
    await db.as(player, 'select set_card_design(null)')
    // Off, the design isn't shown, even if it's owned.
    await record(player, 'card_back_rubi')
    await db.as(player, `select set_card_design('card_back_rubi')`)
    await db.setSwitch('shop', false)
    assert.deepEqual(await db.as(player, 'select * from get_my_cosmetics()'), [
      { card_design: null },
    ])
  } finally {
    await db.setSwitch('shop', false)
  }
})

test('a theme that needs an item is open when one of the two owns it, and only while the shop is on', async () => {
  const [theme] = await db.owner<{ id: string }>(
    'select id from experience_themes order by sort_order limit 1',
  )
  const unlocked = async (one: string, two: string) =>
    (
      await db.owner<{ open: boolean }>('select private.theme_unlocked($1, $2, $3) as open', [
        theme.id,
        one,
        two,
      ])
    )[0].open
  const one = await db.addPlayer()
  const two = await db.addPlayer()
  // Free today, as every theme.
  assert.equal(await unlocked(one, two), true)
  await db.owner(`update experience_themes set unlocked_by = 'theme_pack_um' where id = $1`, [
    theme.id,
  ])
  try {
    assert.equal(await unlocked(one, two), false)
    await record(two, 'theme_pack_um')
    assert.equal(await unlocked(one, two), false, 'closed while the shop is off')
    await db.setSwitch('shop')
    assert.equal(await unlocked(one, two), true)
    assert.equal(await unlocked(two, one), true)
    // Premium doesn't include theme packs.
    const three = await db.addPlayer()
    await record(three, 'premium_yearly', { until: later(365) })
    assert.equal(await unlocked(three, one), false)
  } finally {
    await db.setSwitch('shop', false)
    await db.owner(`update experience_themes set unlocked_by = null where id = $1`, [theme.id])
  }
  // themes_between, which offers themes in the area, asks it.
  const [definition] = await db.owner<{ body: string }>(
    `select prosrc as body from pg_proc where proname = 'themes_between'`,
  )
  assert.match(
    definition.body,
    /private\.theme_unlocked\(t\.id, themes_between\.me, themes_between\.partner\)/,
  )
})

test('purchases go with the account, and a player sees only their own', async () => {
  const one = await db.addPlayer()
  const two = await db.addPlayer()
  await record(one, 'card_back_noir')
  await record(two, 'card_back_rubi')
  assert.deepEqual(
    (await db.as<{ item_id: string }>(one, 'select * from get_my_purchases()')).map(
      ({ item_id }) => item_id,
    ),
    ['card_back_noir'],
  )
  await db.owner('delete from auth.users where id = $1', [one])
  assert.deepEqual(
    await db.owner('select 1 from private.purchases where player_id = $1', [one]),
    [],
  )
  assert.equal(
    (await db.owner('select 1 from private.purchases where player_id = $1', [two])).length,
    1,
  )
})
