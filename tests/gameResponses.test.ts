// Respostas na rodada: answers sent in the game, round by round, for two players who aren't in
// the same place (add_game_responses.sql). The database decides who may answer what, and when,
// whatever the app asks; answers are plain text, kept only as long as they're needed.
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { after, before, test } from 'node:test'
import { createDatabase } from './database.ts'
import { RESPONSE_OVERRIDES, responseFor } from '../src/content/truthOrDare/responses.ts'
import { ALL_PROMPTS } from '../src/content/truthOrDare/index.ts'
import { ALL_STANDARD_CARDS } from '../src/content/seductionCards/index.ts'
import { takesWrittenAnswer } from '../src/content/seductionCards/responses.ts'

const db = await createDatabase()
after(() => db.close())
before(async () => {
  await db.openDiscovery()
  await db.setSwitch('truth_or_dare')
  await db.setSwitch('seduction_cards')
  await db.setSwitch('game_responses')
})

const DENIED = /permission denied/

interface Answer {
  id: string
  byMe: boolean
  body: string | null
  choice: number | null
  hidden: boolean
  reported: boolean
  sentAt: string
  deliveredAt: string | null
}

interface Turn {
  turn_number: number
  by_me: boolean
  prompt_id: string | null
  status: string
  responses: Answer[]
}

interface Mode {
  responses_on: boolean
  in_person: boolean
  me_in_person: boolean
  partner_in_person: boolean
  max_length: number
}

// --- Verdade ou Desafio, as the app calls it -----------------------------------------------------

const invite = async (player: string, partner: string, turns: number | null = null) =>
  (
    await db.as<{ game_id: string }>(player, 'select * from invite_to_truth_or_dare($1, $2)', [
      partner,
      turns,
    ])
  )[0].game_id
const spin = (player: string, game: string, turn: number) =>
  db.as(player, 'select * from spin_truth_or_dare($1, $2)', [game, turn])
const resolve = async (player: string, game: string, turn: number, outcome: string) =>
  (
    await db.as<{ status: string }>(
      player,
      'select resolve_truth_or_dare_turn($1, $2, $3) as status',
      [game, turn, outcome],
    )
  )[0].status
const turns = (player: string, game: string) =>
  db.as<Turn>(player, 'select * from get_truth_or_dare_turns($1)', [game])
const turnOf = async (player: string, game: string, turn: number) =>
  (await turns(player, game)).find((row) => row.turn_number === turn)
const mode = async (player: string, game: string) =>
  (
    await db.as<Mode>(player, 'select * from get_truth_or_dare_mode($1)', [game], {
      readOnly: true,
    })
  )[0]
const together = async (player: string, game: string, yes: boolean) =>
  (
    await db.as<{ in_person: boolean }>(
      player,
      'select set_truth_or_dare_in_person($1, $2) as in_person',
      [game, yes],
    )
  )[0].in_person
const answer = async (
  player: string,
  game: string,
  turn: number,
  body: string | null,
  { choice = null, client = randomUUID() }: { choice?: number | null; client?: string } = {},
) =>
  (
    await db.as<{ response_id: string; sent_at: Date }>(
      player,
      'select * from send_truth_or_dare_response($1, $2, $3, $4, $5)',
      [game, turn, client, body, choice],
    )
  )[0]
const withdraw = (player: string, response: string) =>
  db.as(player, 'select withdraw_game_response($1)', [response])
const report = (player: string, response: string, reason = 'harassment') =>
  db.as(player, 'select report_game_response($1, $2)', [response, reason])

/** Two friends playing a game, at level 1, its first turn spun, with `prompt` on screen. */
async function playing(prompt: string, count: number | null = null) {
  const one = await db.addPlayer()
  const two = await db.addPlayer()
  const room = await db.openRoom(one, two)
  await db.closeRoom(one, room)
  const game = await invite(one, two, count)
  await db.as(two, 'select accept_truth_or_dare($1)', [game])
  await db.as(one, 'select * from set_truth_or_dare_level($1, 1)', [game])
  await db.as(two, 'select * from set_truth_or_dare_level($1, 1)', [game])
  await spin(one, game, 1)
  await putPrompt(game, 1, prompt)
  return { one, two, game }
}

/** Puts `prompt` on screen for turn `turn`, as if the wheel had drawn it. */
const putPrompt = (game: string, turn: number, prompt: string) =>
  db.owner(
    `update truth_or_dare_turns
     set prompt_id = $3, chosen_kind = case when segment_id = 'partner_choice' then 'truth' end,
         activity_id = null, status = 'open'
     where game_id = $1 and turn_number = $2`,
    [game, turn, prompt],
  )

