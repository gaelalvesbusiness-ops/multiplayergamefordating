// Designated testers (add_designated_testers.sql): four switches that are off for everyone can be
// on for chosen accounts only. Shared things need both players to qualify; everything else that
// keeps players safe (age checks, agreements, blocks, suspensions, reports, clean-ups) still
// applies; players can't see or change who is a tester.
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { after, before, test } from 'node:test'
import { createDatabase } from './database.ts'
import { sampleJpeg } from './jpegSamples.ts'

const db = await createDatabase()
after(() => db.close())
before(async () => {
  await db.openDiscovery()
  await db.setSwitch('truth_or_dare')
  await db.setSwitch('seduction_cards')
  await db.setSwitch('quiz')
})

const DENIED = /permission denied/
const NOTICE = '2026-12-22-draft'
const PHOTO = sampleJpeg().toString('base64')
const FOUR = [
  'view_once_photos',
  'private_camera',
  'card_game_photos',
  'personalized_quiz_questions',
]

// --- Administration, as the project's owner ---------------------------------------------------

const takeTesters = (name: string, on = true) =>
  db.owner('update private.feature_switches set designated_testers = $2 where name = $1', [
    name,
    on,
  ])
const grant = async (
  feature: string,
  player: string,
  { until = null, version = null }: { until?: Date | null; version?: number | null } = {},
) =>
  (
    await db.owner<{ id: string }>(
      `select private.grant_feature_tester($1, $2, 'admin@test', $3, $4, 'designated tester') as id`,
      [feature, player, until, version],
    )
  )[0].id
const revoke = async (feature: string | null, player: string) =>
  (
    await db.owner<{ count: number }>(
      `select private.revoke_feature_tester($1, $2, 'admin@test') as count`,
      [feature, player],
    )
  )[0].count

const available = async (player: string, feature: string) =>
  (
    await db.as<{ available: boolean }>(
      player,
      'select available from get_feature_availability() where feature = $1',
      [feature],
    )
  )[0]?.available

async function friends(make = () => db.addMember()) {
  const one = await make()
  const two = await make()
  await db.closeRoom(one, await db.openRoom(one, two))
  return { one, two }
}

/** Runs `run` with photos and the camera taking designated testers, and puts them back after. */
async function withPhotoTesters<T>(run: () => Promise<T>, features = FOUR.slice(0, 3)) {
  for (const feature of features) await takeTesters(feature)
  try {
    return await run()
  } finally {
    for (const feature of features) await takeTesters(feature, false)
  }
}

// --- Verdade ou Desafio -----------------------------------------------------------------------

async function playing(one: string, two: string) {
  const game = (
    await db.as<{ game_id: string }>(one, 'select * from invite_to_truth_or_dare($1, $2)', [
      two,
      null,
    ])
  )[0].game_id
  await db.as(two, 'select accept_truth_or_dare($1)', [game])
  await db.as(one, 'select * from set_truth_or_dare_level($1, 1)', [game])
  await db.as(two, 'select * from set_truth_or_dare_level($1, 1)', [game])
  return game
}
const agree = async (player: string, game: string) =>
  (
    await db.as<{ segments: string[] }>(
      player,
      `select set_truth_or_dare_photos($1, true, $2, 'pt-BR') as segments`,
      [game, NOTICE],
    )
  )[0].segments
const consent = async (player: string, game: string) =>
  (
    await db.as<{ available: boolean }>(
      player,
      'select * from get_truth_or_dare_photo_consent($1)',
      [game],
    )
  )[0]
const spin = async (player: string, game: string, turn: number) =>
  (
    await db.as<{ segment_id: string }>(player, 'select * from spin_truth_or_dare($1, $2)', [
      game,
      turn,
    ])
  )[0].segment_id
const send = async (player: string, game: string, turn: number) =>
  (
    await db.as<{ id: string }>(player, 'select send_truth_or_dare_photo($1, $2, $3) as id', [
      game,
      turn,
      PHOTO,
    ])
  )[0].id
const open = (player: string, photo: string) =>
  db.as(player, 'select * from open_truth_or_dare_photo($1)', [photo])
