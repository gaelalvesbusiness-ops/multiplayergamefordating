// Suspended and banned players: kept out of games with other players, as well as discovery and
// matching, however they ask. Everyone else plays as before.
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createDatabase } from './database.ts'

const RESTRICTED = /account_restricted/
const LATER = /can't start in the future/
// Either no right at all, or no rule that allows it.
const DENIED = /permission denied|row-level security/

const db = await createDatabase()
after(() => db.close())
before(() => db.openDiscovery())

/** Records a suspension or ban, as a moderator would. Returns its id. */
async function restrict(
  player: string,
  { action = 'suspend', startsIn = '0 seconds', lastsFor = '7 days' } = {},
): Promise<string> {
  const [{ id }] = await db.owner<{ id: string }>(
    `insert into moderation_actions (user_id, action, reason, starts_at, ends_at, created_by)
     values ($1, $2, 'A test.', now() + $3::interval,
             case when $2 = 'ban' then null else now() + $3::interval + $4::interval end, 'tests')
     returning id`,
    [player, action, startsIn, lastsFor],
  )
  return id
}
/** Records a suspension that ended yesterday. Returns its id. */
async function recordEnded(player: string): Promise<string> {
  const [{ id }] = await db.owner<{ id: string }>(
    `insert into moderation_actions (user_id, action, reason, starts_at, ends_at, created_by)
     values ($1, 'suspend', 'Over.', now() - interval '8 days', now() - interval '1 day', 'tests')
     returning id`,
    [player],
  )
  return id
}
const lift = (id: string) =>
  db.owner('update moderation_actions set lifted_at = now() where id = $1', [id])
const roomStatus = async (room: string) =>
  (await db.owner<{ status: string }>('select status from game_rooms where id = $1', [room]))[0]
    ?.status
const actionsFor = async (player: string) =>
  (
    await db.owner<{ n: number }>(
      'select count(*)::int as n from moderation_actions where user_id = $1',
      [player],
    )
  )[0]?.n

test('suspending a player closes their rooms, ends their games, and tells both players', async () => {
  const [sam, ana, bo] = [await db.addPlayer(), await db.addPlayer(), await db.addPlayer()]
  const first = await db.startGame(sam, ana)
  const second = await db.openRoom(bo, sam)
  const elsewhere = await db.startGame(ana, bo)
  await db.owner('truncate realtime.messages')

  await restrict(sam)

  assert.equal(await roomStatus(first.room), 'closed')
  assert.equal(await roomStatus(second), 'closed')
  assert.equal((await db.latestGame(first.room)).status, 'abandoned')
  // Other players' rooms carry on.
  assert.equal(await roomStatus(elsewhere.room), 'active')
  assert.equal((await db.latestGame(elsewhere.room)).status, 'active')

  const told = await db.owner<{ topic: string }>(
    `select distinct topic from realtime.messages where event is distinct from 'matches' order by topic`,
  )
  for (const player of [sam, ana, bo]) {
    assert.ok(
      told.some(({ topic }) => topic === `player:${player}`),
      `player:${player} is told`,
    )
  }
})

test('a suspended player can’t make, open or accept invitations', async () => {
  const [sam, ana] = [await db.addPlayer(), await db.addPlayer()]
  const fromAna = await db.invite(ana)
  await restrict(sam)

  await assert.rejects(db.as(sam, 'select * from create_invitation()'), RESTRICTED)
  await assert.rejects(
    db.as(sam, 'select * from check_invitation($1)', [fromAna.token]),
    RESTRICTED,
  )
  await assert.rejects(db.as(sam, 'select accept_invitation($1)', [fromAna.token]), RESTRICTED)
  // Ana's invitation is untouched, and still works for someone else.
  const other = await db.addPlayer()
  assert.equal(
    (
      await db.as<{ status: string }>(other, 'select * from check_invitation($1)', [fromAna.token])
    )[0]?.status,
    'pending',
  )
})

test('a suspended player’s existing invitation links stop working for everyone', async () => {
  const [sam, ana] = [await db.addPlayer(), await db.addPlayer()]
  const fromSam = await db.invite(sam)
  await restrict(sam)

  assert.deepEqual(await db.as(ana, 'select * from check_invitation($1)', [fromSam.token]), [])
  await assert.rejects(
    db.as(ana, 'select accept_invitation($1)', [fromSam.token]),
    /invitation_not_found/,
  )
  assert.equal(
    (
      await db.owner('select count(*)::int as n from game_rooms where invitation_id = $1', [
        fromSam.id,
      ])
    )[0]?.n,
    0,
  )
})

test('no move works in a room with a suspended player, for either player', async () => {
  const [sam, ana] = [await db.addPlayer(), await db.addPlayer()]
  const { room, game } = await db.startGame(sam, ana)
  await restrict(sam)

  const moves = (player: string) => [
    () => db.draw(player, game.id, 1),
    () => db.complete(player, game.id, 1),
    () => db.finish(player, game.id),
    () => db.restart(player, game.id),
    () => db.as(player, 'select set_ready($1, true)', [room]),
  ]
  for (const move of moves(sam)) await assert.rejects(move(), RESTRICTED)
  for (const move of moves(ana)) await assert.rejects(move(), /room_closed/)

  // Even if the room were opened again by hand, by mistake, every move still checks.
  await db.owner(`update game_rooms set status = 'active', closed_at = null where id = $1`, [room])
  for (const move of moves(sam)) await assert.rejects(move(), RESTRICTED)
  for (const move of moves(ana)) await assert.rejects(move(), /room_closed/)
  assert.equal((await db.latestGame(room)).completed_turns, 0)

  // Neither sees the other any more, and either can still close the room.
  assert.deepEqual(await db.as(ana, 'select * from get_friend($1)', [room]), [])
  assert.deepEqual(await db.as(sam, 'select * from get_friend($1)', [room]), [])
  await db.closeRoom(ana, room)
  assert.equal(await roomStatus(room), 'closed')
})

