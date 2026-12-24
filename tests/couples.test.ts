// Modo Casal: a private mode for two partners who already know each other, with couples
// challenges (add_couples_mode.sql). The database links, confirms, draws and keeps everything,
// whatever the app asks.
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { after, before, test } from 'node:test'
import { awayFromMinuteEnd, createDatabase } from './database.ts'

const db = await createDatabase()
after(() => db.close())
before(async () => {
  await db.openDiscovery()
  for (const name of ['couples_mode', 'couple_activities', 'truth_or_dare', 'quiz', 'adult_area']) {
    await db.setSwitch(name)
  }
})

const NOTICE = '2026-12-22-draft'
const PACKS = ['essentials', 'intimate']
const DENIED = /permission denied/

interface Couple {
  couple_id: string
  status: string
  invited_by_me: boolean
  invited_via: string
  partner_id: string | null
  partner_username: string | null
  partner_avatar_id: string | null
  my_joined: boolean
  partner_joined: boolean
  my_activities: boolean
  partner_activities: boolean
  my_focuses: string[] | null
  my_max_level: number
  both_in_area: boolean
  match_id: string | null
  room_id: string | null
  created_at: Date
  expires_at: Date
  accepted_at: Date | null
  started_at: Date | null
  closed_at: Date | null
  closed_by_me: boolean
  updated_at: Date
}

interface Session {
  session_id: string
  status: string
  started_by_me: boolean
  level: number | null
  my_level: number | null
  my_joined: boolean
  partner_joined: boolean
  card_number: number
  card_activity_id: string | null
  card_status: string | null
  done_count: number
  skipped_count: number
  my_max_level: number
  ended_by_me: boolean
}

interface Card {
  drawn_card: number
  activity_id: string
  card_status: string
}

// --- Calls, as the app makes them --------------------------------------------------------------

const createLink = async (player: string) =>
  (
    await db.as<{ couple_id: string; token: string; expires_at: Date }>(
      player,
      'select * from create_couple_link()',
    )
  )[0]
const checkLink = (player: string, token: string) =>
  db.as<{
    couple_id: string | null
    status: string
    expires_at: Date
    is_own: boolean
    inviter_username: string | null
    inviter_avatar_id: string | null
  }>(player, 'select * from check_couple_link($1)', [token])
const answerLink = async (player: string, token: string, accept = true) =>
  (
    await db.as<{ couple_id: string | null; status: string }>(
      player,
      'select * from answer_couple_link($1, $2)',
      [token, accept],
    )
  )[0]
const invitePartner = async (player: string, partner: string) =>
  (
    await db.as<{ couple_id: string; status: string }>(
      player,
      'select * from invite_couple_partner($1)',
      [partner],
    )
  )[0]
const answerInvitation = async (player: string, couple: string, accept = true) =>
  (
    await db.as<{ status: string }>(player, 'select answer_couple_invitation($1, $2) as status', [
      couple,
      accept,
    ])
  )[0].status
const cancelInvitation = async (player: string, couple: string) =>
  (
    await db.as<{ status: string }>(player, 'select cancel_couple_invitation($1) as status', [
      couple,
    ])
  )[0].status
const join = async (player: string, couple: string, version = NOTICE, language = 'pt-BR') =>
  (
    await db.as<{ open: boolean }>(player, 'select join_couples_mode($1, $2, $3) as open', [
      couple,
      version,
      language,
    ])
  )[0].open
const leave = async (player: string, couple: string) =>
  (await db.as<{ status: string }>(player, 'select leave_couples_mode($1) as status', [couple]))[0]
    .status
const removePartner = async (player: string, couple: string) =>
  (
    await db.as<{ status: string }>(player, 'select remove_couple_partner($1) as status', [couple])
  )[0].status
const joinActivities = async (player: string, couple: string, version = NOTICE) =>
  (
    await db.as<{ open: boolean }>(player, 'select join_couple_activities($1, $2, $3) as open', [
      couple,
      version,
      'pt-BR',
    ])
  )[0].open
const leaveActivities = (player: string, couple: string) =>
  db.as(player, 'select leave_couple_activities($1)', [couple])
const setFocuses = async (player: string, couple: string, focuses: string[]) =>
  (
    await db.as<{ focuses: string[] }>(player, 'select set_couple_focuses($1, $2) as focuses', [
      couple,
      focuses,
    ])
  )[0].focuses
const startSession = async (player: string, couple: string) =>
  (await db.as<{ id: string }>(player, 'select start_couple_session($1) as id', [couple]))[0].id
const joinSession = async (
  player: string,
  session: string,
  level: number,
  together = true,
  packs = PACKS,
) =>
  (
    await db.as<{ status: string; session_level: number | null }>(
      player,
      'select * from join_couple_session($1, $2, $3, $4)',
      [session, level, together, packs],
    )
  )[0]
const draw = async (player: string, session: string, card: number) =>
  (await db.as<Card>(player, 'select * from draw_couple_activity($1, $2)', [session, card]))[0]
const resolveCard = async (player: string, session: string, card: number, outcome: string) =>
  (
    await db.as<{ status: string }>(
      player,
      'select resolve_couple_activity($1, $2, $3) as status',
      [session, card, outcome],
    )
  )[0].status
const endSession = async (player: string, session: string) =>
  (await db.as<{ status: string }>(player, 'select end_couple_session($1) as status', [session]))[0]
    .status
const openCoupleRoom = async (player: string, couple: string) =>
  (await db.as<{ id: string }>(player, 'select open_couple_room($1) as id', [couple]))[0].id
const couples = (player: string) => db.as<Couple>(player, 'select * from get_my_couples()')
const coupleOf = async (player: string, couple: string) =>
  (await couples(player)).find((row) => row.couple_id === couple)
const sessions = (player: string, couple: string) =>
  db.as<Session>(player, 'select * from get_couple_sessions($1)', [couple])
const history = (player: string, couple: string) =>
  db.as<{ game: string; id: string; result: string; detail: number | null }>(
    player,
    'select game, id, result, detail from get_couple_history($1)',
    [couple],
  )
const insights = (player: string, couple: string) =>
  db.as<{ category_id: string; questions: number; same: number; quizzes: number }>(
    player,
    'select * from get_couple_insights($1)',
    [couple],
  )

// Verdade ou Desafio, between the two.
const inviteToGame = async (player: string, partner: string) =>
  (
    await db.as<{ game_id: string }>(player, 'select * from invite_to_truth_or_dare($1)', [partner])
  )[0].game_id
const gameTogether = async (game: string, player: string) =>
  (
    await db.as<{ available: boolean; my_together: boolean; partner_together: boolean }>(
      player,
      'select * from get_truth_or_dare_couple($1)',
      [game],
    )
  )[0]
const setTogether = async (player: string, game: string, together: boolean, packs = PACKS) =>
  (
    await db.as<{ segments: string[] }>(
      player,
      'select set_truth_or_dare_together($1, $2, $3) as segments',
      [game, together, packs],
    )
  )[0].segments
const spin = async (player: string, game: string, turn: number) =>
  (
    await db.as<{
      spun_turn: number
      segment_id: string
      turn_status: string
      prompt_id: string | null
      activity_id: string | null
    }>(player, 'select * from spin_truth_or_dare($1, $2)', [game, turn])
  )[0]
const resolveTurn = async (player: string, game: string, turn: number, outcome: string) =>
  (
    await db.as<{ status: string }>(
      player,
      'select resolve_truth_or_dare_turn($1, $2, $3) as status',
      [game, turn, outcome],
    )
  )[0].status
const wheelOf = async (game: string) =>
  (
    await db.owner<{ segments: string[] }>(
      'select segments from truth_or_dare_games where id = $1',
      [game],
    )
  )[0].segments

/** A game of Verdade ou Desafio between two friends, being played at `levels`. */
async function playingGame(one: string, two: string, levels: [number, number] = [1, 1]) {
  const game = await inviteToGame(one, two)
  await db.as(two, 'select accept_truth_or_dare($1)', [game])
  await db.as(one, 'select * from set_truth_or_dare_level($1, $2)', [game, levels[0]])
  await db.as(two, 'select * from set_truth_or_dare_level($1, $2)', [game, levels[1]])
  return game
}