const photoRow = async (photo: string) =>
  (
    await db.owner<{ status: string; removed_reason: string | null }>(
      'select status, removed_reason from view_once_photos where id = $1',
      [photo],
    )
  )[0]
const hasPicture = async (photo: string) =>
  (await db.owner('select 1 from private.view_once_photo_images where photo_id = $1', [photo]))
    .length > 0

async function onlyPhotos<T>(run: () => Promise<T>): Promise<T> {
  const others = `('truth', 'dare', 'surprise', 'special', 'partner_choice')`
  await db.owner(`update truth_or_dare_segments set is_active = false where id in ${others}`)
  try {
    return await run()
  } finally {
    await db.owner(`update truth_or_dare_segments set is_active = true where id in ${others}`)
  }
}

/** Two testers playing, both agreed, with a photo from `one` waiting on turn 1. */
async function testersSharing() {
  const { one, two } = await friends()
  for (const player of [one, two]) await grant('view_once_photos', player)
  const game = await playing(one, two)
  await agree(one, game)
  await agree(two, game)
  assert.equal(await onlyPhotos(() => spin(one, game, 1)), 'view_once_photo')
  return { one, two, game, photo: await send(one, game, 1) }
}

// --- Tests --------------------------------------------------------------------------------------

test('players can neither see nor change who is a tester', async () => {
  const player = await db.addMember()
  await grant('view_once_photos', player)
  for (const someone of [player, null]) {
    await assert.rejects(db.as(someone, 'select * from private.feature_testers'), DENIED)
    await assert.rejects(
      db.as(
        someone,
        `insert into private.feature_testers (feature, player_id, granted_by) values ('view_once_photos', $1, 'me')`,
        [player],
      ),
      DENIED,
    )
    await assert.rejects(
      db.as(someone, 'update private.feature_switches set designated_testers = true'),
      DENIED,
    )
    await assert.rejects(
      db.as(someone, `select private.grant_feature_tester('view_once_photos', $1, 'me')`, [player]),
      DENIED,
    )
    await assert.rejects(
      db.as(someone, `select private.revoke_feature_tester(null, $1, 'me')`, [player]),
      DENIED,
    )
    await assert.rejects(
      db.as(someone, `select private.is_feature_tester('view_once_photos', $1)`, [player]),
      DENIED,
    )
    await assert.rejects(
      db.as(someone, `select private.feature_is_on_for('view_once_photos', $1)`, [player]),
      DENIED,
    )
  }
  // The table has row-level security too, and nothing in the API names it.
  const [{ rls }] = await db.owner<{ rls: boolean }>(
    `select relrowsecurity as rls from pg_class where oid = 'private.feature_testers'::regclass`,
  )
  assert.equal(rls, true)
  // What a player can learn is about themself: the same rows and columns as before.
  const rows = await db.as<Record<string, unknown>>(
    player,
    'select * from get_feature_availability()',
  )
  assert.deepEqual(Object.keys(rows[0]).sort(), ['available', 'feature'])
  assert.equal(rows.length, 14)
})

test('only the four switches take testers, and a grant needs a real account', async () => {
  await assert.rejects(takeTesters('quiz'), /feature_switches_testers_known/)
  await assert.rejects(takeTesters('adult_area'), /feature_switches_testers_known/)
  const player = await db.addMember()
  await assert.rejects(grant('quiz', player), /feature_testers_feature_known/)
  await assert.rejects(grant('view_once_photos', randomUUID()), /player_not_found/)
  await assert.rejects(
    grant('view_once_photos', player, { until: new Date(Date.now() - 60_000) }),
    /invalid_request/,
  )
  // Nothing is automatic: a new account has no grant.
  const [{ count }] = await db.owner<{ count: number }>(
    'select count(*)::int as count from private.feature_testers where player_id = $1',
    [await db.addMember()],
  )
  assert.equal(count, 0)
})

test('a grant gives nothing until its switch takes testers; then only to the tester', async () => {
  const tester = await db.addMember()
  const other = await db.addMember()
  await grant('view_once_photos', tester)
  await grant('private_camera', tester)
  assert.equal(await available(tester, 'view_once_photos'), false)
  await withPhotoTesters(async () => {
    assert.equal(await available(tester, 'view_once_photos'), true)
    assert.equal(await available(tester, 'private_camera'), true)
    assert.equal(await available(other, 'view_once_photos'), false)
    assert.equal(await available(other, 'private_camera'), false)
    // The camera needs photos too.
    await revoke('view_once_photos', tester)
    assert.equal(await available(tester, 'private_camera'), false)
  })
})

