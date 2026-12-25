// Push notifications in the database (add_push_notifications.sql): phones, preferences, what's
// queued and when, and what the sending function gets. Synthetic players and made-up tokens only.
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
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

let tokens = 0
const token = () => `test-token-${String(++tokens).padStart(6, '0')}-${'x'.repeat(20)}`
const register = (player: string, phone = token(), platform = 'android') =>
  db.as(player, 'select register_push_device($1, $2)', [platform, phone]).then(() => phone)
const queued = (player: string) =>
  db
    .owner<{ kind: string }>(
      'select kind from private.push_outbox where player_id = $1 and sent_at is null order by id',
      [player],
    )
    .then((rows) => rows.map(({ kind }) => kind))
const claim = () =>
  db.asService<{
    outbox_id: string
    kind: string
    language: string
    devices: { platform: string; token: string }[]
  }>('select * from push_claim(50)')

async function withPush<T>(run: () => Promise<T>): Promise<T> {
  await db.setSwitch('push_notifications')
  try {
    return await run()
  } finally {
    await db.setSwitch('push_notifications', false)
    await db.owner('delete from private.push_outbox')
  }
}

test('off, nothing is registered, queued or sent', async () => {
  const [one, two] = [await db.addMember(), await db.addMember()]
  assert.match(await refusal(register(one)), /push_unavailable/)
  await withPush(() => register(one))
  await db.makeMatch(one, two)
  assert.deepEqual(await queued(one), [])
  assert.deepEqual(await claim(), [])
  const [{ available }] = await db.as<{ available: boolean }>(
    one,
    `select available from get_feature_availability() where feature = 'push_notifications'`,
  )
  assert.equal(available, false)
})

test('players and visitors reach none of it except through their own functions', async () => {
  const player = await db.addPlayer()
  for (const someone of [player, null]) {
    for (const table of [
      'private.push_devices',
      'private.push_preferences',
      'private.push_outbox',
    ]) {
      assert.match(await refusal(db.as(someone, `select * from ${table}`)), DENIED, table)
    }
    for (const sql of [
      'select * from push_claim(10)',
      `select push_report(1, true, '{}')`,
      `select private.queue_push(gen_random_uuid(), 'match')`,
    ]) {
      assert.match(await refusal(db.as(someone, sql)), DENIED, sql)
    }
  }
  for (const sql of [
    `select register_push_device('android', 'x')`,
    `select unregister_push_device('x')`,
    'select * from get_push_settings()',
    'select set_push_preferences(true, true, true)',
  ]) {
    assert.match(await refusal(db.as(null, sql)), DENIED, sql)
  }
})

test('a phone belongs to one account, five at most, and only its owner can forget it', async () => {
  await withPush(async () => {
    const [one, two] = [await db.addPlayer(), await db.addPlayer()]
    for (const [platform, phone] of [
      ['windows', token()],
      ['android', 'short'],
      ['android', 'has spaces in it and more than twenty'],
      ['ios', null],
    ]) {
      assert.match(
        await refusal(db.as(one, 'select register_push_device($1, $2)', [platform, phone])),
        /invalid_push_device/,
      )
    }
    const shared = await register(one)
    // The same phone registered by another account moves to it.
    await register(two, shared, 'ios')
    const devices = () =>
      db.owner<{ player_id: string; platform: string }>(
        'select player_id, platform from private.push_devices where token = $1',
        [shared],
      )
    assert.deepEqual(await devices(), [{ player_id: two, platform: 'ios' }])
    // Someone else can't forget it.
    await db.as(one, 'select unregister_push_device($1)', [shared])
    assert.equal((await devices()).length, 1)
    await db.as(two, 'select unregister_push_device($1)', [shared])
    assert.equal((await devices()).length, 0)

    // A sixth phone replaces the one seen longest ago.
    const phones: string[] = []
    for (let index = 0; index < 6; index++) phones.push(await register(one))
    const kept = await db.owner<{ token: string }>(
      'select token from private.push_devices where player_id = $1 order by token',
      [one],
    )
    assert.equal(kept.length, 5)
    assert.equal(
      kept.some(({ token: kept }) => kept === phones[0]),
      false,
    )
    const [settings] = await db.as<{ devices: number }>(one, 'select * from get_push_settings()')
    assert.equal(settings.devices, 5)
  })
})

