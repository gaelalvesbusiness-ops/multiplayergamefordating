// The avatar creator (add_avatar_creator.sql): the parts, saving a look, the avatar packs' parts,
// and who may see a custom avatar. Synthetic players only.
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import en from '../src/i18n/locales/en/avatarCreator.ts'
import es from '../src/i18n/locales/es/avatarCreator.ts'
import ptBR from '../src/i18n/locales/pt-BR/avatarCreator.ts'
import { AVATAR_PARTS, AVATAR_SLOTS, USUAL_LOOK, type AvatarLook } from '../src/lib/avatarParts.ts'
import { createDatabase } from './database.ts'

const db = await createDatabase()
after(() => db.close())
before(() => db.openDiscovery())

const DENIED = /permission denied/
const refusal = (promise: Promise<unknown>) =>
  promise.then(
    () => 'allowed',
    (error: Error) => error.message,
  )

const save = (player: string, look: unknown) =>
  db.as(player, 'select save_avatar_look($1::jsonb)', [look === null ? null : JSON.stringify(look)])
const mine = async (player: string) =>
  (await db.as<{ look: AvatarLook | null }>(player, 'select get_my_avatar_look() as look'))[0]
    ?.look ?? null
const seen = async (viewer: string, players: string[]) =>
  new Map(
    (
      await db.as<{ player_id: string; look: AvatarLook }>(
        viewer,
        'select * from get_avatar_looks($1::uuid[])',
        [players],
      )
    ).map(({ player_id, look }) => [player_id, look]),
  )

const LOOK: AvatarLook = {
  ...USUAL_LOOK,
  skin: 's7',
  hair: 'braids',
  hair_color: 'burgundy',
  outfit: 'blazer',
  accessory: 'studs',
}

async function withSwitches<T>(names: string[], run: () => Promise<T>): Promise<T> {
  for (const name of names) await db.setSwitch(name)
  try {
    return await run()
  } finally {
    for (const name of names) await db.setSwitch(name, false)
  }
}

async function restrict(player: string) {
  await db.owner(
    `insert into moderation_actions (user_id, action, reason, starts_at, ends_at, created_by)
     values ($1, 'suspend', 'A test.', now(), now() + interval '7 days', 'tests')`,
    [player],
  )
}

test('off, nothing changes: no parts, no saving, and nobody’s custom avatar shows', async () => {
  const player = await db.addPlayer()
  await withSwitches(['avatar_creator'], () => save(player, LOOK))
  assert.match(
    await refusal(db.as(player, 'select * from get_avatar_creator()')),
    /avatar_creator_unavailable/,
  )
  assert.match(await refusal(save(player, LOOK)), /avatar_creator_unavailable/)
  assert.equal(await mine(player), null)
  assert.deepEqual(await seen(player, [player]), new Map())
  // What was saved waits for the switch.
  assert.deepEqual(await withSwitches(['avatar_creator'], () => mine(player)), LOOK)
  const [{ available }] = await db.as<{ available: boolean }>(
    player,
    `select available from get_feature_availability() where feature = 'avatar_creator'`,
  )
  assert.equal(available, false)
})

test('players and visitors can’t reach the parts or the looks except through the functions', async () => {
  const player = await db.addPlayer()
  for (const someone of [player, null]) {
    for (const table of ['private.avatar_parts', 'private.avatar_looks']) {
      assert.match(await refusal(db.as(someone, `select * from ${table}`)), DENIED, table)
    }
    for (const sql of [
      'select private.effective_avatar_look(gen_random_uuid())',
      'select private.may_see_avatar_look(gen_random_uuid(), gen_random_uuid())',
      `select private.avatar_part_unlocked(gen_random_uuid(), 'avatar_pack_noite')`,
    ]) {
      assert.match(await refusal(db.as(someone, sql)), DENIED, sql)
    }
  }
  for (const sql of [
    'select * from get_avatar_creator()',
    'select get_my_avatar_look()',
    'select save_avatar_look(null)',
    `select * from get_avatar_looks('{}')`,
  ]) {
    assert.match(await refusal(db.as(null, sql)), DENIED, sql)
  }
})

