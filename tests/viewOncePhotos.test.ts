// View-once photos on Verdade ou Desafio's wheel (add_view_once_photos.sql): who can send and
// open them, that a photo opens once, and that its picture is deleted when it should be, whatever
// the app asks.
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createDatabase } from './database.ts'
import { EXIF, sampleJpeg } from './jpegSamples.ts'

const db = await createDatabase()
after(() => db.close())
before(async () => {
  await db.openDiscovery()
  await db.setSwitch('truth_or_dare')
  await db.setSwitch('view_once_photos')
})

const NOTICE = '2026-12-22-draft'
const DENIED = /permission denied/
const PHOTO = sampleJpeg().toString('base64')

interface Photo {
  photo_id: string
  turn_number: number
  sent_by_me: boolean
  prompt_id: string | null
  status: string
  width: number
  height: number
  reported_by_me: boolean
}

// --- Verdade ou Desafio ------------------------------------------------------------------------

const invite = async (player: string, partner: string, turns: number | null = null) =>
  (
    await db.as<{ game_id: string }>(player, 'select * from invite_to_truth_or_dare($1, $2)', [
      partner,
      turns,
    ])
  )[0].game_id

/** A game between the two, being played at level 1. */
async function playing(one: string, two: string, turns: number | null = null) {
  const game = await invite(one, two, turns)
  await db.as(two, 'select accept_truth_or_dare($1)', [game])
  await db.as(one, 'select * from set_truth_or_dare_level($1, 1)', [game])
  await db.as(two, 'select * from set_truth_or_dare_level($1, 1)', [game])
  return game
}

const spin = async (player: string, game: string, turn: number) =>
  (
    await db.as<{ segment_id: string; turn_status: string; prompt_id: string | null }>(
      player,
      'select * from spin_truth_or_dare($1, $2)',
      [game, turn],
    )
  )[0]
const resolveTurn = (player: string, game: string, turn: number, outcome: string) =>
  db.as(player, 'select resolve_truth_or_dare_turn($1, $2, $3)', [game, turn, outcome])
const gameOf = async (game: string) =>
  (
    await db.owner<{ status: string; turn_number: number; segments: string[] }>(
      'select status, turn_number, segments from truth_or_dare_games where id = $1',
      [game],
    )
  )[0]
const turnOf = async (game: string, turn: number) =>
  (
    await db.owner<{ status: string; segment_id: string }>(
      'select status, segment_id from truth_or_dare_turns where game_id = $1 and turn_number = $2',
      [game, turn],
    )
  )[0]

/** Only the photo is on the wheel while `run` runs, so a spin lands on it. */
async function onlyPhotos<T>(run: () => Promise<T>): Promise<T> {
  await db.owner(
    `update truth_or_dare_segments set is_active = false
     where id in ('truth', 'dare', 'surprise', 'special', 'partner_choice')`,
  )
  try {
    return await run()
  } finally {
    await db.owner(
      `update truth_or_dare_segments set is_active = true
       where id in ('truth', 'dare', 'surprise', 'special', 'partner_choice')`,
    )
  }
}

// --- Photos ------------------------------------------------------------------------------------

const consentOf = async (player: string, game: string) =>
  (
    await db.as<{
      available: boolean
      age_checked: boolean
      my_agreed: boolean
      partner_agreed: boolean
      notice_version: string
    }>(player, 'select * from get_truth_or_dare_photo_consent($1)', [game])
  )[0]
const agree = async (player: string, game: string, version = NOTICE) =>
  (
    await db.as<{ segments: string[] }>(
      player,
      `select set_truth_or_dare_photos($1, true, $2, 'pt-BR') as segments`,
      [game, version],
    )
  )[0].segments
const withdraw = async (player: string, game: string) =>
  (
    await db.as<{ segments: string[] }>(
      player,
      'select set_truth_or_dare_photos($1, false) as segments',
      [game],
    )
  )[0].segments