test('a match, an invitation and a message are queued, with nothing but their kind', async () => {
  await withPush(async () => {
    const [one, two] = [await db.addMember(), await db.addMember()]
    await register(one)
    await register(two)
    const match = await db.makeMatch(one, two)
    assert.deepEqual(await queued(one), ['match'])
    assert.deepEqual(await queued(two), ['match'])

    // A match asking to do something together: the one asked is told.
    const [{ interaction_id: interaction }] = await db.as<{ interaction_id: string }>(
      one,
      `select * from request_interaction($1, 'conversation')`,
      [match],
    )
    assert.deepEqual(await queued(two), ['match', 'invitation'])
    assert.deepEqual(await queued(one), ['match'])
    await db.as(two, 'select accept_interaction($1)', [interaction])

    // A message: the other player is told.
    const [{ id: message }] = await db.owner<{ id: string }>(
      `select id from predefined_messages where is_active order by sort_order limit 1`,
    )
    await db.as(two, 'select * from send_interaction_message($1, $2, gen_random_uuid())', [
      interaction,
      message,
    ])
    assert.deepEqual(await queued(one), ['match', 'message'])

    // What's kept is the kind alone.
    const [columns] = await db.owner<{ names: string[] }>(
      `select array_agg(column_name::text order by column_name) as names
       from information_schema.columns where table_schema = 'private' and table_name = 'push_outbox'`,
    )
    assert.deepEqual(columns.names, [
      'attempts',
      'claimed_at',
      'created_at',
      'id',
      'kind',
      'player_id',
      'sent_at',
    ])
  })
})

test('one of a kind every ten minutes; nothing unwanted, or without a phone, or for a suspended player', async () => {
  await withPush(async () => {
    const [maker, without, quiet, suspended] = [
      await db.addMember(),
      await db.addMember(),
      await db.addMember(),
      await db.addMember(),
    ]
    await register(maker)
    await register(quiet)
    await register(suspended)
    await db.as(quiet, 'select set_push_preferences(false, true, true)')
    assert.deepEqual(
      await db.as(quiet, 'select matches, invitations, messages from get_push_settings()'),
      [{ matches: false, invitations: true, messages: true }],
    )
    await db.owner(
      `insert into moderation_actions (user_id, action, reason, starts_at, ends_at, created_by)
       values ($1, 'suspend', 'A test.', now(), now() + interval '7 days', 'tests')`,
      [suspended],
    )
    for (const other of [without, quiet]) await db.makeMatch(maker, other)
    // Two matches in a moment: one notification.
    assert.deepEqual(await queued(maker), ['match'])
    assert.deepEqual(await queued(without), [])
    assert.deepEqual(await queued(quiet), [])
    assert.deepEqual(await queued(suspended), [])
    assert.match(
      await refusal(db.as(quiet, 'select set_push_preferences(null, true, true)')),
      /invalid_settings/,
    )
  })
})

test('the function gets each waiting one once, in the player’s language, and forgets bad tokens', async () => {
  await withPush(async () => {
    const [one, two] = [await db.addMember(), await db.addMember()]
    await db.owner(`update profiles set preferred_language = 'es' where id = $1`, [one])
    const good = await register(one, token(), 'ios')
    const bad = await register(one)
    await register(two)
    await db.makeMatch(one, two)

    const first = await claim()
    assert.equal(first.length, 2)
    const forOne = first.find(({ language }) => language === 'es')
    assert.ok(forOne)
    assert.equal(forOne.kind, 'match')
    assert.deepEqual(forOne.devices.map(({ token: phone }) => phone).sort(), [good, bad].sort())
    // Claimed: not given again meanwhile.
    assert.deepEqual(await claim(), [])

    await db.asService('select push_report($1, true, $2)', [forOne.outbox_id, [bad]])
    assert.deepEqual(
      (
        await db.owner<{ token: string }>(
          'select token from private.push_devices where player_id = $1',
          [one],
        )
      ).map(({ token: phone }) => phone),
      [good],
    )
    // Not delivered: it can be claimed again.
    const forTwo = first.find(({ language }) => language !== 'es')
    assert.ok(forTwo)
    await db.asService('select push_report($1, false)', [forTwo.outbox_id])
    assert.deepEqual(
      (await claim()).map(({ outbox_id }) => outbox_id),
      [forTwo.outbox_id],
    )
    // Off, nothing is given.
    await db.setSwitch('push_notifications', false)
    await db.owner('update private.push_outbox set claimed_at = null where sent_at is null')
    assert.deepEqual(await claim(), [])
  })
})

test('deleting the account deletes its phones, preferences and notifications', async () => {
  await withPush(async () => {
    const [one, two] = [await db.addMember(), await db.addMember()]
    await register(one)
    await register(two)
    await db.as(one, 'select set_push_preferences(true, false, true)')
    await db.makeMatch(one, two)
    await db.owner('delete from auth.users where id = $1', [one])
    for (const table of ['push_devices', 'push_preferences', 'push_outbox']) {
      assert.deepEqual(
        await db.owner(`select 1 from private.${table} where player_id = $1`, [one]),
        [],
        table,
      )
    }
  })
})
