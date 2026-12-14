// The language, country and availability that each player chooses for themselves.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { after, test } from 'node:test'
import { COUNTRY_CODES } from '../src/lib/countries.ts'
import { LANGUAGES } from '../src/i18n/languages.ts'
import { createDatabase } from './database.ts'

const MIGRATION = '20261213120000'
const DENIED = /permission denied/

// Players who were here before the migration, and the database after it.
const db = await createDatabase({ before: MIGRATION })
const veteran = await db.addPlayer('Veteran')
await db.owner(`update profiles set avatar_id = 'luna' where id = $1`, [veteran])
await db.migrate()
after(() => db.close())

const update = (player: string | null, changes: unknown) =>
  db.as(player, 'select * from update_public_profile($1::jsonb)', [JSON.stringify(changes)])

test('players who were already here keep their profile, with the new settings left at their defaults', async () => {
  assert.deepEqual(
    await db.as(veteran, 'select username, avatar_id, preferred_language from profiles'),
    [{ username: 'Veteran', avatar_id: 'luna', preferred_language: null }],
  )
  assert.deepEqual(
    await db.as(
      veteran,
      'select id, country_code, show_country, availability_status from public_profiles',
    ),
    [{ id: veteran, country_code: null, show_country: false, availability_status: 'available' }],
  )
})

test('a new player gets a public profile with the defaults', async () => {
  const player = await db.addPlayer()
  assert.deepEqual(
    await db.as(
      player,
      'select country_code, show_country, availability_status from public_profiles',
    ),
    [{ country_code: null, show_country: false, availability_status: 'available' }],
  )
})

test('players can choose a language the app has, or go back to the device’s', async () => {
  const player = await db.addPlayer()
  const choose = (language: string | null) =>
    db.as(player, 'update profiles set preferred_language = $1 returning preferred_language', [
      language,
    ])

  for (const language of LANGUAGES)
    assert.deepEqual(await choose(language), [{ preferred_language: language }])
  assert.deepEqual(await choose(null), [{ preferred_language: null }])
  for (const language of ['pt', 'pt-PT', 'EN', 'ja', 'de', '']) {
    await assert.rejects(choose(language), /profiles_preferred_language_known/, language)
  }
})

test('the database and the app have the same languages', () => {
  const sql = readFileSync(
    new URL(`../supabase/migrations/${MIGRATION}_add_player_preferences.sql`, import.meta.url),
    'utf8',
  )
  const list = /preferred_language in \(([^)]*)\)/.exec(sql)?.[1] ?? ''
  assert.deepEqual(
    [...list.matchAll(/'([^']+)'/g)].map(([, code]) => code),
    [...LANGUAGES],
  )
})

test('nobody can change another player’s language', async () => {
  const [me, someone] = [await db.addPlayer(), await db.addPlayer()]
  assert.deepEqual(
    await db.as(me, `update profiles set preferred_language = 'es' where id = $1 returning id`, [
      someone,
    ]),
    [],
  )
  await assert.rejects(db.as(null, `update profiles set preferred_language = 'es'`), DENIED)
  const [profile] = await db.owner('select preferred_language from profiles where id = $1', [
    someone,
  ])
  assert.equal(profile.preferred_language, null)
})

test('players can change their country, its visibility and their availability', async () => {
  const player = await db.addPlayer()

  assert.deepEqual(await update(player, { country_code: 'BR' }), [
    { country_code: 'BR', show_country: false, availability_status: 'available' },
  ])
  assert.deepEqual(await update(player, { show_country: true, availability_status: 'busy' }), [
    { country_code: 'BR', show_country: true, availability_status: 'busy' },
  ])
  assert.deepEqual(await update(player, { availability_status: 'hidden' }), [
    { country_code: 'BR', show_country: true, availability_status: 'hidden' },
  ])
  assert.deepEqual(await update(player, { country_code: null }), [
    { country_code: null, show_country: true, availability_status: 'hidden' },
  ])
  assert.deepEqual(await update(player, {}), [
    { country_code: null, show_country: true, availability_status: 'hidden' },
  ])
})