const send = async (player: string, game: string, turn: number, image = PHOTO) =>
  (
    await db.as<{ id: string }>(player, 'select send_truth_or_dare_photo($1, $2, $3) as id', [
      game,
      turn,
      image,
    ])
  )[0].id
const open = async (player: string, photo: string) =>
  (
    await db.as<{ status: string; image: string | null; width: number; height: number }>(
      player,
      'select * from open_truth_or_dare_photo($1)',
      [photo],
    )
  )[0]
const closePhoto = async (player: string, photo: string) =>
  (
    await db.as<{ status: string }>(player, 'select close_truth_or_dare_photo($1) as status', [
      photo,
    ])
  )[0].status
const report = (player: string, photo: string, reason = 'inappropriate', details?: string) =>
  db.as(player, 'select report_truth_or_dare_photo($1, $2, $3)', [photo, reason, details ?? null])
const photosOf = (player: string, game: string) =>
  db.as<Photo>(player, 'select * from get_truth_or_dare_photos($1)', [game])
const photoRow = async (photo: string) =>
  (
    await db.owner<{
      status: string
      removed_reason: string | null
      report_id: string | null
      byte_size: number
    }>('select status, removed_reason, report_id, byte_size from view_once_photos where id = $1', [
      photo,
    ])
  )[0]
const hasPicture = async (photo: string) =>
  (await db.owner('select 1 from private.view_once_photo_images where photo_id = $1', [photo]))
    .length > 0
const cleanUp = () => db.owner('select private.delete_old_photos()')

// --- Players -----------------------------------------------------------------------------------

/** Two verified adults who are friends: one invited the other, and their room has closed. */
async function friends() {
  const one = await db.addMember()
  const two = await db.addMember()
  await db.closeRoom(one, await db.openRoom(one, two))
  return { one, two }
}

/** Two friends playing, who have both agreed to photos. */
async function sharing(turns: number | null = null) {
  const players = await friends()
  const game = await playing(players.one, players.two, turns)
  await agree(players.one, game)
  await agree(players.two, game)
  return { ...players, game }
}

/** As sharing(), with a photo from player one, on turn 1, waiting for player two. */
async function photoSent(turns: number | null = null) {
  const players = await sharing(turns)
  await onlyPhotos(() => spin(players.one, players.game, 1))
  const photo = await send(players.one, players.game, 1)
  return { ...players, photo }
}

const suspend = (player: string) =>
  db.asService(
    `insert into moderation_actions (user_id, action, reason, created_by)
     values ($1, 'suspend', 'test', 'moderator')`,
    [player],
  )

// --- Tests -------------------------------------------------------------------------------------

test('the photo is on the wheel only for two verified adults who have both agreed, for that game', async () => {
  const { one, two } = await friends()
  const game = await playing(one, two)
  assert.ok(!(await gameOf(game)).segments.includes('view_once_photo'))
  assert.deepEqual(await consentOf(one, game), {
    available: true,
    age_checked: true,
    my_agreed: false,
    partner_agreed: false,
    notice_version: NOTICE,
  })

  // One isn't enough.
  assert.ok(!(await agree(one, game)).includes('view_once_photo'))
  assert.deepEqual(await consentOf(two, game), {
    available: true,
    age_checked: true,
    my_agreed: false,
    partner_agreed: true,
    notice_version: NOTICE,
  })
  // Both, and it's on.
  assert.ok((await agree(two, game)).includes('view_once_photo'))
  // Agreeing again changes nothing; an old notice isn't enough.
  await agree(two, game)
  await assert.rejects(agree(two, game, '2020-01-01'), /photo_notice_outdated/)
  const [{ count }] = await db.owner<{ count: number }>(
    'select count(*)::int as count from view_once_photo_consents where game_id = $1',
    [game],
  )
  assert.equal(count, 2)
  // The prompt it draws is a photo, at levels 1 and 2 only.
  const result = await onlyPhotos(() => spin(one, game, 1))
  assert.equal(result.segment_id, 'view_once_photo')
  assert.match(result.prompt_id ?? '', /^photo\./)

  // Only for this game: another game between them starts without it.
  await resolveTurn(one, game, 1, 'skipped')
  await db.as(one, 'select close_truth_or_dare($1)', [game])
  const next = await playing(one, two)
  assert.ok(!(await gameOf(next)).segments.includes('view_once_photo'))

  // Someone without a passed age check can't agree, and sees why.
  const unverified = await db.addPlayer()
  const friend = await db.addMember()
  await db.closeRoom(friend, await db.openRoom(friend, unverified))
  const theirs = await playing(friend, unverified)
  assert.equal((await consentOf(unverified, theirs)).age_checked, false)
  await assert.rejects(agree(unverified, theirs), /photo_age_check_needed/)
  await agree(friend, theirs)
  assert.ok(!(await gameOf(theirs)).segments.includes('view_once_photo'))
})

