// Minha curiosidade: questions players write for Entre Nós (add_personalized_quiz_questions.sql).
// Written for one partner, at most two a day, asked once in the next quiz between the two, mixed
// with the others, without saying who wrote it. Synthetic players and texts only.
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { after, before, test } from 'node:test'
import { createDatabase } from './database.ts'

const db = await createDatabase()
after(() => db.close())
before(async () => {
  await db.openDiscovery()
  await db.setSwitch('quiz')
  await db.setSwitch('personalized_quiz_questions')
})

const DENIED = /permission denied/
const OPTIONS = ['Praia', 'Montanha', 'Cidade grande']

interface Status {
  available: boolean
  per_day: number
  remaining: number
  max_length: number
  option_max_length: number
  receive: boolean
  resets_at: Date
}

interface Mine {
  question_id: string
  partner_id: string
  partner_username: string
  body: string
  options: string[]
  status: string
  used_at: Date | null
  expires_at: Date | null
}

const status = async (player: string) =>
  (await db.as<Status>(player, 'select * from get_quiz_question_status()'))[0]
const write = async (
  player: string,
  partner: string,
  body = 'Qual é o seu lugar favorito?',
  options = OPTIONS,
) =>
  (
    await db.as<{ question_id: string; remaining: number }>(
      player,
      'select * from create_quiz_question($1, $2, $3)',
      [partner, body, options],
    )
  )[0]
const change = (player: string, question: string, body: string, options = OPTIONS) =>
  db.as(player, 'select update_quiz_question($1, $2, $3)', [question, body, options])
const remove = (player: string, question: string) =>
  db.as(player, 'select delete_quiz_question($1)', [question])
const mine = (player: string) => db.as<Mine>(player, 'select * from get_my_quiz_questions()')
const prefer = (player: string, receive: boolean) =>
  db.as(player, 'select set_quiz_question_preference($1)', [receive])
const invite = async (player: string, partner: string, category: string | null = 'attraction') =>
  (
    await db.as<{ session_id: string; status: string }>(
      player,
      'select * from invite_to_quiz($1, $2)',
      [partner, category],
    )
  )[0].session_id
const accept = (player: string, session: string) =>
  db.as(player, 'select accept_quiz($1)', [session])
const close = (player: string, session: string) => db.as(player, 'select close_quiz($1)', [session])
const answer = (player: string, session: string, number: number, option: string) =>
  db.as(player, 'select * from submit_quiz_answer($1, $2, $3, $4)', [
    session,
    number,
    option,
    randomUUID(),
  ])
const written = (player: string, session: string) =>
  db.as<{ question_id: string; body: string; options: string[] }>(
    player,
    'select * from get_quiz_custom_questions($1)',
    [session],
  )
const report = (player: string, session: string, number: number, reason = 'inappropriate') =>
  db.as(player, 'select report_quiz_question($1, $2, $3)', [session, number, reason])
const questionsOf = async (session: string) =>
  (
    await db.owner<{ question_ids: string[] }>(
      'select question_ids from quiz_sessions where id = $1',
      [session],
    )
  )[0].question_ids
const customIn = async (session: string) =>
  (await questionsOf(session)).filter((id) => id.startsWith('custom.'))
const rowOf = async (question: string) =>
  (
    await db.owner<{
      question_id: string
      author_id: string
      status: string
      session_id: string | null
      report_id: string | null
    }>(
      'select question_id, author_id, status, session_id, report_id from quiz_custom_questions where id = $1',
      [question],
    )
  )[0]
const optionsOf = async (question: string) =>
  (
    await db.owner<{ option_ids: string[] }>(
      'select option_ids from quiz_questions where id = $1',
      [question],
    )
  )[0].option_ids

/** Two players who are friends: one invited the other, and their room has closed. */
async function friends() {
  const one = await db.addPlayer()
  const two = await db.addPlayer()
  await db.closeRoom(one, await db.openRoom(one, two))
  return { one, two }
}

