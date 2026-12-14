// Discovery: who is shown to whom, and what each player may see of the others.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { after, before, test } from 'node:test'
import { COUNTRY_CODES } from '../src/lib/countries.ts'
import { createDatabase } from './database.ts'

const DENIED = /permission denied/

// A player from before these migrations, and the database after them.
const db = await createDatabase({ before: '20261214120000' })
const veteran = await db.addPlayer('Veteran')
await db.owner(
  `update public_profiles set country_code = 'BR', show_country = true where id = $1`,
  [veteran],
)
await db.migrate()
after(() => db.close())
before(() => db.openDiscovery())

interface Card {
  id: string
  username: string
  avatar_id: string
  availability: string
  online: boolean
  country_code: string | null
  languages: string[]
  shares_language: boolean
}

const cards = (player: string, pageSize = 20, exclude: string[] = []) =>
  db.as<Card>(player, 'select * from get_discovery_candidates($1, $2::uuid[])', [pageSize, exclude])
const names = async (player: string) => (await cards(player)).map(({ username }) => username)
const status = async (player: string) =>
  (await db.as<{ status: string }>(player, 'select status from get_discovery_status()'))[0]?.status

test('players who were already here keep everything, and stay out of discovery until they choose', async () => {
  assert.deepEqual(
    await db.as(
      veteran,
      `select country_code, show_country, availability_status, discoverable, languages, show_online
       from public_profiles`,
    ),
    [
      {
        country_code: 'BR',
        show_country: true,
        availability_status: 'available',
        discoverable: false,
        languages: [],
        show_online: false,
      },
    ],
  )
  const viewer = await db.addMember()
  assert.ok(!(await names(viewer)).includes('Veteran'))
})

test('eligible players appear, and players never see themselves', async () => {
  const [viewer, other] = [await db.addMember('Viewer_1'), await db.addMember('Shown_1')]
  const shown = await cards(viewer)
  assert.ok(shown.some(({ id }) => id === other))
  assert.ok(!shown.some(({ id }) => id === viewer))
})

test('hidden, busy, unverified, unfinished and not-opted-in players don’t appear', async () => {
  const viewer = await db.addMember('Viewer_2')
  const hidden = await db.addMember('Hidden_2')
  await db.as(hidden, `select update_public_profile('{"availability_status": "hidden"}')`)
  const busy = await db.addMember('Busy_2')
  await db.as(busy, `select update_public_profile('{"availability_status": "busy"}')`)
  await db.addMember('Unverified_2', { verified: false })
  await db.addMember('NotIn_2', { discoverable: false })
  const unfinished = await db.addMember('Unfinished_2')
  await db.owner('update profiles set avatar_id = null where id = $1', [unfinished])
  const suspended = await db.addMember('Suspended_2')
  await db.asService(
    `insert into moderation_actions (user_id, action, reason, created_by)
     values ($1, 'suspend', 'test', 'moderator')`,
    [suspended],
  )
  const expired = await db.addMember('Expired_2')
  await db.recordAgeCheck(expired, 'expired')
  const revoked = await db.addMember('Revoked_2')
  await db.recordAgeCheck(revoked, 'revoked')

  const shown = await names(viewer)
  for (const name of [
    'Hidden_2',
    'Busy_2',
    'Unverified_2',
    'NotIn_2',
    'Unfinished_2',
    'Suspended_2',
    'Expired_2',
    'Revoked_2',
  ]) {
    assert.ok(!shown.includes(name), name)
  }

  // Back to available: shown again.
  await db.as(busy, `select update_public_profile('{"availability_status": "available"}')`)
  assert.ok((await names(viewer)).includes('Busy_2'))
})