test('nothing is offered while the switch is off, and the database says what’s available', async () => {
  const { one, two } = await friends()
  const game = await playing(one, two)
  const available = async () =>
    (
      await db.as<{ available: boolean }>(
        one,
        `select available from get_feature_availability() where feature = 'view_once_photos'`,
      )
    )[0].available
  assert.equal(await available(), true)

  await db.setSwitch('view_once_photos', false)
  try {
    assert.equal(await available(), false)
    assert.equal((await consentOf(one, game)).available, false)
    await assert.rejects(agree(one, game), /photos_unavailable/)
    // Withdrawing always works.
    await withdraw(one, game)
  } finally {
    await db.setSwitch('view_once_photos')
  }

  // With both agreed, turning the switch off takes the photo off the wheel.
  await agree(one, game)
  await agree(two, game)
  await db.setSwitch('view_once_photos', false)
  try {
    // With only the photo on, nothing is left on the wheel to spin.
    await assert.rejects(
      onlyPhotos(() => spin(one, game, 1)),
      /invalid_request/,
    )
  } finally {
    await db.setSwitch('view_once_photos')
  }
})

test('the player whose turn it is sends a photo, once, which ends the turn', async () => {
  const { one, two, game } = await sharing()
  await onlyPhotos(() => spin(one, game, 1))

  // Only the photo ends a photo turn as done, and only the player whose turn it is sends it.
  await assert.rejects(resolveTurn(one, game, 1, 'done'), /photo_not_sent/)
  await assert.rejects(send(two, game, 1), /not_your_turn/)
  // Only a JPEG with nothing in it but the picture.
  await assert.rejects(send(one, game, 1, 'not base64 at all!'), /invalid_photo/)
  await assert.rejects(
    send(one, game, 1, Buffer.from('a photo, honestly').toString('base64')),
    /invalid_photo/,
  )
  await assert.rejects(
    send(one, game, 1, sampleJpeg({ extra: [EXIF] }).toString('base64')),
    /invalid_photo/,
  )
  await assert.rejects(
    send(one, game, 1, sampleJpeg({ width: 3000 }).toString('base64')),
    /photo_too_large/,
  )
  await assert.rejects(send(one, game, 1, 'A'.repeat(1_500_000)), /photo_too_large/)

  const photo = await send(one, game, 1)
  // Again (a second tap, a retry): the same photo.
  assert.equal(await send(one, game, 1), photo)
  assert.equal((await turnOf(game, 1)).status, 'done')
  assert.equal((await gameOf(game)).turn_number, 2)
  assert.equal((await photoRow(photo)).byte_size, sampleJpeg().length)

  const [mine] = await photosOf(one, game)
  assert.equal(mine.sent_by_me, true)
  assert.equal(mine.status, 'waiting')
  assert.match(mine.prompt_id ?? '', /^photo\./)
  assert.deepEqual([mine.width, mine.height], [640, 480])
  const [theirs] = await photosOf(two, game)
  assert.equal(theirs.sent_by_me, false)

  // A photo turn that isn't on screen takes nothing.
  await assert.rejects(send(two, game, 2), /invalid_request/)
  await assert.rejects(send(one, game, 5), /invalid_request/)
})