test('a ban works the same, and lasts until it’s lifted', async () => {
  const [ban, ana] = [await db.addPlayer(), await db.addPlayer()]
  const { room } = await db.startGame(ban, ana)
  const id = await restrict(ban, { action: 'ban' })
  assert.equal(await roomStatus(room), 'closed')
  await assert.rejects(db.as(ban, 'select * from create_invitation()'), RESTRICTED)

  await lift(id)
  // Free to play again, in a new room. The old one stays closed.
  const newRoom = await db.openRoom(ban, ana)
  assert.equal(await roomStatus(newRoom), 'active')
  assert.equal(await roomStatus(room), 'closed')
  await db.ready(ban, newRoom)
})

test('a suspension that has ended closes nothing', async () => {
  const [sam, ana] = [await db.addPlayer(), await db.addPlayer()]
  const { room } = await db.startGame(sam, ana)
  await recordEnded(sam)
  assert.equal(await roomStatus(room), 'active')
  assert.equal((await db.as(sam, 'select * from create_invitation()')).length, 1)
})

test('a suspension or ban can’t be set to start later, however it’s recorded', async () => {
  const [sam, ana] = [await db.addPlayer(), await db.addPlayer()]
  const { room } = await db.startGame(sam, ana)

  for (const action of ['suspend', 'ban']) {
    for (const startsIn of ['1 second', '1 day']) {
      await assert.rejects(restrict(sam, { action, startsIn }), LATER)
    }
  }
  // With the secret key, as a moderation tool would.
  await assert.rejects(
    db.asService(
      `insert into moderation_actions (user_id, action, reason, starts_at, created_by)
       values ($1, 'ban', 'A test.', now() + interval '1 hour', 'tests')`,
      [sam],
    ),
    LATER,
  )
  // Nothing was recorded, and Sam plays on.
  assert.equal(await actionsFor(sam), 0)
  assert.equal(await roomStatus(room), 'active')
  assert.equal((await db.as(sam, 'select * from create_invitation()')).length, 1)

  // Nor can one that's recorded be moved to start later. Earlier is fine.
  const id = await restrict(sam)
  assert.equal(await roomStatus(room), 'closed')
  for (const as of [db.owner, db.asService]) {
    await assert.rejects(
      as(`update moderation_actions set starts_at = now() + interval '1 day' where id = $1`, [id]),
      LATER,
    )
  }
  await db.owner(
    `update moderation_actions set starts_at = now() - interval '1 hour' where id = $1`,
    [id],
  )
  await assert.rejects(db.as(sam, 'select * from create_invitation()'), RESTRICTED)
})

test('putting a suspension back in force closes the rooms opened meanwhile', async () => {
  const [sam, ana, bo] = [await db.addPlayer(), await db.addPlayer(), await db.addPlayer()]

  // A lifted suspension, restored.
  const id = await restrict(sam)
  await lift(id)
  const first = await db.openRoom(sam, ana)
  // Editing it while it's lifted changes nothing.
  await db.owner(`update moderation_actions set reason = 'Edited.' where id = $1`, [id])
  assert.equal(await roomStatus(first), 'active')
  await db.owner('update moderation_actions set lifted_at = null where id = $1', [id])
  assert.equal(await roomStatus(first), 'closed')
  await assert.rejects(db.as(sam, 'select * from create_invitation()'), RESTRICTED)
  await lift(id)

  // One that had ended, extended. With the secret key, this time.
  const ended = await recordEnded(sam)
  const second = await db.openRoom(bo, sam)
  await db.asService(
    `update moderation_actions set ends_at = now() + interval '1 day' where id = $1`,
    [ended],
  )
  assert.equal(await roomStatus(second), 'closed')
  await assert.rejects(db.ready(bo, second), /room_closed/)
})

test('a suspended player can’t decline invitations, and nobody can decline theirs', async () => {
  const [sam, ana, bo] = [await db.addPlayer(), await db.addPlayer(), await db.addPlayer()]
  const fromAna = await db.invite(ana)
  const fromSam = await db.invite(sam)
  await restrict(sam)

  await assert.rejects(db.as(sam, 'select decline_invitation($1)', [fromAna.token]), RESTRICTED)
  await assert.rejects(
    db.as(bo, 'select decline_invitation($1)', [fromSam.token]),
    /invitation_not_found/,
  )
  const status = async (id: string) =>
    (
      await db.owner<{ status: string }>('select status from game_invitations where id = $1', [id])
    )[0]?.status
  assert.equal(await status(fromAna.id), 'pending')
  assert.equal(await status(fromSam.id), 'pending')
  // Ana's link works as before for anyone else.
  await db.as(bo, 'select decline_invitation($1)', [fromAna.token])
  assert.equal(await status(fromAna.id), 'declined')
})

test('a suspended player’s matches disappear for both at once, and come back when it’s lifted', async () => {
  const sam = await db.addMember('Sam_M', { languages: ['pt'] })
  const ana = await db.addMember('Ana_M', { languages: ['pt'] })
  await db.as(ana, 'select * from like_player($1)', [sam])
  const [{ match_id: match }] = await db.as<{ match_id: string }>(
    sam,
    'select * from like_player($1)',
    [ana],
  )
  const anaSees = async () =>
    (await db.as<{ match_id: string }>(ana, 'select match_id from get_my_matches()')).map(
      ({ match_id }) => match_id,
    )
  const toldNow = async () => {
    const told = await db.owner<{ topic: string; payload: object }>(
      `select topic, payload from realtime.messages where event = 'matches' order by topic`,
    )
    await db.owner('truncate realtime.messages')
    for (const { payload } of told) assert.deepEqual(payload, {})
    return [...new Set(told.map(({ topic }) => topic))]
  }
  await db.owner('truncate realtime.messages')

  const id = await restrict(sam)
  // Both apps are told, with an empty message, and read their matches again.
  assert.deepEqual(await toldNow(), [`player:${ana}`, `player:${sam}`].sort())
  assert.deepEqual(await anaSees(), [])
  // Asking directly doesn't show it either.
  await assert.rejects(db.as(ana, 'select * from like_player($1)', [sam]), /player_unavailable/)

  // What Sam changes meanwhile isn't announced to Ana.
  await db.as(sam, 'select update_public_profile($1::jsonb)', [
    JSON.stringify({ availability_status: 'busy' }),
  ])
  await db.updateDiscovery(sam, { show_online: true })
  assert.deepEqual(await toldNow(), [])

  await lift(id)
  assert.deepEqual(await toldNow(), [`player:${ana}`, `player:${sam}`].sort())
  assert.deepEqual(await anaSees(), [match])
  assert.deepEqual(await db.as(ana, 'select outcome, match_id from like_player($1)', [sam]), [
    { outcome: 'matched', match_id: match },
  ])
})