test('a check that has run out no longer counts, and a failed retry doesn’t undo a pass', async () => {
  const viewer = await db.addMember('Viewer_3')
  const lapsed = await db.addPlayer('Lapsed_3')
  await db.recordAgeCheck(lapsed, 'passed', {
    checkedAt: '1999-01-01T00:00:00Z',
    validUntil: '2000-01-01T00:00:00Z',
  })
  await db.updateDiscovery(lapsed, { languages: ['pt'], discoverable: true })
  assert.equal(await status(lapsed), 'unverified')

  const retried = await db.addMember('Retried_3')
  await db.recordAgeCheck(retried, 'failed')
  assert.equal(await status(retried), 'ready')
  assert.ok((await names(viewer)).includes('Retried_3'))
  assert.ok(!(await names(viewer)).includes('Lapsed_3'))
})

test('only verified adults who have opted in can use discovery, whatever the app asks', async () => {
  const unverified = await db.addMember('NoCheck_4', { verified: false })
  const notIn = await db.addMember('NotIn_4', { discoverable: false })
  const target = await db.addMember('Target_4')
  assert.equal(await status(unverified), 'unverified')
  assert.equal(await status(notIn), 'not_opted_in')
  for (const player of [unverified, notIn]) {
    for (const sql of [
      'select * from get_discovery_candidates()',
      'select * from get_random_candidate()',
      `select * from like_player('${target}')`,
      `select skip_player('${target}')`,
    ]) {
      await assert.rejects(db.as(player, sql), /discovery_unavailable/, sql)
    }
  }
  await assert.rejects(db.as(unverified, 'select * from get_my_matches()'), /discovery_unavailable/)
})

test('players can’t record an age check, or change anyone’s, even their own', async () => {
  const player = await db.addPlayer('Cheater_5')
  await assert.rejects(
    db.as(
      player,
      `insert into age_verifications (user_id, provider, provider_reference, method, outcome)
       values ($1, 'me', 'x', 'facial_estimation', 'passed')`,
      [player],
    ),
    DENIED,
  )
  await assert.rejects(db.as(player, 'select * from age_verifications'), DENIED)
  await assert.rejects(db.as(player, 'select * from moderation_actions'), DENIED)
  await assert.rejects(db.as(null, 'select * from age_verifications'), DENIED)
  // A date of birth on its own isn't verification.
  await db.updateDiscovery(player, { languages: ['pt'], discoverable: true })
  assert.equal(await status(player), 'unverified')
})

test('discovery stays shut for everyone while it’s switched off', async () => {
  const [viewer, other] = [await db.addMember('Viewer_6'), await db.addMember('Other_6')]
  await db.openDiscovery(false)
  try {
    assert.equal(await status(viewer), 'closed')
    await assert.rejects(cards(viewer), /discovery_unavailable/)
    await assert.rejects(
      db.as(viewer, 'select * from like_player($1)', [other]),
      /discovery_unavailable/,
    )
    await assert.rejects(db.as(viewer, 'select * from get_my_matches()'), /discovery_unavailable/)
  } finally {
    await db.openDiscovery()
  }
  assert.equal(await status(viewer), 'ready')
})

test('nobody logged out can use discovery', async () => {
  for (const sql of [
    'select * from get_discovery_status()',
    'select * from get_discovery_candidates()',
    'select * from get_random_candidate()',
    `select * from like_player(gen_random_uuid())`,
    'select * from get_my_matches()',
    `select * from update_discovery_settings('{}')`,
  ]) {
    await assert.rejects(db.as(null, sql), DENIED, sql)
  }
})

test('players who share a language come first, and a language filter keeps only them', async () => {
  const viewer = await db.addMember('Viewer_7', { languages: ['es'] })
  await db.updateDiscovery(viewer, { filter_country: 'UY' })
  const spanish = await db.addMember('Spanish_7', {
    languages: ['es', 'en'],
    country: 'UY',
    showCountry: true,
  })
  const english = await db.addMember('English_7', {
    languages: ['en'],
    country: 'UY',
    showCountry: true,
  })

  const shown = await cards(viewer)
  assert.deepEqual(
    shown.map(({ username, shares_language }) => [username, shares_language]),
    [
      ['Spanish_7', true],
      ['English_7', false],
    ],
  )
  assert.deepEqual(shown[0]?.languages, ['en', 'es'])

  await db.updateDiscovery(viewer, { filter_language: 'en' })
  assert.deepEqual(
    (await cards(viewer)).map(({ id }) => id),
    [spanish, english],
  )
  await db.updateDiscovery(viewer, { filter_language: 'pt' })
  assert.deepEqual(await cards(viewer), [])
})