test('a photo opens once, for the player it was sent to, and never again', async () => {
  const { one, two, game, photo } = await photoSent()
  const stranger = await db.addMember()

  await assert.rejects(open(one, photo), /photo_not_found/)
  await assert.rejects(open(stranger, photo), /photo_not_found/)
  await assert.rejects(photosOf(stranger, game), /truth_or_dare_not_found/)

  const first = await open(two, photo)
  assert.equal(first.status, 'opened')
  assert.equal(first.image, PHOTO)
  assert.deepEqual([first.width, first.height], [640, 480])
  // Any later request, from any device: no picture.
  const second = await open(two, photo)
  assert.equal(second.status, 'opened')
  assert.equal(second.image, null)
  assert.equal((await photosOf(one, game))[0].status, 'opened')

  // The picture is kept, hidden from both, for the report window; then it's deleted.
  assert.equal(await hasPicture(photo), true)
  await cleanUp()
  assert.equal(await hasPicture(photo), true)
  await db.owner(
    `update private.view_once_photo_images set delete_after = now() - interval '1 second'
     where photo_id = $1`,
    [photo],
  )
  await cleanUp()
  assert.equal(await hasPicture(photo), false)
  assert.equal((await photoRow(photo)).status, 'opened')
})

test('declining, taking back and expiry delete the picture at once', async () => {
  const declined = await photoSent()
  // Only the two can close it.
  await assert.rejects(closePhoto(await db.addMember(), declined.photo), /photo_not_found/)
  assert.equal(await closePhoto(declined.two, declined.photo), 'declined')
  assert.equal(await hasPicture(declined.photo), false)
  assert.equal((await open(declined.two, declined.photo)).image, null)

  const unsent = await photoSent()
  assert.equal(await closePhoto(unsent.one, unsent.photo), 'removed')
  assert.equal((await photoRow(unsent.photo)).removed_reason, 'unsent')
  assert.equal(await hasPicture(unsent.photo), false)
  assert.equal((await open(unsent.two, unsent.photo)).status, 'removed')
  // Closing it again changes nothing.
  assert.equal(await closePhoto(unsent.one, unsent.photo), 'removed')

  // Not opened in time: the recipient sees it expired, and the picture goes.
  const late = await photoSent()
  await db.owner(
    `update view_once_photos set expires_at = now() - interval '1 second' where id = $1`,
    [late.photo],
  )
  assert.equal((await photosOf(late.two, late.game))[0].status, 'expired')
  const opened = await open(late.two, late.photo)
  assert.deepEqual([opened.status, opened.image], ['expired', null])
  assert.equal(await hasPicture(late.photo), false)

  // The clean-up does the same for nobody asking.
  const forgotten = await photoSent()
  await db.owner(
    `update view_once_photos set expires_at = now() - interval '1 second' where id = $1`,
    [forgotten.photo],
  )
  await cleanUp()
  assert.equal((await photoRow(forgotten.photo)).status, 'expired')
  assert.equal(await hasPicture(forgotten.photo), false)
})

test('withdrawing removes the game’s waiting photos and skips a photo turn on screen', async () => {
  const { one, two, game, photo } = await photoSent()
  // Player two's turn lands on a photo too.
  await onlyPhotos(() => spin(two, game, 2))
  assert.equal((await turnOf(game, 2)).status, 'open')

  // Withdrawing works with the switch off.
  await db.setSwitch('view_once_photos', false)
  try {
    const segments = await withdraw(one, game)
    assert.ok(!segments.includes('view_once_photo'))
  } finally {
    await db.setSwitch('view_once_photos')
  }
  assert.equal((await photoRow(photo)).status, 'removed')
  assert.equal((await photoRow(photo)).removed_reason, 'withdrawn')
  assert.equal(await hasPicture(photo), false)
  assert.equal((await turnOf(game, 2)).status, 'skipped')
  assert.equal((await gameOf(game)).turn_number, 3)
  assert.deepEqual(
    [(await consentOf(two, game)).my_agreed, (await consentOf(two, game)).partner_agreed],
    [true, false],
  )
  // It can't be opened: it's gone.
  const opened = await open(two, photo)
  assert.deepEqual([opened.status, opened.image], ['removed', null])
})

