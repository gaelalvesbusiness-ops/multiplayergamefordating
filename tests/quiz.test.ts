// Entre Nós: the quiz two players answer, each in their own time (add_quiz.sql).
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { after, test } from 'node:test'
import { awayFromMinuteEnd, createDatabase } from './database.ts'

const db = await createDatabase()
after(() => db.close())

await db.openDiscovery()

const DENIED = /permission denied/

interface Quiz {
  session_id: string
  context: string
  match_id: string | null
  room_id: string | null
  partner_id: string
  partner_username: string
  invited_by_me: boolean
  category_id: string | null
  question_ids: string[]
  status: string
  expires_at: Date
  closed_by_me: boolean
  my_answers: number
  partner_answers: number
  unread_answers: number
}

interface Answer {
  question_number: number
  question_id: string
  by_me: boolean
  option_id: string
  answered_at: Date
}

const invite = async (
  player: string,
  partner: string,
  category: string | null = 'attraction',
  count: number | null = null,
) =>
  (
    await db.as<{ session_id: string; status: string }>(
      player,
      'select * from invite_to_quiz($1, $2, $3)',
      [partner, category, count],
    )
  )[0]
const accept = async (player: string, session: string) =>
  (await db.as<{ status: string }>(player, 'select accept_quiz($1) as status', [session]))[0]
    ?.status
const close = async (player: string, session: string) =>
  (await db.as<{ status: string }>(player, 'select close_quiz($1) as status', [session]))[0]?.status
const answer = async (
  player: string,
  session: string,
  number: number,
  option: string,
  client: string = randomUUID(),
) =>
  (
    await db.as<{ answered_at: Date; status: string }>(
      player,
      'select * from submit_quiz_answer($1, $2, $3, $4)',
      [session, number, option, client],
    )
  )[0]
const quizzes = (player: string) => db.as<Quiz>(player, 'select * from get_my_quizzes()')
const quizOf = async (player: string, session: string) =>
  (await quizzes(player)).find((quiz) => quiz.session_id === session)
const answersIn = (player: string, session: string) =>
  db.as<Answer>(player, 'select * from get_quiz_answers($1)', [session])
const markRead = (player: string, session: string) =>
  db.as(player, 'select mark_quiz_read($1)', [session])
const partners = (player: string) =>
  db.as<{ player_id: string; username: string; context: string; room_id: string | null }>(
    player,
    'select * from get_quiz_partners()',
  )
const statusOf = async (session: string) =>
  (
    await db.owner<{ status: string; closed_reason: string | null }>(
      'select status, closed_reason from quiz_sessions where id = $1',
      [session],
    )
  )[0]
const questionsOf = async (session: string) =>
  (
    await db.owner<{ question_ids: string[] }>(
      'select question_ids from quiz_sessions where id = $1',
      [session],
    )
  )[0].question_ids
const optionsOf = async (question: string) =>
  (
    await db.owner<{ option_ids: string[] }>(
      'select option_ids from quiz_questions where id = $1',
      [question],
    )
  )[0].option_ids
/** The first option of question `number` in a quiz. */
const firstOption = async (session: string, number: number) =>
  (await optionsOf((await questionsOf(session))[number - 1]))[0]

/** Answers every question of a quiz the player hasn't answered yet, with its first option. */
async function answerAll(player: string, session: string) {
  const questions = await questionsOf(session)
  const mine = (await answersIn(player, session)).filter((row) => row.by_me).length
  for (let number = mine + 1; number <= questions.length; number++) {
    await answer(player, session, number, (await optionsOf(questions[number - 1]))[0])
  }
}