test('Verdade ou Desafio: two testers can share photos; one tester and another player cannot', async () => {
  await withPhotoTesters(async () => {
    // Two testers.
    const both = await testersSharing()
    await open(both.two, both.photo)
    assert.equal((await photoRow(both.photo)).status, 'opened')
    assert.equal((await consent(both.one, both.game)).available, true)

    // A tester and a player who isn't one.
    const { one: tester, two: other } = await friends()
    await grant('view_once_photos', tester)
    const mixed = await playing(tester, other)
    assert.equal((await consent(tester, mixed)).available, false)
    assert.equal((await consent(other, mixed)).available, false)
    await assert.rejects(agree(other, mixed), /photos_unavailable/)
    // The tester may record their agreement, but it changes nothing: no photo on the wheel.
    assert.ok(!(await agree(tester, mixed)).includes('view_once_photo'))
    assert.notEqual(await spin(tester, mixed, 1), 'view_once_photo')
    await assert.rejects(send(tester, mixed, 1))

    // Two players who aren't testers.
    const none = await friends()
    const game = await playing(none.one, none.two)
    await assert.rejects(agree(none.one, game), /photos_unavailable/)
    await assert.rejects(agree(none.two, game), /photos_unavailable/)
  })
})

test('missing agreement, a block and a suspension still stop testers', async () => {
  await withPhotoTesters(async () => {
    // Only one agreed: the photo isn't on the wheel.
    const { one, two } = await friends()
    for (const player of [one, two]) await grant('view_once_photos', player)
    const game = await playing(one, two)
    assert.ok(!(await agree(one, game)).includes('view_once_photo'))

    // A block between two testers.
    const blocked = await testersSharing()
    await db.as(blocked.two, 'select block_player($1)', [blocked.one])
    // The block ends the game too, which is what removes the photo here.
    assert.equal((await photoRow(blocked.photo)).status, 'removed')
    assert.equal(await hasPicture(blocked.photo), false)

    // A suspended tester.
    const suspended = await db.addMember()
    await grant('view_once_photos', suspended)
    assert.equal(await available(suspended, 'view_once_photos'), true)
    await db.owner(
      `insert into moderation_actions (user_id, action, reason, created_by)
       values ($1, 'suspend', 'test', 'admin@test')`,
      [suspended],
    )
    assert.equal(await available(suspended, 'view_once_photos'), false)
  })
})

test('a revoked grant counts for nothing at once, and the clean-up removes what was waiting', async () => {
  await withPhotoTesters(async () => {
    const { one, two, photo } = await testersSharing()
    assert.equal(await revoke('view_once_photos', two), 1)
    assert.equal(await available(two, 'view_once_photos'), false)
    await assert.rejects(open(two, photo), /photos_unavailable/)
    await db.owner('select private.delete_old_photos()')
    assert.deepEqual(await photoRow(photo), { status: 'removed', removed_reason: 'not_allowed' })
    assert.equal(await hasPicture(photo), false)
    // Revoking again changes nothing; granting again gives a new grant, the only one in force.
    assert.equal(await revoke('view_once_photos', two), 0)
    await grant('view_once_photos', two)
    await grant('view_once_photos', two)
    const grants = await db.owner<{ in_force: boolean }>(
      `select revoked_at is null as in_force from private.feature_testers
       where player_id = $1 and feature = 'view_once_photos'`,
      [two],
    )
    assert.equal(grants.length, 3)
    assert.equal(grants.filter((row) => row.in_force).length, 1)
    assert.equal(await available(one, 'view_once_photos'), true)
  })
})

test('an expired grant counts for nothing', async () => {
  await withPhotoTesters(async () => {
    const player = await db.addMember()
    await db.owner(
      `insert into private.feature_testers (feature, player_id, granted_by, granted_at, expires_at)
       values ('view_once_photos', $1, 'admin@test', now() - interval '2 hours', now() - interval '1 hour')`,
      [player],
    )
    assert.equal(await available(player, 'view_once_photos'), false)
    const later = await db.addMember()
    await grant('view_once_photos', later, { until: new Date(Date.now() + 3_600_000) })
    assert.equal(await available(later, 'view_once_photos'), true)
  })
})