test('the app draws exactly the parts the database has, with the same usual parts and packs', async () => {
  const player = await db.addPlayer()
  const parts = await withSwitches(['avatar_creator'], () =>
    db.as<{ slot: string; part_id: string; item_id: string | null; unlocked: boolean }>(
      player,
      'select * from get_avatar_creator()',
    ),
  )
  const bySlot = new Map<string, string[]>()
  for (const part of parts) bySlot.set(part.slot, [...(bySlot.get(part.slot) ?? []), part.part_id])
  assert.deepEqual([...bySlot.keys()].sort(), [...AVATAR_SLOTS].sort())
  for (const slot of AVATAR_SLOTS) {
    // The same parts, in the same order: the first is the usual one.
    assert.deepEqual(
      bySlot.get(slot),
      AVATAR_PARTS[slot].map(({ id }) => id),
      slot,
    )
    for (const part of AVATAR_PARTS[slot]) {
      const row = parts.find((found) => found.slot === slot && found.part_id === part.id)
      assert.equal(row?.item_id, part.item, `${slot}.${part.id}`)
      // With the shop off, only the parts everyone has can be used.
      assert.equal(row?.unlocked, part.item === null, `${slot}.${part.id}`)
    }
  }
  // Every usual part is one everyone has.
  for (const slot of AVATAR_SLOTS) assert.equal(AVATAR_PARTS[slot][0]?.item, null, slot)
})

test('every part has its name in the three languages', () => {
  for (const [language, texts] of Object.entries({ en, es, ptBR })) {
    for (const slot of AVATAR_SLOTS) {
      assert.equal(typeof texts.slots[slot], 'string', `${language} ${slot}`)
      if (slot === 'skin') continue
      const names = (texts.parts as Record<string, Record<string, string>>)[slot] ?? {}
      assert.deepEqual(
        Object.keys(names).sort(),
        AVATAR_PARTS[slot].map(({ id }) => id).sort(),
        `${language} ${slot}`,
      )
    }
  }
})

test('a look has one known part for every slot, and nothing else', async () => {
  const player = await db.addPlayer()
  await withSwitches(['avatar_creator'], async () => {
    // A look with no skin.
    const missing: Record<string, string> = { ...LOOK }
    delete missing.skin
    for (const look of [
      'not an object',
      [LOOK],
      missing,
      { ...LOOK, nose: 'small' },
      { ...LOOK, hair: 'mohawk' },
      { ...LOOK, hair: 3 },
      { ...LOOK, hair: null },
      { ...LOOK, skin: 'oval' },
    ]) {
      assert.match(await refusal(save(player, look)), /invalid_avatar_look/, JSON.stringify(look))
    }
    assert.equal(await mine(player), null)
    await save(player, LOOK)
    assert.deepEqual(await mine(player), LOOK)
    // Saving again replaces it; null goes back to the portrait.
    await save(player, { ...LOOK, hair: 'afro' })
    assert.equal((await mine(player))?.hair, 'afro')
    await save(player, null)
    assert.equal(await mine(player), null)
    assert.equal(
      (await db.owner('select 1 from private.avatar_looks where player_id = $1', [player])).length,
      0,
    )
  })
})

test('a pack’s parts need the pack, and others see the usual part once it’s gone', async () => {
  const player = await db.addPlayer()
  const evening = { ...LOOK, outfit: 'tuxedo', accessory: 'pearls' }
  await withSwitches(['avatar_creator', 'shop'], async () => {
    assert.match(await refusal(save(player, evening)), /item_not_owned/)
    // Bought: the evening pack, and the jewellery through Premium.
    for (const [item, until] of [
      ['avatar_pack_noite', null],
      ['premium_monthly', new Date(Date.now() + 86_400_000).toISOString()],
    ] as const) {
      await db.asService(
        `select shop_record_purchase($1, $2, 'test', $3, null, 'test', 'active', now(), $4, null)`,
        [player, item, `test-${item}-${player}`, until],
      )
    }
    await save(player, evening)
    assert.deepEqual((await seen(player, [player])).get(player), evening)

    // Premium is refunded: the jewellery goes; the pack bought on its own stays.
    await db.asService(`select shop_update_purchase('test', $1, null, 'refunded', null, null)`, [
      `test-premium_monthly-${player}`,
    ])
    assert.deepEqual((await seen(player, [player])).get(player), { ...evening, accessory: 'none' })
    // Their own look keeps the pearls, for when the pack comes back.
    assert.equal((await mine(player))?.accessory, 'pearls')
    assert.match(await refusal(save(player, evening)), /item_not_owned/)
  })
  // With the shop off, no pack's part shows.
  await withSwitches(['avatar_creator'], async () => {
    assert.deepEqual((await seen(player, [player])).get(player), {
      ...evening,
      outfit: 'tee',
      accessory: 'none',
    })
  })
})