/** The topics told since the last call. */
async function toldNow(event: string): Promise<string[]> {
  const sent = await db.owner<{ topic: string }>(
    'select topic from realtime.messages where event = $1 order by topic',
    [event],
  )
  await db.owner('truncate realtime.messages')
  return [...new Set(sent.map(({ topic }) => topic))]
}

// --- The switch and the classification -----------------------------------------------------------

test('answers are off by default, in a database that has just had the migration', async () => {
  const fresh = await createDatabase()
  try {
    const [{ enabled }] = await fresh.owner<{ enabled: boolean }>(
      `select enabled from private.feature_switches where name = 'game_responses'`,
    )
    assert.equal(enabled, false)
    const [{ jobname }] = await fresh.owner<{ jobname: string }>(
      `select jobname from cron.job where jobname = 'delete-old-game-responses'`,
    )
    assert.equal(jobname, 'delete-old-game-responses')
  } finally {
    await fresh.close()
  }
})

test('with the switch off, games are played as before and nothing new is shown', async () => {
  await db.setSwitch('game_responses', false)
  try {
    const { one, two, game } = await playing('truth.laughed_until_you_cried')
    const available = await db.as<{ feature: string; available: boolean }>(
      one,
      'select * from get_feature_availability()',
    )
    assert.deepEqual(
      available.find(({ feature }) => feature === 'game_responses'),
      { feature: 'game_responses', available: false },
    )
    await assert.rejects(answer(one, game, 1, 'Oi'), /game_responses_unavailable/)
    assert.equal((await mode(two, game)).responses_on, false)
    // Done by the player whose turn it is, with nothing written, as before.
    await assert.rejects(resolve(two, game, 1, 'done'), /not_your_turn/)
    assert.equal(await resolve(one, game, 1, 'done'), 'active')
    assert.deepEqual((await turnOf(one, game, 1))?.responses, [])
  } finally {
    await db.setSwitch('game_responses')
  }
})

test('every prompt is classified as in the app, and the card options too', async () => {
  const rows = await db.owner<{
    id: string
    response_type: string
    responders: string
    choice_count: number | null
    reveal_together: boolean
  }>(
    'select id, response_type, responders, choice_count, reveal_together from truth_or_dare_prompts',
  )
  const inDatabase = new Map(rows.map((row) => [row.id, row]))
  assert.equal(ALL_PROMPTS.length, 116)
  assert.equal(rows.length, ALL_PROMPTS.length)
  for (const prompt of ALL_PROMPTS) {
    const expected = responseFor(prompt)
    const row = inDatabase.get(prompt.id)
    assert.ok(row, prompt.id)
    assert.deepEqual(
      {
        type: row.response_type,
        by: row.responders,
        choices: row.choice_count,
        reveal: row.reveal_together,
      },
      {
        type: expected.type,
        by: expected.answeredBy,
        choices: expected.choices?.length ?? null,
        reveal: expected.revealTogether ?? false,
      },
      prompt.id,
    )
  }
  for (const id of Object.keys(RESPONSE_OVERRIDES)) assert.ok(inDatabase.has(id), id)

  const cards = await db.owner<{ id: string; a: boolean; b: boolean }>(
    `select id, option_a_answer as a, option_b_answer as b from seduction_cards where kind = 'standard'`,
  )
  const cardsInDatabase = new Map(cards.map((row) => [row.id, row]))
  assert.equal(cards.length, ALL_STANDARD_CARDS.length)
  for (const card of ALL_STANDARD_CARDS) {
    assert.deepEqual(
      cardsInDatabase.get(card.id),
      {
        id: card.id,
        a: takesWrittenAnswer(card, 'a'),
        b: takesWrittenAnswer(card, 'b'),
      },
      card.id,
    )
  }
  const specials = await db.owner(
    `select id from seduction_cards where kind = 'special' and (option_a_answer or option_b_answer)`,
  )
  assert.deepEqual(specials, [])
})

// --- Answering a round ----------------------------------------------------------------------------