test('the switches still decide first: off for testers at once, or on for everyone', async () => {
  const tester = await db.addMember()
  const other = await db.addMember()
  await grant('view_once_photos', tester)
  await withPhotoTesters(async () => {
    assert.equal(await available(tester, 'view_once_photos'), true)
    // The emergency stop for testers: every switch's designated_testers off.
    await db.owner('update private.feature_switches set designated_testers = false')
    assert.equal(await available(tester, 'view_once_photos'), false)
    await takeTesters('view_once_photos')
    // On for everyone: a grant isn't needed.
    await db.setSwitch('view_once_photos')
    try {
      assert.equal(await available(other, 'view_once_photos'), true)
    } finally {
      await db.setSwitch('view_once_photos', false)
    }
  })
})

// --- Cartas da Sedução --------------------------------------------------------------------------

interface Photos {
  available: boolean
  allowed: boolean
}
const WITH_PHOTO = 'romance.perfect_date'
const cardPhotos = async (player: string, room: string) =>
  (
    await db.as<{ game: { id: string; photos: Photos | null } | null }>(
      player,
      'select get_card_game($1) as game',
      [room],
    )
  )[0].game
const agreeCards = async (player: string, session: string) =>
  (
    await db.as<{ allowed: boolean }>(
      player,
      `select set_card_game_photos($1, true, $2, 'pt-BR') as allowed`,
      [session, NOTICE],
    )
  )[0].allowed

async function cardGame(one: string, two: string) {
  const room = await db.openRoom(one, two)
  for (const player of [one, two]) {
    await db.as(player, `select set_card_game_ready($1, 'seduction', true, 1)`, [room])
  }
  const session = (await cardPhotos(one, room))?.id ?? ''
  await db.owner(
    'delete from private.seduction_card_decks where session_id = $1 and card_id = $2',
    [session, WITH_PHOTO],
  )
  await db.owner(
    'insert into private.seduction_card_decks (session_id, position, card_id) values ($1, -1, $2)',
    [session, WITH_PHOTO],
  )
  return { room, session }
}

test('Cartas da Sedução: photos only when both players are testers for photos and card photos', async () => {
  await withPhotoTesters(async () => {
    const one = await db.addMember()
    const two = await db.addMember()
    const other = await db.addMember()
    for (const player of [one, two]) {
      await grant('view_once_photos', player)
      await grant('card_game_photos', player)
    }
    // Photos without card photos isn't enough.
    await grant('view_once_photos', other)
    assert.equal(await available(one, 'seduction_card_photos'), true)
    assert.equal(await available(other, 'seduction_card_photos'), false)
    assert.equal(await available(one, 'seduction_card_camera'), false)
    await grant('private_camera', one)
    assert.equal(await available(one, 'seduction_card_camera'), true)

    const shared = await cardGame(one, two)
    assert.equal((await cardPhotos(one, shared.room))?.photos?.available, true)
    await agreeCards(one, shared.session)
    assert.equal(await agreeCards(two, shared.session), true)
    await db.as(one, 'select draw_seduction_card($1, 1)', [shared.session])
    const photo = (
      await db.as<{ id: string }>(one, 'select send_card_game_photo($1, 1, $2) as id', [
        shared.session,
        PHOTO,
      ])
    )[0].id
    await db.as(two, 'select * from open_card_game_photo($1)', [photo])
    assert.equal((await photoRow(photo)).status, 'opened')

    const mixed = await cardGame(one, other)
    assert.equal((await cardPhotos(one, mixed.room))?.photos, null)
    assert.equal((await cardPhotos(other, mixed.room))?.photos, null)
    await assert.rejects(agreeCards(other, mixed.session), /photos_unavailable/)
  })
})

// --- Minha curiosidade ------------------------------------------------------------------------

const status = async (player: string) =>
  (await db.as<{ available: boolean }>(player, 'select * from get_quiz_question_status()'))[0]