test('a country filter only finds players who show their country, and hides the rest', async () => {
  const viewer = await db.addMember('Viewer_8')
  await db.addMember('Shows_8', { country: 'PE', showCountry: true })
  await db.addMember('Private_8', { country: 'PE', showCountry: false })

  await db.updateDiscovery(viewer, { filter_country: 'PE' })
  assert.deepEqual(await names(viewer), ['Shows_8'])

  // Without the filter, the private one is shown, without a country.
  await db.updateDiscovery(viewer, { filter_country: null })
  const shown = await cards(viewer)
  const hidden = shown.find(({ username }) => username === 'Private_8')
  assert.equal(hidden?.country_code, null)
  assert.equal(shown.find(({ username }) => username === 'Shows_8')?.country_code, 'PE')
})

test('cards show only what each player has chosen to show', async () => {
  const viewer = await db.addMember('Viewer_9')
  await db.updateDiscovery(viewer, { filter_country: 'CL' })
  const shy = await db.addMember('Shy_9', { country: 'CL', showCountry: true, showOnline: false })
  const open = await db.addMember('Open_9', { country: 'CL', showCountry: true, showOnline: true })
  // Neither has used discovery yet, so neither is online.
  const shown = await cards(viewer)
  assert.deepEqual(shown.map(({ username, online }) => [username, online]).sort(), [
    ['Open_9', false],
    ['Shy_9', false],
  ])
  // Now both have. Only one shows it.
  await cards(shy)
  await cards(open)
  const again = await cards(viewer)
  assert.equal(again.find(({ username }) => username === 'Open_9')?.online, true)
  assert.equal(again.find(({ username }) => username === 'Shy_9')?.online, false)
  assert.deepEqual(Object.keys(again[0] ?? {}).sort(), [
    'availability',
    'avatar_id',
    'country_code',
    'id',
    'languages',
    'online',
    'shares_language',
    'username',
  ])
})

test('private details can’t be read, directly or through discovery', async () => {
  const [viewer, other] = [await db.addMember('Viewer_10'), await db.addMember('Other_10')]
  for (const sql of [
    'select * from profiles where id = $1',
    'select * from public_profiles where id = $1',
    'select * from discovery_preferences where id = $1',
    'select * from discovery_actions where player_id = $1',
    'select * from matches where player_one_id = $1 or player_two_id = $1',
    'select * from player_blocks where blocker_id = $1',
  ]) {
    const rows = await db.as(viewer, sql, [other]).catch(() => [])
    assert.deepEqual(rows, [], sql)
  }
  await assert.rejects(db.as(viewer, 'select last_active_at from public_profiles'), DENIED)
  await assert.rejects(db.as(viewer, 'select * from auth.users'), DENIED)
})

test('pages are bounded, and asking again with the cards already held gives new ones', async () => {
  const viewer = await db.addMember('Viewer_11')
  await db.updateDiscovery(viewer, { filter_country: 'NZ' })
  for (let index = 1; index <= 5; index++) {
    await db.addMember(`Page_11_${index}`, { country: 'NZ', showCountry: true })
  }
  const first = await cards(viewer, 2)
  assert.equal(first.length, 2)
  const second = await cards(
    viewer,
    2,
    first.map(({ id }) => id),
  )
  const third = await cards(
    viewer,
    2,
    [...first, ...second].map(({ id }) => id),
  )
  const all = [...first, ...second, ...third].map(({ username }) => username)
  assert.equal(new Set(all).size, 5)
  assert.equal(all.length, 5)
  // The same order each time on the same day.
  assert.deepEqual(
    (await cards(viewer, 5)).map(({ id }) => id),
    [...first, ...second, ...third].map(({ id }) => id),
  )

  await assert.rejects(cards(viewer, 21), /invalid_request/)
  await assert.rejects(cards(viewer, 0), /invalid_request/)
  const tooMany = Array.from({ length: 101 }, () => viewer)
  await assert.rejects(cards(viewer, 5, tooMany), /invalid_request/)
})