test('the player whose turn it is writes, the other reads it, and either moves on once it’s sent', async () => {
  const { one, two, game } = await playing('truth.laughed_until_you_cried')
  assert.deepEqual(await mode(one, game), {
    responses_on: true,
    in_person: false,
    me_in_person: false,
    partner_in_person: false,
    max_length: 300,
  })

  // Not yet: the answer is missing. The other player can't answer for them.
  await assert.rejects(resolve(one, game, 1, 'done'), /responses_missing/)
  await assert.rejects(answer(two, game, 1, 'Eu respondo'), /not_your_turn/)

  await toldNow('truth_or_dare')
  const sent = await answer(one, game, 1, '  Achei você muito simpática.  ')
  assert.deepEqual(
    await toldNow('truth_or_dare'),
    [`player:${one}`, `player:${two}`].sort(),
    'both apps read the game again',
  )

  const mine = (await turnOf(one, game, 1))?.responses
  assert.equal(mine?.length, 1)
  assert.equal(mine[0].byMe, true)
  assert.equal(mine[0].body, 'Achei você muito simpática.')
  assert.equal(mine[0].deliveredAt, null)

  // The other player reads it: it's delivered, and the sender's app is told.
  const theirs = (await turnOf(two, game, 1))?.responses
  assert.equal(theirs?.[0].byMe, false)
  assert.equal(theirs[0].body, 'Achei você muito simpática.')
  assert.equal(theirs[0].id, sent.response_id)
  assert.ok((await toldNow('truth_or_dare')).includes(`player:${one}`))
  assert.ok((await turnOf(one, game, 1))?.responses[0].deliveredAt)

  // Either player can move on now, and both doing it at once counts once.
  assert.equal(await resolve(two, game, 1, 'done'), 'active')
  assert.equal(await resolve(one, game, 1, 'done'), 'active')
  assert.equal((await turnOf(one, game, 1))?.status, 'done')

  // Nothing can be sent to a round that's over.
  await assert.rejects(answer(one, game, 1, 'Mais uma coisa'), /turn_over/)
})

test('a retry sends the answer once, and a second answer to the same round is refused', async () => {
  const { one, game } = await playing('truth.laughed_until_you_cried')
  const client = randomUUID()
  const first = await answer(one, game, 1, 'Primeira resposta', { client })
  const again = await answer(one, game, 1, 'Primeira resposta', { client })
  assert.equal(again.response_id, first.response_id)
  await assert.rejects(answer(one, game, 1, 'Outra resposta'), /response_already_sent/)
  assert.equal((await turnOf(one, game, 1))?.responses.length, 1)
  const [{ count }] = await db.owner<{ count: number }>(
    'select count(*)::int as count from game_round_responses where truth_or_dare_game_id = $1',
    [game],
  )
  assert.equal(count, 1)
})

test('answers are plain text, at most 300 characters, in any language, never translated', async () => {
  const { one, two, game } = await playing('truth.laughed_until_you_cried', 10)
  await assert.rejects(answer(one, game, 1, ''), /response_empty/)
  await assert.rejects(answer(one, game, 1, ' \n\t '), /response_empty/)
  await assert.rejects(answer(one, game, 1, null), /response_empty/)
  await assert.rejects(answer(one, game, 1, 'a'.repeat(301)), /response_too_long/)
  await assert.rejects(answer(one, game, 1, 'a'.repeat(5000)), /response_too_long/)

  // Characters, not bytes: 300 emoji fit.
  await answer(one, game, 1, '😀'.repeat(300))
  await resolve(two, game, 1, 'done')

  // Invisible and direction-changing characters go; markup stays as typed, to be shown as text.
  await spin(two, game, 2)
  await putPrompt(game, 2, 'truth.laughed_until_you_cried')
  await answer(two, game, 2, 'Olá\u202E\u200B mundo\r\n\r\n\r\n\r\nfim <b>negrito</b>')
  const [shown] = (await turnOf(one, game, 2))?.responses ?? []
  assert.equal(shown.body, 'Olá mundo\n\nfim <b>negrito</b>')
  await resolve(one, game, 2, 'done')

  // Each language as it was written.
  const texts = [
    '¿Qué tal? Me encantó tu sonrisa.',
    'مرحبا، كيف حالك؟',
    '今日はとても楽しかった！',
    'Ça va ?',
  ]
  for (const [index, text] of texts.entries()) {
    const turn = 3 + index
    const player = turn % 2 === 1 ? one : two
    const other = player === one ? two : one
    await spin(player, game, turn)
    await putPrompt(game, turn, 'truth.laughed_until_you_cried')
    await answer(player, game, turn, text)
    assert.equal((await turnOf(other, game, turn))?.responses[0].body, text)
    await resolve(other, game, turn, 'done')
  }
})

