// View-once photos in Cartas da Sedução (add_photos_to_card_game.sql): optional, for the cards that
// offer one, only between two verified adults who both agreed for that game; opened once; never
// worth points; removed when they must be. Synthetic pictures only (jpegSamples.ts).
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createDatabase } from './database.ts'
import { EXIF, sampleJpeg } from './jpegSamples.ts'

const db = await createDatabase()
after(() => db.close())
before(async () => {
  await db.openDiscovery()
  await db.setSwitch('seduction_cards')
  await db.setSwitch('view_once_photos')
  await db.setSwitch('card_game_photos')
})

const NOTICE = '2026-12-22-draft'
const DENIED = /permission denied/
const PHOTO = sampleJpeg().toString('base64')
// romance.perfect_date offers a photo (and is +1 either way); romance.song_for_you doesn't.
const WITH_PHOTO = 'romance.perfect_date'
const WITHOUT_PHOTO = 'romance.song_for_you'

interface Photos {
  available: boolean
  ageChecked: boolean
  myAgreed: boolean
  partnerAgreed: boolean
  noticeVersion: string
  allowed: boolean
  list: {
    photoId: string
    turnNumber: number
    sentByMe: boolean
    cardId: string
    status: string
    reportedByMe: boolean
  }[]
}

const read = async (player: string, room: string) =>
  (
    await db.as<{ game: { id: string; photos: Photos | null; playerOneScore: number } | null }>(
      player,
      'select get_card_game($1) as game',
      [room],
    )
  )[0].game
const photosOf = async (player: string, room: string) => (await read(player, room))?.photos
const agree = async (player: string, session: string, version = NOTICE) =>
  (
    await db.as<{ allowed: boolean }>(
      player,
      'select set_card_game_photos($1, true, $2, $3) as allowed',
      [session, version, 'pt-BR'],
    )
  )[0].allowed
const withdraw = (player: string, session: string) =>
  db.as(player, 'select set_card_game_photos($1, false)', [session])
const send = async (player: string, session: string, turn: number, image = PHOTO) =>
  (
    await db.as<{ id: string }>(player, 'select send_card_game_photo($1, $2, $3) as id', [
      session,
      turn,
      image,
    ])
  )[0].id
const open = async (player: string, photo: string) =>
  (
    await db.as<{ status: string; image: string | null }>(
      player,
      'select * from open_card_game_photo($1)',
      [photo],
    )
  )[0]
const closePhoto = async (player: string, photo: string) =>
  (
    await db.as<{ status: string }>(player, 'select close_card_game_photo($1) as status', [photo])
  )[0].status
const statusOf = async (photo: string) =>
  (
    await db.owner<{ status: string; removed_reason: string | null }>(
      'select status, removed_reason from view_once_photos where id = $1',
      [photo],
    )
  )[0]
const hasPicture = async (photo: string) =>
  (await db.owner('select 1 from private.view_once_photo_images where photo_id = $1', [photo]))
    .length > 0
const cleanUp = () => db.owner('select private.delete_old_photos()')

/** Two verified adults in a room, playing Cartas da Sedução at level 1, with `top` drawn first. */
async function playing(top = WITH_PHOTO, make = () => db.addMember()) {
  const one = await make()
  const two = await make()
  const room = await db.openRoom(one, two)
  for (const player of [one, two]) {
    await db.as(player, `select set_card_game_ready($1, 'seduction', true, 1)`, [room])
  }
  const session = (await read(one, room))?.id ?? ''
  await db.owner(
    'delete from private.seduction_card_decks where session_id = $1 and card_id = $2',
    [session, top],
  )
  await db.owner(
    'insert into private.seduction_card_decks (session_id, position, card_id) values ($1, -1, $2)',
    [session, top],
  )
  return { one, two, room, session }
}

/** As playing(), with both agreed and the card on screen. */
async function sharing(top = WITH_PHOTO) {
  const players = await playing(top)
  await agree(players.one, players.session)
  assert.equal(await agree(players.two, players.session), true)
  await db.as(players.one, 'select draw_seduction_card($1, 1)', [players.session])
  return players
}

/** As sharing(), with a photo from player one, on turn 1, waiting for player two. */
async function photoSent() {
  const players = await sharing()
  return { ...players, photo: await send(players.one, players.session, 1) }
}