/** Answers every question of a quiz the player hasn't answered yet, with its first option. */
async function answerAll(player: string, session: string) {
  const questions = await questionsOf(session)
  const answered = await db.as<{ by_me: boolean }>(player, 'select * from get_quiz_answers($1)', [
    session,
  ])
  for (
    let number = answered.filter((row) => row.by_me).length + 1;
    number <= questions.length;
    number++
  ) {
    await answer(player, session, number, (await optionsOf(questions[number - 1]))[0])
  }
}

/** A quiz the two played to the end. */
async function play(one: string, two: string) {
  const session = await invite(one, two)
  await accept(two, session)
  await answerAll(one, session)
  await answerAll(two, session)
  return session
}

// --- The switch -----------------------------------------------------------------------------------

test('off until the project turns it on: nothing written, nothing asked, nothing skipped', async () => {
  const { one, two } = await friends()
  await db.setSwitch('personalized_quiz_questions', false)
  try {
    assert.equal((await status(one)).available, false)
    const features = await db.as<{ feature: string; available: boolean }>(
      one,
      'select * from get_feature_availability()',
    )
    assert.deepEqual(
      features.find(({ feature }) => feature === 'personalized_quiz_questions'),
      { feature: 'personalized_quiz_questions', available: false },
    )
    await assert.rejects(write(one, two), /quiz_questions_unavailable/)
    await assert.rejects(mine(one), /quiz_questions_unavailable/)
    const session = await invite(one, two)
    await accept(two, session)
    await assert.rejects(answer(one, session, 1, 'skipped'), /invalid_request/)
  } finally {
    await db.setSwitch('personalized_quiz_questions')
  }
  assert.equal((await status(one)).available, true)
})

test('on a new database the switch is off', async () => {
  const fresh = await createDatabase()
  try {
    assert.deepEqual(
      await fresh.owner(
        `select enabled from private.feature_switches where name = 'personalized_quiz_questions'`,
      ),
      [{ enabled: false }],
    )
  } finally {
    await fresh.close()
  }
})

// --- Writing --------------------------------------------------------------------------------------

test('a question is plain text of at most 250 characters, with three or four different options', async () => {
  const { one, two } = await friends()
  await assert.rejects(write(one, two, '   '), /quiz_question_empty/)
  await assert.rejects(write(one, two, 'x'.repeat(251)), /quiz_question_too_long/)
  await assert.rejects(
    write(one, two, 'Pergunta?', ['Sim', 'Não']),
    /quiz_question_options_invalid/,
  )
  await assert.rejects(
    write(one, two, 'Pergunta?', ['Um', 'Dois', 'Três', 'Quatro', 'Cinco']),
    /quiz_question_options_invalid/,
  )
  await assert.rejects(
    write(one, two, 'Pergunta?', ['Sim', 'sim', 'Talvez']),
    /quiz_question_options_invalid/,
  )
  await assert.rejects(
    write(one, two, 'Pergunta?', ['Sim', ' ', 'Talvez']),
    /quiz_question_options_invalid/,
  )
  await assert.rejects(
    write(one, two, 'Pergunta?', ['Sim', 'x'.repeat(81), 'Talvez']),
    /quiz_question_options_invalid/,
  )
  // None of those counted.
  assert.equal((await status(one)).remaining, 2)

  // Exactly 250, cleaned as answers are: invisible characters out, lines on options joined.
  const body = `${'a'.repeat(249)}?`
  const kept = await write(one, two, `\u200B${body}\u202E`, ['Um\ndois', 'Três', 'Quatro', 'Cinco'])
  const [row] = await db.owner<{ body: string; options: string[] }>(
    'select body, options from quiz_custom_questions where id = $1',
    [kept.question_id],
  )
  assert.deepEqual(row, { body, options: ['Um dois', 'Três', 'Quatro', 'Cinco'] })
  assert.deepEqual(await optionsOf((await rowOf(kept.question_id)).question_id), [
    'a',
    'b',
    'c',
    'd',
  ])
})