test('both answer at once: each answer stays hidden until both have answered', async () => {
  const { one, two, game } = await playing('surprise.countdown_favourite_time_of_day')
  await answer(two, game, 1, 'Seu sorriso')
  const waiting = (await turnOf(one, game, 1))?.responses
  assert.deepEqual(
    waiting?.map(({ byMe, body, hidden }) => ({ byMe, body, hidden })),
    [{ byMe: false, body: null, hidden: true }],
  )
  await assert.rejects(resolve(one, game, 1, 'done'), /responses_missing/)

  await answer(one, game, 1, 'Sua risada')
  const both = (await turnOf(one, game, 1))?.responses
  assert.deepEqual(both?.map(({ body }) => body).sort(), ['Seu sorriso', 'Sua risada'])
  assert.equal(await resolve(two, game, 1, 'done'), 'active')
})

test('both answer, not at the same moment: each answer is shown as soon as it’s sent', async () => {
  for (const prompt of ['special.what_you_have_in_common', 'surprise.compliment_duel']) {
    const { one, two, game } = await playing(prompt)
    await answer(two, game, 1, 'Seu sorriso')
    const shown = (await turnOf(one, game, 1))?.responses
    assert.deepEqual(
      shown?.map(({ byMe, body, hidden }) => ({ byMe, body, hidden })),
      [{ byMe: false, body: 'Seu sorriso', hidden: false }],
      prompt,
    )
    // Both still answer before either can move on.
    await assert.rejects(resolve(one, game, 1, 'done'), /responses_missing/)
    await answer(one, game, 1, 'Sua risada')
    assert.equal(await resolve(two, game, 1, 'done'), 'active')
  }
})

test('a round skipped before both answered shows what was sent, with no penalty', async () => {
  const { one, two, game } = await playing('surprise.one_word_for_the_mood')
  await answer(one, game, 1, 'Leveza')
  assert.equal((await turnOf(two, game, 1))?.responses[0].hidden, true)
  assert.equal(await resolve(two, game, 1, 'skipped'), 'active')
  assert.equal((await turnOf(two, game, 1))?.responses[0].body, 'Leveza')
})

test('a guess the other player answers too is shown at once', async () => {
  const { one, two, game } = await playing('dare.two_truths_one_lie')
  await answer(one, game, 1, '1. Toco piano. 2. Já fui a Lisboa. 3. Odeio café.')
  assert.equal(
    (await turnOf(two, game, 1))?.responses[0].body,
    '1. Toco piano. 2. Já fui a Lisboa. 3. Odeio café.',
  )
  await assert.rejects(resolve(one, game, 1, 'done'), /responses_missing/)
  await answer(two, game, 1, 'A 3!')
  assert.equal(await resolve(one, game, 1, 'done'), 'active')
})

test('a multiple choice takes one of its answers, and a note if the player wants', async () => {
  const { one, two, game } = await playing('truth.perfect_first_kiss_setting')
  await assert.rejects(answer(one, game, 1, null), /invalid_choice/)
  await assert.rejects(answer(one, game, 1, null, { choice: 4 }), /invalid_choice/)
  await assert.rejects(answer(one, game, 1, null, { choice: 0 }), /invalid_choice/)
  await answer(one, game, 1, null, { choice: 2 })
  const [chosen] = (await turnOf(two, game, 1))?.responses ?? []
  assert.deepEqual({ choice: chosen.choice, body: chosen.body }, { choice: 2, body: null })
  await resolve(two, game, 1, 'done')

  await spin(two, game, 2)
  await putPrompt(game, 2, 'truth.kiss_that_says_the_most')
  await answer(two, game, 2, 'Na testa, sempre', { choice: 1 })
  assert.equal((await turnOf(one, game, 2))?.responses[0].body, 'Na testa, sempre')
  // An ordinary prompt takes no choice.
  await resolve(one, game, 2, 'done')
  await spin(one, game, 3)
  await putPrompt(game, 3, 'truth.laughed_until_you_cried')
  await assert.rejects(answer(one, game, 3, 'Oi', { choice: 1 }), /invalid_request/)
})

test('a confirmation, a photo and a couples challenge take nothing written', async () => {
  const { one, two, game } = await playing('dare.tongue_twister_faster')
  await assert.rejects(answer(one, game, 1, 'Feito'), /response_not_needed/)
  await assert.rejects(resolve(two, game, 1, 'done'), /not_your_turn/)
  assert.equal(await resolve(one, game, 1, 'done'), 'active')
  await spin(two, game, 2)
  await putPrompt(game, 2, 'photo.sky_right_now')
  await assert.rejects(answer(two, game, 2, 'O céu está azul'), /response_not_needed/)
})

// --- Together or apart ----------------------------------------------------------------------------