test('every function players can call has been decided for suspended players', async () => {
  // The 18+ area, the quiz, Verdade ou Desafio, Modo Casal and view-once photos are on here, so
  // what refuses Sam is the suspension, not the switch.
  await db.setSwitch('adult_area')
  await db.setSwitch('quiz')
  await db.setSwitch('truth_or_dare')
  await db.setSwitch('couples_mode')
  await db.setSwitch('couple_activities')
  await db.setSwitch('view_once_photos')
  await db.setSwitch('seduction_cards')
  await db.setSwitch('game_responses')
  await db.setSwitch('card_game_photos')
  await db.setSwitch('personalized_quiz_questions')
  await db.setSwitch('moderation_console')
  await db.setSwitch('shop')
  await db.setSwitch('avatar_creator')
  await db.setSwitch('push_notifications')
  const sam = await db.addMember('Sam_F', { languages: ['pt'] })
  // Sam moderates too, so the console refuses Sam for the suspension, not for not moderating.
  await db.owner(
    `insert into private.moderators (user_id, added_by, why) values ($1, 'owner', 'test')`,
    [sam],
  )
  const ana = await db.addMember('Ana_F', { languages: ['pt'] })
  const bo = await db.addMember('Bo_F', { languages: ['pt'] })
  await db.as(ana, 'select * from like_player($1)', [sam])
  const [{ match_id: match }] = await db.as<{ match_id: string }>(
    sam,
    'select * from like_player($1)',
    [ana],
  )
  const { room, game } = await db.startGame(sam, bo)
  const fromAna = await db.invite(ana)
  const fromSam = await db.invite(sam)
  // A conversation with Ana, a request each way, and a gesture Sam was asked for.
  const ask = async (player: string, kind: string) =>
    (
      await db.as<{ interaction_id: string }>(player, 'select * from request_interaction($1, $2)', [
        match,
        kind,
      ])
    )[0].interaction_id
  // Bo and Sam are partners in Modo Casal: the suspension ends that (couples.test.ts).
  const [{ couple_id: couple }] = await db.as<{ couple_id: string }>(
    bo,
    'select * from invite_couple_partner($1)',
    [sam],
  )
  await db.as(sam, 'select answer_couple_invitation($1, true)', [couple])
  const talking = await ask(sam, 'conversation')
  await db.as(ana, 'select * from accept_interaction($1)', [talking])
  await db.as(ana, 'select * from send_interaction_message($1, $2, gen_random_uuid())', [
    talking,
    'greetings.hello',
  ])
  const samAsked = await ask(sam, 'game')
  const anaAsked = await ask(ana, 'social')
  await restrict(sam)

  // Refused, whatever the app asks.
  const refused: Record<string, [string, unknown[], RegExp]> = {
    'create_invitation()': ['select * from create_invitation()', [], RESTRICTED],
    'check_invitation(text)': ['select * from check_invitation($1)', [fromAna.token], RESTRICTED],
    'accept_invitation(text)': ['select accept_invitation($1)', [fromAna.token], RESTRICTED],
    'decline_invitation(text)': ['select decline_invitation($1)', [fromAna.token], RESTRICTED],
    'set_ready(uuid,boolean)': ['select set_ready($1, true)', [room], RESTRICTED],
    'draw_card(uuid,integer)': ['select draw_card($1, 1)', [game.id], RESTRICTED],
    'complete_turn(uuid,integer)': ['select complete_turn($1, 1)', [game.id], RESTRICTED],
    'finish_game(uuid)': ['select finish_game($1)', [game.id], RESTRICTED],
    'restart_game(uuid)': ['select restart_game($1)', [game.id], RESTRICTED],
    // Cartas da Sedução: like every other move in a game, and nothing to read while it lasts.
    'set_card_game_ready(uuid,text,boolean,integer,boolean)': [
      `select set_card_game_ready($1, 'seduction', true, 1)`,
      [room],
      RESTRICTED,
    ],
    'draw_seduction_card(uuid,integer)': [
      'select draw_seduction_card($1, 1)',
      [game.id],
      RESTRICTED,
    ],
    'choose_card_option(uuid,integer,text)': [
      `select choose_card_option($1, 1, 'a')`,
      [game.id],
      RESTRICTED,
    ],
    'resolve_card_turn(uuid,integer,text)': [
      `select resolve_card_turn($1, 1, 'done')`,
      [game.id],
      RESTRICTED,
    ],
    'lower_card_game_level(uuid,integer)': [
      'select lower_card_game_level($1, 1)',
      [game.id],
      RESTRICTED,
    ],
    'get_card_game(uuid)': ['select get_card_game($1)', [room], RESTRICTED],
    'get_card_game_turns(uuid)': ['select * from get_card_game_turns($1)', [game.id], RESTRICTED],
    // Answers in the game: nothing to send while it lasts (gameResponses.test.ts).
    'send_card_game_response(uuid,integer,text,uuid)': [
      'select * from send_card_game_response($1, 1, $2, gen_random_uuid())',
      [game.id, 'Oi'],
      RESTRICTED,
    ],
    'send_card_game_photo(uuid,integer,text)': [
      'select send_card_game_photo(gen_random_uuid(), 1, $1)',
      ['AAAA'],
      RESTRICTED,
    ],
    'open_card_game_photo(uuid)': [
      'select * from open_card_game_photo(gen_random_uuid())',
      [],
      RESTRICTED,
    ],
    // Tic-tac-toe: like every other move in a game.
    'join_tic_tac_toe(uuid)': ['select join_tic_tac_toe(gen_random_uuid())', [], RESTRICTED],
    'play_tic_tac_toe(uuid,integer,integer)': [
      'select play_tic_tac_toe(gen_random_uuid(), 4, 1)',
      [],
      RESTRICTED,
    ],
    'request_tic_tac_toe_rematch(uuid,boolean)': [
      'select request_tic_tac_toe_rematch(gen_random_uuid(), true)',
      [],
      RESTRICTED,
    ],
    // Agreeing to send messages to the AI companion's provider: here the companion is off for
    // everyone; with it on, a suspended player is refused too (aiCompanion.test.ts).
    'give_ai_consent(text,text,text)': [
      'select give_ai_consent($1, $2, $3)',
      ['2026-12-14-draft', 'mock', 'en'],
      /ai_unavailable/,
    ],
    'get_discovery_candidates(integer,uuid[])': [
      'select * from get_discovery_candidates()',
      [],
      /discovery_unavailable/,
    ],
    'get_random_candidate()': ['select * from get_random_candidate()', [], /discovery_unavailable/],
    'get_my_matches()': ['select * from get_my_matches()', [], /discovery_unavailable/],
    'like_player(uuid)': ['select * from like_player($1)', [ana], /discovery_unavailable/],
    'skip_player(uuid)': ['select skip_player($1)', [bo], /discovery_unavailable/],
    'request_interaction(uuid,text)': [
      'select * from request_interaction($1, $2)',
      [match, 'conversation'],
      /discovery_unavailable/,
    ],
    'accept_interaction(uuid)': [
      'select * from accept_interaction($1)',
      [anaAsked],
      /discovery_unavailable/,
    ],
    'send_interaction_message(uuid,text,uuid)': [
      'select * from send_interaction_message($1, $2, gen_random_uuid())',
      [talking, 'greetings.hello'],
      /discovery_unavailable/,
    ],
    'get_my_interactions()': ['select * from get_my_interactions()', [], /discovery_unavailable/],
    'get_interaction_messages(uuid,text,uuid,uuid,integer)': [
      'select * from get_interaction_messages($1, $2)',
      [match, 'conversation'],
      /discovery_unavailable/,
    ],
    // The 18+ area: a suspended player can't enter it (experiences.test.ts has the rest).
    'give_area_agreement(text,text)': [
      'select give_area_agreement($1, $2)',
      ['2026-12-15-draft', 'en'],
      /area_unavailable/,
    ],
    'get_experience_themes()': ['select * from get_experience_themes()', [], /area_unavailable/],
    'set_experience_preferences(boolean,text[])': [
      'select set_experience_preferences(true, $1)',
      [['elegant_lounge']],
      /area_unavailable/,
    ],
    'get_experience_options(uuid)': [
      'select * from get_experience_options($1)',
      [match],
      /area_unavailable/,
    ],
    'request_experience(uuid,text,text,text)': [
      'select * from request_experience($1, $2, $3, $4)',
      [match, 'elegant_lounge', '2026-12-15-draft', 'en'],
      /area_unavailable/,
    ],
    'accept_experience(uuid,text,text)': [
      'select * from accept_experience(gen_random_uuid(), $1, $2)',
      ['2026-12-15-draft', 'en'],
      /area_unavailable/,
    ],
    'get_my_experiences()': ['select * from get_my_experiences()', [], /discovery_unavailable/],
    'send_experience_message(uuid,text,uuid)': [
      'select * from send_experience_message(gen_random_uuid(), $1, gen_random_uuid())',
      ['boundaries.slow_down'],
      /discovery_unavailable/,
    ],
    'get_experience_messages(uuid,uuid,uuid,integer)': [
      'select * from get_experience_messages(gen_random_uuid())',
      [],
      /discovery_unavailable/,
    ],
    // The games they played with a match: only in a match they can be in.
    'get_match_game_history(uuid)': [
      'select * from get_match_game_history($1)',
      [match],
      /discovery_unavailable/,
    ],
    // Their friends, as they can't invite or play with them meanwhile.
    'get_my_friends()': ['select * from get_my_friends()', [], RESTRICTED],
    // Entre Nós: nothing while it lasts, and their quizzes have ended (quiz.test.ts).
    'get_quiz_partners()': ['select * from get_quiz_partners()', [], RESTRICTED],
    'invite_to_quiz(uuid,text,integer)': [
      'select * from invite_to_quiz($1, $2)',
      [bo, 'trust'],
      RESTRICTED,
    ],
    'accept_quiz(uuid)': ['select accept_quiz(gen_random_uuid())', [], RESTRICTED],
    'submit_quiz_answer(uuid,integer,text,uuid)': [
      'select * from submit_quiz_answer(gen_random_uuid(), 1, $1, gen_random_uuid())',
      ['eyes'],
      RESTRICTED,
    ],
    'mark_quiz_read(uuid)': ['select mark_quiz_read(gen_random_uuid())', [], RESTRICTED],
    'get_my_quizzes()': ['select * from get_my_quizzes()', [], RESTRICTED],
    'get_quiz_answers(uuid)': ['select * from get_quiz_answers(gen_random_uuid())', [], RESTRICTED],
    // Questions players write for the quiz: nothing written, changed or read while it lasts
    // (personalizedQuizQuestions.test.ts).
    'create_quiz_question(uuid,text,text[])': [
      'select * from create_quiz_question($1, $2, $3)',
      [bo, 'Pergunta?', ['Um', 'Dois', 'Três']],
      RESTRICTED,
    ],
    'update_quiz_question(uuid,text,text[])': [
      'select update_quiz_question(gen_random_uuid(), $1, $2)',
      ['Pergunta?', ['Um', 'Dois', 'Três']],
      RESTRICTED,
    ],
    'get_my_quiz_questions()': ['select * from get_my_quiz_questions()', [], RESTRICTED],
    'get_quiz_custom_questions(uuid)': [
      'select * from get_quiz_custom_questions(gen_random_uuid())',
      [],
      RESTRICTED,
    ],
    // Whether a quiz can be skipped (designatedTesters.test.ts).
    'can_skip_quiz_questions(uuid)': [
      'select can_skip_quiz_questions(gen_random_uuid())',
      [],
      RESTRICTED,
    ],
    // Verdade ou Desafio: nothing while it lasts, and their games have ended
    // (truthOrDare.test.ts).
    'get_truth_or_dare_partners()': ['select * from get_truth_or_dare_partners()', [], RESTRICTED],
    'invite_to_truth_or_dare(uuid,integer)': [
      'select * from invite_to_truth_or_dare($1)',
      [bo],
      RESTRICTED,
    ],
    'accept_truth_or_dare(uuid)': [
      'select accept_truth_or_dare(gen_random_uuid())',
      [],
      RESTRICTED,
    ],
    'set_truth_or_dare_level(uuid,integer)': [
      'select * from set_truth_or_dare_level(gen_random_uuid(), 1)',
      [],
      RESTRICTED,
    ],
    'answer_truth_or_dare_raise(uuid,boolean)': [
      'select answer_truth_or_dare_raise(gen_random_uuid(), true)',
      [],
      RESTRICTED,
    ],
    'spin_truth_or_dare(uuid,integer)': [
      'select * from spin_truth_or_dare(gen_random_uuid(), 1)',
      [],
      RESTRICTED,
    ],
    'choose_truth_or_dare_for_partner(uuid,integer,text)': [
      'select choose_truth_or_dare_for_partner(gen_random_uuid(), 1, $1)',
      ['truth'],
      RESTRICTED,
    ],
    'resolve_truth_or_dare_turn(uuid,integer,text)': [
      'select resolve_truth_or_dare_turn(gen_random_uuid(), 1, $1)',
      ['skipped'],
      RESTRICTED,
    ],
    'get_my_truth_or_dare_games()': ['select * from get_my_truth_or_dare_games()', [], RESTRICTED],
    'get_truth_or_dare_turns(uuid)': [
      'select * from get_truth_or_dare_turns(gen_random_uuid())',
      [],
      RESTRICTED,
    ],
    'get_truth_or_dare_couple(uuid)': [
      'select * from get_truth_or_dare_couple(gen_random_uuid())',
      [],
      RESTRICTED,
    ],
    // Answers in the game: nothing to read or send while it lasts (gameResponses.test.ts).
    'get_truth_or_dare_mode(uuid)': [
      'select * from get_truth_or_dare_mode(gen_random_uuid())',
      [],
      RESTRICTED,
    ],
    'send_truth_or_dare_response(uuid,integer,uuid,text,integer)': [
      'select * from send_truth_or_dare_response(gen_random_uuid(), 1, gen_random_uuid(), $1)',
      ['Oi'],
      RESTRICTED,
    ],
    // View-once photos: nothing to read, agree to, send or open while it lasts, and their waiting
    // photos stop being openable (viewOncePhotos.test.ts).
    'get_truth_or_dare_photo_consent(uuid)': [
      'select * from get_truth_or_dare_photo_consent(gen_random_uuid())',
      [],
      RESTRICTED,
    ],
    'get_truth_or_dare_photos(uuid)': [
      'select * from get_truth_or_dare_photos(gen_random_uuid())',
      [],
      RESTRICTED,
    ],
    'send_truth_or_dare_photo(uuid,integer,text)': [
      'select send_truth_or_dare_photo(gen_random_uuid(), 1, $1)',
      ['AAAA'],
      RESTRICTED,
    ],
    'open_truth_or_dare_photo(uuid)': [
      'select * from open_truth_or_dare_photo(gen_random_uuid())',
      [],
      RESTRICTED,
    ],
    // Modo Casal: nothing while it lasts, and their couple has ended (couples.test.ts).
    'create_couple_link()': ['select * from create_couple_link()', [], RESTRICTED],
    'check_couple_link(text)': [
      'select * from check_couple_link($1)',
      ['x'.repeat(43)],
      RESTRICTED,
    ],
    'invite_couple_partner(uuid)': ['select * from invite_couple_partner($1)', [bo], RESTRICTED],
    'join_couples_mode(uuid,text,text)': [
      'select join_couples_mode($1, $2, $3)',
      [couple, '2026-12-22-draft', 'en'],
      RESTRICTED,
    ],
    'join_couple_activities(uuid,text,text)': [
      'select join_couple_activities($1, $2, $3)',
      [couple, '2026-12-22-draft', 'en'],
      RESTRICTED,
    ],
    'set_couple_focuses(uuid,text[])': [
      'select set_couple_focuses($1, $2)',
      [couple, ['trust']],
      RESTRICTED,
    ],
    'start_couple_session(uuid)': ['select start_couple_session($1)', [couple], RESTRICTED],
    'join_couple_session(uuid,integer,boolean,text[])': [
      'select * from join_couple_session(gen_random_uuid(), 1, true, $1)',
      [['essentials']],
      RESTRICTED,
    ],
    'draw_couple_activity(uuid,integer)': [
      'select * from draw_couple_activity(gen_random_uuid(), 1)',
      [],
      RESTRICTED,
    ],
    'resolve_couple_activity(uuid,integer,text)': [
      'select resolve_couple_activity(gen_random_uuid(), 1, $1)',
      ['done'],
      RESTRICTED,
    ],
    'open_couple_room(uuid)': ['select open_couple_room($1)', [couple], RESTRICTED],
    'get_my_couples()': ['select * from get_my_couples()', [], RESTRICTED],
    'get_couple_sessions(uuid)': ['select * from get_couple_sessions($1)', [couple], RESTRICTED],
    'get_couple_history(uuid)': ['select * from get_couple_history($1)', [couple], RESTRICTED],
    'get_couple_insights(uuid)': ['select * from get_couple_insights($1)', [couple], RESTRICTED],
    'get_couple_activity_progress(uuid)': [
      'select * from get_couple_activity_progress($1)',
      [couple],
      RESTRICTED,
    ],
    // The moderators' console: a suspended moderator can't use it.
    'moderation_list_reports(text,text,text,timestamp with time zone,uuid,integer)': [
      'select * from moderation_list_reports()',
      [],
      RESTRICTED,
    ],
    'moderation_get_report(uuid)': [
      'select * from moderation_get_report(gen_random_uuid())',
      [],
      RESTRICTED,
    ],
    'moderation_get_report_history(uuid)': [
      'select * from moderation_get_report_history(gen_random_uuid())',
      [],
      RESTRICTED,
    ],
    'moderation_set_report_status(uuid,text,text)': [
      `select moderation_set_report_status(gen_random_uuid(), 'reviewing')`,
      [],
      RESTRICTED,
    ],
    'moderation_add_report_note(uuid,text)': [
      `select moderation_add_report_note(gen_random_uuid(), 'note')`,
      [],
      RESTRICTED,
    ],
    'moderation_restrict_player(uuid,text,text,integer)': [
      `select moderation_restrict_player(gen_random_uuid(), 'suspend', 'reason', 1)`,
      [],
      RESTRICTED,
    ],
    'moderation_lift_restriction(uuid,text)': [
      `select moderation_lift_restriction(gen_random_uuid(), 'note')`,
      [],
      RESTRICTED,
    ],
  }
  // Answers, but shows nobody.
  // The avatar creator's looks: a suspended player sees only their own (avatarCreator.test.ts).
  const hidden = ['get_friend(uuid)', 'get_avatar_looks(uuid[])']
  // The player's own things, which reach nobody else.
  const own = [
    'get_discovery_status()',
    'update_discovery_settings(jsonb)',
    'update_public_profile(jsonb)',
    'mark_match_seen(uuid)',
    'cancel_invitation(uuid)',
    'close_room(uuid)',
    'get_blocked_players()',
    'get_my_reports()',
    'delete_account()',
    'cancel_interaction(uuid)',
    'mark_interactions_read(uuid,text)',
    // What's available to them (nothing, while suspended), and their own conversations with the
    // AI companion, which they can always read, end and delete. Talking to it goes through the
    // Edge Function, which refuses them (aiCompanion.test.ts).
    'get_feature_availability()',
    'get_ai_companion_status()',
    'get_ai_conversations()',
    'get_ai_messages(uuid,uuid,integer)',
    'end_ai_conversation(uuid)',
    'delete_ai_conversation(uuid)',
    'delete_ai_history()',
    'withdraw_ai_consent()',
    // Where they stand with the 18+ area (restricted), and marking an experience read.
    'get_area_status()',
    'mark_experience_read(uuid)',
    // Cancelling their own partner invitation.
    'cancel_couple_invitation(uuid)',
    // How many quiz questions they could write (none, while suspended), and deleting one of
    // theirs that's waiting.
    'get_quiz_question_status()',
    'delete_quiz_question(uuid)',
    // The shop: what they've bought stays theirs, and so does choosing a card design they own.
    // They aren't offered anything new to buy (get_feature_availability).
    'get_shop()',
    'get_my_purchases()',
    'get_my_cosmetics()',
    'set_card_design(text)',
    // Their own look in the avatar creator, which nobody else sees while they're suspended.
    'get_avatar_creator()',
    'get_my_avatar_look()',
    'save_avatar_look(jsonb)',
    // Their phones and preferences for push notifications. Nothing is sent to them meanwhile
    // (pushNotifications.test.ts).
    'register_push_device(text,text)',
    'unregister_push_device(text)',
    'get_push_settings()',
    'set_push_preferences(boolean,boolean,boolean)',
  ]
  // Keeping safe works for everyone: blocking, reporting, removing a match, and saying no to,
  // or stopping, an interaction.
  const safety = [
    'block_player(uuid)',
    'unblock_player(uuid)',
    'report_player(uuid,text,text,text)',
    'remove_match(uuid)',
    'remove_friend(uuid)',
    'decline_interaction(uuid)',
    'end_interaction(uuid)',
    'report_ai_message(uuid,text,text)',
    // Leaving the 18+ area, or an experience, always works.
    'withdraw_area_agreement()',
    'withdraw_experience_consent(uuid)',
    // Saying no to a quiz, or leaving one.
    'close_quiz(uuid)',
    // Saying no to a game of Verdade ou Desafio, or leaving one.
    'close_truth_or_dare(uuid)',
    // Saying no to a partner, leaving Modo Casal or couples challenges, removing the partner,
    // ending a session, and saying, in Verdade ou Desafio, that the two aren't together. Saying
    // yes is refused (below).
    'answer_couple_link(text,boolean)',
    'answer_couple_invitation(uuid,boolean)',
    'leave_couples_mode(uuid)',
    'remove_couple_partner(uuid)',
    'leave_couple_activities(uuid)',
    'end_couple_session(uuid)',
    'set_truth_or_dare_together(uuid,boolean,text[])',
    // Withdrawing from view-once photos, declining or taking back a photo, and reporting one.
    // Agreeing is refused (below).
    'set_truth_or_dare_photos(uuid,boolean,text,text)',
    'close_truth_or_dare_photo(uuid)',
    'report_truth_or_dare_photo(uuid,text,text)',
    // The same in Cartas da Sedução (seductionCardPhotos.test.ts).
    'set_card_game_photos(uuid,boolean,text,text)',
    'close_card_game_photo(uuid)',
    'report_card_game_photo(uuid,text,text)',
    // Taking back an answer, reporting one, and saying the two aren't together; saying they are
    // is refused (gameResponses.test.ts).
    'withdraw_game_response(uuid)',
    'report_game_response(uuid,text,text)',
    'set_truth_or_dare_in_person(uuid,boolean)',
    // Reporting a quiz question, and saying no to questions written by players; saying yes is
    // refused (personalizedQuizQuestions.test.ts).
    'report_quiz_question(uuid,integer,text,text)',
    'set_quiz_question_preference(boolean)',
  ]

  // A function added later fails here until it's been decided.
  const callable = await db.owner<{ name: string }>(
    `select oid::regprocedure::text as name from pg_proc
     where pronamespace = 'public'::regnamespace
       and has_function_privilege('authenticated', oid, 'execute')
     order by 1`,
  )
  assert.deepEqual(
    callable.map(({ name }) => name),
    [...Object.keys(refused), ...hidden, ...own, ...safety].sort(),
  )

  for (const [name, [sql, values, refusal]] of Object.entries(refused)) {
    await assert.rejects(db.as(sam, sql, values), refusal, name)
  }
  assert.deepEqual(await db.as(sam, 'select * from get_friend($1)', [room]), [])

  // Nothing Sam does with their own things reaches anyone else.
  await db.owner('truncate realtime.messages')
  assert.equal(
    (await db.as<{ status: string }>(sam, 'select status from get_discovery_status()'))[0]?.status,
    'restricted',
  )
  await db.updateDiscovery(sam, { discoverable: true, show_online: true, filter_language: 'pt' })
  await db.as(sam, 'select update_public_profile($1::jsonb)', [
    JSON.stringify({ availability_status: 'available', show_country: true, country_code: 'BR' }),
  ])
  await db.as(sam, 'select mark_match_seen($1)', [match])
  await db.as(sam, 'select cancel_invitation($1)', [fromSam.id])
  await db.closeRoom(sam, room)
  await db.as(sam, 'select * from get_blocked_players()')
  await db.as(sam, 'select * from get_my_reports()')
  await db.as(sam, 'select * from get_shop()')
  await db.as(sam, 'select * from get_my_purchases()')
  await db.as(sam, 'select * from get_my_cosmetics()')
  await db.as(sam, 'select set_card_design(null)')
  await db.as(sam, 'select * from get_avatar_creator()')
  await db.as(sam, 'select save_avatar_look(null)')
  await db.as(sam, 'select * from get_push_settings()')
  await db.as(sam, 'select set_push_preferences(true, true, false)')
  await db.as(sam, `select unregister_push_device('none-registered-here-000')`)
  assert.deepEqual(await db.as(sam, 'select * from get_avatar_looks($1::uuid[])', [[ana, bo]]), [])
  assert.deepEqual(await db.as(sam, 'select * from get_feature_availability() order by feature'), [
    { feature: 'adult_area', available: false },
    { feature: 'ai_companion', available: false },
    { feature: 'avatar_creator', available: false },
    { feature: 'couple_activities', available: false },
    { feature: 'couples_mode', available: false },
    { feature: 'game_responses', available: false },
    { feature: 'personalized_quiz_questions', available: false },
    { feature: 'private_camera', available: false },
    { feature: 'push_notifications', available: false },
    { feature: 'quiz', available: false },
    { feature: 'seduction_card_camera', available: false },
    { feature: 'seduction_card_photos', available: false },
    { feature: 'seduction_cards', available: false },
    { feature: 'shop', available: false },
    { feature: 'tic_tac_toe', available: false },
    { feature: 'truth_or_dare', available: false },
    { feature: 'view_once_photos', available: false },
  ])
  assert.equal(
    (await db.as<{ status: string }>(sam, 'select status from get_area_status()'))[0]?.status,
    'restricted',
  )
  await db.as(sam, 'select mark_experience_read(gen_random_uuid())')
  await db.as(sam, 'select withdraw_area_agreement()')
  // Modo Casal: the suspension ended Sam's couple, so leaving finds it over, and saying yes to
  // anything is refused.
  assert.deepEqual(await db.as(sam, 'select leave_couples_mode($1) as status', [couple]), [
    { status: 'ended' },
  ])
  assert.deepEqual(await db.as(sam, 'select remove_couple_partner($1) as status', [couple]), [
    { status: 'ended' },
  ])
  await db.as(sam, 'select leave_couple_activities($1)', [couple])
  await assert.rejects(
    db.as(sam, 'select answer_couple_invitation($1, false)', [couple]),
    /couple_not_found/,
  )
  await assert.rejects(
    db.as(sam, 'select * from answer_couple_link($1, false)', ['x'.repeat(43)]),
    /couple_invitation_not_found/,
  )
  for (const sql of [
    'select answer_couple_invitation($1, true)',
    `select * from answer_couple_link('${'x'.repeat(43)}', true) where $1::uuid is not null`,
    "select set_truth_or_dare_together($1, true, '{}')",
    "select set_truth_or_dare_photos($1, true, '2026-12-22-draft', 'pt-BR')",
  ]) {
    await assert.rejects(db.as(sam, sql, [couple]), RESTRICTED, sql)
  }
  for (const [sql, found] of [
    ['select set_truth_or_dare_photos(gen_random_uuid(), false)', 'truth_or_dare_not_found'],
    ['select close_truth_or_dare_photo(gen_random_uuid())', 'photo_not_found'],
    [`select report_truth_or_dare_photo(gen_random_uuid(), 'spam')`, 'photo_not_found'],
  ]) {
    assert.equal(await db.as(sam, sql).catch((error: Error) => error.message), found, sql)
  }
  assert.deepEqual(
    await db
      .as(sam, "select set_truth_or_dare_together(gen_random_uuid(), false, '{}')")
      .catch((error: Error) => error.message),
    'truth_or_dare_not_found',
  )
  assert.equal(
    (await db.as<{ available: boolean }>(sam, 'select available from get_ai_companion_status()'))[0]
      ?.available,
    false,
  )
  assert.deepEqual(await db.as(sam, 'select * from get_ai_conversations()'), [])
  await db.as(sam, 'select delete_ai_history()')
  await db.as(sam, 'select withdraw_ai_consent()')
  // The suspension closed Sam's interactions, so there's nothing left to cancel, read or end.
  await db.as(sam, 'select cancel_interaction($1)', [samAsked])
  await db.as(sam, 'select mark_interactions_read($1, $2)', [match, 'conversation'])
  await db.as(sam, 'select end_interaction($1)', [talking])
  await assert.rejects(
    db.as(sam, 'select decline_interaction($1)', [anaAsked]),
    /interaction_cancelled/,
  )
  const closed = await db.owner<{ status: string }>(
    'select status from interactions where id in ($1, $2, $3) order by status',
    [talking, samAsked, anaAsked],
  )
  assert.deepEqual(
    closed.map(({ status }) => status),
    ['cancelled', 'cancelled', 'ended'],
  )
  const told = await db.owner<{ topic: string }>('select distinct topic from realtime.messages')
  assert.deepEqual(
    told.filter(({ topic }) => topic !== `player:${sam}`),
    [],
  )
  // Still hidden from everyone, after all that.
  for (const viewer of [ana, bo]) {
    const shown = await db.as<{ id: string }>(viewer, 'select id from get_discovery_candidates(20)')
    assert.equal(
      shown.some(({ id }) => id === sam),
      false,
    )
  }
  assert.deepEqual(await db.as(ana, 'select match_id from get_my_matches()'), [])
  assert.deepEqual(await db.as(ana, 'select * from get_my_interactions()'), [])
  assert.deepEqual(await db.as(bo, 'select * from get_my_friends()'), [])

  // Removing a friend works, as keeping safe does.
  await db.as(sam, 'select remove_friend($1)', [bo])
  assert.deepEqual(
    await db.owner('select 1 from friendships where $1 in (player_one_id, player_two_id)', [sam]),
    [],
  )
})