/** Only these segments of the wheel are on, while `run` runs. */
async function onlySegments<T>(segments: string[], run: () => Promise<T>): Promise<T> {
  await db.owner(
    `update truth_or_dare_segments set is_active = id = any ($1::text[])
     where id in ('truth', 'dare', 'surprise', 'special', 'partner_choice')`,
    [segments],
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

// --- What's kept -------------------------------------------------------------------------------

const statusOf = async (couple: string) =>
  (
    await db.owner<{ status: string; closed_reason: string | null }>(
      'select status, closed_reason from couples where id = $1',
      [couple],
    )
  )[0]
const activityOf = async (id: string) =>
  (
    await db.owner<{ pack_id: string; focus: string; level: number }>(
      'select pack_id, focus, level from couple_activities where id = $1',
      [id],
    )
  )[0]
const usernameOf = async (player: string) =>
  (await db.owner<{ username: string }>('select username from profiles where id = $1', [player]))[0]
    .username
const areFriends = async (one: string, two: string) =>
  (
    await db.owner(
      `select 1 from friendships
       where player_one_id = least($1::uuid, $2::uuid) and player_two_id = greatest($1::uuid, $2::uuid)`,
      [one, two],
    )
  ).length > 0

/** The topics told about couples since the last call, and that the messages were empty. */
async function toldNow(): Promise<string[]> {
  const sent = await db.owner<{ topic: string; payload: object }>(
    `select topic, payload from realtime.messages where event = 'couple' order by topic`,
  )
  await db.owner('truncate realtime.messages')
  for (const { payload } of sent) assert.deepEqual(payload, {})
  return [...new Set(sent.map(({ topic }) => topic))]
}
const topics = (...players: string[]) => players.map((player) => `player:${player}`).sort()

const suspend = async (player: string) =>
  (
    await db.asService<{ id: string }>(
      `insert into moderation_actions (user_id, action, reason, created_by)
       values ($1, 'suspend', 'test', 'moderator') returning id`,
      [player],
    )
  )[0].id

// --- Players -----------------------------------------------------------------------------------

/** Two players who are friends: one invited the other, and their room has closed. */
async function friends(make = () => db.addPlayer()) {
  const one = await make()
  const two = await make()
  const room = await db.openRoom(one, two)
  await db.closeRoom(one, room)
  return { one, two }
}

/** A verified adult who can enter the 18+ area: a recent high-assurance check, guidelines agreed. */
async function areaMember(): Promise<string> {
  const player = await db.addMember()
  await db.recordAgeCheck(player, 'passed', { assurance: 'high' })
  const [{ version }] = await db.owner<{ version: string }>(
    'select guidelines_version as version from private.experience_settings',
  )
  await db.as(player, 'select give_area_agreement($1, $2)', [version, 'pt-BR'])
  return player
}

/** Two friends linked as partners: one invited, the other accepted. Neither has confirmed. */
async function linked(make?: () => Promise<string>) {
  const players = await friends(make)
  const { couple_id } = await invitePartner(players.one, players.two)
  await answerInvitation(players.two, couple_id)
  return { ...players, couple: couple_id }
}

/** Two partners who have both confirmed: their dashboard is open. */
async function together(make?: () => Promise<string>) {
  const players = await linked(make)
  await join(players.one, players.couple)
  await join(players.two, players.couple)
  return players
}

/** Two partners in Modo Casal who have both agreed to couples challenges. */
async function withActivities(make?: () => Promise<string>) {
  const players = await together(make)
  await joinActivities(players.one, players.couple)
  await joinActivities(players.two, players.couple)
  return players
}

/** A session of couples challenges both partners have joined, at `levels`. */
async function playing(levels: [number, number] = [2, 2], make?: () => Promise<string>) {
  const players = await withActivities(make)
  const session = await startSession(players.one, players.couple)
  await joinSession(players.one, session, levels[0])
  await joinSession(players.two, session, levels[1])
  return { ...players, session }
}

// --- The switches ------------------------------------------------------------------------------

test('Modo Casal is off until the project turns it on; leaving and ending still work', async () => {
  const { one, two, couple } = await withActivities()
  const session = await startSession(one, couple)
  await db.setSwitch('couples_mode', false)
  try {
    const available = await db.as<{ feature: string; available: boolean }>(
      one,
      `select * from get_feature_availability() where feature like 'couple%' order by feature`,
    )
    assert.deepEqual(available, [
      { feature: 'couple_activities', available: false },
      { feature: 'couples_mode', available: false },
    ])
    await assert.rejects(createLink(one), /couples_unavailable/)
    await assert.rejects(couples(one), /couples_unavailable/)
    await assert.rejects(invitePartner(two, one), /couples_unavailable/)
    await assert.rejects(history(one, couple), /couples_unavailable/)
    await assert.rejects(openCoupleRoom(one, couple), /couples_unavailable/)
    await assert.rejects(joinSession(one, session, 1), /couples_unavailable/)

    assert.equal(await endSession(one, session), 'ended')
    await leaveActivities(two, couple)
    assert.equal(await leave(one, couple), 'linked')
    assert.equal(await removePartner(two, couple), 'ended')
  } finally {
    await db.setSwitch('couples_mode')
  }
})

test('couples challenges have a switch of their own', async () => {
  const { one, two, couple } = await together()
  await db.setSwitch('couple_activities', false)
  try {
    const available = await db.as<{ feature: string; available: boolean }>(
      one,
      `select * from get_feature_availability() where feature like 'couple%' order by feature`,
    )
    assert.deepEqual(available, [
      { feature: 'couple_activities', available: false },
      { feature: 'couples_mode', available: true },
    ])
    await assert.rejects(joinActivities(one, couple), /couple_activities_unavailable/)
    await assert.rejects(startSession(one, couple), /couple_activities_unavailable/)
    await assert.rejects(sessions(one, couple), /couple_activities_unavailable/)
    assert.equal((await coupleOf(two, couple))?.status, 'linked')
    await leaveActivities(two, couple)
  } finally {
    await db.setSwitch('couple_activities')
  }
})

// --- Invitations -------------------------------------------------------------------------------

test('a partner link: only its hash is kept; the partner sees who sent it, accepts, and the two become friends', async () => {
  const [ana, bo, cy] = [await db.addPlayer(), await db.addPlayer(), await db.addPlayer()]
  const link = await createLink(ana)
  assert.equal(link.token.length, 43)
  const hours = (link.expires_at.getTime() - Date.now()) / 3_600_000
  assert.ok(hours > 47.9 && hours <= 48, `${hours}`)
  const [kept] = await db.owner<{ same: boolean; partner_id: string | null; invited_via: string }>(
    `select invitation_token_hash = private.hash_invitation_token($2) as same, partner_id, invited_via
     from couples where id = $1`,
    [link.couple_id, link.token],
  )
  assert.deepEqual(kept, { same: true, partner_id: null, invited_via: 'link' })

  const [own] = await checkLink(ana, link.token)
  assert.equal(own.is_own, true)
  assert.equal(own.couple_id, link.couple_id)
  const [seen] = await checkLink(bo, link.token)
  assert.deepEqual(
    { ...seen, expires_at: undefined },
    {
      couple_id: null,
      status: 'invited',
      expires_at: undefined,
      is_own: false,
      inviter_username: await usernameOf(ana),
      inviter_avatar_id: 'koa',
    },
  )
  assert.deepEqual(await checkLink(bo, 'x'.repeat(43)), [])
  await assert.rejects(answerLink(bo, 'x'.repeat(43)), /couple_invitation_not_found/)
  await assert.rejects(answerLink(ana, link.token), /own_invitation/)

  assert.equal(await areFriends(ana, bo), false)
  assert.deepEqual(await answerLink(bo, link.token), {
    couple_id: link.couple_id,
    status: 'linked',
  })
  assert.deepEqual(await answerLink(bo, link.token), {
    couple_id: link.couple_id,
    status: 'linked',
  })
  assert.equal(await areFriends(ana, bo), true)

  // Anyone else who opens it learns only that it has been used.
  await assert.rejects(answerLink(cy, link.token), /couple_invitation_used/)
  const [used] = await checkLink(cy, link.token)
  assert.equal(used.status, 'used')
  assert.equal(used.inviter_username, null)
  assert.equal(used.couple_id, null)

  const anaSees = await coupleOf(ana, link.couple_id)
  assert.equal(anaSees?.status, 'linked')
  assert.equal(anaSees?.invited_by_me, true)
  assert.equal(anaSees?.partner_id, bo)
  assert.equal(anaSees?.partner_username, await usernameOf(bo))
  assert.equal(anaSees?.my_joined, false)
  assert.equal(anaSees?.partner_joined, false)
  const boSees = await coupleOf(bo, link.couple_id)
  assert.equal(boSees?.invited_by_me, false)
  assert.equal(boSees?.partner_id, ana)
  assert.equal(boSees?.invited_via, 'link')
})

test('a partner link can be declined, cancelled, replaced or run out', async () => {
  const [ana, bo] = [await db.addPlayer(), await db.addPlayer()]
  const first = await createLink(ana)
  const second = await createLink(ana)
  assert.deepEqual(await statusOf(first.couple_id), {
    status: 'cancelled',
    closed_reason: 'replaced',
  })
  assert.equal((await checkLink(bo, first.token))[0].status, 'cancelled')
  await assert.rejects(answerLink(bo, first.token), /couple_invitation_cancelled/)

  assert.deepEqual(await answerLink(bo, second.token, false), {
    couple_id: null,
    status: 'declined',
  })
  assert.deepEqual(await answerLink(bo, second.token, false), {
    couple_id: null,
    status: 'declined',
  })
  await assert.rejects(answerLink(bo, second.token), /couple_invitation_declined/)

  const third = await createLink(ana)
  await assert.rejects(cancelInvitation(bo, third.couple_id), /couple_not_found/)
  assert.equal(await cancelInvitation(ana, third.couple_id), 'cancelled')
  assert.equal(await cancelInvitation(ana, third.couple_id), 'cancelled')
  await assert.rejects(answerLink(bo, third.token), /couple_invitation_cancelled/)

  const fourth = await createLink(ana)
  await db.owner(`update couples set expires_at = now() - interval '1 minute' where id = $1`, [
    fourth.couple_id,
  ])
  assert.equal((await checkLink(bo, fourth.token))[0].status, 'expired')
  await assert.rejects(answerLink(bo, fourth.token), /couple_invitation_expired/)
  // Shown as expired at once; the nightly clean-up marks it so.
  assert.equal((await coupleOf(ana, fourth.couple_id))?.status, 'expired')
})

test('players invite a friend or the other player of their room directly, never a stranger', async () => {
  const [member, match, friend, roommate, stranger] = [
    await db.addMember(),
    await db.addMember(),
    await db.addPlayer(),
    await db.addPlayer(),
    await db.addPlayer(),
  ]
  await db.makeMatch(member, match)
  const room = await db.openRoom(member, friend)
  await db.closeRoom(member, room)
  await db.openRoom(roommate, member)
  await db.as(member, 'select remove_friend($1)', [roommate])

  // A match can be invited too, while both can meet players: see the tests on matches below.
  await db.openDiscovery(false)
  try {
    await assert.rejects(invitePartner(member, match), /couple_partner_not_found/)
  } finally {
    await db.openDiscovery()
  }
  await assert.rejects(invitePartner(member, stranger), /couple_partner_not_found/)
  await assert.rejects(invitePartner(member, randomUUID()), /couple_partner_not_found/)
  await assert.rejects(invitePartner(member, member), /invalid_request/)

  const toFriend = await invitePartner(member, friend)
  assert.equal(toFriend.status, 'invited')
  assert.equal((await coupleOf(member, toFriend.couple_id))?.invited_via, 'friend')
  const fromFriendSide = await coupleOf(friend, toFriend.couple_id)
  assert.equal(fromFriendSide?.invited_by_me, false)
  assert.equal(fromFriendSide?.status, 'invited')

  // A new invitation replaces the one waiting; the same again is the same invitation.
  const toRoommate = await invitePartner(member, roommate)
  assert.deepEqual(await statusOf(toFriend.couple_id), {
    status: 'cancelled',
    closed_reason: 'replaced',
  })
  assert.equal((await coupleOf(member, toRoommate.couple_id))?.invited_via, 'room')
  assert.deepEqual(await invitePartner(member, roommate), toRoommate)
  await assert.rejects(answerInvitation(friend, toFriend.couple_id), /couple_invitation_cancelled/)
  await assert.rejects(answerInvitation(member, toRoommate.couple_id), /own_invitation/)

  assert.equal(await answerInvitation(roommate, toRoommate.couple_id), 'linked')
  assert.equal(await answerInvitation(roommate, toRoommate.couple_id), 'linked')
  assert.equal(await areFriends(member, roommate), true)
})

test('two players who invite each other are linked; whether someone already has a partner is never said', async () => {
  const { one, two } = await friends()
  const first = await invitePartner(one, two)
  assert.deepEqual(await invitePartner(two, one), { couple_id: first.couple_id, status: 'linked' })

  // A friend of Two's invites them: it waits like any other, and Two can't accept it.
  const cy = await db.addPlayer()
  await db.closeRoom(cy, await db.openRoom(cy, two))
  const fromCy = await invitePartner(cy, two)
  assert.equal(fromCy.status, 'invited')
  await assert.rejects(answerInvitation(two, fromCy.couple_id), /couple_already_linked/)
  assert.equal(await answerInvitation(two, fromCy.couple_id, false), 'declined')
  // Nor can either invite anyone else, while they're partners.
  await assert.rejects(createLink(one), /couple_already_linked/)
  await assert.rejects(invitePartner(two, cy), /couple_already_linked/)

  // Linking cancels the invitations each had waiting.
  const ana = await db.addPlayer()
  const bo = await db.addPlayer()
  await db.closeRoom(ana, await db.openRoom(ana, bo))
  const link = await createLink(ana)
  const direct = await invitePartner(bo, ana)
  assert.equal(await answerInvitation(ana, direct.couple_id), 'linked')
  assert.deepEqual(await statusOf(link.couple_id), {
    status: 'cancelled',
    closed_reason: 'cancelled',
  })
})

test('a declined invitation waits a day before the same player asks again; invitations that come to nothing are limited', async () => {
  await awayFromMinuteEnd()
  const { one, two } = await friends()
  const first = await invitePartner(one, two)
  assert.equal(await answerInvitation(two, first.couple_id, false), 'declined')
  assert.equal(await answerInvitation(two, first.couple_id, false), 'declined')
  await assert.rejects(answerInvitation(two, first.couple_id), /couple_invitation_declined/)
  await assert.rejects(invitePartner(one, two), /request_cooldown/)
  await db.owner(`update couples set closed_at = now() - interval '25 hours' where id = $1`, [
    first.couple_id,
  ])
  assert.equal((await invitePartner(one, two)).status, 'invited')

  const ana = await db.addPlayer()
  for (let link = 0; link < 11; link++) await createLink(ana)
  await assert.rejects(createLink(ana), /too_many_requests/)
})

// --- Matches (let_matches_join_couples_mode.sql) -----------------------------------------------

/** Two members with an active match, who aren't friends. */
async function matched() {
  const one = await db.addMember()
  const two = await db.addMember()
  const match = await db.makeMatch(one, two)
  return { one, two, match }
}

/** Two matches linked in Modo Casal from their match, both confirmed. */
async function togetherFromMatch() {
  const players = await matched()
  const { couple_id } = await invitePartner(players.one, players.two)
  await answerInvitation(players.two, couple_id)
  await join(players.one, couple_id)
  await join(players.two, couple_id)
  return { ...players, couple: couple_id }
}

const removeMatch = (player: string, match: string) =>
  db.as(player, 'select remove_match($1)', [match])
const closedReason = async (couple: string) => (await statusOf(couple)).closed_reason

test('matches invite each other directly, both answer, and they don’t become friends', async () => {
  const { one, two, match } = await matched()
  // A match is never a couple by itself.
  assert.deepEqual(await couples(one), [])

  const invitation = await invitePartner(one, two)
  assert.equal(invitation.status, 'invited')
  const theirs = await coupleOf(two, invitation.couple_id)
  assert.deepEqual([theirs?.invited_via, theirs?.invited_by_me], ['match', false])
  assert.deepEqual(
    await db.owner('select 1 from couple_members where player_id in ($1, $2)', [one, two]),
    [],
  )

  assert.equal(await answerInvitation(two, invitation.couple_id), 'linked')
  assert.equal(await areFriends(one, two), false)
  // Linked, but the dashboard waits for both to confirm.
  await assert.rejects(history(one, invitation.couple_id), /couple_not_joined/)
  await join(one, invitation.couple_id)
  await join(two, invitation.couple_id)
  const mine = await coupleOf(one, invitation.couple_id)
  assert.deepEqual([mine?.status, mine?.my_joined, mine?.partner_joined], ['linked', true, true])
  assert.equal(mine?.match_id, match)
  assert.deepEqual(await history(one, invitation.couple_id), [])
})

test('a match can be invited only while both can meet players, with no block between them', async () => {
  const { one, two } = await matched()
  // Discovery switched off.
  await db.openDiscovery(false)
  try {
    await assert.rejects(invitePartner(one, two), /couple_partner_not_found/)
  } finally {
    await db.openDiscovery()
  }
  // The partner's age check is gone: not a verified adult any more.
  await db.owner('delete from age_verifications where user_id = $1', [two])
  await assert.rejects(invitePartner(one, two), /couple_partner_not_found/)
  await db.recordAgeCheck(two)
  // The invitation is checked again when it's answered.
  const invitation = await invitePartner(one, two)
  await db.owner('delete from age_verifications where user_id = $1', [one])
  await assert.rejects(answerInvitation(two, invitation.couple_id), /couple_invitation_not_found/)
  await db.recordAgeCheck(one)
  assert.equal(await answerInvitation(two, invitation.couple_id), 'linked')

  // A block: nothing to invite.
  const other = await matched()
  await db.as(other.two, 'select block_player($1)', [other.one])
  await assert.rejects(invitePartner(other.one, other.two), /couple_partner_not_found/)
})

test('removing the match ends a couple made from it, for both, and cancels an invitation from it', async () => {
  const { one, two, match, couple } = await togetherFromMatch()
  // The card-game room opened from Modo Casal doesn't make them friends.
  const room = await openCoupleRoom(one, couple)
  assert.equal(await areFriends(one, two), false)
  const session = await (async () => {
    await joinActivities(one, couple)
    await joinActivities(two, couple)
    return startSession(one, couple)
  })()

  await removeMatch(two, match)
  assert.deepEqual(await statusOf(couple), { status: 'ended', closed_reason: 'match_ended' })
  assert.deepEqual(
    await db.owner('select 1 from couple_members where couple_id = $1', [couple]),
    [],
  )
  assert.deepEqual(await db.owner('select 1 from couple_sessions where id = $1', [session]), [])
  // The room closes with it, so nothing of the couple outlives the match.
  const [{ status: roomStatus }] = await db.owner<{ status: string }>(
    'select status from game_rooms where id = $1',
    [room],
  )
  assert.equal(roomStatus, 'closed')
  // The one who removed it ended it; the other only learns that it ended.
  assert.deepEqual(
    [(await coupleOf(two, couple))?.closed_by_me, (await coupleOf(one, couple))?.closed_by_me],
    [true, false],
  )
  await assert.rejects(history(one, couple), /couple_not_found/)
  await assert.rejects(invitePartner(one, two), /couple_partner_not_found/)

  // An invitation from a match, waiting.
  const waiting = await matched()
  const invitation = await invitePartner(waiting.one, waiting.two)
  await removeMatch(waiting.one, waiting.match)
  assert.deepEqual(await statusOf(invitation.couple_id), {
    status: 'cancelled',
    closed_reason: 'match_ended',
  })
  await assert.rejects(
    answerInvitation(waiting.two, invitation.couple_id),
    /couple_invitation_cancelled/,
  )
})

test('a couple depends on what it was made through: the match, or the friendship', async () => {
  // Friends who are also a match: the couple is made through the friendship.
  {
    const { one, two } = await friends(() => db.addMember())
    const match = await db.makeMatch(one, two)
    const { couple_id: couple } = await invitePartner(one, two)
    assert.equal((await coupleOf(one, couple))?.invited_via, 'friend')
    await answerInvitation(two, couple)
    await removeMatch(one, match)
    assert.equal((await statusOf(couple)).status, 'linked')
    await db.as(one, 'select remove_friend($1)', [two])
    assert.equal(await closedReason(couple), 'friend_removed')
  }
  // A couple from a match whose two become friends later: removing the friend leaves it.
  {
    const { one, two, match, couple } = await togetherFromMatch()
    await db.closeRoom(one, await db.openRoom(one, two))
    assert.equal(await areFriends(one, two), true)
    await db.as(two, 'select remove_friend($1)', [one])
    assert.equal((await statusOf(couple)).status, 'linked')
    await removeMatch(one, match)
    assert.equal(await closedReason(couple), 'match_ended')
  }
  // A block ends either kind.
  {
    const { one, two, couple } = await togetherFromMatch()
    await db.as(one, 'select block_player($1)', [two])
    assert.deepEqual(await statusOf(couple), { status: 'ended', closed_reason: 'blocked' })
  }
})

test('one couple at a time, however invitations involving the same player are accepted', async () => {
  // Two invitations waiting for the same player, from a match and from a friend.
  {
    const { one: ana, two: bo } = await matched()
    const cy = await db.addPlayer()
    await db.closeRoom(cy, await db.openRoom(cy, bo))
    const fromAna = await invitePartner(ana, bo)
    const fromCy = await invitePartner(cy, bo)
    assert.equal(await answerInvitation(bo, fromAna.couple_id), 'linked')
    await assert.rejects(answerInvitation(bo, fromCy.couple_id), /couple_already_linked/)
    assert.equal((await statusOf(fromCy.couple_id)).status, 'invited')
    assert.deepEqual(
      await db.owner('select player_id from couple_members where player_id = $1', [bo]),
      [{ player_id: bo }],
    )
  }
  // A player who invited someone accepts another invitation: theirs is cancelled.
  {
    const { one: ana, two: bo } = await matched()
    const cy = await db.addMember()
    await db.makeMatch(cy, ana)
    const toBo = await invitePartner(ana, bo)
    const fromCy = await invitePartner(cy, ana)
    assert.equal(await answerInvitation(ana, fromCy.couple_id), 'linked')
    assert.deepEqual(await statusOf(toBo.couple_id), {
      status: 'cancelled',
      closed_reason: 'cancelled',
    })
    await assert.rejects(answerInvitation(bo, toBo.couple_id), /couple_invitation_cancelled/)
  }
  // Two matches inviting each other at once are one couple.
  {
    const { one, two } = await matched()
    const first = await invitePartner(one, two)
    assert.deepEqual(await invitePartner(two, one), {
      couple_id: first.couple_id,
      status: 'linked',
    })
    assert.equal(
      (
        await db.owner(
          'select 1 from couples where status = $1 and $2 in (inviter_id, partner_id)',
          ['linked', one],
        )
      ).length,
      1,
    )
  }
  // What holds when two requests really run at once: the checks above can't see a link another
  // request hasn't finished, but the unique key on couple_members waits for it, then refuses.
  {
    const { one, couple } = await together()
    const other = await createLink(await db.addPlayer())
    await assert.rejects(
      db.owner('insert into couple_members (couple_id, player_id) values ($1, $2)', [
        other.couple_id,
        one,
      ]),
      /couple_members_one_couple_key/,
    )
    assert.equal((await statusOf(couple)).status, 'linked')
  }
})

test('being friends never makes two players a couple', async () => {
  const { one, two } = await friends()
  assert.deepEqual(await couples(one), [])
  assert.deepEqual(await couples(two), [])
  assert.deepEqual(
    await db.owner('select 1 from couple_members where player_id in ($1, $2)', [one, two]),
    [],
  )
})

// --- Taking part -------------------------------------------------------------------------------

test('both partners confirm, against the notice in force, before the dashboard opens', async () => {
  const { one, two, couple } = await linked()
  await assert.rejects(history(one, couple), /couple_not_joined/)
  await assert.rejects(insights(two, couple), /couple_not_joined/)
  await assert.rejects(openCoupleRoom(one, couple), /couple_not_joined/)
  await assert.rejects(join(one, couple, 'an-old-version'), /couple_notice_outdated/)
  await assert.rejects(join(one, couple, NOTICE, 'fr'), /invalid_request/)

  assert.equal(await join(one, couple), false)
  assert.equal(await join(one, couple), false)
  const waiting = await coupleOf(two, couple)
  assert.equal(waiting?.my_joined, false)
  assert.equal(waiting?.partner_joined, true)
  assert.equal(waiting?.started_at, null)
  await assert.rejects(history(one, couple), /couple_not_joined/)

  assert.equal(await join(two, couple, NOTICE, 'en'), true)
  const open = await coupleOf(one, couple)
  assert.equal(open?.my_joined, true)
  assert.equal(open?.partner_joined, true)
  assert.ok(open?.started_at)
  assert.deepEqual(await history(one, couple), [])
  assert.deepEqual(
    await db.owner(
      `select player_id, kind, version, language from couple_consents
       where couple_id = $1 and withdrawn_at is null order by language`,
      [couple],
    ),
    [
      { player_id: two, kind: 'participation', version: NOTICE, language: 'en' },
      { player_id: one, kind: 'participation', version: NOTICE, language: 'pt-BR' },
    ],
  )

  // A new version of the notice asks both to confirm again.
  await db.owner(`update private.couple_settings set participation_version = '2027-01-01'`)
  try {
    await assert.rejects(history(one, couple), /couple_not_joined/)
    assert.equal((await coupleOf(one, couple))?.my_joined, false)
    assert.equal(await join(one, couple, '2027-01-01'), false)
    assert.equal(await join(two, couple, '2027-01-01'), true)
  } finally {
    await db.owner(`update private.couple_settings set participation_version = $1`, [NOTICE])
  }
})

test('nobody else can see or change a couple, or what the two do in Modo Casal', async () => {
  const { one, couple, session } = await playing()
  const card = await draw(one, session, 1)
  const stranger = await db.addPlayer()
  assert.deepEqual(await couples(stranger), [])

  for (const [sql, values] of [
    ['select * from get_couple_history($1)', [couple]],
    ['select * from get_couple_insights($1)', [couple]],
    ['select * from get_couple_sessions($1)', [couple]],
    ['select join_couples_mode($1, $2, $3)', [couple, NOTICE, 'en']],
    ['select open_couple_room($1)', [couple]],
    ['select start_couple_session($1)', [couple]],
    ['select leave_couples_mode($1)', [couple]],
    ['select remove_couple_partner($1)', [couple]],
    ['select cancel_couple_invitation($1)', [couple]],
    ['select answer_couple_invitation($1, true)', [couple]],
    ['select set_couple_focuses($1, $2)', [couple, ['trust']]],
    ['select join_couple_activities($1, $2, $3)', [couple, NOTICE, 'en']],
    ['select leave_couple_activities($1)', [couple]],
    ['select * from join_couple_session($1, 1, true, $2)', [session, PACKS]],
    ['select * from draw_couple_activity($1, 1)', [session]],
    ['select * from draw_couple_activity($1, 2)', [session]],
    ['select resolve_couple_activity($1, 1, $2)', [session, 'done']],
    ['select end_couple_session($1)', [session]],
  ] as [string, unknown[]][]) {
    await assert.rejects(db.as(stranger, sql, values), /couple_not_found/, sql)
  }

  for (const table of ['couples', 'couple_consents', 'couple_sessions', 'couple_session_cards']) {
    await assert.rejects(db.as(one, `select id from ${table}`), DENIED, table)
    await assert.rejects(db.as(stranger, `select id from ${table}`), DENIED, table)
  }
  // Their own row of couple_members, for the live-updates channel, and nothing else of it.
  assert.deepEqual(await db.as(stranger, 'select couple_id from couple_members'), [])
  assert.deepEqual(await db.as(one, 'select couple_id, player_id from couple_members'), [
    { couple_id: couple, player_id: one },
  ])
  await assert.rejects(db.as(one, 'select focuses from couple_members'), DENIED)
  await assert.rejects(db.as(null, 'select * from get_my_couples()'), DENIED)

  assert.equal((await statusOf(couple)).status, 'linked')
  assert.equal((await sessions(one, couple))[0].card_activity_id, card.activity_id)
})

test('a partner’s choices stay theirs: focuses and level are never shown to the other', async () => {
  const { one, two, couple } = await playing([2, 1])
  await setFocuses(one, couple, ['trust', 'comfort'])
  assert.deepEqual((await coupleOf(one, couple))?.my_focuses, ['comfort', 'trust'])
  assert.deepEqual((await coupleOf(two, couple))?.my_focuses, [
    'connection',
    'affection',
    'communication',
    'trust',
    'comfort',
    'romance',
  ])
  const [mine] = await sessions(one, couple)
  const [theirs] = await sessions(two, couple)
  assert.deepEqual([mine.level, mine.my_level, mine.partner_joined], [1, 2, true])
  assert.deepEqual([theirs.level, theirs.my_level, theirs.partner_joined], [1, 1, true])
  for (const row of [mine, theirs, await coupleOf(two, couple)]) {
    assert.deepEqual(
      Object.keys(row ?? {}).filter(
        (key) =>
          key.startsWith('partner_') &&
          !/^partner_(id|username|avatar_id|joined|activities)$/.test(key),
      ),
      [],
    )
  }
})

test('leaving Modo Casal closes the dashboard for both and ends a session; the link stays until removed', async () => {
  const { one, two, couple, session } = await playing()
  await draw(one, session, 1)
  assert.equal(await leave(two, couple), 'linked')
  assert.equal(await leave(two, couple), 'linked')
  await assert.rejects(history(one, couple), /couple_not_joined/)
  await assert.rejects(sessions(two, couple), /couple_not_joined/)
  await assert.rejects(draw(one, session, 2), /couple_not_joined/)
  const left = await coupleOf(one, couple)
  assert.deepEqual(
    [left?.status, left?.my_joined, left?.partner_joined, left?.partner_activities],
    ['linked', true, false, false],
  )
  assert.deepEqual(
    await db.owner('select status, end_reason from couple_sessions where id = $1', [session]),
    [{ status: 'ended', end_reason: 'left' }],
  )
  assert.deepEqual(
    await db.owner(
      'select kind from couple_consents where player_id = $1 and withdrawn_at is null',
      [two],
    ),
    [],
  )

  // Coming back: confirming again opens it; couples challenges need agreeing to again.
  assert.equal(await join(two, couple), true)
  assert.equal((await coupleOf(two, couple))?.my_activities, false)
  await assert.rejects(startSession(one, couple), /couple_activities_not_joined/)
})

test('removing the partner ends the couple for both and deletes what they did; either can be linked again', async () => {
  const { one, two, couple, session } = await playing()
  await draw(one, session, 1)
  assert.equal(await removePartner(one, couple), 'ended')
  assert.equal(await removePartner(one, couple), 'ended')
  assert.equal(await removePartner(two, couple), 'ended')

  const removed = await coupleOf(one, couple)
  assert.deepEqual([removed?.status, removed?.closed_by_me], ['ended', true])
  const told = await coupleOf(two, couple)
  assert.deepEqual([told?.status, told?.closed_by_me], ['ended', false])
  assert.deepEqual(
    await db.owner('select 1 from couple_sessions where couple_id = $1', [couple]),
    [],
  )
  assert.deepEqual(
    await db.owner('select 1 from couple_members where couple_id = $1', [couple]),
    [],
  )
  assert.deepEqual(
    await db.owner('select 1 from couple_consents where couple_id = $1 and withdrawn_at is null', [
      couple,
    ]),
    [],
  )
  await assert.rejects(history(one, couple), /couple_not_found/)
  await assert.rejects(draw(two, session, 2), /couple_not_found/)
  await assert.rejects(join(two, couple), /couple_not_found/)

  // Still friends, and free to be partners again, with each other or anyone.
  assert.equal(await areFriends(one, two), true)
  const again = await invitePartner(two, one)
  assert.equal(await answerInvitation(one, again.couple_id), 'linked')
})

test('a block, a suspension or the end of the friendship ends the couple; the other only learns it ended', async () => {
  // A block.
  {
    const { one, two, couple } = await together()
    await db.as(two, 'select block_player($1)', [one])
    assert.equal((await statusOf(couple)).status, 'ended')
    assert.deepEqual(await couples(one), [])
    assert.deepEqual(await couples(two), [])
    await assert.rejects(history(one, couple), /couple_not_found/)
    await assert.rejects(invitePartner(one, two), /couple_partner_not_found/)
    // Unblocking doesn't bring it back.
    await db.as(two, 'select unblock_player($1)', [one])
    const after = await coupleOf(one, couple)
    assert.deepEqual([after?.status, after?.closed_by_me], ['ended', false])
  }
  // A suspension, which also cancels the invitations waiting for them.
  {
    const { one, two, couple } = await together()
    const cy = await db.addPlayer()
    await db.closeRoom(cy, await db.openRoom(cy, one))
    const fromCy = await invitePartner(cy, one)
    await suspend(one)
    assert.deepEqual(await statusOf(couple), { status: 'ended', closed_reason: 'restricted' })
    assert.deepEqual(await statusOf(fromCy.couple_id), {
      status: 'cancelled',
      closed_reason: 'restricted',
    })
    await assert.rejects(couples(one), /account_restricted/)
    assert.deepEqual(await couples(two), [])
  }
  // No longer friends.
  {
    const { one, two, couple } = await together()
    await db.as(one, 'select remove_friend($1)', [two])
    assert.deepEqual(await statusOf(couple), { status: 'ended', closed_reason: 'friend_removed' })
    assert.equal((await coupleOf(two, couple))?.status, 'ended')
  }
})

test('deleting an account deletes its couples, and the partner is told', async () => {
  const { one, two, couple } = await together()
  await db.owner('truncate realtime.messages')
  await db.as(one, 'select delete_account()', [], {
    token: { amr: [{ method: 'password', timestamp: Math.floor(Date.now() / 1000) - 10 }] },
  })
  assert.equal(await statusOf(couple), undefined)
  assert.ok((await toldNow()).includes(`player:${two}`))
  assert.deepEqual(await couples(two), [])
})

// --- Couples challenges ------------------------------------------------------------------------

test('couples challenges need both partners to agree, on top of Modo Casal', async () => {
  const { one, two, couple } = await together()
  await assert.rejects(startSession(one, couple), /couple_activities_not_joined/)
  await assert.rejects(joinActivities(one, couple, 'an-old-version'), /couple_notice_outdated/)
  assert.equal(await joinActivities(one, couple), false)
  const waiting = await coupleOf(two, couple)
  assert.deepEqual([waiting?.my_activities, waiting?.partner_activities], [false, true])
  await assert.rejects(startSession(two, couple), /couple_activities_not_joined/)
  assert.equal(await joinActivities(two, couple), true)
  assert.equal(await joinActivities(two, couple), true)

  const session = await startSession(two, couple)
  assert.equal(await startSession(one, couple), session)
  const [open] = await sessions(one, couple)
  assert.deepEqual([open.status, open.started_by_me, open.my_joined], ['waiting', false, false])

  // Partners who haven't both confirmed Modo Casal can't agree to them yet.
  const pair = await linked()
  await assert.rejects(joinActivities(pair.one, pair.couple), /couple_not_joined/)
})

test('each partner chooses a level privately and says they’re together; the session plays at the lower', async () => {
  const { one, two, couple } = await withActivities()
  const session = await startSession(one, couple)
  await assert.rejects(joinSession(one, session, 2, false), /invalid_request/)
  await assert.rejects(joinSession(one, session, 4), /invalid_request/)
  // Level 3 needs the 18+ area.
  await assert.rejects(joinSession(one, session, 3), /couple_level_unavailable/)
  assert.equal((await coupleOf(one, couple))?.my_max_level, 2)

  assert.deepEqual(await joinSession(one, session, 2), { status: 'waiting', session_level: null })
  await assert.rejects(draw(one, session, 1), /couple_session_not_started/)
  const [waiting] = await sessions(two, couple)
  assert.deepEqual(
    [waiting.my_joined, waiting.partner_joined, waiting.level, waiting.my_level],
    [false, true, null, null],
  )

  assert.deepEqual(await joinSession(two, session, 1), { status: 'active', session_level: 1 })
  // Going up goes only as far as the other's choice; going down is at once.
  assert.deepEqual(await joinSession(two, session, 2), { status: 'active', session_level: 2 })
  assert.deepEqual(await joinSession(one, session, 1), { status: 'active', session_level: 1 })
  const card = await draw(one, session, 1)
  assert.equal((await activityOf(card.activity_id)).level, 1)
})

test('the server draws: both partners see the same card, a retry draws once, either completes or skips', async () => {
  const { one, two, couple, session } = await playing()
  const first = await draw(one, session, 1)
  assert.equal(first.card_status, 'open')
  assert.deepEqual(await draw(two, session, 1), first)
  assert.deepEqual(await Promise.all([draw(one, session, 1), draw(two, session, 1)]), [
    first,
    first,
  ])
  await assert.rejects(draw(one, session, 2), /invalid_request/)
  await assert.rejects(draw(one, session, 3), /turn_over/)
  await assert.rejects(resolveCard(one, session, 1, 'maybe'), /invalid_request/)
  await assert.rejects(resolveCard(one, session, 2, 'done'), /invalid_request/)

  assert.equal(await resolveCard(two, session, 1, 'done'), 'done')
  assert.equal(await resolveCard(one, session, 1, 'done'), 'done')
  await assert.rejects(resolveCard(one, session, 1, 'skipped'), /turn_over/)

  const [second, again] = await Promise.all([draw(one, session, 2), draw(two, session, 2)])
  assert.deepEqual(second, again)
  assert.notEqual(second.activity_id, first.activity_id)
  assert.equal(await resolveCard(one, session, 2, 'skipped'), 'skipped')
  const [shown] = await sessions(two, couple)
  assert.deepEqual(
    [
      shown.card_number,
      shown.card_activity_id,
      shown.card_status,
      shown.done_count,
      shown.skipped_count,
    ],
    [2, second.activity_id, 'skipped', 1, 1],
  )

  // None comes up twice in a session, at the session's level.
  const seen = new Set([first.activity_id, second.activity_id])
  for (let number = 3; number <= 10; number++) {
    const card = await draw(number % 2 ? one : two, session, number)
    assert.equal(seen.has(card.activity_id), false)
    assert.ok((await activityOf(card.activity_id)).level <= 2)
    seen.add(card.activity_id)
    await resolveCard(one, session, number, 'done')
  }

  assert.equal(await endSession(two, session), 'ended')
  assert.equal(await endSession(one, session), 'ended')
  await assert.rejects(draw(one, session, 11), /couple_session_over/)
  await assert.rejects(joinSession(one, session, 1), /couple_session_over/)
  const [ended] = await sessions(one, couple)
  assert.deepEqual([ended.status, ended.ended_by_me, ended.done_count], ['ended', false, 9])
  assert.notEqual(await startSession(one, couple), session)
})

test('cards follow the focuses both partners are open to; a card left out is withdrawn', async () => {
  const { one, two, couple, session } = await playing()
  await assert.rejects(setFocuses(one, couple, []), /invalid_request/)
  await assert.rejects(setFocuses(one, couple, ['spicy']), /invalid_request/)
  assert.deepEqual(await setFocuses(one, couple, ['trust', 'comfort', 'trust']), [
    'comfort',
    'trust',
  ])
  await setFocuses(two, couple, ['trust', 'romance'])
  for (let number = 1; number <= 2; number++) {
    const card = await draw(one, session, number)
    assert.equal((await activityOf(card.activity_id)).focus, 'trust')
    if (number === 1) await resolveCard(two, session, number, 'done')
  }

  // One leaves trust out: the card on screen goes, and nothing is left that both are open to.
  await setFocuses(one, couple, ['comfort'])
  const [shown] = await sessions(two, couple)
  assert.deepEqual([shown.card_number, shown.card_status], [2, 'withdrawn'])
  await assert.rejects(draw(two, session, 3), /couple_no_activities/)
})

test('restricted packs need both partners in the 18+ area, the pack turned on and both apps able to show it', async () => {
  const { one, two, couple } = await withActivities(areaMember)
  const open = await coupleOf(one, couple)
  assert.deepEqual([open?.my_max_level, open?.both_in_area], [3, true])

  // Only the restricted pack here, to see what is drawn.
  await db.owner(`update couple_activity_packs set is_active = false where id = 'essentials'`)
  try {
    const session = await startSession(one, couple)
    await joinSession(one, session, 3)
    assert.deepEqual(await joinSession(two, session, 3), { status: 'active', session_level: 3 })
    // Off until it has been reviewed.
    await assert.rejects(draw(one, session, 1), /couple_no_activities/)

    await db.owner(`update couple_activity_packs set is_active = true where id = 'intimate'`)
    // An app that can't show it (the Android and iOS builds) leaves it out.
    await joinSession(two, session, 3, true, ['essentials', 'made_up'])
    await assert.rejects(draw(one, session, 1), /couple_no_activities/)
    await joinSession(two, session, 3)
    const card = await draw(one, session, 1)
    assert.deepEqual(await activityOf(card.activity_id), {
      pack_id: 'intimate',
      focus: (await activityOf(card.activity_id)).focus,
      level: 3,
    })

    // One partner leaves the 18+ area: the card goes at once, and the session drops to 2.
    await db.as(two, 'select withdraw_area_agreement()')
    const [shown] = await sessions(one, couple)
    assert.deepEqual([shown.level, shown.card_status, shown.my_max_level], [2, 'withdrawn', 3])
    const after = await coupleOf(two, couple)
    assert.deepEqual([after?.my_max_level, after?.both_in_area], [2, false])
    await assert.rejects(joinSession(two, session, 3), /couple_level_unavailable/)
    await assert.rejects(draw(one, session, 2), /couple_no_activities/)
  } finally {
    await db.owner(`update couple_activity_packs set is_active = (id = 'essentials')`)
  }
})

test('an age check that lapses takes a restricted card away at once', async () => {
  const { one, two, couple } = await withActivities(areaMember)
  await db.owner(`update couple_activity_packs set is_active = (id = 'intimate')`)
  try {
    const session = await startSession(one, couple)
    await joinSession(one, session, 3)
    await joinSession(two, session, 3)
    await draw(two, session, 1)
    await db.owner('delete from age_verifications where user_id = $1', [one])
    const [shown] = await sessions(two, couple)
    assert.deepEqual([shown.level, shown.card_status], [2, 'withdrawn'])
  } finally {
    await db.owner(`update couple_activity_packs set is_active = (id = 'essentials')`)
  }
})

// --- Verdade ou Desafio ------------------------------------------------------------------------

test('Verdade ou Desafio’s couples challenge: only for partners who both agreed, once both say they’re together', async () => {
  const { one, two } = await withActivities()
  const game = await playingGame(one, two)
  assert.equal((await wheelOf(game)).includes('couples_challenge'), false)
  assert.deepEqual(await gameTogether(game, one), {
    available: true,
    my_together: false,
    partner_together: false,
  })
  assert.equal((await setTogether(one, game, true)).includes('couples_challenge'), false)
  assert.deepEqual(await gameTogether(game, two), {
    available: true,
    my_together: false,
    partner_together: true,
  })
  assert.equal((await setTogether(two, game, true)).includes('couples_challenge'), true)

  await onlySegments([], async () => {
    const spun = await spin(one, game, 1)
    assert.deepEqual(
      [spun.segment_id, spun.turn_status, spun.prompt_id],
      ['couples_challenge', 'open', null],
    )
    assert.ok(spun.activity_id)
    // The game is at level 1, so the activity is too.
    assert.equal((await activityOf(spun.activity_id)).level, 1)
    const [turn] = await db.as<{ activity_id: string | null; prompt_id: string | null }>(
      two,
      'select activity_id, prompt_id from get_truth_or_dare_turns($1)',
      [game],
    )
    assert.deepEqual(turn, { activity_id: spun.activity_id, prompt_id: null })
    // Returns the game's status: it goes on.
    assert.equal(await resolveTurn(one, game, 1, 'done'), 'active')
  })

  // Saying no takes it off at once.
  assert.equal((await setTogether(two, game, false)).includes('couples_challenge'), false)
  assert.deepEqual(await gameTogether(game, one), {
    available: true,
    my_together: true,
    partner_together: false,
  })

  // Never for two players who aren't partners.
  const pair = await friends()
  const other = await playingGame(pair.one, pair.two)
  assert.equal((await gameTogether(other, pair.one)).available, false)
  await assert.rejects(setTogether(pair.one, other, true), /couple_activities_not_joined/)
  assert.deepEqual(await setTogether(pair.one, other, false), await wheelOf(other))
  const stranger = await db.addPlayer()
  await assert.rejects(gameTogether(game, stranger), /truth_or_dare_not_found/)
  await assert.rejects(setTogether(stranger, game, true), /truth_or_dare_not_found/)
})

test('on the wheel, a couples challenge follows the game’s level, and one declined never comes back', async () => {
  const { one, two, couple } = await withActivities()
  // Trust, at level 1: three activities.
  await setFocuses(one, couple, ['trust'])
  const game = await playingGame(one, two, [1, 2])
  await setTogether(one, game, true)
  await setTogether(two, game, true)

  await onlySegments([], async () => {
    const declined = new Set<string>()
    for (let turn = 1; turn <= 3; turn++) {
      const { activity_id } = await spin(turn % 2 ? one : two, game, turn)
      assert.ok(activity_id)
      assert.deepEqual(
        [(await activityOf(activity_id)).level, (await activityOf(activity_id)).focus],
        [1, 'trust'],
      )
      assert.equal(declined.has(activity_id), false)
      declined.add(activity_id)
      assert.equal(await resolveTurn(turn % 2 ? two : one, game, turn, 'declined'), 'active')
    }
    // None left: with every other segment off here, the wheel drawn for the next spin is empty.
    await assert.rejects(spin(two, game, 4), /invalid_request/)
  })
  // With them on, the next spin draws the wheel again without it.
  await onlySegments(['truth'], async () => {
    assert.equal((await spin(two, game, 4)).segment_id, 'truth')
    assert.equal((await wheelOf(game)).includes('couples_challenge'), false)
  })

  // Nor do they come back in a session.
  const session = await startSession(one, couple)
  await joinSession(one, session, 1)
  await joinSession(two, session, 1)
  await assert.rejects(draw(one, session, 1), /couple_no_activities/)
})

test('leaving couples challenges or Modo Casal, or removing the partner, takes the couples challenge off the wheel', async () => {
  const stops: [string, (p: { one: string; two: string; couple: string }) => Promise<unknown>][] = [
    ['leave couples challenges', (p) => leaveActivities(p.two, p.couple)],
    ['leave Modo Casal', (p) => leave(p.two, p.couple)],
    ['remove the partner', (p) => removePartner(p.one, p.couple)],
  ]
  for (const [name, stop] of stops) {
    const players = await withActivities()
    const game = await playingGame(players.one, players.two)
    await setTogether(players.one, game, true)
    await setTogether(players.two, game, true)
    await onlySegments([], () => spin(players.one, game, 1))

    await stop(players)
    assert.deepEqual(
      await db.owner(
        'select status from truth_or_dare_turns where game_id = $1 and turn_number = 1',
        [game],
      ),
      [{ status: 'skipped' }],
      name,
    )
    assert.equal((await wheelOf(game)).includes('couples_challenge'), false, name)
    assert.deepEqual(
      await gameTogether(game, players.one),
      { available: false, my_together: false, partner_together: false },
      name,
    )
    // The game itself goes on.
    assert.equal(
      (
        await db.owner<{ status: string }>('select status from truth_or_dare_games where id = $1', [
          game,
        ])
      )[0].status,
      'active',
      name,
    )
  }
})

// --- The card game, history and insights -------------------------------------------------------

test('either partner opens a card-game room for the two, which isn’t listed among invitations sent', async () => {
  const { one, two, couple } = await together()
  const sentBefore = await db.as(one, 'select id from game_invitations')
  const room = await openCoupleRoom(one, couple)
  assert.equal(await openCoupleRoom(two, couple), room)
  assert.deepEqual(await db.as(two, 'select username from get_friend($1)', [room]), [
    { username: await usernameOf(one) },
  ])
  assert.equal((await coupleOf(one, couple))?.room_id, room)
  assert.deepEqual(await db.as(one, 'select id from game_invitations'), sentBefore)
  assert.deepEqual(
    await db.owner(
      `select i.inviter_id, i.accepted_by, i.status, i.opened_in_couples_mode
       from game_rooms r join game_invitations i on i.id = r.invitation_id where r.id = $1`,
      [room],
    ),
    [{ inviter_id: one, accepted_by: two, status: 'accepted', opened_in_couples_mode: true }],
  )

  await db.ready(one, room)
  await db.ready(two, room)
  assert.equal((await db.latestGame(room)).status, 'active')

  await db.closeRoom(two, room)
  assert.equal((await coupleOf(one, couple))?.room_id, null)
  const next = await openCoupleRoom(two, couple)
  assert.notEqual(next, room)
  const stranger = await db.addPlayer()
  await assert.rejects(openCoupleRoom(stranger, couple), /couple_not_found/)
})

test('the shared history and insights: what the two played together, and how often they answered alike', async () => {
  await awayFromMinuteEnd(30)
  const { one, two, couple } = await withActivities()
  const cy = await db.addPlayer()
  await db.closeRoom(one, await db.openRoom(one, cy))

  // A quiz they completed, answering alike; one with someone else, which isn't theirs.
  const quizWith = async (partner: string) => {
    const [{ session_id }] = await db.as<{ session_id: string }>(
      one,
      'select * from invite_to_quiz($1, $2)',
      [partner, 'trust'],
    )
    await db.as(partner, 'select accept_quiz($1)', [session_id])
    const [{ question_ids }] = await db.owner<{ question_ids: string[] }>(
      'select question_ids from quiz_sessions where id = $1',
      [session_id],
    )
    for (const player of [one, partner]) {
      for (const [index, question] of question_ids.entries()) {
        const [{ option_ids }] = await db.owner<{ option_ids: string[] }>(
          'select option_ids from quiz_questions where id = $1',
          [question],
        )
        await db.as(player, 'select * from submit_quiz_answer($1, $2, $3, $4)', [
          session_id,
          index + 1,
          option_ids[0],
          randomUUID(),
        ])
      }
    }
    return { session: session_id, questions: question_ids.length }
  }
  const quiz = await quizWith(two)
  await quizWith(cy)

  // A game of Verdade ou Desafio that ended, and a session of couples challenges.
  const game = await playingGame(one, two)
  await db.as(two, 'select close_truth_or_dare($1)', [game])
  const session = await startSession(two, couple)
  await joinSession(one, session, 1)
  await joinSession(two, session, 1)
  await draw(one, session, 1)
  await resolveCard(two, session, 1, 'done')
  await endSession(one, session)

  // A card game they played in a room from the dashboard.
  const room = await openCoupleRoom(one, couple)
  await db.ready(one, room)
  await db.ready(two, room)
  await db.closeRoom(one, room)

  const shared = await history(two, couple)
  const byGame = Object.fromEntries(shared.map((row) => [row.game, row]))
  assert.deepEqual(Object.keys(byGame).sort(), [
    'cards',
    'couple_activities',
    'quiz',
    'truth_or_dare',
  ])
  assert.deepEqual(byGame.quiz, {
    game: 'quiz',
    id: quiz.session,
    result: 'completed',
    detail: quiz.questions,
  })
  assert.deepEqual(byGame.truth_or_dare, {
    game: 'truth_or_dare',
    id: game,
    result: 'ended',
    detail: 0,
  })
  assert.deepEqual(byGame.couple_activities, {
    game: 'couple_activities',
    id: session,
    result: 'ended',
    detail: 1,
  })
  assert.deepEqual(byGame.cards, { game: 'cards', id: room, result: 'ended', detail: null })
  assert.equal(shared.length, 4)

  assert.deepEqual(await insights(one, couple), [
    { category_id: 'trust', questions: quiz.questions, same: quiz.questions, quizzes: 1 },
  ])
  assert.deepEqual(await insights(two, couple), await insights(one, couple))
})

test('a question written by one of them, and questions they skipped, aren’t in the insights', async () => {
  await db.setSwitch('personalized_quiz_questions')
  try {
    const { one, two, couple } = await withActivities()
    await db.as(one, 'select * from create_quiz_question($1, $2, $3)', [
      two,
      'Qual é a nossa música?',
      ['A primeira', 'A do casamento', 'Nenhuma'],
    ])
    const [{ session_id }] = await db.as<{ session_id: string }>(
      one,
      'select * from invite_to_quiz($1, $2)',
      [two, 'trust'],
    )
    await db.as(two, 'select accept_quiz($1)', [session_id])
    const [{ question_ids }] = await db.owner<{ question_ids: string[] }>(
      'select question_ids from quiz_sessions where id = $1',
      [session_id],
    )
    const written = question_ids.findIndex((id) => id.startsWith('custom.'))
    assert.ok(written >= 0)
    const skipped = written === 0 ? 1 : 0
    for (const player of [one, two]) {
      for (const [index, question] of question_ids.entries()) {
        const [{ option_ids }] = await db.owner<{ option_ids: string[] }>(
          'select option_ids from quiz_questions where id = $1',
          [question],
        )
        // Both skip the same question: that's not the same answer.
        await db.as(player, 'select * from submit_quiz_answer($1, $2, $3, $4)', [
          session_id,
          index + 1,
          index === skipped ? 'skipped' : option_ids[0],
          randomUUID(),
        ])
      }
    }
    const shared = await history(one, couple)
    // Five questions: the written one and three of the catalogue's answered alike, one skipped.
    assert.deepEqual(
      shared.find((row) => row.game === 'quiz'),
      { game: 'quiz', id: session_id, result: 'completed', detail: question_ids.length - 1 },
    )
    assert.deepEqual(await insights(one, couple), [
      {
        category_id: 'trust',
        questions: question_ids.length - 2,
        same: question_ids.length - 2,
        quizzes: 1,
      },
    ])
  } finally {
    await db.setSwitch('personalized_quiz_questions', false)
  }
})

// --- Live updates, coming back and clean-up ----------------------------------------------------

test('partners can see each other on their channel while linked, and nobody else can', async () => {
  const { one, two, couple } = await together()
  const stranger = await db.addPlayer()
  const topic = `couple:${couple}`
  const canListen = async (player: string | null) =>
    (await db.as(player, 'select 1 from realtime.messages limit 1', [], { topic })).length > 0
  const canSend = (player: string, extension: string) =>
    db
      .as(player, 'insert into realtime.messages (extension) values ($1)', [extension], { topic })
      .then(
        () => true,
        () => false,
      )

  await db.owner(
    `insert into realtime.messages (topic, extension, payload, private, event)
     values ($1, 'presence', '{}', true, 'presence')`,
    [topic],
  )
  assert.equal(await canListen(one), true)
  assert.equal(await canListen(two), true)
  assert.equal(await canListen(stranger), false)
  assert.equal(await canListen(null), false)
  assert.equal(await canSend(one, 'presence'), true)
  assert.equal(await canSend(one, 'broadcast'), false)
  assert.equal(await canSend(stranger, 'presence'), false)

  await removePartner(two, couple)
  assert.equal(await canListen(one), false)
  assert.equal(await canSend(two, 'presence'), false)
})

test('both partners are told of each change, with empty messages; a link nobody has accepted, only its maker', async () => {
  const [ana, bo] = [await db.addPlayer(), await db.addPlayer()]
  await db.owner('truncate realtime.messages')
  const link = await createLink(ana)
  assert.deepEqual(await toldNow(), topics(ana))
  await answerLink(bo, link.token)
  assert.deepEqual(await toldNow(), topics(ana, bo))
  await join(ana, link.couple_id)
  assert.deepEqual(await toldNow(), topics(ana, bo))
  await join(bo, link.couple_id)
  await joinActivities(ana, link.couple_id)
  await joinActivities(bo, link.couple_id)
  await toldNow()
  const session = await startSession(bo, link.couple_id)
  assert.deepEqual(await toldNow(), topics(ana, bo))
  await joinSession(ana, session, 1)
  await joinSession(bo, session, 1)
  await toldNow()
  await draw(ana, session, 1)
  assert.deepEqual(await toldNow(), topics(ana, bo))
  await removePartner(bo, link.couple_id)
  assert.deepEqual(await toldNow(), topics(ana, bo))
})

test('a partner who comes back finds everything where it was', async () => {
  const { one, two, couple, session } = await playing()
  const card = await draw(one, session, 1)
  const before = { couple: await coupleOf(two, couple), sessions: await sessions(two, couple) }
  assert.equal(before.sessions[0].card_activity_id, card.activity_id)
  // Reading again, and drawing the same card again, as an app that reconnects does.
  assert.deepEqual(await draw(two, session, 1), card)
  assert.deepEqual(await sessions(two, couple), before.sessions)
  assert.deepEqual(await coupleOf(two, couple), before.couple)
})

test('sessions nobody uses end; the nightly clean-up expires and deletes old ones, except under a report', async () => {
  await awayFromMinuteEnd()
  const job = await db.owner<{ schedule: string; command: string }>(
    `select schedule, command from cron.job where jobname = 'delete-old-couples'`,
  )
  assert.deepEqual(job, [
    { schedule: '55 3 * * *', command: 'select private.delete_old_couples()' },
  ])

  // A session nobody has used for 6 hours ends, when either looks.
  const idle = await playing()
  await db.owner(
    `update couple_sessions set updated_at = now() - interval '7 hours' where id = $1`,
    [idle.session],
  )
  assert.equal((await sessions(idle.one, idle.couple))[0].status, 'ended')

  const waiting = await createLink(await db.addPlayer())
  await db.owner(`update couples set expires_at = now() - interval '1 minute' where id = $1`, [
    waiting.couple_id,
  ])

  const oldSession = await playing()
  await endSession(oldSession.one, oldSession.session)
  await db.owner(
    `update couple_sessions set ended_at = now() - interval '181 days' where id = $1`,
    [oldSession.session],
  )

  const ended = await together()
  await removePartner(ended.one, ended.couple)
  const reported = await together()
  await removePartner(reported.one, reported.couple)
  await db.as(reported.one, `select report_player($1, 'harassment')`, [reported.two])
  await db.owner(`update couples set closed_at = now() - interval '31 days' where id in ($1, $2)`, [
    ended.couple,
    reported.couple,
  ])
  const recent = await together()
  await removePartner(recent.two, recent.couple)

  await db.owner('select private.delete_old_couples()')
  assert.deepEqual(await statusOf(waiting.couple_id), {
    status: 'expired',
    closed_reason: 'expired',
  })
  assert.deepEqual(
    await db.owner('select 1 from couple_sessions where id = $1', [oldSession.session]),
    [],
  )
  assert.equal(await statusOf(ended.couple), undefined)
  assert.equal((await statusOf(reported.couple)).status, 'ended', 'kept while under a report')
  assert.equal((await statusOf(recent.couple)).status, 'ended')
  assert.equal((await statusOf(oldSession.couple)).status, 'linked')
})