test('only for a player they can play Entre Nós with', async () => {
  const { one, two } = await friends()
  const stranger = await db.addPlayer()
  await assert.rejects(write(one, one), /invalid_request/)
  await assert.rejects(write(one, stranger), /quiz_partner_not_found/)
  await assert.rejects(write(one, randomUUID()), /quiz_partner_not_found/)
  // A match counts, as for a quiz.
  const member = await db.addMember()
  const match = await db.addMember()
  await db.makeMatch(member, match)
  assert.equal((await write(member, match)).remaining, 1)
  assert.equal((await write(one, two)).remaining, 1)
})

test('two a day, for every partner together; deleting one doesn’t give it back', async () => {
  const { one, two } = await friends()
  const three = await db.addPlayer()
  await db.closeRoom(one, await db.openRoom(one, three))

  const fresh = await status(one)
  assert.equal(fresh.per_day, 2)
  assert.equal(fresh.remaining, 2)
  assert.equal(fresh.max_length, 250)
  assert.equal(fresh.receive, true)

  const first = await write(one, two)
  assert.equal(first.remaining, 1)
  assert.equal((await status(one)).remaining, 1)
  // Changing it doesn't count.
  await change(one, first.question_id, 'Outra pergunta?')
  assert.equal((await status(one)).remaining, 1)
  assert.equal((await write(one, three)).remaining, 0)
  assert.equal((await status(one)).remaining, 0)
  await assert.rejects(write(one, two), /quiz_question_limit/)

  await remove(one, first.question_id)
  assert.equal((await status(one)).remaining, 0)
  await assert.rejects(write(one, three), /quiz_question_limit/)
  // The other player's day is their own.
  assert.equal((await status(two)).remaining, 2)
})

test('the day starts at midnight in São Paulo', async () => {
  const { one, two } = await friends()
  const [{ today, zone_now }] = await db.owner<{ today: string; zone_now: string }>(
    `select private.quiz_question_day()::text as today,
       (now() at time zone 'America/Sao_Paulo')::date::text as zone_now`,
  )
  assert.equal(today, zone_now)
  const { resets_at } = await status(one)
  const [{ local }] = await db.owner<{ local: string }>(
    `select ($1::timestamptz at time zone 'America/Sao_Paulo')::text as local`,
    [resets_at],
  )
  assert.equal(local, `${nextDay(today)} 00:00:00`)

  // Yesterday's questions (in São Paulo) don't count today.
  await db.owner(
    `insert into private.quiz_question_allowance (player_id, day, written)
     values ($1, private.quiz_question_day() - 1, 2)`,
    [one],
  )
  assert.equal((await status(one)).remaining, 2)
  await write(one, two)
  assert.equal((await status(one)).remaining, 1)
})

function nextDay(day: string): string {
  const date = new Date(`${day}T12:00:00Z`)
  date.setUTCDate(date.getUTCDate() + 1)
  return date.toISOString().slice(0, 10)
}

test('the count is taken in one statement: never more than the day allows', async () => {
  const { one, two } = await friends()
  // As two requests at the same moment would: one statement each, the second sees the first.
  const results = await Promise.allSettled([write(one, two), write(one, two), write(one, two)])
  assert.equal(results.filter(({ status }) => status === 'fulfilled').length, 2)
  const refused = results.filter((result) => result.status === 'rejected')
  assert.equal(refused.length, 1)
  assert.match(String(refused[0]?.reason), /quiz_question_limit/)
  const [{ written }] = await db.owner<{ written: number }>(
    'select written from private.quiz_question_allowance where player_id = $1',
    [one],
  )
  assert.equal(written, 2)
  assert.equal(
    (await db.owner('select 1 from quiz_custom_questions where author_id = $1', [one])).length,
    2,
  )
})