const write = async (player: string, partner: string, body: string) =>
  (
    await db.as<{ question_id: string }>(player, 'select * from create_quiz_question($1, $2, $3)', [
      partner,
      body,
      ['Sim', 'Não', 'Talvez'],
    ])
  )[0]
const inviteQuiz = async (player: string, partner: string) =>
  (
    await db.as<{ session_id: string }>(player, `select * from invite_to_quiz($1, 'attraction')`, [
      partner,
    ])
  )[0].session_id
const customIn = async (session: string) =>
  (
    await db.owner<{ question_ids: string[] }>(
      'select question_ids from quiz_sessions where id = $1',
      [session],
    )
  )[0].question_ids.filter((id) => id.startsWith('custom.'))
const canSkip = async (player: string | null, session: string) =>
  (
    await db.as<{ can: boolean }>(player, 'select can_skip_quiz_questions($1) as can', [session], {
      readOnly: true,
    })
  )[0].can
const skipQuestion = (player: string, session: string) =>
  db.as(player, `select * from submit_quiz_answer($1, 1, 'skipped', $2)`, [session, randomUUID()])

test('Minha curiosidade: only testers who confirmed test.8 or later, and only between two of them', async () => {
  await takeTesters('personalized_quiz_questions')
  await db.owner('update private.quiz_question_settings set per_day = 10')
  try {
    const make = () => db.addPlayer()
    const { one, two } = await friends(make)
    const other = await make()
    await db.closeRoom(one, await db.openRoom(one, other))

    // A grant needs the app version every phone of the tester has: an older app can't show the
    // questions.
    await assert.rejects(grant('personalized_quiz_questions', one), /feature_testers_app_version/)
    await assert.rejects(
      grant('personalized_quiz_questions', one, { version: 7 }),
      /feature_testers_app_version/,
    )
    await grant('personalized_quiz_questions', one, { version: 8 })
    await grant('personalized_quiz_questions', two, { version: 9 })

    assert.equal((await status(one)).available, true)
    assert.equal((await status(other)).available, false)
    assert.equal(await available(other, 'personalized_quiz_questions'), false)
    await assert.rejects(write(other, one, 'Uma pergunta?'), /quiz_questions_unavailable/)

    // Between two testers: asked, and skipping works.
    await write(one, two, 'Pergunta para um testador?')
    const shared = await inviteQuiz(one, two)
    assert.equal((await customIn(shared)).length, 1)
    await db.as(two, 'select accept_quiz($1)', [shared])
    await skipQuestion(one, shared)

    // A tester and a player who isn't one: written, but never asked; no skipping.
    await write(one, other, 'Pergunta que vai esperar?')
    const mixed = await inviteQuiz(one, other)
    assert.equal((await customIn(mixed)).length, 0)
    await db.as(other, 'select accept_quiz($1)', [mixed])
    // Refused with the code test.8 already knows, so it drops the skip instead of sending it again.
    await assert.rejects(skipQuestion(one, mixed), /invalid_request/)
    await assert.rejects(skipQuestion(other, mixed), /invalid_request/)
    // Apps from test.9 ask first, and offer skipping only where it works.
    assert.equal(await canSkip(one, shared), true)
    assert.equal(await canSkip(two, shared), true)
    assert.equal(await canSkip(one, mixed), false)
    assert.equal(await canSkip(other, mixed), false)
    await assert.rejects(canSkip(other, shared), /quiz_not_found/)
    await assert.rejects(canSkip(null, shared), /not_logged_in|permission denied/)

    // Revoked: the next quiz between the two has no written question.
    await db.as(one, 'select close_quiz($1)', [shared])
    await write(one, two, 'Mais uma pergunta?')
    await revoke('personalized_quiz_questions', two)
    const after = await inviteQuiz(one, two)
    assert.equal((await customIn(after)).length, 0)
  } finally {
    await db.owner('update private.quiz_question_settings set per_day = 2')
    await takeTesters('personalized_quiz_questions', false)
  }
})

test('deleting an account deletes its grants', async () => {
  const player = await db.addMember()
  await grant('view_once_photos', player)
  await db.owner('delete from auth.users where id = $1', [player])
  const rows = await db.owner('select 1 from private.feature_testers where player_id = $1', [
    player,
  ])
  assert.equal(rows.length, 0)
})