test('blocking, or the game ending before its last turn, removes waiting photos at once', async () => {
  // The game ends: the other player leaves.
  const left = await photoSent()
  await db.as(left.two, 'select close_truth_or_dare($1)', [left.game])
  assert.equal((await photoRow(left.photo)).removed_reason, 'game_ended')
  assert.equal(await hasPicture(left.photo), false)

  // A completed game's photo can still be opened, until a block.
  const done = await photoSent(2)
  await onlyPhotos(() => spin(done.two, done.game, 2))
  await resolveTurn(done.two, done.game, 2, 'skipped')
  assert.equal((await gameOf(done.game)).status, 'completed')
  assert.equal((await photosOf(done.two, done.game))[0].status, 'waiting')
  await db.as(done.two, 'select block_player($1)', [done.one])
  assert.equal((await photoRow(done.photo)).status, 'removed')
  assert.equal((await photoRow(done.photo)).removed_reason, 'blocked')
  assert.equal(await hasPicture(done.photo), false)
})

test('a photo can’t be opened once the two can no longer share photos, and the clean-up removes it', async () => {
  // An age check that lapses, a suspension, a friendship that ends, a match that ends.
  const lapsed = await photoSent(2)
  const suspended = await photoSent(2)
  const unfriended = await photoSent(2)

  const one = await db.addMember()
  const two = await db.addMember()
  const match = await db.makeMatch(one, two)
  const game = await playing(one, two, 2)
  await agree(one, game)
  await agree(two, game)
  await onlyPhotos(() => spin(one, game, 1))
  const matched = { one, two, game, photo: await send(one, game, 1) }

  // Complete them all, so nothing but the clean-up would remove the photos.
  for (const each of [lapsed, suspended, unfriended, matched]) {
    await onlyPhotos(() => spin(each.two, each.game, 2))
    await resolveTurn(each.two, each.game, 2, 'skipped')
  }

  await db.recordAgeCheck(lapsed.one, 'revoked')
  await suspend(suspended.one)
  await db.owner(
    'delete from friendships where player_one_id = least($1::uuid, $2::uuid) and player_two_id = greatest($1::uuid, $2::uuid)',
    [unfriended.one, unfriended.two],
  )
  await db.as(matched.two, 'select remove_match($1)', [match])

  await assert.rejects(open(lapsed.two, lapsed.photo), /photo_unavailable/)
  await assert.rejects(open(suspended.two, suspended.photo), /photo_unavailable/)
  await assert.rejects(open(unfriended.two, unfriended.photo), /photo_unavailable/)
  await assert.rejects(open(matched.two, matched.photo), /photo_unavailable/)

  await cleanUp()
  for (const each of [lapsed, suspended, unfriended, matched]) {
    assert.equal((await photoRow(each.photo)).removed_reason, 'not_allowed')
    assert.equal(await hasPicture(each.photo), false)
  }
})