test('nothing about photos is shown unless both switches are on', async () => {
  const { one, room, session } = await playing()
  assert.equal((await photosOf(one, room))?.available, true)
  // Photos in the card game have a switch of their own (add_card_game_photos_switch.sql): with
  // the card game and photos on, but it off, there are none, and the camera isn't offered.
  await db.setSwitch('card_game_photos', false)
  await db.setSwitch('private_camera')
  try {
    assert.equal(await photosOf(one, room), null)
    await assert.rejects(agree(one, session), /photos_unavailable/)
    const features = await db.as<{ feature: string; available: boolean }>(
      one,
      'select * from get_feature_availability()',
    )
    const available = Object.fromEntries(features.map((row) => [row.feature, row.available]))
    assert.equal(available.seduction_cards, true)
    assert.equal(available.seduction_card_photos, false)
    assert.equal(available.seduction_card_camera, false)
  } finally {
    await db.setSwitch('private_camera', false)
    await db.setSwitch('card_game_photos')
  }
  await db.setSwitch('view_once_photos', false)
  try {
    assert.equal(await photosOf(one, room), null)
    await assert.rejects(agree(one, session), /photos_unavailable/)
    const features = await db.as<{ feature: string; available: boolean }>(
      one,
      'select * from get_feature_availability()',
    )
    const available = Object.fromEntries(features.map((row) => [row.feature, row.available]))
    assert.equal(available.seduction_card_photos, false)
    assert.equal(available.seduction_card_camera, false)
  } finally {
    await db.setSwitch('view_once_photos')
  }
  await db.setSwitch('private_camera')
  try {
    const features = await db.as<{ feature: string; available: boolean }>(
      one,
      'select * from get_feature_availability()',
    )
    const available = Object.fromEntries(features.map((row) => [row.feature, row.available]))
    assert.equal(available.seduction_card_photos, true)
    assert.equal(available.seduction_card_camera, true)
  } finally {
    await db.setSwitch('private_camera', false)
  }
})

test('photos only between two verified adults who have both agreed, for that game', async () => {
  const { one, two, room, session } = await playing()
  await db.as(one, 'select draw_seduction_card($1, 1)', [session])
  await assert.rejects(send(one, session, 1), /photos_not_allowed/)
  await agree(one, session)
  let photos = await photosOf(two, room)
  assert.deepEqual([photos?.myAgreed, photos?.partnerAgreed, photos?.allowed], [false, true, false])
  await assert.rejects(agree(two, session, 'an-old-version'), /photo_notice_outdated/)
  await agree(two, session)
  photos = await photosOf(two, room)
  assert.equal(photos?.allowed, true)

  // Someone without an age check can't agree.
  const unverified = await playing(WITH_PHOTO, () => db.addPlayer())
  assert.equal((await photosOf(unverified.one, unverified.room))?.ageChecked, false)
  await assert.rejects(agree(unverified.one, unverified.session), /photo_age_check_needed/)
})

test('the photo is optional, earns no points, and the turn goes on without it or with it', async () => {
  const players = await sharing()
  const { one, two, room, session } = players
  await assert.rejects(send(two, session, 1), /not_your_turn/)
  const photo = await send(one, session, 1)
  assert.equal(await send(one, session, 1), photo, 'a second tap sends nothing more')
  assert.equal((await read(one, room))?.playerOneScore, 0)
  const list = (await photosOf(two, room))?.list ?? []
  assert.deepEqual(
    list.map((row) => [row.turnNumber, row.sentByMe, row.cardId, row.status]),
    [[1, false, WITH_PHOTO, 'waiting']],
  )
  await db.as(one, `select choose_card_option($1, 1, 'a')`, [session])
  await db.as(one, `select resolve_card_turn($1, 1, 'done')`, [session])
  // The card's +1, nothing for the photo.
  assert.equal((await read(one, room))?.playerOneScore, 1)
  // The photo can still be opened after the turn.
  assert.equal((await open(two, photo)).status, 'opened')

  // A card without a photo offers none.
  const other = await sharing(WITHOUT_PHOTO)
  await assert.rejects(send(other.one, other.session, 1), /invalid_request/)
  // And a skipped card needs none.
  await db.as(other.two, `select resolve_card_turn($1, 1, 'skipped')`, [other.session])
})

test('a photo opens once, for the player it was sent to, and its picture then goes', async () => {
  const { one, two, photo } = await photoSent()
  await assert.rejects(open(one, photo), /photo_not_found/)
  const first = await open(two, photo)
  assert.equal(first.status, 'opened')
  assert.equal(first.image, PHOTO)
  const again = await open(two, photo)
  assert.deepEqual(again, { ...again, status: 'opened', image: null })
  // Kept for the report window, then deleted.
  assert.equal(await hasPicture(photo), true)
  await db.owner(
    `update private.view_once_photo_images set delete_after = now() - interval '1 second' where photo_id = $1`,
    [photo],
  )
  await cleanUp()
  assert.equal(await hasPicture(photo), false)
})

test('the picture is checked as for Verdade ou Desafio: a JPEG with nothing else in it', async () => {
  const { one, session } = await sharing()
  await assert.rejects(
    send(one, session, 1, sampleJpeg({ extra: [EXIF] }).toString('base64')),
    /invalid_photo/,
  )
  await assert.rejects(send(one, session, 1, 'not a picture'), /invalid_photo/)
})