test('prompts for in person only come up only when both say they’re together', async () => {
  const { one, two, game } = await playing('truth.laughed_until_you_cried')
  const draw = async () =>
    (
      await db.owner<{ prompt: string | null }>(
        `select private.draw_truth_or_dare_prompt(g, 'dare', 4::smallint) as prompt
         from truth_or_dare_games g where g.id = $1`,
        [game],
      )
    )[0].prompt
  await db.owner(
    `update truth_or_dare_prompts set is_active = (id = 'dare.signature_dance_move') where kind = 'dare'`,
  )
  try {
    assert.equal(await draw(), null, 'at a distance')
    assert.equal(await together(one, game, true), false, 'one isn’t enough')
    assert.equal(await draw(), null)
    assert.equal(await together(two, game, true), true)
    assert.equal(await draw(), 'dare.signature_dance_move')
    assert.deepEqual(await mode(one, game), {
      responses_on: true,
      in_person: true,
      me_in_person: true,
      partner_in_person: true,
      max_length: 300,
    })
    // Together, the game is played as before: aloud, done by the player whose turn it is.
    await assert.rejects(answer(one, game, 1, 'Oi'), /response_not_needed/)
    await assert.rejects(resolve(two, game, 1, 'done'), /not_your_turn/)
  } finally {
    await db.owner(`update truth_or_dare_prompts set is_active = true where kind = 'dare'`)
  }
})

test('saying they’re apart skips a prompt for in person only on screen, with no penalty', async () => {
  const { one, two, game } = await playing('truth.laughed_until_you_cried')
  await together(one, game, true)
  await together(two, game, true)
  await putPrompt(game, 1, 'dare.signature_dance_move')
  assert.equal(await together(two, game, false), false)
  const [turn] = await turns(one, game)
  assert.equal(turn.status, 'skipped')
  const [row] = await db.owner<{ turn_number: number }>(
    'select turn_number from truth_or_dare_games where id = $1',
    [game],
  )
  assert.equal(row.turn_number, 2)
  // One saying "apart" clears what both said: neither screen still reads "you said together".
  assert.deepEqual(await mode(one, game), {
    responses_on: true,
    in_person: false,
    me_in_person: false,
    partner_in_person: false,
    max_length: 300,
  })
  // Saying "together" needs the switch; saying "apart" never does.
  await db.setSwitch('game_responses', false)
  try {
    await assert.rejects(together(one, game, true), /game_responses_unavailable/)
    assert.equal(await together(one, game, false), false)
  } finally {
    await db.setSwitch('game_responses')
  }
})

// --- Who can see and change what ------------------------------------------------------------------

test('only the two players can answer or read, only through the functions', async () => {
  const { one, two, game } = await playing('truth.laughed_until_you_cried')
  const stranger = await db.addPlayer()
  const sent = await answer(one, game, 1, 'Só para você')
  await assert.rejects(answer(stranger, game, 1, 'Eu também'), /truth_or_dare_not_found/)
  await assert.rejects(turns(stranger, game), /truth_or_dare_not_found/)
  await assert.rejects(mode(stranger, game), /truth_or_dare_not_found/)
  await assert.rejects(withdraw(stranger, sent.response_id), /response_not_found/)
  await assert.rejects(report(stranger, sent.response_id), /response_not_found/)
  await assert.rejects(
    db.as(null, 'select * from send_truth_or_dare_response($1, 1, $2, $3)', [
      game,
      randomUUID(),
      'Oi',
    ]),
    DENIED,
  )
  // Neither player can read or change the table directly.
  for (const player of [one, two]) {
    await assert.rejects(db.as(player, 'select * from game_round_responses'), DENIED)
    await assert.rejects(
      db.as(player, `update game_round_responses set body = 'x' where id = $1`, [sent.response_id]),
      DENIED,
    )
    await assert.rejects(db.as(player, 'select * from private.game_response_settings'), DENIED)
  }
  await assert.rejects(db.as(null, 'select * from get_truth_or_dare_turns($1)', [game]), DENIED)
  // The secret key can read them, for moderators.
  assert.equal(
    (await db.asService('select id from game_round_responses where id = $1', [sent.response_id]))
      .length,
    1,
  )
})

test('nothing can be sent once the game has ended, or to a turn that isn’t on screen', async () => {
  const { one, two, game } = await playing('truth.laughed_until_you_cried')
  await assert.rejects(answer(one, game, 2, 'Cedo demais'), /turn_over/)
  await db.as(two, 'select close_truth_or_dare($1)', [game])
  await assert.rejects(answer(one, game, 1, 'Tarde demais'), /truth_or_dare_closed/)
})