test('a report keeps the picture for moderators until it’s reviewed, and the sender is never told', async () => {
  const { one, two, game, photo } = await photoSent()
  // Only the player it was sent to reports it here.
  await assert.rejects(report(one, photo), /photo_not_found/)
  await assert.rejects(report(two, photo, 'not a reason'), /invalid_report/)

  await report(two, photo, 'inappropriate', 'Not what the prompt asked for.')
  const row = await photoRow(photo)
  // Reported unopened: declined, but its picture kept.
  assert.equal(row.status, 'declined')
  assert.equal(await hasPicture(photo), true)
  const [filed] = await db.owner<{ reporter_id: string; reported_id: string; context: string }>(
    'select reporter_id, reported_id, context from player_reports where id = $1',
    [row.report_id],
  )
  assert.deepEqual(filed, { reporter_id: two, reported_id: one, context: 'photo' })
  assert.equal((await photosOf(two, game))[0].reported_by_me, true)
  assert.equal((await photosOf(one, game))[0].reported_by_me, false)

  // Kept through the clean-up, past every time limit, while the report is open.
  await db.owner(
    `update private.view_once_photo_images set delete_after = now() - interval '1 day'
     where photo_id = $1`,
    [photo],
  )
  await cleanUp()
  assert.equal(await hasPicture(photo), true)
  // A moderator closes it: the next clean-up deletes the picture.
  await db.owner(
    `update player_reports set status = 'dismissed', reviewed_at = now() where id = $1`,
    [row.report_id],
  )
  await cleanUp()
  assert.equal(await hasPicture(photo), false)

  // An opened photo, by a player who already reported the sender: the photo joins that report.
  const again = await photoSent()
  await db.as(again.two, `select report_player($1, 'spam')`, [again.one])
  assert.equal((await open(again.two, again.photo)).image, PHOTO)
  await report(again.two, again.photo, 'harassment')
  const [{ id }] = await db.owner<{ id: string }>(
    `select id from player_reports where reporter_id = $1 and status = 'open'`,
    [again.two],
  )
  assert.equal((await photoRow(again.photo)).report_id, id)
  assert.equal((await photoRow(again.photo)).status, 'opened')
  await db.owner(
    `update private.view_once_photo_images set delete_after = now() - interval '1 second'
     where photo_id = $1`,
    [again.photo],
  )
  await cleanUp()
  assert.equal(await hasPicture(again.photo), true)
})

test('a player sends at most so many photos a day', async () => {
  await db.owner('update private.photo_settings set photos_per_day = 1')
  try {
    // One photo today, in one game; another friend, another game.
    const { one } = await photoSent()
    const friend = await db.addMember()
    await db.closeRoom(one, await db.openRoom(one, friend))
    const other = await playing(one, friend)
    await agree(one, other)
    await agree(friend, other)
    await onlyPhotos(() => spin(one, other, 1))
    await assert.rejects(send(one, other, 1), /too_many_photos/)
  } finally {
    await db.owner('update private.photo_settings set photos_per_day = 20')
  }
})

test('both players are told of each change, with an empty message', async () => {
  const { one, two, game } = await sharing()
  await onlyPhotos(() => spin(one, game, 1))
  await db.owner('truncate realtime.messages')
  const photo = await send(one, game, 1)
  await open(two, photo)
  const sent = await db.owner<{ topic: string; payload: object }>(
    `select topic, payload from realtime.messages where event = 'truth_or_dare'`,
  )
  assert.deepEqual(
    [...new Set(sent.map(({ topic }) => topic))].sort(),
    [`player:${one}`, `player:${two}`].sort(),
  )
  for (const { payload } of sent) assert.deepEqual(payload, {})
})

test('players can’t reach photos, pictures or agreements any other way', async () => {
  const { one, two, photo } = await photoSent()
  for (const player of [one, two, null]) {
    for (const table of ['view_once_photos', 'view_once_photo_consents']) {
      await assert.rejects(db.as(player, `select * from ${table}`), DENIED)
      await assert.rejects(db.as(player, `update ${table} set id = id`), DENIED)
      await assert.rejects(db.as(player, `delete from ${table}`), DENIED)
    }
    await assert.rejects(db.as(player, 'select * from private.view_once_photo_images'), DENIED)
    await assert.rejects(db.as(player, 'select * from private.photo_settings'), DENIED)
    await assert.rejects(
      db.as(player, `select * from private.inspect_photo('\\xffd8'::bytea)`),
      DENIED,
    )
    await assert.rejects(db.as(player, 'select private.delete_old_photos()'), DENIED)
  }
  // Logged out, nothing runs.
  await assert.rejects(db.as(null, 'select * from open_truth_or_dare_photo($1)', [photo]), DENIED)
  // Not even the secret key reads the pictures: moderators use the SQL editor.
  await assert.rejects(db.asService('select * from private.view_once_photo_images'), DENIED)
})