test('at most ten wait for the same partner', async () => {
  const { one, two } = await friends()
  for (let day = 1; day <= 5; day++) {
    await write(one, two)
    await write(one, two)
    // A new day.
    await db.owner('delete from private.quiz_question_allowance where player_id = $1', [one])
  }
  await assert.rejects(write(one, two), /quiz_question_queue_full/)
})

test('the author sees, changes and deletes their questions while they wait; nobody else can', async () => {
  const { one, two } = await friends()
  const { question_id } = await write(one, two, 'Primeira versão?')
  const [listed] = await mine(one)
  assert.equal(listed.question_id, question_id)
  assert.equal(listed.partner_id, two)
  assert.equal(listed.body, 'Primeira versão?')
  assert.equal(listed.status, 'queued')
  assert.ok(listed.expires_at)
  assert.deepEqual(await mine(two), [])

  await assert.rejects(change(two, question_id, 'Mudei?'), /quiz_question_not_found/)
  await assert.rejects(remove(two, question_id), /quiz_question_not_found/)
  await change(one, question_id, 'Segunda versão?', ['Um', 'Dois', 'Três', 'Quatro'])
  assert.equal((await mine(one))[0].body, 'Segunda versão?')
  assert.deepEqual(await optionsOf((await rowOf(question_id)).question_id), ['a', 'b', 'c', 'd'])

  // Once asked, it can't change any more.
  const session = await invite(two, one)
  assert.equal((await rowOf(question_id)).status, 'used')
  await assert.rejects(change(one, question_id, 'Terceira?'), /quiz_question_used/)
  await assert.rejects(remove(one, question_id), /quiz_question_used/)
  assert.equal((await mine(one))[0].status, 'used')
  assert.ok(session)
})

// --- Asking ---------------------------------------------------------------------------------------

test('asked once, in the next quiz between the two, in place of a drawn question', async () => {
  const { one, two } = await friends()
  const stranger = await db.addPlayer()
  const { question_id } = await write(one, two, 'Você prefere praia ou montanha?')
  const catalogueId = (await rowOf(question_id)).question_id

  const session = await invite(one, two)
  const questions = await questionsOf(session)
  assert.equal(questions.length, 5)
  assert.deepEqual(await customIn(session), [catalogueId])
  assert.equal(new Set(questions).size, 5)
  // Before the quiz starts, its text isn't given.
  assert.deepEqual(await written(two, session), [])

  await accept(two, session)
  // Both see the same question, at the same place, with the same texts; nothing about who wrote
  // it.
  const forOne = await written(one, session)
  const forTwo = await written(two, session)
  assert.deepEqual(forOne, forTwo)
  assert.deepEqual(forTwo, [
    { question_id: catalogueId, body: 'Você prefere praia ou montanha?', options: OPTIONS },
  ])
  assert.deepEqual(Object.keys(forTwo[0]).sort(), ['body', 'options', 'question_id'])
  assert.ok(!catalogueId.includes(one.replaceAll('-', '')))
  await assert.rejects(written(stranger, session), /quiz_not_found/)

  // Answered as any question: an option, seen by the other at once, then compared.
  const place = questions.indexOf(catalogueId) + 1
  for (let number = 1; number < place; number++) {
    await answer(one, session, number, (await optionsOf(questions[number - 1]))[0])
    await answer(two, session, number, (await optionsOf(questions[number - 1]))[0])
  }
  await assert.rejects(answer(two, session, place, 'e'), /invalid_request/)
  await answer(two, session, place, 'b')
  const seen = await db.as<{ question_number: number; by_me: boolean; option_id: string }>(
    one,
    'select * from get_quiz_answers($1)',
    [session],
  )
  assert.deepEqual(
    seen
      .filter((row) => row.question_number === place)
      .map(({ by_me, option_id }) => ({ by_me, option_id })),
    [{ by_me: false, option_id: 'b' }],
  )
  await answerAll(one, session)
  await answerAll(two, session)

  // Never again: the next quiz between them has none.
  const next = await play(two, one)
  assert.deepEqual(await customIn(next), [])
})