/** The topics told about quizzes since the last call, and that the messages were empty. */
async function toldNow(): Promise<string[]> {
  const sent = await db.owner<{ topic: string; payload: object }>(
    `select topic, payload from realtime.messages where event = 'quiz' order by topic`,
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

/** Two players who are friends: one invited the other, and their room has closed. */
async function friends() {
  const one = await db.addPlayer()
  const two = await db.addPlayer()
  const room = await db.openRoom(one, two)
  await db.closeRoom(one, room)
  return { one, two }
}

/** A quiz between two friends that has started. */
async function started(category: string | null = 'attraction', count: number | null = null) {
  const players = await friends()
  const { session_id } = await invite(players.one, players.two, category, count)
  await accept(players.two, session_id)
  return { ...players, session: session_id }
}

test('the quiz is off until the project turns it on', async () => {
  const { one, two } = await friends()
  const available = await db.as<{ feature: string; available: boolean }>(
    one,
    'select * from get_feature_availability()',
  )
  assert.deepEqual(
    available.find(({ feature }) => feature === 'quiz'),
    { feature: 'quiz', available: false },
  )
  await assert.rejects(invite(one, two), /quiz_unavailable/)
  await assert.rejects(quizzes(one), /quiz_unavailable/)
  await assert.rejects(partners(one), /quiz_unavailable/)

  await db.setSwitch('quiz')
  const now = await db.as<{ feature: string; available: boolean }>(
    one,
    'select * from get_feature_availability()',
  )
  assert.equal(now.find(({ feature }) => feature === 'quiz')?.available, true)
})

test('players can invite their matches, their friends, and the other player in their room', async () => {
  const [member, match, friend, roommate, stranger] = [
    await db.addMember(),
    await db.addMember(),
    await db.addPlayer('Friend_Q'),
    await db.addPlayer('Roommate_Q'),
    await db.addMember(),
  ]
  await db.makeMatch(member, match)
  await db.closeRoom(member, await db.openRoom(friend, member))
  await db.openRoom(member, roommate)
  // Still in a room together, but no longer friends.
  await db.as(member, 'select remove_friend($1)', [roommate])

  const listed = await partners(member)
  assert.deepEqual(
    listed.map(({ player_id, context }) => [player_id, context]).sort(),
    [
      [match, 'match'],
      [friend, 'friend'],
      [roommate, 'room'],
    ].sort(),
  )
  assert.ok(!listed.some(({ player_id }) => player_id === stranger))
  // The room they share, so the room can offer a quiz.
  const [{ id: sharedRoom }] = await db.owner<{ id: string }>(
    `select id from game_rooms where status = 'active' and player_two_id = $1`,
    [roommate],
  )
  assert.equal(listed.find(({ player_id }) => player_id === roommate)?.room_id, sharedRoom)
  assert.equal(listed.find(({ player_id }) => player_id === friend)?.room_id, null)

  const withMatch = await invite(member, match)
  const withFriend = await invite(member, friend)
  const withRoommate = await invite(member, roommate)
  const contexts = await db.owner<{ id: string; context: string; match_id: string | null }>(
    'select id, context, match_id, room_id from quiz_sessions where player_one_id = $1',
    [member],
  )
  const contextOf = (id: string) => contexts.find((row) => row.id === id)?.context
  assert.equal(contextOf(withMatch.session_id), 'match')
  assert.equal(contextOf(withFriend.session_id), 'friend')
  assert.equal(contextOf(withRoommate.session_id), 'room')

  await assert.rejects(invite(member, stranger), /quiz_partner_not_found/)
  await assert.rejects(invite(member, member), /invalid_request/)
  await assert.rejects(invite(member, randomUUID()), /quiz_partner_not_found/)
})

test('an invitation has five questions from its category, and can be accepted', async () => {
  const { one, two } = await friends()
  await db.owner('truncate realtime.messages')
  const { session_id, status } = await invite(one, two, 'romance')
  assert.equal(status, 'invited')
  assert.deepEqual(await toldNow(), topics(one, two))

  const questions = await questionsOf(session_id)
  assert.equal(questions.length, 5)
  assert.equal(new Set(questions).size, 5)
  for (const question of questions) assert.match(question, /^romance\./)

  const [mine] = await quizzes(one)
  assert.equal(mine.invited_by_me, true)
  assert.equal(mine.status, 'invited')
  assert.equal(mine.partner_id, two)
  assert.equal(mine.category_id, 'romance')
  assert.deepEqual(mine.question_ids, questions)
  const hours = (mine.expires_at.getTime() - Date.now()) / 3_600_000
  assert.ok(hours > 47.9 && hours <= 48, `${hours} hours`)

  const [theirs] = await quizzes(two)
  assert.equal(theirs.invited_by_me, false)
  assert.equal(theirs.partner_id, one)

  await assert.rejects(accept(one, session_id), /own_request/)
  await assert.rejects(
    answer(two, session_id, 1, await firstOption(session_id, 1)),
    /quiz_not_started/,
  )
  assert.equal(await accept(two, session_id), 'active')
  assert.deepEqual(await toldNow(), topics(one, two))
  assert.equal(await accept(two, session_id), 'active', 'accepting again is fine')
  assert.equal((await quizOf(one, session_id))?.status, 'active')
})

test('the number of questions can be chosen, and the usual number is a setting', async () => {
  const { one, two } = await friends()
  const ten = await invite(one, two, 'future', 10)
  assert.equal((await questionsOf(ten.session_id)).length, 10)
  await close(one, ten.session_id)

  for (const count of [2, 11, 0]) {
    await assert.rejects(invite(one, two, 'future', count), /invalid_request/)
  }
  await assert.rejects(invite(one, two, 'no_such_category'), /invalid_request/)

  await db.owner('update private.quiz_settings set question_count = 3')
  try {
    const three = await invite(one, two, 'future')
    assert.equal((await questionsOf(three.session_id)).length, 3)
  } finally {
    await db.owner('update private.quiz_settings set question_count = 5')
  }
})

test('a mix takes one question from each category, never intimacy or mature ones', async () => {
  const { one, two } = await friends()
  const { session_id } = await invite(one, two, null, 9)
  const questions = await questionsOf(session_id)
  const categories = questions.map((id) => id.split('.')[0])
  assert.equal(new Set(categories).size, 9, 'nine categories, one question each')
  assert.ok(!categories.includes('intimacy'))
  const audiences = await db.owner<{ audience: string }>(
    'select distinct audience from quiz_questions where id = any ($1)',
    [questions],
  )
  assert.deepEqual(audiences, [{ audience: 'general' }])
  assert.equal((await quizOf(one, session_id))?.category_id, null)
})

test('each answer reaches the other player at once, whoever answers first', async () => {
  const { one, two, session } = await started()
  await db.owner('truncate realtime.messages')

  const option = await firstOption(session, 1)
  const given = await answer(one, session, 1, option)
  assert.equal(given.status, 'active')
  assert.deepEqual(await toldNow(), topics(one, two), 'both are told straight away')

  // The other player hasn't answered anything, and already has it.
  const theirs = await answersIn(two, session)
  assert.deepEqual(
    theirs.map(({ question_number, by_me, option_id }) => ({ question_number, by_me, option_id })),
    [{ question_number: 1, by_me: false, option_id: option }],
  )
  const forTwo = await quizOf(two, session)
  assert.equal(forTwo?.partner_answers, 1)
  assert.equal(forTwo?.my_answers, 0)
  assert.equal(forTwo?.unread_answers, 1)

  // And the other way round.
  const second = (await optionsOf((await questionsOf(session))[0]))[1]
  await answer(two, session, 1, second)
  assert.deepEqual(await toldNow(), topics(one, two))
  const both = await answersIn(one, session)
  assert.deepEqual(
    both.map(({ by_me, option_id }) => [by_me, option_id]),
    [
      [true, option],
      [false, second],
    ],
  )
  assert.equal((await quizOf(one, session))?.unread_answers, 1)
})

test('reading a quiz clears its unread answers, and tells only the reader', async () => {
  const { one, two, session } = await started()
  await answer(one, session, 1, await firstOption(session, 1))
  await answer(one, session, 2, await firstOption(session, 2))
  assert.equal((await quizOf(two, session))?.unread_answers, 2)

  await db.owner('truncate realtime.messages')
  await markRead(two, session)
  assert.deepEqual(await toldNow(), topics(two))
  assert.equal((await quizOf(two, session))?.unread_answers, 0)

  await answer(one, session, 3, await firstOption(session, 3))
  assert.equal((await quizOf(two, session))?.unread_answers, 1)
})

test('players answer in their own time: progress is kept for when they come back', async () => {
  const { one, two, session } = await started()
  // One answers everything while the other is away.
  await answerAll(one, session)
  const waiting = await quizOf(one, session)
  assert.equal(waiting?.status, 'active', 'not completed until both have answered')
  assert.equal(waiting?.my_answers, 5)
  assert.equal(waiting?.partner_answers, 0)

  // The other comes back later, answers two, and leaves again.
  await answer(two, session, 1, await firstOption(session, 1))
  await answer(two, session, 2, await firstOption(session, 2))
  const later = await quizOf(two, session)
  assert.equal(later?.my_answers, 2)
  assert.equal(later?.partner_answers, 5)
  assert.equal((await answersIn(two, session)).length, 7)
})

test('the same answer sent twice is kept once', async () => {
  const { one, two, session } = await started()
  const option = await firstOption(session, 1)
  const client = randomUUID()
  const first = await answer(one, session, 1, option, client)
  await db.owner('truncate realtime.messages')

  // The app lost the reply and sends it again, from a queue that kept it while offline.
  const again = await answer(one, session, 1, option, client)
  assert.deepEqual(again, first)
  assert.deepEqual(await toldNow(), [], 'nothing changed, so nobody is told')
  const count = await db.owner<{ count: number }>(
    'select count(*)::int as count from quiz_answers where session_id = $1',
    [session],
  )
  assert.equal(count[0].count, 1)

  // Another answer to the same question (a second device) is refused.
  const other = (await optionsOf((await questionsOf(session))[0]))[1]
  await assert.rejects(answer(one, session, 1, other), /already_answered/)
  assert.equal((await answersIn(two, session))[0].option_id, option)
})

test('two answers to the same question at the same moment keep one', async () => {
  const { one, session } = await started()
  const [first, second] = (await optionsOf((await questionsOf(session))[0])).slice(0, 2)
  const results = await Promise.allSettled([
    answer(one, session, 1, first),
    answer(one, session, 1, second),
  ])
  assert.deepEqual(results.map((result) => result.status).sort(), ['fulfilled', 'rejected'])
  const rejected = results.find((result) => result.status === 'rejected')
  assert.match(String(rejected?.reason), /already_answered/)
  assert.equal((await answersIn(one, session)).length, 1)
})

test('questions are answered in order, with one of their own options', async () => {
  const { one, session } = await started()
  await assert.rejects(answer(one, session, 2, await firstOption(session, 2)), /invalid_request/)
  await assert.rejects(answer(one, session, 1, 'not_an_option'), /invalid_request/)
  // An option of another question.
  await assert.rejects(answer(one, session, 1, await firstOption(session, 2)), /invalid_request/)
  await assert.rejects(answer(one, session, 0, await firstOption(session, 1)), /invalid_request/)
  await assert.rejects(answer(one, session, 6, await firstOption(session, 1)), /invalid_request/)
  await assert.rejects(
    db.as(one, 'select * from submit_quiz_answer($1, 1, $2, null)', [
      session,
      await firstOption(session, 1),
    ]),
    /invalid_request/,
  )
})

test('a quiz is completed when both have answered everything, and can be played again', async () => {
  const { one, two, session } = await started()
  await answerAll(one, session)
  const questions = await questionsOf(session)
  for (let number = 1; number < questions.length; number++) {
    await answer(two, session, number, await firstOption(session, number))
  }
  await db.owner('truncate realtime.messages')
  const last = await answer(two, session, questions.length, await firstOption(session, 5))
  assert.equal(last.status, 'completed')
  assert.deepEqual(await toldNow(), topics(one, two))

  const done = await quizOf(one, session)
  assert.equal(done?.status, 'completed')
  assert.equal(done?.my_answers, 5)
  assert.equal(done?.partner_answers, 5)
  await assert.rejects(answer(one, session, 1, await firstOption(session, 1)), /quiz_completed/)
  assert.equal(await close(one, session), 'completed', 'a completed quiz stays completed')

  // Again, in the same category: questions they haven't had yet.
  const replay = await invite(two, one, 'attraction')
  await accept(one, replay.session_id)
  const second = await questionsOf(replay.session_id)
  assert.equal(second.filter((id) => questions.includes(id)).length, 0)
  await answerAll(one, replay.session_id)
  await answerAll(two, replay.session_id)

  // The category has ten: a third quiz has those they were given longest ago.
  const third = await invite(one, two, 'attraction')
  assert.deepEqual([...(await questionsOf(third.session_id))].sort(), [...questions].sort())

  // History: both completed quizzes are still there.
  const listed = (await quizzes(one)).map(({ session_id, status }) => [session_id, status])
  assert.deepEqual(
    listed
      .filter(([, status]) => status === 'completed')
      .map(([id]) => id)
      .sort(),
    [session, replay.session_id].sort(),
  )
})

test('two players have one quiz open at a time; asking for the same one is a yes', async () => {
  const { one, two } = await friends()
  const first = await invite(one, two, 'trust')
  assert.deepEqual(await invite(one, two, 'trust'), first, 'inviting again returns it')
  await assert.rejects(invite(one, two, 'romance'), /quiz_already_open/)
  await assert.rejects(invite(two, one, 'romance'), /quiz_already_open/)

  const back = await invite(two, one, 'trust')
  assert.deepEqual(back, { session_id: first.session_id, status: 'active' })
  await assert.rejects(invite(two, one, 'trust'), /quiz_already_open/)
})

test('invitations can be declined, cancelled and run out; quizzes can be left', async () => {
  const { one, two } = await friends()
  const declined = await invite(one, two, 'trust')
  await db.owner('truncate realtime.messages')
  assert.equal(await close(two, declined.session_id), 'declined')
  assert.deepEqual(await toldNow(), topics(one, two))
  assert.equal(await close(two, declined.session_id), 'declined', 'again changes nothing')
  assert.equal((await quizOf(one, declined.session_id))?.status, 'declined')
  assert.equal((await quizOf(two, declined.session_id))?.closed_by_me, true)
  // The one who invited waits a while before inviting again.
  await assert.rejects(invite(one, two, 'trust'), /request_cooldown/)
  await db.owner(`update quiz_sessions set closed_at = now() - interval '2 hours' where id = $1`, [
    declined.session_id,
  ])

  const cancelled = await invite(one, two, 'trust')
  assert.equal(await close(one, cancelled.session_id), 'cancelled')
  await assert.rejects(accept(two, cancelled.session_id), /quiz_cancelled/)

  const expired = await invite(one, two, 'trust')
  await db.owner(
    `update quiz_sessions set expires_at = now() - interval '1 second' where id = $1`,
    [expired.session_id],
  )
  assert.equal((await quizOf(two, expired.session_id))?.status, 'expired')
  await assert.rejects(accept(two, expired.session_id), /quiz_expired/)

  const left = await invite(one, two, 'trust')
  await accept(two, left.session_id)
  assert.equal(await close(two, left.session_id), 'ended')
  assert.deepEqual(await statusOf(left.session_id), { status: 'ended', closed_reason: 'left' })
  await assert.rejects(
    answer(one, left.session_id, 1, await firstOption(left.session_id, 1)),
    /quiz_closed/,
  )
  assert.equal((await quizOf(one, left.session_id))?.closed_by_me, false)
})

test('invitations that come to nothing are limited, quizzes that are played are not', async () => {
  const { one, two } = await friends()
  const unanswered = (count: number) =>
    db.owner(
      `insert into quiz_sessions (context, player_one_id, player_two_id, category_id, question_ids,
         status, expires_at, closed_at, closed_reason)
       select 'friend', $1, $2, 'trust', array['trust.safe_to_open_up'], 'cancelled', now(), now(),
         'cancelled'
       from generate_series(1, $3)`,
      [one, two, count],
    )
  await unanswered(10)
  await assert.rejects(invite(one, two, 'trust'), /too_many_requests/)
  // The other player can still invite.
  const theirs = await invite(two, one, 'trust')
  await accept(one, theirs.session_id)

  // Completed quizzes don't count.
  const other = await friends()
  await db.owner(
    `insert into quiz_sessions (context, player_one_id, player_two_id, category_id, question_ids,
       status, expires_at, accepted_at, completed_at)
     select 'friend', $1, $2, 'trust', array['trust.safe_to_open_up'], 'completed', now(), now(), now()
     from generate_series(1, 30)`,
    [other.one, other.two],
  )
  assert.equal((await invite(other.one, other.two, 'trust')).status, 'invited')
})

test('nobody else can see, answer or change a quiz', async () => {
  const { one, two, session } = await started()
  const stranger = await db.addPlayer()
  const option = await firstOption(session, 1)
  await answer(one, session, 1, option)

  await assert.rejects(answersIn(stranger, session), /quiz_not_found/)
  await assert.rejects(answer(stranger, session, 1, option), /quiz_not_found/)
  await assert.rejects(accept(stranger, session), /quiz_not_found/)
  await assert.rejects(close(stranger, session), /quiz_not_found/)
  await assert.rejects(markRead(stranger, session), /quiz_not_found/)
  assert.deepEqual(await quizzes(stranger), [])

  for (const table of ['quiz_sessions', 'quiz_answers', 'quiz_questions', 'quiz_categories']) {
    await assert.rejects(db.as(one, `select * from ${table}`), DENIED)
    await assert.rejects(db.as(null, `select * from ${table}`), DENIED)
  }
  await assert.rejects(db.as(null, 'select * from get_my_quizzes()'), DENIED)
  await assert.rejects(
    db.as(one, `update quiz_answers set option_id = 'x' where session_id = $1`, [session]),
    DENIED,
  )
  assert.equal((await answersIn(two, session))[0].option_id, option)
})

test('a quiz ends when the two can no longer play together, and nobody learns why', async () => {
  // A block.
  {
    const { one, two, session } = await started()
    await db.as(two, 'select block_player($1)', [one])
    assert.deepEqual(await statusOf(session), { status: 'ended', closed_reason: 'blocked' })
    assert.deepEqual(await quizzes(one), [])
    assert.deepEqual(await quizzes(two), [])
    await assert.rejects(answersIn(one, session), /quiz_not_found/)
    await assert.rejects(invite(one, two), /quiz_partner_not_found/)
  }
  // No longer friends.
  {
    const { one, two, session } = await started()
    await db.as(one, 'select remove_friend($1)', [two])
    assert.deepEqual(await statusOf(session), { status: 'ended', closed_reason: 'friend_removed' })
    assert.deepEqual(await quizzes(two), [])
  }
  // A match removed.
  {
    const [one, two] = [await db.addMember(), await db.addMember()]
    const match = await db.makeMatch(one, two)
    const { session_id } = await invite(one, two)
    await db.as(two, 'select remove_match($1)', [match])
    assert.deepEqual(await statusOf(session_id), { status: 'ended', closed_reason: 'match_ended' })
  }
  // A room closed, for a quiz from it.
  {
    const [one, two] = [await db.addPlayer(), await db.addPlayer()]
    const room = await db.openRoom(one, two)
    await db.as(one, 'select remove_friend($1)', [two])
    const { session_id } = await invite(one, two)
    await accept(two, session_id)
    await db.closeRoom(two, room)
    assert.deepEqual(await statusOf(session_id), { status: 'ended', closed_reason: 'room_closed' })
  }
  // A suspension.
  {
    const { one, two, session } = await started()
    const action = await suspend(one)
    assert.deepEqual(await statusOf(session), { status: 'ended', closed_reason: 'restricted' })
    await assert.rejects(quizzes(one), /account_restricted/)
    assert.deepEqual(await quizzes(two), [])
    await db.asService('update moderation_actions set lifted_at = now() where id = $1', [action])
    assert.equal((await quizzes(one)).length, 1, 'back, but ended')
  }
})

test('while discovery is closed, a quiz between matches waits', async () => {
  const [one, two] = [await db.addMember(), await db.addMember()]
  await db.makeMatch(one, two)
  const { session_id } = await invite(one, two)
  await accept(two, session_id)
  await db.openDiscovery(false)
  try {
    await assert.rejects(
      answer(one, session_id, 1, await firstOption(session_id, 1)),
      /quiz_not_found/,
    )
    assert.deepEqual(await quizzes(one), [])
  } finally {
    await db.openDiscovery()
  }
  assert.equal(
    (await answer(one, session_id, 1, await firstOption(session_id, 1))).status,
    'active',
  )
})

test('turning the quiz off keeps quizzes for later; saying no still works', async () => {
  const { one, two, session } = await started()
  const other = await invite(...(Object.values(await friends()) as [string, string]))
  await db.setSwitch('quiz', false)
  try {
    await assert.rejects(answer(one, session, 1, await firstOption(session, 1)), /quiz_unavailable/)
    await assert.rejects(answersIn(two, session), /quiz_unavailable/)
    assert.equal(await close(two, session), 'ended')
    const [{ player_two_id }] = await db.owner<{ player_two_id: string }>(
      'select player_two_id from quiz_sessions where id = $1',
      [other.session_id],
    )
    assert.equal(await close(player_two_id, other.session_id), 'declined')
  } finally {
    await db.setSwitch('quiz')
  }
})

test('deleting an account deletes its quizzes, and the other player is told', async () => {
  const { one, two, session } = await started()
  await answer(one, session, 1, await firstOption(session, 1))
  await db.owner('truncate realtime.messages')
  await db.as(one, 'select delete_account()', [], {
    token: { amr: [{ method: 'password', timestamp: Math.floor(Date.now() / 1000) - 10 }] },
  })
  assert.equal(await statusOf(session), undefined)
  assert.ok((await toldNow()).includes(`player:${two}`))
  assert.deepEqual(await quizzes(two), [])
})

test('the nightly clean-up expires, ends and deletes old quizzes, except under a report', async () => {
  await awayFromMinuteEnd()
  const job = await db.owner<{ schedule: string; command: string }>(
    `select schedule, command from cron.job where jobname = 'delete-old-quizzes'`,
  )
  assert.deepEqual(job, [
    { schedule: '45 3 * * *', command: 'select private.delete_old_quizzes()' },
  ])

  const invited = await friends()
  const waiting = await invite(invited.one, invited.two)
  await db.owner(`update quiz_sessions set expires_at = now() - interval '1 hour' where id = $1`, [
    waiting.session_id,
  ])

  const idle = await started()
  await answer(idle.one, idle.session, 1, await firstOption(idle.session, 1))
  await db.owner(
    `update quiz_answers set created_at = now() - interval '31 days' where session_id = $1`,
    [idle.session],
  )
  await db.owner(
    `update quiz_sessions set accepted_at = now() - interval '40 days' where id = $1`,
    [idle.session],
  )

  const old = await started()
  await answerAll(old.one, old.session)
  await answerAll(old.two, old.session)
  await db.owner(
    `update quiz_sessions set completed_at = now() - interval '181 days' where id = $1`,
    [old.session],
  )

  const reported = await started()
  await answerAll(reported.one, reported.session)
  await answerAll(reported.two, reported.session)
  await db.owner(
    `update quiz_sessions set completed_at = now() - interval '181 days' where id = $1`,
    [reported.session],
  )
  await db.as(reported.one, `select report_player($1, 'harassment')`, [reported.two])

  const recent = await started()
  await answerAll(recent.one, recent.session)
  await answerAll(recent.two, recent.session)

  await db.owner('select private.delete_old_quizzes()')
  assert.deepEqual(await statusOf(waiting.session_id), {
    status: 'expired',
    closed_reason: 'expired',
  })
  assert.deepEqual(await statusOf(idle.session), { status: 'ended', closed_reason: 'inactive' })
  assert.equal(await statusOf(old.session), undefined)
  assert.equal(
    (await db.owner('select 1 from quiz_answers where session_id = $1', [old.session])).length,
    0,
  )
  assert.equal((await statusOf(reported.session))?.status, 'completed')
  assert.equal((await statusOf(recent.session))?.status, 'completed')

  // Ended quizzes go after 30 days.
  await db.owner(`update quiz_sessions set closed_at = now() - interval '31 days' where id = $1`, [
    idle.session,
  ])
  await db.owner('select private.delete_old_quizzes()')
  assert.equal(await statusOf(idle.session), undefined)
})