test('deleting an account deletes its photos and their pictures, and the clean-up is scheduled', async () => {
  const { one, photo } = await photoSent()
  await db.owner('delete from auth.users where id = $1', [one])
  assert.equal(await photoRow(photo), undefined)
  assert.equal(await hasPicture(photo), false)

  const [job] = await db.owner<{ schedule: string; command: string }>(
    `select schedule, command from cron.job where jobname = 'delete-old-photos'`,
  )
  assert.deepEqual(job, { schedule: '*/5 * * * *', command: 'select private.delete_old_photos()' })
})

// --- Step 5's review (harden_view_once_photos.sql) ---------------------------------------------

test('an age check that has run out stops photos, like a revoked one', async () => {
  // The player's passed check was valid only until yesterday; or the provider has since marked it
  // expired.
  const lapse = [
    (player: string) =>
      db.owner(
        `update age_verifications
         set checked_at = now() - interval '2 days', valid_until = now() - interval '1 day'
         where user_id = $1`,
        [player],
      ),
    (player: string) => db.recordAgeCheck(player, 'expired'),
  ]
  for (const expire of lapse) {
    // Before agreeing: they can't agree, and the photo isn't on the wheel.
    const before = await friends()
    const game = await playing(before.one, before.two, 2)
    await expire(before.two)
    assert.equal((await consentOf(before.two, game)).age_checked, false)
    await assert.rejects(agree(before.two, game), /photo_age_check_needed/)
    await agree(before.one, game)
    assert.ok(!(await gameOf(game)).segments.includes('view_once_photo'))

    // After a photo was sent: the sender's check runs out, and it can't be opened.
    const sent = await photoSent(2)
    await expire(sent.one)
    await assert.rejects(open(sent.two, sent.photo), /photo_unavailable/)
    assert.equal(await hasPicture(sent.photo), true)
    // Nor can the recipient's run out and still let them open it.
    const theirs = await photoSent(2)
    await expire(theirs.two)
    await assert.rejects(open(theirs.two, theirs.photo), /photo_unavailable|photo_age_check_needed/)
    // The clean-up removes both pictures.
    await cleanUp()
    for (const each of [sent, theirs]) {
      assert.equal((await photoRow(each.photo)).removed_reason, 'not_allowed')
      assert.equal(await hasPicture(each.photo), false)
    }
  }
})

test('during the report window the picture is kept, and still never given back', async () => {
  const { one, two, game, photo } = await photoSent()
  assert.equal((await open(two, photo)).image, PHOTO)
  // Every way back to it, from either player, while the picture is still kept.
  assert.equal(await hasPicture(photo), true)
  assert.equal((await open(two, photo)).image, null)
  await assert.rejects(open(one, photo), /photo_not_found/)
  for (const player of [one, two]) {
    const [listed] = await photosOf(player, game)
    assert.ok(listed)
    assert.ok(!('image' in listed), 'the list has no picture')
  }
  await report(two, photo, 'inappropriate')
  assert.equal((await open(two, photo)).image, null)
  // Reporting again joins the same report, and gives nothing back either.
  await report(two, photo, 'harassment')
  assert.equal((await open(two, photo)).image, null)
  assert.equal(await closePhoto(two, photo), 'opened')
  assert.equal((await open(two, photo)).image, null)
  assert.equal(await hasPicture(photo), true, 'kept for the moderators')

  // And no function a player can call but opening returns a picture at all.
  const withPictures = await db.owner<{ name: string }>(
    `select distinct p.proname as name
     from pg_proc p
     join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public'
       and has_function_privilege('authenticated', p.oid, 'execute')
       and (p.prorettype = 'bytea'::regtype
         or 'bytea'::regtype = any (coalesce(p.proallargtypes, '{}'))
         or 'image' = any (coalesce(p.proargnames, '{}')))
     order by 1`,
  )
  assert.deepEqual(
    withPictures.map(({ name }) => name),
    // Cartas da Sedução's, from add_photos_to_card_game.sql, are the same two
    // (seductionCardPhotos.test.ts).
    [
      'open_card_game_photo',
      'open_truth_or_dare_photo',
      'send_card_game_photo',
      'send_truth_or_dare_photo',
    ],
  )
  // Sending takes a picture in, and gives back only the photo's id.
  const [sendFunction] = await db.owner<{ result: string }>(
    `select pg_get_function_result('public.send_truth_or_dare_photo(uuid, integer, text)'::regprocedure) as result`,
  )
  assert.equal(sendFunction?.result, 'uuid')
})