test('at most one per quiz; the rest wait for the next ones, the two taking turns', async () => {
  const { one, two } = await friends()
  const firstOfOne = await write(one, two, 'Primeira de um?')
  const secondOfOne = await write(one, two, 'Segunda de um?')
  const firstOfTwo = await write(two, one, 'Primeira de dois?')
  const idOf = async (question: string) => (await rowOf(question)).question_id

  // The oldest first, then the other player's (theirs hasn't been asked yet), then the oldest left.
  const order: string[] = []
  for (let quiz = 0; quiz < 4; quiz++) {
    const session = await play(quiz % 2 === 0 ? one : two, quiz % 2 === 0 ? two : one)
    const custom = await customIn(session)
    assert.ok(custom.length <= 1)
    order.push(custom[0] ?? 'none')
  }
  assert.deepEqual(order, [
    await idOf(firstOfOne.question_id),
    await idOf(firstOfTwo.question_id),
    await idOf(secondOfOne.question_id),
    'none',
  ])
})

test('only between the author and their partner, never to anyone else', async () => {
  const { one, two } = await friends()
  const three = await db.addPlayer()
  await db.closeRoom(one, await db.openRoom(one, three))
  await write(one, two)
  const elsewhere = await play(one, three)
  assert.deepEqual(await customIn(elsewhere), [])
  const between = await invite(three, two).catch(() => null)
  assert.equal(between, null)
  assert.equal((await customIn(await invite(two, one))).length, 1)
})

test('an invitation declined, cancelled or run out gives the question back for the next quiz', async () => {
  const { one, two } = await friends()
  const { question_id } = await write(one, two)

  const declined = await invite(one, two)
  assert.equal((await rowOf(question_id)).session_id, declined)
  await close(two, declined)
  assert.deepEqual(
    { status: (await rowOf(question_id)).status, session: (await rowOf(question_id)).session_id },
    { status: 'queued', session: null },
  )
  await db.owner(
    `update quiz_sessions set closed_at = closed_at - interval '2 hours' where id = $1`,
    [declined],
  )

  const cancelled = await invite(two, one)
  await close(two, cancelled)
  assert.equal((await rowOf(question_id)).status, 'queued')

  const expired = await invite(one, two)
  await db.owner(
    `update quiz_sessions set expires_at = now() - interval '1 minute' where id = $1`,
    [expired],
  )
  await db.owner('select private.delete_old_quizzes()')
  assert.equal((await rowOf(question_id)).status, 'queued')

  const played = await invite(one, two)
  assert.equal((await rowOf(question_id)).session_id, played)
})

test('a quiz that ends before either reached the question gives it back; after, it was asked', async () => {
  const { one, two } = await friends()
  const { question_id } = await write(one, two)
  const session = await invite(one, two)
  await accept(two, session)
  const place = (await questionsOf(session)).indexOf((await rowOf(question_id)).question_id) + 1
  // Neither reached it.
  if (place > 1)
    await answer(one, session, 1, (await optionsOf((await questionsOf(session))[0]))[0])
  await close(one, session)
  assert.equal((await rowOf(question_id)).status, 'queued')

  const again = await invite(one, two)
  await accept(two, again)
  const questions = await questionsOf(again)
  const at = questions.indexOf((await rowOf(question_id)).question_id) + 1
  for (let number = 1; number <= at; number++) {
    await answer(two, again, number, (await optionsOf(questions[number - 1]))[0])
  }
  await close(two, again)
  assert.equal((await rowOf(question_id)).status, 'used')
  assert.equal((await rowOf(question_id)).session_id, again)
})

