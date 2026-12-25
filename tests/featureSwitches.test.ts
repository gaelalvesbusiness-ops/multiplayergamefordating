// The separate controls for the sensitive features (Milestone 3 Step 5 corrections): Modo Casal,
// its activities, its restricted packs, view-once photos and the private camera. On a new
// database every one is off, and a function behind a switch that's off refuses before it looks
// at anything else, whatever the app, or someone imitating it, sends.
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { after, before, test } from 'node:test'
import { createDatabase } from './database.ts'
import { sampleJpeg } from './jpegSamples.ts'

const db = await createDatabase()
after(() => db.close())

const NOTICE = '2026-12-22-draft'
const PHOTO = sampleJpeg().toString('base64')
// Made-up ids: the switch is checked first, so they're never looked up.
const ANY = randomUUID()

let one: string
let two: string
before(async () => {
  one = await db.addMember()
  two = await db.addMember()
  // Friends, so nothing but a switch stands in the way.
  await db.closeRoom(one, await db.openRoom(one, two))
})

const refusal = (sql: string, values: unknown[] = []) =>
  db.as(one, sql, values).then(
    () => 'allowed',
    (error: Error) => error.message,
  )

const available = async (player: string) =>
  Object.fromEntries(
    (
      await db.as<{ feature: string; available: boolean }>(
        player,
        'select * from get_feature_availability()',
      )
    ).map(({ feature, available }) => [feature, available]),
  )

test('on a new database every switch is off, and the restricted and draft packs too', async () => {
  const switches = await db.owner<{ name: string; enabled: boolean }>(
    'select name, enabled from private.feature_switches order by name',
  )
  for (const name of [
    'truth_or_dare',
    'view_once_photos',
    'private_camera',
    'couples_mode',
    'couple_activities',
    'adult_area',
    'moderation_console',
  ]) {
    assert.ok(
      switches.some((each) => each.name === name),
      name,
    )
  }
  assert.deepEqual(
    switches.filter(({ enabled }) => enabled),
    [],
  )
  assert.deepEqual(await db.owner('select id, is_active from couple_activity_packs order by id'), [
    { id: 'essentials', is_active: true },
    { id: 'intimate', is_active: false },
    // Migration 50's Kama Sutra draft, awaiting the client's review: never drawn in a session.
    { id: 'kama_sutra', is_active: false },
  ])
  // A verified adult is offered none of them.
  assert.deepEqual(
    Object.entries(await available(one)).filter(([, on]) => on),
    [],
  )
})

const TRUTH_OR_DARE = [
  ['select * from invite_to_truth_or_dare($1, null)', () => [two]],
  [`select * from get_truth_or_dare_photo_consent($1)`, () => [ANY]],
  [`select * from get_truth_or_dare_photos($1)`, () => [ANY]],
] as const
const PHOTOS = [
  [`select set_truth_or_dare_photos($1, true, $2, 'pt-BR')`, () => [ANY, NOTICE]],
  ['select send_truth_or_dare_photo($1, 1, $2)', () => [ANY, PHOTO]],
  ['select * from open_truth_or_dare_photo($1)', () => [ANY]],
] as const
const COUPLES = [
  ['select * from create_couple_link()', () => []],
  ['select * from invite_couple_partner($1)', () => [two]],
  ['select * from get_my_couples()', () => []],
] as const
const ACTIVITIES = [
  [`select join_couple_activities($1, $2, 'pt-BR')`, () => [ANY, NOTICE]],
  ['select start_couple_session($1)', () => [ANY]],
  ['select * from get_couple_sessions($1)', () => [ANY]],
] as const

test('with everything off, every one of their functions refuses', async () => {
  for (const [sql, values] of [...TRUTH_OR_DARE, ...PHOTOS]) {
    assert.equal(await refusal(sql, values()), 'truth_or_dare_unavailable', sql)
  }
  for (const [sql, values] of [...COUPLES, ...ACTIVITIES]) {
    assert.equal(await refusal(sql, values()), 'couples_unavailable', sql)
  }
})

test('each switch is separate: the game without photos, Modo Casal without its activities', async () => {
  await db.setSwitch('truth_or_dare')
  await db.setSwitch('couples_mode')
  try {
    // The camera's switch on doesn't let a photo through: only the photos' switch does.
    await db.setSwitch('private_camera')
    for (const [sql, values] of PHOTOS) {
      assert.equal(await refusal(sql, values()), 'photos_unavailable', sql)
    }
    const offered = await available(one)
    assert.equal(offered.truth_or_dare, true)
    assert.equal(offered.view_once_photos, false)
    assert.equal(offered.private_camera, false)
    for (const [sql, values] of ACTIVITIES) {
      assert.equal(await refusal(sql, values()), 'couple_activities_unavailable', sql)
    }
    assert.equal(offered.couples_mode, true)
    assert.equal(offered.couple_activities, false)
    for (const [sql, values] of COUPLES) assert.equal(await refusal(sql, values()), 'allowed', sql)
  } finally {
    await db.setSwitch('private_camera', false)
    await db.setSwitch('couples_mode', false)
    await db.setSwitch('truth_or_dare', false)
  }
})

test('declining and reporting a photo never wait for a switch', async () => {
  // They look for the photo, and only the player it was sent to finds it.
  assert.equal(await refusal('select close_truth_or_dare_photo($1)', [ANY]), 'photo_not_found')
  assert.equal(
    await refusal(`select report_truth_or_dare_photo($1, 'spam')`, [ANY]),
    'photo_not_found',
  )
})

test('only the project owner turns them on: players and the secret key cannot', async () => {
  for (const run of [
    (sql: string) => db.as(one, sql),
    (sql: string) => db.as(null, sql),
    (sql: string) => db.asService(sql),
  ]) {
    await assert.rejects(
      run(`update private.feature_switches set enabled = true where name = 'view_once_photos'`),
      /permission denied/,
    )
    await assert.rejects(
      run(`update couple_activity_packs set is_active = true where id = 'intimate'`),
      /permission denied/,
    )
  }
  assert.equal((await available(one)).view_once_photos, false)
})