test('opening tells the API not to keep its answer anywhere', async () => {
  const { two, photo } = await photoSent()
  const ask = () =>
    db.as<{ image: string | null; headers: string }>(
      two,
      `select o.image, current_setting('response.headers', true) as headers
       from open_truth_or_dare_photo($1) o`,
      [photo],
    )
  const [first] = await ask()
  assert.equal(first?.image, PHOTO)
  assert.deepEqual(JSON.parse(first?.headers ?? 'null'), [{ 'Cache-Control': 'no-store' }])
  const [again] = await ask()
  assert.equal(again?.image, null)
  assert.deepEqual(JSON.parse(again?.headers ?? 'null'), [{ 'Cache-Control': 'no-store' }])
})

test('the camera has its own switch, off, and is available only while photos are', async () => {
  const { one, two, game } = await sharing()
  const available = async (player: string) =>
    Object.fromEntries(
      (
        await db.as<{ feature: string; available: boolean }>(
          player,
          'select * from get_feature_availability()',
        )
      ).map(({ feature, available }) => [feature, available]),
    )
  const [{ enabled }] = await db.owner<{ enabled: boolean }>(
    `select enabled from private.feature_switches where name = 'private_camera'`,
  )
  assert.equal(enabled, false)
  assert.equal((await available(one)).private_camera, false)
  assert.equal((await available(one)).view_once_photos, true)
  // Off, photos still work: the database can't tell a camera photo from a chosen one, and only
  // the photos' switch decides what's sent.
  await onlyPhotos(() => spin(one, game, 1))
  await send(one, game, 1)

  await db.setSwitch('private_camera')
  try {
    assert.equal((await available(two)).private_camera, true)
    await db.setSwitch('view_once_photos', false)
    assert.equal((await available(two)).private_camera, false)
    await db.setSwitch('view_once_photos')
    await db.setSwitch('truth_or_dare', false)
    assert.equal((await available(two)).private_camera, false)
    await db.setSwitch('truth_or_dare')
    await suspend(two)
    assert.equal((await available(two)).private_camera, false)
  } finally {
    await db.setSwitch('private_camera', false)
    await db.setSwitch('view_once_photos')
    await db.setSwitch('truth_or_dare')
  }
})

test('after everything above, every picture kept belongs to a photo that may keep it', async () => {
  await cleanUp()
  const kept = await db.owner<{ photo_id: string; status: string | null; reason: string }>(
    `select i.photo_id, p.status,
       case
         when p.id is null then 'no photo'
         when p.status = 'waiting' then 'waiting'
         when private.photo_kept(p.report_id) then 'open report'
         when p.status = 'opened' and i.delete_after > now() then 'report window'
         else 'should be gone'
       end as reason
     from private.view_once_photo_images i
     left join view_once_photos p on p.id = i.photo_id`,
  )
  assert.ok(kept.length > 0)
  assert.deepEqual(
    kept.filter(({ reason }) => reason === 'no photo' || reason === 'should be gone'),
    [],
  )
  // And no waiting photo has lost its picture.
  const missing = await db.owner(
    `select p.id from view_once_photos p
     where p.status = 'waiting'
       and not exists (select 1 from private.view_once_photo_images i where i.photo_id = p.id)`,
  )
  assert.deepEqual(missing, [])
})
