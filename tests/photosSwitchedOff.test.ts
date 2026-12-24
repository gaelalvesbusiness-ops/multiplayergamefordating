// View-once photos while their switches are off (24 December 2026: the owner turned
// `view_once_photos` and `private_camera` off on the test project for unsupervised client
// testing). Nothing new can be agreed to, sent or opened; what keeps players safe still works:
// declining, taking back, withdrawing, reporting, and the clean-up removing waiting photos.
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createDatabase } from './database.ts'
import { sampleJpeg } from './jpegSamples.ts'

const db = await createDatabase()
after(() => db.close())
before(async () => {
  await db.openDiscovery()
  await db.setSwitch('truth_or_dare')
  await db.setSwitch('view_once_photos')
  await db.setSwitch('private_camera')
})

const NOTICE = '2026-12-22-draft'
const PHOTO = sampleJpeg().toString('base64')

async function friends() {
  const one = await db.addMember()
  const two = await db.addMember()
  await db.closeRoom(one, await db.openRoom(one, two))
  return { one, two }
}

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

const agree = (player: string, game: string) =>
  db.as(player, `select set_truth_or_dare_photos($1, true, $2, 'pt-BR')`, [game, NOTICE])
const withdraw = async (player: string, game: string) =>
  (
    await db.as<{ segments: string[] }>(
      player,
      'select set_truth_or_dare_photos($1, false) as segments',
      [game],
    )
  )[0].segments
const spin = (player: string, game: string, turn: number) =>
  db.as(player, 'select * from spin_truth_or_dare($1, $2)', [game, turn])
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
const closePhoto = async (player: string, photo: string) =>
  (
    await db.as<{ status: string }>(player, 'select close_truth_or_dare_photo($1) as status', [
      photo,
    ])
  )[0].status
const report = (player: string, photo: string) =>
  db.as(player, `select report_truth_or_dare_photo($1, 'inappropriate', null)`, [photo])
const photoRow = async (photo: string) =>
  (
    await db.owner<{ status: string; removed_reason: string | null; report_id: string | null }>(
      'select status, removed_reason, report_id from view_once_photos where id = $1',
      [photo],
    )
  )[0]
const hasPicture = async (photo: string) =>
  (await db.owner('select 1 from private.view_once_photo_images where photo_id = $1', [photo]))
    .length > 0
const available = async (player: string, feature: string) =>
  (
    await db.as<{ available: boolean }>(
      player,
      'select available from get_feature_availability() where feature = $1',
      [feature],
    )
  )[0]?.available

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

/** A game between two friends who both agreed, with a waiting photo from `one` on turn 1. */
async function waitingPhoto() {
  const { one, two } = await friends()
  const game = await playing(one, two)
  await agree(one, game)
  await agree(two, game)
  await onlyPhotos(() => spin(one, game, 1))
  return { one, two, game, photo: await send(one, game, 1) }
}

test('with both switches off: nothing offered, nothing agreed, sent or opened', async () => {
  const sent = await waitingPhoto()
  const { one, two } = await friends()
  const game = await playing(one, two)

  await db.setSwitch('view_once_photos', false)
  await db.setSwitch('private_camera', false)
  try {
    assert.equal(await available(one, 'view_once_photos'), false)
    assert.equal(await available(one, 'private_camera'), false)
    await assert.rejects(agree(one, game), /photos_unavailable/)
    await assert.rejects(send(sent.one, sent.game, 1), /photos_unavailable/)
    await assert.rejects(open(sent.two, sent.photo), /photos_unavailable/)
    // The waiting photo wasn't opened: its picture is still there, for the clean-up below.
    assert.equal((await photoRow(sent.photo)).status, 'waiting')
    // Turned off, the photo is no longer on any game's wheel: a spin lands elsewhere.
    for (let turn = 1; turn <= 4; turn++) {
      const [{ segment_id: segment }] = (await spin(turn % 2 ? one : two, game, turn)) as {
        segment_id: string
      }[]
      assert.notEqual(segment, 'view_once_photo')
      await db.as(turn % 2 ? one : two, `select resolve_truth_or_dare_turn($1, $2, 'skipped')`, [
        game,
        turn,
      ])
    }
  } finally {
    await db.setSwitch('view_once_photos')
    await db.setSwitch('private_camera')
  }
})

test('with the switch off, declining, taking back, withdrawing and reporting still work', async () => {
  const declined = await waitingPhoto()
  const takenBack = await waitingPhoto()
  const withdrawn = await waitingPhoto()
  const reported = await waitingPhoto()

  await db.setSwitch('view_once_photos', false)
  try {
    assert.equal(await closePhoto(declined.two, declined.photo), 'declined')
    assert.equal(await hasPicture(declined.photo), false)

    assert.equal(await closePhoto(takenBack.one, takenBack.photo), 'removed')
    assert.equal(await hasPicture(takenBack.photo), false)

    const segments = await withdraw(withdrawn.two, withdrawn.game)
    assert.ok(!segments.includes('view_once_photo'))
    assert.equal((await photoRow(withdrawn.photo)).removed_reason, 'withdrawn')
    assert.equal(await hasPicture(withdrawn.photo), false)

    await report(reported.two, reported.photo)
    const row = await photoRow(reported.photo)
    assert.ok(row.report_id, 'the report is attached to the photo')
    assert.notEqual(row.status, 'waiting')
    // Kept for moderators while the report is open.
    assert.equal(await hasPicture(reported.photo), true)
    const reports = await db.owner<{ context: string }>(
      'select context from player_reports where id = $1',
      [row.report_id],
    )
    assert.equal(reports[0]?.context, 'photo')
  } finally {
    await db.setSwitch('view_once_photos')
  }
})

test('with the switch off, the clean-up removes waiting photos, and keeps a reported picture', async () => {
  const waiting = await waitingPhoto()
  const reported = await waitingPhoto()
  await report(reported.two, reported.photo)

  await db.setSwitch('view_once_photos', false)
  try {
    await db.owner('select private.delete_old_photos()')
    assert.deepEqual(await photoRow(waiting.photo), {
      status: 'removed',
      removed_reason: 'not_allowed',
      report_id: null,
    })
    assert.equal(await hasPicture(waiting.photo), false)
    assert.equal(await hasPicture(reported.photo), true)
  } finally {
    await db.setSwitch('view_once_photos')
  }
})