test('a player who doesn’t want written questions gets none, and can’t write one', async () => {
  const { one, two } = await friends()
  await write(one, two)
  await prefer(two, false)
  assert.equal((await status(two)).receive, false)
  await assert.rejects(write(two, one), /quiz_questions_off/)
  assert.deepEqual(await customIn(await play(one, two)), [])
  // Waiting, not lost: back on, the next quiz has it.
  await prefer(two, true)
  assert.equal((await customIn(await invite(one, two))).length, 1)
})

// --- Skipping ---------------------------------------------------------------------------------------

test('any question can be skipped, with no penalty; the quiz goes on and ends as usual', async () => {
  const { one, two } = await friends()
  await write(one, two)
  const session = await invite(one, two)
  await accept(two, session)
  const total = (await questionsOf(session)).length
  for (let number = 1; number <= total; number++) await answer(two, session, number, 'skipped')
  await answerAll(one, session)
  const [{ status: state }] = await db.owner<{ status: string }>(
    'select status from quiz_sessions where id = $1',
    [session],
  )
  assert.equal(state, 'completed')
})

// --- Safety -----------------------------------------------------------------------------------------

test('reporting: the same reply for any question; a written one reports its author', async () => {
  const { one, two } = await friends()
  const { question_id } = await write(one, two, 'Pergunta ofensiva?')
  const session = await invite(one, two)
  const questions = await questionsOf(session)
  const place = questions.indexOf((await rowOf(question_id)).question_id) + 1
  const other = place === 1 ? 2 : 1
  // Not before the quiz starts.
  await assert.rejects(report(two, session, place), /quiz_not_found/)
  await accept(two, session)
  await assert.rejects(report(two, session, place, 'not_a_reason'), /invalid_report/)
  await assert.rejects(report(two, session, 9), /invalid_request/)

  const written = await report(two, session, place)
  const catalogue = await report(two, session, other)
  assert.deepEqual(written, catalogue)

  const reports = await db.owner<{ reporter_id: string; reported_id: string; context: string }>(
    `select reporter_id, reported_id, context from player_reports where reporter_id = $1`,
    [two],
  )
  assert.deepEqual(reports, [{ reporter_id: two, reported_id: one, context: 'quiz_question' }])
  assert.ok((await rowOf(question_id)).report_id)
  assert.deepEqual(
    await db.owner(
      'select question_id, session_id from private.quiz_question_reports where reporter_id = $1',
      [two],
    ),
    [{ question_id: questions[other - 1], session_id: session }],
  )
  // The author reporting their own question: the same reply, and no report about anyone.
  await report(one, session, place)
  assert.deepEqual(await db.owner('select 1 from player_reports where reporter_id = $1', [one]), [])
  // While the report is open, no more of the author's questions are asked to the reporter.
  await write(one, two, 'Outra?')
  await answerAll(one, session)
  await answerAll(two, session)
  assert.deepEqual(await customIn(await invite(one, two)), [])
})

test('a block deletes the questions waiting between the two, unless one has an open report', async () => {
  const { one, two } = await friends()
  await write(one, two)
  await write(two, one)
  await db.as(two, 'select block_player($1)', [one])
  assert.deepEqual(
    await db.owner(
      'select 1 from quiz_custom_questions where author_id = any ($1) and status = $2',
      [[one, two], 'queued'],
    ),
    [],
  )

  const kept = await friends()
  await write(kept.one, kept.two)
  await db.as(kept.two, 'select report_player($1, $2)', [kept.one, 'harassment'])
  await db.as(kept.two, 'select block_player($1)', [kept.one])
  assert.equal(
    (await db.owner('select 1 from quiz_custom_questions where author_id = $1', [kept.one])).length,
    1,
  )
})