test('withdrawing always works, and removes the game’s waiting photos', async () => {
  const { one, two, room, session, photo } = await photoSent()
  await db.setSwitch('view_once_photos', false)
  try {
    await withdraw(two, session)
  } finally {
    await db.setSwitch('view_once_photos')
  }
  assert.deepEqual(await statusOf(photo), { status: 'removed', removed_reason: 'withdrawn' })
  assert.equal(await hasPicture(photo), false)
  assert.equal((await photosOf(one, room))?.allowed, false)
  // The same turn can't have another photo: sending again gives the same one, still removed.
  assert.equal(await send(one, session, 1), photo)
  assert.equal((await statusOf(photo)).status, 'removed')
  // The game goes on.
  await db.as(one, `select resolve_card_turn($1, 1, 'skipped')`, [session])
  assert.equal(await closePhoto(two, photo), 'removed')
})

test('the recipient can decline or report it, and the sender take it back', async () => {
  const declined = await photoSent()
  assert.equal(await closePhoto(declined.two, declined.photo), 'declined')
  assert.equal(await hasPicture(declined.photo), false)

  const unsent = await photoSent()
  assert.equal(await closePhoto(unsent.one, unsent.photo), 'removed')
  assert.deepEqual(await statusOf(unsent.photo), { status: 'removed', removed_reason: 'unsent' })

  const reported = await photoSent()
  await db.as(reported.two, `select report_card_game_photo($1, 'inappropriate')`, [reported.photo])
  assert.equal((await statusOf(reported.photo)).status, 'declined')
  // Kept for moderators while the report is open.
  await cleanUp()
  assert.equal(await hasPicture(reported.photo), true)
  const [{ context }] = await db.owner<{ context: string }>(
    'select context from player_reports where reporter_id = $1',
    [reported.two],
  )
  assert.equal(context, 'photo')
  assert.equal((await photosOf(reported.two, reported.room))?.list[0]?.reportedByMe, true)
  assert.equal((await photosOf(reported.one, reported.room))?.list[0]?.reportedByMe, false)
})

test('waiting photos go when the game is restarted, the room closes, or either blocks the other', async () => {
  const restarted = await photoSent()
  await db.restart(restarted.two, restarted.session)
  assert.deepEqual(await statusOf(restarted.photo), {
    status: 'removed',
    removed_reason: 'game_ended',
  })

  const closed = await photoSent()
  await db.closeRoom(closed.one, closed.room)
  assert.equal((await statusOf(closed.photo)).status, 'removed')

  const blocked = await photoSent()
  await db.as(blocked.two, 'select block_player($1)', [blocked.one])
  assert.equal((await statusOf(blocked.photo)).status, 'removed')

  // An age check that lapses: the clean-up removes it within five minutes.
  const lapsed = await photoSent()
  await db.recordAgeCheck(lapsed.one, 'revoked')
  await cleanUp()
  assert.deepEqual(await statusOf(lapsed.photo), {
    status: 'removed',
    removed_reason: 'not_allowed',
  })
})

test('a photo nobody opens expires, and Verdade ou Desafio’s photos are untouched', async () => {
  const { two, photo } = await photoSent()
  await db.owner(
    `update view_once_photos set expires_at = now() - interval '1 second' where id = $1`,
    [photo],
  )
  assert.equal((await open(two, photo)).status, 'expired')
  assert.equal(await hasPicture(photo), false)
  // The other game's functions don't reach a card game's photo.
  await db.setSwitch('truth_or_dare')
  try {
    await assert.rejects(
      db.as(two, 'select * from open_truth_or_dare_photo($1)', [photo]),
      /truth_or_dare_not_found|photo_not_found/,
    )
  } finally {
    await db.setSwitch('truth_or_dare', false)
  }
})

test('players can’t reach photos or agreements but through the functions', async () => {
  const { one, photo } = await photoSent()
  await assert.rejects(db.as(one, 'select * from view_once_photos'), DENIED)
  await assert.rejects(db.as(one, 'select * from view_once_photo_consents'), DENIED)
  await assert.rejects(db.as(one, 'select * from private.view_once_photo_images'), DENIED)
  const stranger = await db.addMember()
  await assert.rejects(open(stranger, photo), /photo_not_found/)
  await assert.rejects(closePhoto(stranger, photo), /photo_not_found/)
  await assert.rejects(
    db.owner(
      `insert into view_once_photo_consents (player_id, version, language) values ($1, $2, 'pt-BR')`,
      [one, NOTICE],
    ),
    /view_once_photo_consents_one_game/,
  )
})