test('a suspended player can neither answer nor read', async () => {
  const { one, two, game } = await playing('truth.laughed_until_you_cried')
  await answer(one, game, 1, 'Antes')
  await db.asService(
    `insert into moderation_actions (user_id, action, reason, created_by)
     values ($1, 'suspend', 'test', 'moderator')`,
    [one],
  )
  await assert.rejects(answer(one, game, 1, 'Depois'), /account_restricted/)
  await assert.rejects(turns(one, game), /account_restricted/)
  // What keeps them safe is still allowed: saying they're apart, and taking their answer back.
  assert.equal(await together(one, game, false), false)
  const [own] = await db.owner<{ id: string }>(
    'select id from game_round_responses where truth_or_dare_game_id = $1 and author_id = $2',
    [game, one],
  )
  await db.as(one, 'select withdraw_game_response($1)', [own.id])
  // The other player's game has ended, so the answer can't be read either.
  await assert.rejects(turns(two, game), /truth_or_dare_not_found/)
})

test('a block deletes every answer between the two, unless one has reported the other', async () => {
  const first = await playing('truth.laughed_until_you_cried')
  await answer(first.one, first.game, 1, 'Vai sumir')
  await db.as(first.two, 'select block_player($1)', [first.one])
  const left = await db.owner(
    'select id from game_round_responses where truth_or_dare_game_id = $1',
    [first.game],
  )
  assert.deepEqual(left, [])

  const second = await playing('truth.laughed_until_you_cried')
  const sent = await answer(second.one, second.game, 1, 'Mensagem ofensiva')
  await report(second.two, sent.response_id)
  await db.as(second.two, 'select block_player($1)', [second.one])
  const kept = await db.owner<{ body: string }>(
    'select body from game_round_responses where id = $1',
    [sent.response_id],
  )
  assert.deepEqual(kept, [{ body: 'Mensagem ofensiva' }])
})

test('a deleted account takes every answer to or from it with it', async () => {
  const { one, two, game } = await playing('special.what_you_have_in_common')
  await answer(one, game, 1, 'Do primeiro jogador')
  await answer(two, game, 1, 'Do segundo jogador')
  const other = await playing('truth.laughed_until_you_cried')
  await answer(other.one, other.game, 1, 'De outro jogo')

  await db.owner('delete from auth.users where id = $1', [two])

  const left = await db.owner(
    'select id from game_round_responses where author_id = $1 or recipient_id = $1',
    [two],
  )
  assert.deepEqual(left, [])
  const untouched = await db.owner<{ body: string }>(
    'select body from game_round_responses where truth_or_dare_game_id = $1',
    [other.game],
  )
  assert.deepEqual(untouched, [{ body: 'De outro jogo' }])
})

test('the player who received an answer can report it: it’s hidden from them, and the author isn’t told', async () => {
  const { one, two, game } = await playing('truth.laughed_until_you_cried')
  const sent = await answer(one, game, 1, 'Algo desagradável')
  await assert.rejects(report(one, sent.response_id), /response_not_found/)
  await assert.rejects(report(two, sent.response_id, 'not_a_reason'), /invalid_report/)
  const before = await db.owner<{ updated_at: Date }>(
    'select updated_at from truth_or_dare_games where id = $1',
    [game],
  )
  await report(two, sent.response_id)
  // Again is fine: it joins the open report.
  await report(two, sent.response_id)
  // The game changes, so the apps read the round again and the reporter's stops showing it.
  const after = await db.owner<{ updated_at: Date }>(
    'select updated_at from truth_or_dare_games where id = $1',
    [game],
  )
  assert.ok(after[0].updated_at > before[0].updated_at, 'the game is marked changed')

  const [theirs] = (await turnOf(two, game, 1))?.responses ?? []
  assert.deepEqual(
    { body: theirs.body, reported: theirs.reported, hidden: theirs.hidden },
    { body: null, reported: true, hidden: false },
  )
  const [mine] = (await turnOf(one, game, 1))?.responses ?? []
  assert.deepEqual(
    { body: mine.body, reported: mine.reported },
    { body: 'Algo desagradável', reported: false },
  )

  const [row] = await db.owner<{
    context: string
    reason: string
    reporter_id: string
    linked: boolean
  }>(
    `select r.context, r.reason, r.reporter_id, a.report_id = r.id as linked
     from game_round_responses a join player_reports r on r.id = a.report_id
     where a.id = $1`,
    [sent.response_id],
  )
  assert.deepEqual(row, {
    context: 'response',
    reason: 'harassment',
    reporter_id: two,
    linked: true,
  })
})