test('an empty result is an empty list, not an error', async () => {
  const viewer = await db.addMember('Viewer_12')
  await db.updateDiscovery(viewer, { filter_country: 'AQ' })
  assert.deepEqual(await cards(viewer), [])
  assert.deepEqual(await db.as(viewer, 'select * from get_random_candidate()'), [])
})

test('the random player is eligible, and picking one changes nothing', async () => {
  const viewer = await db.addMember('Viewer_13')
  await db.updateDiscovery(viewer, { filter_country: 'IS' })
  const only = await db.addMember('Only_13', { country: 'IS', showCountry: true })
  await db.addMember('Hidden_13', { country: 'IS', showCountry: false })
  const [picked] = await db.as<Card>(viewer, 'select * from get_random_candidate()')
  assert.equal(picked?.id, only)
  assert.deepEqual(
    await db.owner('select * from discovery_actions where player_id = $1', [viewer]),
    [],
  )
  assert.deepEqual(
    await db.owner('select * from matches where $1 in (player_one_id, player_two_id)', [viewer]),
    [],
  )
})

test('settings are checked, and players can only change their own', async () => {
  const [me, someone] = [await db.addMember('Me_14'), await db.addMember('Someone_14')]
  const update = (changes: unknown) => db.updateDiscovery(me, changes as object)

  await assert.rejects(update({ discoverable: 'yes' }), /invalid_settings/)
  await assert.rejects(update({ languages: ['pt', 'xx'] }), /invalid_settings/)
  await assert.rejects(update({ languages: 'pt' }), /invalid_settings/)
  await assert.rejects(update({ filter_country: 'XX' }), /invalid_settings/)
  await assert.rejects(update({ filter_language: 'pt-BR' }), /invalid_settings/)
  await assert.rejects(update({ id: someone, discoverable: false }), /invalid_settings/)
  await assert.rejects(update({ languages: [] }), /languages_needed/)

  const [saved] = await update({ languages: ['es', 'pt', 'es'], show_online: true })
  assert.deepEqual(saved, {
    status: 'ready',
    discoverable: true,
    languages: ['es', 'pt'],
    show_online: true,
    filter_language: null,
    filter_country: null,
  })

  // Nobody can write the tables directly.
  for (const sql of [
    'update public_profiles set discoverable = false where id = $1',
    'insert into discovery_preferences (id) values ($1)',
  ]) {
    await assert.rejects(db.as(me, sql, [someone]), DENIED, sql)
  }
  assert.equal(await status(someone), 'ready')
})

test('the database and the app have the same countries for the filter', () => {
  const sql = readFileSync(
    new URL(
      '../supabase/migrations/20261214130000_add_discovery_and_matching.sql',
      import.meta.url,
    ),
    'utf8',
  )
  const list = /discovery_preferences_country_known check \(\s*country_code in \(([^)]*)\)/.exec(
    sql,
  )?.[1]
  assert.deepEqual(
    [...(list ?? '').matchAll(/'([^']+)'/g)].map(([, code]) => code),
    [...COUNTRY_CODES],
  )
})

test('asking too often is refused', async () => {
  const viewer = await db.addMember('Greedy_15')
  await db.owner(
    `insert into private.request_counts (player_id, kind, minute, this_minute, day, today)
     values ($1, 'browse', date_trunc('minute', clock_timestamp()), 60,
       (clock_timestamp() at time zone 'utc')::date, 2000)`,
    [viewer],
  )
  await assert.rejects(cards(viewer), /too_many_requests/)
  // Refused requests aren't counted.
  assert.deepEqual(
    await db.owner(
      `select this_minute from private.request_counts where player_id = $1 and kind = 'browse'`,
      [viewer],
    ),
    [{ this_minute: 60 }],
  )
})