test('players have no rights on the tables; only the functions give what each may see', async () => {
  const { one, two } = await friends()
  await write(one, two)
  await assert.rejects(db.as(two, 'select * from quiz_custom_questions'), DENIED)
  await assert.rejects(db.as(one, 'select * from quiz_custom_questions'), DENIED)
  await assert.rejects(db.as(one, `update quiz_custom_questions set status = 'used'`), DENIED)
  await assert.rejects(db.as(one, 'select * from private.quiz_question_allowance'), DENIED)
  await assert.rejects(db.as(one, 'select private.take_quiz_question($1)', [one]), DENIED)
  // Nothing in the quizzes, their answers or their live updates names who wrote a question.
  const session = await invite(two, one)
  await accept(one, session)
  for (const sql of [
    'select * from get_my_quizzes()',
    `select * from get_quiz_answers('${session}')`,
    `select * from get_quiz_custom_questions('${session}')`,
  ]) {
    const rows = await db.as<Record<string, unknown>>(two, sql)
    for (const row of rows) {
      for (const key of Object.keys(row)) assert.ok(!/author/.test(key), `${sql}: ${key}`)
    }
  }
  const sent = await db.owner<{ payload: object }>(
    `select payload from realtime.messages where event = 'quiz'`,
  )
  for (const { payload } of sent) assert.deepEqual(payload, {})
})

test('while suspended: nothing written or read, but deleting, saying no and reporting work', async () => {
  const { one, two } = await friends()
  const { question_id } = await write(one, two)
  const session = await invite(two, one)
  await accept(one, session)
  const [{ id }] = await db.asService<{ id: string }>(
    `insert into moderation_actions (user_id, action, reason, created_by)
     values ($1, 'suspend', 'test', 'moderator') returning id`,
    [one],
  )
  assert.ok(id)
  await assert.rejects(write(one, two), /account_restricted/)
  await assert.rejects(prefer(one, true), /account_restricted/)
  await prefer(one, false)
  assert.equal((await status(one)).available, false)
  await report(one, session, 1)
  // The suspension ended the quiz before either reached the question, so it waits again, and
  // its author can delete it.
  assert.equal((await rowOf(question_id)).status, 'queued')
  await remove(one, question_id)
  assert.equal(await rowOf(question_id), undefined)
})

// --- Keeping ------------------------------------------------------------------------------------------

test('a question waiting more than 30 days goes, and an asked one goes with its quiz', async () => {
  const { one, two } = await friends()
  const old = await write(one, two, 'Antiga?')
  await db.owner(
    `update quiz_custom_questions set created_at = now() - interval '31 days' where id = $1`,
    [old.question_id],
  )
  // Too old to be asked, even before the clean-up.
  const session = await invite(one, two)
  assert.deepEqual(await customIn(session), [])
  await close(one, session)
  const oldCatalogueId = (await rowOf(old.question_id)).question_id
  await db.owner('select private.delete_old_quiz_questions()')
  assert.equal(await rowOf(old.question_id), undefined)
  assert.deepEqual(
    await db.owner('select 1 from quiz_questions where id = $1', [oldCatalogueId]),
    [],
  )

  await db.owner(
    `update quiz_sessions set closed_at = closed_at - interval '2 hours' where id = $1`,
    [session],
  )
  const asked = await write(one, two, 'Recente?')
  const played = await play(one, two)
  const askedId = (await rowOf(asked.question_id)).question_id
  await db.owner(
    `update quiz_sessions set completed_at = now() - interval '181 days' where id = $1`,
    [played],
  )
  await db.owner('select private.delete_old_quizzes()')
  assert.equal(await rowOf(asked.question_id), undefined)
  await db.owner('select private.delete_old_quiz_questions()')
  assert.deepEqual(await db.owner('select 1 from quiz_questions where id = $1', [askedId]), [])
})

test('a deleted account takes the questions it wrote, and those written for it, with it', async () => {
  const { one, two } = await friends()
  const three = await db.addPlayer()
  await db.closeRoom(one, await db.openRoom(one, three))
  await write(one, two)
  await write(two, one)
  await write(three, one)
  await db.owner('delete from auth.users where id = $1', [one])
  assert.deepEqual(
    await db.owner('select 1 from quiz_custom_questions where author_id = $1 or partner_id = $1', [
      one,
    ]),
    [],
  )
})