test('only real countries and the three availabilities are accepted', async () => {
  const player = await db.addPlayer()
  for (const changes of [
    { country_code: 'XX' },
    { country_code: 'br' },
    { country_code: 'BRA' },
    { country_code: '' },
    { country_code: 76 },
    { availability_status: 'away' },
    { availability_status: 'online' },
    { availability_status: null },
    { show_country: 'yes' },
    { show_country: null },
    { username: 'Sneaky' },
    { id: '00000000-0000-0000-0000-000000000000' },
    ['country_code', 'BR'],
    'BR',
    null,
  ]) {
    await assert.rejects(update(player, changes), /invalid_settings/, JSON.stringify(changes))
  }
  const [row] = await db.as(player, 'select country_code, availability_status from public_profiles')
  assert.deepEqual(row, { country_code: null, availability_status: 'available' })
})

test('the database and the app have the same countries', () => {
  const sql = readFileSync(
    new URL(`../supabase/migrations/${MIGRATION}_add_player_preferences.sql`, import.meta.url),
    'utf8',
  )
  const list = /country_code in \(([^)]*)\)/.exec(sql)?.[1] ?? ''
  assert.deepEqual(
    [...list.matchAll(/'([A-Z]{2})'/g)].map(([, code]) => code),
    [...COUNTRY_CODES],
  )
})

test('players can only see their own public profile, and change it only through the function', async () => {
  const [me, someone] = [await db.addPlayer(), await db.addPlayer()]
  await update(someone, { country_code: 'PT', show_country: true })

  assert.deepEqual(await db.as(me, 'select id from public_profiles'), [{ id: me }])
  assert.deepEqual(await db.as(me, 'select id from public_profiles where id = $1', [someone]), [])
  await assert.rejects(db.as(me, `update public_profiles set country_code = 'BR'`), DENIED)
  await assert.rejects(db.as(me, 'insert into public_profiles (id) values ($1)', [me]), DENIED)
  await assert.rejects(db.as(me, 'delete from public_profiles'), DENIED)

  // The function only ever changes the profile of the player calling it.
  await update(me, { country_code: 'BR' })
  const [theirs] = await db.owner('select country_code from public_profiles where id = $1', [
    someone,
  ])
  assert.equal(theirs.country_code, 'PT')
})

test('nobody who is logged out can see or change a public profile', async () => {
  await assert.rejects(db.as(null, 'select id from public_profiles'), DENIED)
  await assert.rejects(update(null, { country_code: 'BR' }), DENIED)
})

test('changing settings counts towards the edit limit', async () => {
  const player = await db.addPlayer()
  const count = async () =>
    (
      await db.owner<{ actions_today: number }>(
        'select actions_today from private.game_action_counts where player_id = $1',
        [player],
      )
    )[0]?.actions_today ?? 0

  await update(player, { availability_status: 'busy' })
  await db.as(player, `update profiles set preferred_language = 'en'`)
  assert.equal(await count(), 2)

  await db.owner(
    'update private.game_action_counts set actions_today = 2000 where player_id = $1',
    [player],
  )
  await assert.rejects(update(player, { availability_status: 'available' }), /too_many_actions/)
})

test('deleting an account deletes its public profile', async () => {
  const player = await db.addPlayer()
  await update(player, { country_code: 'BR', show_country: true })
  await db.owner('delete from auth.users where id = $1', [player])
  assert.deepEqual(await db.owner('select id from public_profiles where id = $1', [player]), [])
})

test('every country code is one the app can name', () => {
  assert.equal(COUNTRY_CODES.length, 249)
  assert.equal(new Set(COUNTRY_CODES).size, 249)
  for (const language of LANGUAGES) {
    const names = new Intl.DisplayNames([language], { type: 'region', fallback: 'none' })
    for (const code of COUNTRY_CODES) assert.ok(names.of(code), `${language} ${code}`)
  }
})