test('the author can take an answer back: hidden from both, its text gone, and they can answer again', async () => {
  const { one, two, game } = await playing('truth.laughed_until_you_cried')
  const sent = await answer(one, game, 1, 'Escrevi errado')
  await assert.rejects(withdraw(two, sent.response_id), /response_not_found/)
  await withdraw(one, sent.response_id)
  assert.deepEqual((await turnOf(one, game, 1))?.responses, [])
  assert.deepEqual((await turnOf(two, game, 1))?.responses, [])
  const [row] = await db.owner<{ body: string | null; withdrawn: boolean }>(
    'select body, withdrawn_at is not null as withdrawn from game_round_responses where id = $1',
    [sent.response_id],
  )
  assert.deepEqual(row, { body: null, withdrawn: true })
  await assert.rejects(resolve(one, game, 1, 'done'), /responses_missing/)
  await answer(one, game, 1, 'Agora sim')
  assert.equal((await turnOf(two, game, 1))?.responses[0].body, 'Agora sim')

  // Under report, the text is kept for moderators, still hidden from both.
  const second = await playing('truth.laughed_until_you_cried')
  const reported = await answer(second.one, second.game, 1, 'Guardada para moderação')
  await report(second.two, reported.response_id)
  await withdraw(second.one, reported.response_id)
  const [kept] = await db.owner<{ body: string | null }>(
    'select body from game_round_responses where id = $1',
    [reported.response_id],
  )
  assert.equal(kept.body, 'Guardada para moderação')
  assert.deepEqual((await turnOf(second.one, second.game, 1))?.responses, [])
})

test('each player can send a limited number of answers a day', async () => {
  await db.owner('update private.game_response_settings set responses_per_day = 10')
  try {
    const { one, two, game } = await playing('truth.laughed_until_you_cried', 40)
    await db.owner(
      `insert into game_round_responses (game_kind, truth_or_dare_game_id, turn_number, author_id,
         recipient_id, prompt_id, body, client_id)
       select 'truth_or_dare', $1, 30 + n, $2, $3, 'truth.laughed_until_you_cried', 'antes', gen_random_uuid()
       from generate_series(1, 10) as n`,
      [game, one, two],
    )
    await assert.rejects(answer(one, game, 1, 'Mais uma'), /too_many_responses/)
  } finally {
    await db.owner('update private.game_response_settings set responses_per_day = 300')
  }
})

test('answers are deleted a week after their game ends, unless under report', async () => {
  const kept = await playing('truth.laughed_until_you_cried')
  const gone = await playing('truth.laughed_until_you_cried')
  const reported = await answer(kept.one, kept.game, 1, 'Denunciada')
  await answer(gone.one, gone.game, 1, 'Apagada')
  await report(kept.two, reported.response_id)
  for (const { two, game } of [kept, gone])
    await db.as(two, 'select close_truth_or_dare($1)', [game])
  await db.owner(
    `update truth_or_dare_games set closed_at = now() - interval '8 days' where id = any ($1)`,
    [[kept.game, gone.game]],
  )
  await db.owner('select private.delete_old_game_responses()')
  const left = await db.owner<{ body: string }>(
    'select body from game_round_responses where truth_or_dare_game_id = any ($1)',
    [[kept.game, gone.game]],
  )
  assert.deepEqual(left, [{ body: 'Denunciada' }])
})

// --- Cartas da Sedução ----------------------------------------------------------------------------

interface CardAnswerTurn {
  cardId: string
  option: string | null
  actor: string
  responses: Answer[]
}
interface CardGame {
  id: string
  currentPlayerId: string | null
  completedTurns: number
  playerOneScore: number
  playerTwoScore: number
  turn: CardAnswerTurn | null
  lastTurn: { turnNumber: number; outcome: string; responses: Answer[] } | null
  responsesOn: boolean
  responseLimit: number
}

const readCards = async (player: string, room: string) =>
  (await db.as<{ game: CardGame }>(player, 'select get_card_game($1) as game', [room]))[0].game
const answerCard = async (
  player: string,
  session: string,
  turn: number,
  body: string,
  client = randomUUID(),
) =>
  (
    await db.as<{ response_id: string }>(
      player,
      'select * from send_card_game_response($1, $2, $3, $4)',
      [session, turn, body, client],
    )
  )[0]

/** Two players in a room playing Cartas da Sedução, with these cards on top of the deck. */
async function cards(top: string[]) {
  const one = await db.addPlayer()
  const two = await db.addPlayer()
  const room = await db.openRoom(one, two)
  for (const player of [one, two]) {
    await db.as(player, 'select set_card_game_ready($1, $2, $3, $4, $5)', [
      room,
      'seduction',
      true,
      2,
      false,
    ])
  }
  const game = await readCards(one, room)
  await db.owner(
    'delete from private.seduction_card_decks where session_id = $1 and card_id = any ($2)',
    [game.id, top],
  )
  for (const [index, card] of top.entries()) {
    await db.owner(
      `insert into private.seduction_card_decks (session_id, position, card_id) values ($1, $2, $3)`,
      [game.id, -100 + index, card],
    )
  }
  return { one, two, room, session: game.id, first: game.currentPlayerId as string }
}