test('a custom avatar shows to matches, friends, a partner and discovery, never to strangers', async () => {
  await withSwitches(['avatar_creator'], async () => {
    const maker = await db.addMember('Maker_A')
    await save(maker, LOOK)
    const stranger = await db.addPlayer()
    const notInDiscovery = await db.addMember('Hidden_A', { discoverable: false })
    assert.deepEqual(await seen(stranger, [maker]), new Map())
    assert.deepEqual(await seen(notInDiscovery, [maker]), new Map())

    // Discovery would show the maker to another member.
    const member = await db.addMember('Member_A')
    assert.deepEqual((await seen(member, [maker])).get(maker), LOOK)

    // A match, even out of discovery.
    const match = await db.addMember('Match_A')
    await db.makeMatch(maker, match)
    await db.as(match, `select * from update_discovery_settings('{"discoverable": false}')`)
    assert.deepEqual((await seen(match, [maker])).get(maker), LOOK)

    // A friend, from an invitation link.
    const friend = await db.addPlayer()
    await db.openRoom(maker, friend)
    assert.deepEqual((await seen(friend, [maker])).get(maker), LOOK)

    // A linked partner.
    const partner = await db.addPlayer()
    await db.owner(
      `insert into couples (inviter_id, partner_id, invited_via, status, expires_at, accepted_at)
       values ($1, $2, 'friend', 'linked', now() + interval '1 day', now())`,
      [maker, partner],
    )
    assert.deepEqual((await seen(partner, [maker])).get(maker), LOOK)

    // Players without a look aren't in the answer; asking for too many is refused.
    assert.deepEqual([...(await seen(member, [maker, stranger, member])).keys()], [maker])
    assert.match(
      await refusal(
        db.as(member, 'select * from get_avatar_looks($1::uuid[])', [
          Array.from({ length: 101 }, () => maker),
        ]),
      ),
      /too_many_players/,
    )
  })
})

test('never across a block, and never a suspended player’s; their own always', async () => {
  await withSwitches(['avatar_creator'], async () => {
    const maker = await db.addMember('Maker_B')
    const friend = await db.addMember('Friend_B')
    await db.openRoom(maker, friend)
    await save(maker, LOOK)
    await save(friend, { ...LOOK, hair: 'bob' })
    assert.equal((await seen(friend, [maker])).size, 1)

    // A block, either way.
    await db.as(friend, 'select block_player($1)', [maker])
    assert.deepEqual(await seen(friend, [maker]), new Map())
    assert.deepEqual(await seen(maker, [friend]), new Map())
    await db.as(friend, 'select unblock_player($1)', [maker])

    const other = await db.addMember('Other_B')
    assert.equal((await seen(other, [maker])).size, 1)
    // A suspended player's avatar isn't shown, and they see only their own.
    await restrict(maker)
    assert.deepEqual(await seen(other, [maker]), new Map())
    assert.deepEqual(await seen(maker, [other, maker]), new Map([[maker, LOOK]]))
    const [{ available }] = await db.as<{ available: boolean }>(
      maker,
      `select available from get_feature_availability() where feature = 'avatar_creator'`,
    )
    assert.equal(available, false)
  })
})

test('deleting the account deletes the look', async () => {
  await withSwitches(['avatar_creator'], async () => {
    const player = await db.addPlayer()
    await save(player, LOOK)
    await db.owner('delete from auth.users where id = $1', [player])
    assert.equal(
      (await db.owner('select 1 from private.avatar_looks where player_id = $1', [player])).length,
      0,
    )
  })
})