test('direct requests can’t lift a suspension, see it, or reopen a room', async () => {
  const [sam, ana] = [await db.addPlayer(), await db.addPlayer()]
  const { room } = await db.startGame(sam, ana)
  const id = await restrict(sam)

  for (const player of [sam, ana]) {
    for (const sql of [
      'select * from moderation_actions',
      'update moderation_actions set lifted_at = now()',
      'delete from moderation_actions',
      `insert into moderation_actions (user_id, action, reason, created_by)
         values (gen_random_uuid(), 'ban', 'x', 'x')`,
      `update game_rooms set status = 'active', closed_at = null`,
      `insert into game_rooms (player_one_id, player_two_id) values ('${sam}', '${ana}')`,
      `update game_sessions set status = 'active'`,
      `update game_invitations set status = 'pending'`,
      `insert into realtime.messages (topic, extension, payload, private, event)
         values ('player:${ana}', 'broadcast', '{}', true, 'changed')`,
    ]) {
      await assert.rejects(db.as(player, sql), DENIED, sql)
    }
  }
  assert.equal(await roomStatus(room), 'closed')
  assert.equal(
    (
      await db.owner<{ lifted_at: string | null }>(
        'select lifted_at from moderation_actions where id = $1',
        [id],
      )
    )[0]?.lifted_at,
    null,
  )
})