test('in Cartas da Sedução, whoever does a card that asks something can answer, and the points are as before', async () => {
  const { one, two, room, session, first } = await cards(['romance.first_impression', 'flirt.wink'])
  const other = first === one ? two : one
  await db.as(first, 'select draw_seduction_card($1, 1)', [session])
  await assert.rejects(answerCard(first, session, 1, 'Cedo'), /option_not_chosen/)
  await db.as(first, 'select choose_card_option($1, 1, $2)', [session, 'a'])
  await assert.rejects(answerCard(other, session, 1, 'Não é a minha vez'), /not_your_turn/)
  await assert.rejects(answerCard(first, session, 2, 'Outra rodada'), /turn_over/)

  await toldNow('changed')
  const client = randomUUID()
  const sent = await answerCard(first, session, 1, 'Você pareceu tímido e gentil.', client)
  assert.equal(
    (await answerCard(first, session, 1, 'Você pareceu tímido e gentil.', client)).response_id,
    sent.response_id,
  )
  await assert.rejects(answerCard(first, session, 1, 'De novo'), /response_already_sent/)
  assert.deepEqual(await toldNow('changed'), [`room:${room}`])

  const seen = await readCards(other, room)
  assert.equal(seen.responsesOn, true)
  assert.equal(seen.responseLimit, 300)
  assert.deepEqual(
    seen.turn?.responses.map(({ byMe, body }) => ({ byMe, body })),
    [{ byMe: false, body: 'Você pareceu tímido e gentil.' }],
  )
  // Delivered, and the room is told.
  assert.deepEqual(await toldNow('changed'), [`room:${room}`])
  assert.ok((await readCards(first, room)).turn?.responses[0].deliveredAt)

  // Done once, with the option's points, as before.
  await db.as(first, `select resolve_card_turn($1, 1, 'done')`, [session])
  await assert.rejects(
    db.as(first, `select resolve_card_turn($1, 1, 'done')`, [session]),
    /turn_over/,
  )
  const after = await readCards(first, room)
  assert.equal(after.completedTurns, 1)
  assert.equal(after.playerOneScore + after.playerTwoScore, 1)
  assert.equal(after.lastTurn?.responses[0].body, 'Você pareceu tímido e gentil.')
  const history = await db.as<{ turn_number: number; responses: Answer[] }>(
    first,
    'select * from get_card_game_turns($1)',
    [session],
  )
  assert.equal(history[0].responses[0].body, 'Você pareceu tímido e gentil.')

  // A card that asks nothing to say takes no answer; skipping it costs nothing.
  await db.as(other, 'select draw_seduction_card($1, 2)', [session])
  await db.as(other, 'select choose_card_option($1, 2, $2)', [session, 'a'])
  await assert.rejects(answerCard(other, session, 2, 'Pisquei'), /response_not_needed/)
  await db.as(first, `select resolve_card_turn($1, 2, 'skipped')`, [session])
  const skipped = await readCards(first, room)
  assert.equal(skipped.playerOneScore + skipped.playerTwoScore, 1)
})

test('card answers need the switch, and only the two players can send them', async () => {
  const { one, two, room, session, first } = await cards(['romance.first_impression'])
  const stranger = await db.addPlayer()
  await db.as(first, 'select draw_seduction_card($1, 1)', [session])
  await db.as(first, 'select choose_card_option($1, 1, $2)', [session, 'b'])
  await assert.rejects(answerCard(stranger, session, 1, 'Oi'), /game_not_found/)
  await db.setSwitch('game_responses', false)
  try {
    await assert.rejects(answerCard(first, session, 1, 'Oi'), /game_responses_unavailable/)
    const game = await readCards(one, room)
    assert.equal(game.responsesOn, false)
    assert.deepEqual(game.turn?.responses, [])
  } finally {
    await db.setSwitch('game_responses')
  }
  const sent = await answerCard(first, session, 1, 'Pode ser')
  const other = first === one ? two : one
  await report(other, sent.response_id)
  const [theirs] = (await readCards(other, room)).turn?.responses ?? []
  assert.deepEqual({ body: theirs.body, reported: theirs.reported }, { body: null, reported: true })
})