test('a suspended player is kept out of discovery and matching too', async () => {
  const sam = await db.addMember('Sam_R', { languages: ['pt'] })
  const ana = await db.addMember('Ana_R', { languages: ['pt'] })
  await db.as(ana, 'select * from like_player($1)', [sam])
  await restrict(sam)

  for (const call of [
    'select * from get_discovery_candidates()',
    'select * from get_random_candidate()',
    'select * from get_my_matches()',
  ]) {
    await assert.rejects(db.as(sam, call), /discovery_unavailable/)
  }
  await assert.rejects(db.as(sam, 'select * from like_player($1)', [ana]), /discovery_unavailable/)
  await assert.rejects(db.as(sam, 'select skip_player($1)', [ana]), /discovery_unavailable/)
  assert.equal(
    (await db.as<{ status: string }>(sam, 'select status from get_discovery_status()'))[0]?.status,
    'restricted',
  )
  const shown = await db.as<{ id: string }>(ana, 'select id from get_discovery_candidates(20)')
  assert.equal(
    shown.some(({ id }) => id === sam),
    false,
  )
  await assert.rejects(db.as(ana, 'select * from like_player($1)', [sam]), /player_unavailable/)
})

test('a suspended player can still block, report, change their profile and delete their account', async () => {
  const [sam, ana] = [await db.addPlayer(), await db.addPlayer()]
  await restrict(sam)

  await db.as(sam, 'select block_player($1)', [ana])
  await db.as(sam, `select report_player($1, 'harassment')`, [ana])
  await db.as(sam, `update profiles set avatar_id = 'luna' where id = $1`, [sam])
  assert.equal(
    (
      await db.owner<{ avatar_id: string }>('select avatar_id from profiles where id = $1', [sam])
    )[0]?.avatar_id,
    'luna',
  )
  await db.as(sam, 'select delete_account()', [], {
    token: { amr: [{ method: 'password', timestamp: Math.floor(Date.now() / 1000) }] },
  })
  assert.equal(
    (
      await db.owner('select count(*)::int as n from moderation_actions where user_id = $1', [sam])
    )[0]?.n,
    0,
  )
})

test('players nobody has suspended play from start to finish as before', async () => {
  const sam = await db.addPlayer()
  await restrict(sam)
  const [ana, bo] = [await db.addPlayer(), await db.addPlayer()]
  const { room, game } = await db.startGame(ana, bo)
  let turn = 1
  let current = game.current_player_id as string
  for (; turn <= 3; turn++) {
    await db.draw(current, game.id, turn)
    await db.complete(current, game.id, turn)
    current = current === ana ? bo : ana
  }
  assert.equal((await db.latestGame(room)).completed_turns, 3)
  assert.equal(
    (await db.as<{ username: string }>(ana, 'select * from get_friend($1)', [room])).length,
    1,
  )
  await db.finish(ana, game.id)
  assert.equal((await db.latestGame(room)).status, 'completed')
})
