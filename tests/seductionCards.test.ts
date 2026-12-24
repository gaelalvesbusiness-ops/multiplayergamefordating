// Cartas da Sedução: the card game's second deck (add_seduction_cards.sql). The database deals,
// agrees the level, keeps the turns and the points, whatever the app asks; the classic deck plays
// as it always has.
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createDatabase } from './database.ts'

const db = await createDatabase()
after(() => db.close())
before(async () => {
  await db.openDiscovery()
  await db.setSwitch('seduction_cards')
  await db.setSwitch('adult_area')
})

const DENIED = /permission denied/

interface Turn {
  cardId: string
  specialId: string | null
  chooserId: string
  actor: 'current' | 'partner' | 'both'
  multiplier: number
  option: 'a' | 'b' | null
}

interface CardGame {
  id: string
  status: string
  deck: string
  playerOneId: string
  playerTwoId: string
  playerOneReady: boolean
  playerTwoReady: boolean
  currentPlayerId: string | null
  completedTurns: number
  deckSize: number | null
  card: { id: string; category: string; text: string } | null
  level: number | null
  myLevel: number | null
  partnerChoseLevel: boolean
  maxLevel: number
  couplesCards: boolean
  playerOneScore: number
  playerTwoScore: number
  cardsLeft: number | null
  turn: Turn | null
  lastTurn: {
    turnNumber: number
    cardId: string
    outcome: string
    option: string | null
    playerOnePoints: number
    playerTwoPoints: number
  } | null
  photos: unknown
}

interface HistoryTurn {
  turn_number: number
  player_id: string
  card_id: string
  special_id: string | null
  chooser_id: string
  actor: string
  multiplier: number
  option: string | null
  outcome: string
  player_one_points: number
  player_two_points: number
}

// --- Calls, as the app makes them --------------------------------------------------------------

const ready = (
  player: string,
  room: string,
  {
    deck = 'seduction',
    level = 2,
    isReady = true,
    web = false,
  }: { deck?: string; level?: number | null; isReady?: boolean; web?: boolean } = {},
) =>
  db.as(player, 'select set_card_game_ready($1, $2, $3, $4, $5)', [room, deck, isReady, level, web])
const read = async (player: string, room: string) =>
  (await db.as<{ game: CardGame | null }>(player, 'select get_card_game($1) as game', [room]))[0]
    .game
const draw = (player: string, session: string, turn: number) =>
  db.as(player, 'select draw_seduction_card($1, $2)', [session, turn])
const choose = async (player: string, session: string, turn: number, option: string) =>
  (
    await db.as<{ option: string | null }>(
      player,
      'select choose_card_option($1, $2, $3) as option',
      [session, turn, option],
    )
  )[0].option
const resolve = (player: string, session: string, turn: number, outcome: string) =>
  db.as(player, 'select resolve_card_turn($1, $2, $3)', [session, turn, outcome])
const lower = async (player: string, session: string, level: number) =>
  (
    await db.as<{ level: number }>(player, 'select lower_card_game_level($1, $2) as level', [
      session,
      level,
    ])
  )[0].level
const history = (player: string, session: string) =>
  db.as<HistoryTurn>(player, 'select * from get_card_game_turns($1)', [session])

// --- The database's side -----------------------------------------------------------------------

const cardOf = async (id: string) =>
  (
    await db.owner<{ a: number; b: number; category: string; classification: string }>(
      `select option_a_level as a, option_b_level as b, category, classification
       from seduction_cards where id = $1`,
      [id],
    )
  )[0]
const deckOf = (session: string) =>
  db.owner<{ position: number; card_id: string; special_id: string | null }>(
    'select position, card_id, special_id from private.seduction_card_decks where session_id = $1 order by position',
    [session],
  )
/** Puts these cards at the top of the deck, in order, each after its special card if it has one. */
async function stack(session: string, cards: { card: string; special?: string }[]) {
  await db.owner(
    'delete from private.seduction_card_decks where session_id = $1 and card_id = any ($2)',
    [session, cards.map(({ card }) => card)],
  )
  for (const [index, { card, special }] of cards.entries()) {
    await db.owner(
      `insert into private.seduction_card_decks (session_id, position, card_id, special_id)
       values ($1, $2, $3, $4)`,
      [session, -100 + index, card, special ? `special.${special}` : null],
    )
  }
}
const settings = (turns: number, specials: number) =>
  db.owner('update private.seduction_card_settings set turn_count = $1, special_count = $2', [
    turns,
    specials,
  ])

/** The topics told about games since the last call. */
async function toldNow(): Promise<string[]> {
  const sent = await db.owner<{ topic: string }>(
    `select topic from realtime.messages where event = 'changed' order by topic`,
  )
  await db.owner('truncate realtime.messages')
  return [...new Set(sent.map(({ topic }) => topic))]
}

// --- Players -----------------------------------------------------------------------------------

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

/** Two players in a room, both ready for Cartas da Sedução at `levels`: the game has started. */
async function playing(
  levels: [number, number] = [2, 2],
  make: () => Promise<string> = () => db.addPlayer(),
) {
  const one = await make()
  const two = await make()
  const room = await db.openRoom(one, two)
  await ready(one, room, { level: levels[0] })
  await ready(two, room, { level: levels[1] })
  const game = await read(one, room)
  assert.ok(game)
  return { one, two, room, session: game.id }
}

/** Plays the turn on screen through: its player draws, chooses `option`, and says it's done. */
async function playTurn(
  players: { one: string; two: string; room: string; session: string },
  option = 'a',
) {
  const game = await read(players.one, players.room)
  assert.ok(game?.currentPlayerId)
  const turn = game.completedTurns + 1
  await draw(game.currentPlayerId, players.session, turn)
  const drawn = (await read(players.one, players.room))?.turn
  assert.ok(drawn)
  if (!drawn.option) await choose(drawn.chooserId, players.session, turn, option)
  const doer =
    drawn.actor === 'partner'
      ? game.currentPlayerId === players.one
        ? players.two
        : players.one
      : game.currentPlayerId
  await resolve(doer, players.session, turn, 'done')
  return drawn
}

// --- Tests -------------------------------------------------------------------------------------

test('Cartas da Sedução is off unless its switch is on, and the classic deck needs no switch', async () => {
  const one = await db.addPlayer()
  const two = await db.addPlayer()
  const room = await db.openRoom(one, two)
  const available = async () =>
    (
      await db.as<{ feature: string; available: boolean }>(
        one,
        'select * from get_feature_availability()',
      )
    ).find(({ feature }) => feature === 'seduction_cards')?.available

  await db.setSwitch('seduction_cards', false)
  try {
    assert.equal(await available(), false)
    await assert.rejects(ready(one, room), /seduction_cards_unavailable/)
    await ready(one, room, { deck: 'classic', level: null })
    await ready(two, room, { deck: 'classic', level: null })
    assert.equal((await read(one, room))?.status, 'active')
    assert.equal((await read(one, room))?.deck, 'classic')
  } finally {
    await db.setSwitch('seduction_cards')
  }
  assert.equal(await available(), true)
  const [{ enabled }] = await db.owner<{ enabled: boolean }>(
    `select enabled from private.feature_switches where name = 'seduction_cards'`,
  )
  assert.equal(enabled, true)
})

test('switched off during a game, its cards can’t be drawn, chosen or resolved, but it can still be lowered and ended', async () => {
  const { one, two, room, session } = await playing([2, 2])
  await stack(session, [{ card: 'flirt.wink' }])
  await draw(one, session, 1)
  assert.equal((await read(two, room))?.turn?.cardId, 'flirt.wink')

  await db.setSwitch('seduction_cards', false)
  try {
    await assert.rejects(draw(one, session, 2), /seduction_cards_unavailable/)
    await assert.rejects(choose(one, session, 1, 'a'), /seduction_cards_unavailable/)
    await assert.rejects(resolve(one, session, 1, 'skipped'), /seduction_cards_unavailable/)
    await assert.rejects(resolve(two, session, 1, 'skipped'), /seduction_cards_unavailable/)
    // Before anything about the game is looked up, as with every switch.
    await assert.rejects(
      draw(one, '00000000-0000-4000-8000-000000000000', 1),
      /seduction_cards_unavailable/,
    )
    assert.equal((await read(one, room))?.turn?.option ?? null, null)

    // Reading, lowering and ending never wait for the switch.
    assert.equal(await lower(two, session, 1), 1)
    assert.equal((await read(two, room))?.level, 1)
    await db.as(one, 'select finish_game($1)', [session])
    assert.notEqual((await read(two, room))?.status, 'active')
  } finally {
    await db.setSwitch('seduction_cards')
  }
})

test('the switch is off by default, in a database that has just had the migration', async () => {
  const fresh = await createDatabase()
  try {
    const [{ enabled }] = await fresh.owner<{ enabled: boolean }>(
      `select enabled from private.feature_switches where name = 'seduction_cards'`,
    )
    assert.equal(enabled, false)
  } finally {
    await fresh.close()
  }
})

test('the game starts at the lower of the two choices, and neither learns the other’s', async () => {
  await settings(16, 3)
  const { one, two, room, session } = await playing([2, 1])
  const mine = await read(one, room)
  const theirs = await read(two, room)
  assert.ok(mine && theirs)
  assert.equal(mine.status, 'active')
  assert.equal(mine.level, 1)
  assert.equal(mine.myLevel, 2)
  assert.equal(theirs.myLevel, 1)
  assert.equal(mine.partnerChoseLevel, true)
  // Nothing in what either reads says the other's level.
  assert.ok(!JSON.stringify(theirs).includes('"playerOneLevel"'))
  assert.equal(mine.currentPlayerId, one, 'the player who invited goes first')

  // Dealt within the level: only Leve cards, never a couples card, and none twice.
  const deck = await deckOf(session)
  assert.equal(deck.length, mine.deckSize)
  assert.equal(mine.cardsLeft, deck.length)
  assert.equal(new Set(deck.map(({ card_id }) => card_id)).size, deck.length)
  for (const { card_id } of deck) {
    const card = await cardOf(card_id)
    assert.equal(Math.max(card.a, card.b), 1, card_id)
    assert.notEqual(card.category, 'couples')
  }
  // There are 11 Leve cards, fewer than the 16 a game deals, so all of them.
  assert.equal(deck.length, 11)
  // The special cards come before a card, never before the first.
  const specials = deck.filter(({ special_id }) => special_id)
  assert.equal(specials.length, 3)
  assert.ok(specials.every(({ position }) => position > 1))
})

test('a player who can’t enter the 18+ area can’t choose Provocante, and two who can play it', async () => {
  const plain = await playing([2, 2])
  assert.equal((await read(plain.one, plain.room))?.maxLevel, 2)
  const room = await db.openRoom(plain.one, await db.addPlayer())
  await assert.rejects(ready(plain.one, room, { level: 3 }), /level_unavailable/)

  const adults = await playing([3, 3], areaMember)
  const game = await read(adults.one, adults.room)
  assert.equal(game?.level, 3)
  assert.equal(game?.maxLevel, 3)
  const levels = await Promise.all(
    (await deckOf(adults.session)).map(({ card_id }) => cardOf(card_id)),
  )
  assert.ok(levels.some((card) => card.classification === 'restricted'))

  // One who can, with one who can't: never above 2, whatever the first chose.
  const adult = await areaMember()
  const other = await db.addMember()
  const mixed = await db.openRoom(adult, other)
  await ready(adult, mixed, { level: 3 })
  await ready(other, mixed, { level: 2 })
  assert.equal((await read(adult, mixed))?.level, 2)
})

test('choosing another deck makes the other player ready again only if they agree, and old apps mean the classic one', async () => {
  const one = await db.addPlayer()
  const two = await db.addPlayer()
  const room = await db.openRoom(one, two)
  await ready(one, room, { level: 2 })
  await ready(two, room, { deck: 'classic', level: null })
  let game = await read(one, room)
  assert.equal(game?.status, 'waiting')
  assert.equal(game?.deck, 'classic')
  assert.equal(game?.playerOneReady, false, 'player one agreed to the other deck, not this one')
  assert.equal(game?.playerTwoReady, true)

  await ready(one, room, { level: 1 })
  game = await read(one, room)
  assert.equal(game?.deck, 'seduction')
  assert.equal(game?.playerTwoReady, false)

  // An app from before Cartas da Sedução: its set_ready() is the classic deck.
  await db.ready(two, room)
  game = await read(one, room)
  assert.equal(game?.deck, 'classic')
  assert.equal(game?.playerOneReady, false)
  assert.equal(game?.myLevel, null)
  await db.ready(one, room)
  assert.equal((await read(one, room))?.status, 'active')
})

test('a whole game: both see the same card and choice, points only once done, and it completes when the deck runs out', async () => {
  await settings(6, 0)
  try {
    const players = await playing([2, 2])
    const { one, two, room, session } = players
    await db.owner('truncate realtime.messages')

    // Turn 1, player one's.
    await assert.rejects(draw(two, session, 1), /not_your_turn/)
    await draw(one, session, 1)
    assert.deepEqual(await toldNow(), [`room:${room}`])
    const mine = await read(one, room)
    const theirs = await read(two, room)
    assert.deepEqual(mine?.turn, theirs?.turn)
    assert.equal(mine?.cardsLeft, 5)
    const card = await cardOf(mine?.turn?.cardId ?? '')

    await assert.rejects(resolve(one, session, 1, 'done'), /option_not_chosen/)
    await assert.rejects(choose(two, session, 1, 'b'), /not_your_choice/)
    assert.equal(await choose(one, session, 1, 'b'), 'b')
    assert.equal((await read(two, room))?.turn?.option, 'b', 'the other player sees it at once')
    assert.equal(await choose(one, session, 1, 'b'), 'b', 'a second tap changes nothing')
    await assert.rejects(choose(one, session, 1, 'a'), /option_already_chosen/)
    await assert.rejects(resolve(two, session, 1, 'done'), /not_your_turn/)
    await resolve(one, session, 1, 'done')
    await assert.rejects(resolve(one, session, 1, 'done'), /turn_over/, 'counted once')

    let game = await read(two, room)
    assert.equal(game?.playerOneScore, card.b)
    assert.equal(game?.playerTwoScore, 0)
    assert.equal(game?.currentPlayerId, two)
    assert.equal(game?.lastTurn?.outcome, 'done')
    assert.equal(game?.lastTurn?.option, 'b')

    // Turn 2: skipped by the other player, which gives nothing and counts against nobody.
    await draw(two, session, 2)
    await resolve(one, session, 2, 'skipped')
    game = await read(two, room)
    assert.equal(game?.playerTwoScore, 0)
    assert.equal(game?.currentPlayerId, one)

    for (let turn = 3; turn <= 6; turn++) await playTurn(players)
    game = await read(one, room)
    assert.equal(game?.status, 'completed')
    assert.equal(game?.cardsLeft, 0)
    assert.equal(game?.currentPlayerId, null)
    assert.equal(game?.turn, null)

    const turns = await history(two, session)
    assert.deepEqual(
      turns.map((turn) => turn.turn_number),
      [1, 2, 3, 4, 5, 6],
    )
    assert.equal(new Set(turns.map((turn) => turn.card_id)).size, 6, 'no card twice')
    assert.equal(turns[1]?.outcome, 'skipped')
    assert.equal(
      turns.reduce((sum, turn) => sum + turn.player_one_points, 0),
      game?.playerOneScore,
    )
    assert.equal(
      turns.reduce((sum, turn) => sum + turn.player_two_points, 0),
      game?.playerTwoScore,
    )
    await assert.rejects(draw(one, session, 7), /game_not_active/)
  } finally {
    await settings(16, 3)
  }
})

test('both devices at once, or a repeated request, act once', async () => {
  const { one, two, room, session } = await playing([2, 2])
  await Promise.allSettled([draw(one, session, 1), draw(one, session, 1)])
  assert.equal((await read(one, room))?.completedTurns, 0)
  await assert.rejects(draw(one, session, 1), /card_already_drawn/)
  await choose(one, session, 1, 'a')
  const results = await Promise.allSettled([
    resolve(one, session, 1, 'done'),
    resolve(two, session, 1, 'skipped'),
    resolve(one, session, 1, 'done'),
  ])
  assert.equal(results.filter(({ status }) => status === 'fulfilled').length, 1)
  assert.equal((await history(one, session)).length, 1)
  // An old turn's number never acts on a later one.
  await assert.rejects(choose(two, session, 1, 'a'), /turn_over/)
})

test('the special cards: who chooses, who does it, and what it’s worth', async () => {
  const { one, two, room, session } = await playing([2, 2])
  await stack(session, [
    { card: 'flirt.wink', special: 'swap_turn' },
    { card: 'flirt.charming_voice', special: 'partner_choice' },
    { card: 'flirt.unforgettable_compliment', special: 'wild_card' },
    { card: 'flirt.hold_the_gaze', special: 'pair_challenge' },
    { card: 'flirt.first_move', special: 'surprise_question' },
  ])
  // flirt.wink, flirt.charming_voice, flirt.unforgettable_compliment, flirt.hold_the_gaze and
  // flirt.first_move are each 1 for A and 2 for B.

  // Troca de vez: player two chooses, does it, and gets the points.
  await draw(one, session, 1)
  let turn = (await read(one, room))?.turn
  assert.deepEqual(
    [turn?.specialId, turn?.chooserId, turn?.actor],
    ['special.swap_turn', two, 'partner'],
  )
  await assert.rejects(choose(one, session, 1, 'b'), /not_your_choice/)
  await choose(two, session, 1, 'b')
  await assert.rejects(resolve(one, session, 1, 'done'), /not_your_turn/)
  await resolve(two, session, 1, 'done')
  let game = await read(one, room)
  assert.deepEqual([game?.playerOneScore, game?.playerTwoScore], [0, 2])
  assert.equal(game?.currentPlayerId, two, 'then it’s the other player’s turn, as always')

  // Escolha do parceiro: player one chooses what player two does.
  await draw(two, session, 2)
  turn = (await read(two, room))?.turn
  assert.deepEqual([turn?.chooserId, turn?.actor], [one, 'current'])
  await choose(one, session, 2, 'a')
  await resolve(two, session, 2, 'done')
  game = await read(one, room)
  assert.deepEqual([game?.playerOneScore, game?.playerTwoScore], [0, 3])

  // Carta coringa: double.
  await draw(one, session, 3)
  assert.equal((await read(one, room))?.turn?.multiplier, 2)
  await choose(one, session, 3, 'b')
  await resolve(one, session, 3, 'done')
  game = await read(one, room)
  assert.deepEqual([game?.playerOneScore, game?.playerTwoScore], [4, 3])

  // Desafio em dupla: both do it, either says so, and both get the points.
  await draw(two, session, 4)
  assert.equal((await read(two, room))?.turn?.actor, 'both')
  await choose(two, session, 4, 'b')
  await resolve(one, session, 4, 'done')
  game = await read(one, room)
  assert.deepEqual([game?.playerOneScore, game?.playerTwoScore], [6, 5])

  // Pergunta surpresa: the server picks.
  await draw(one, session, 5)
  turn = (await read(one, room))?.turn
  assert.ok(turn?.option === 'a' || turn?.option === 'b')
  await assert.rejects(
    choose(one, session, 5, turn.option === 'a' ? 'b' : 'a'),
    /option_already_chosen/,
  )
  await resolve(one, session, 5, 'done')
  const turns = await history(one, session)
  assert.deepEqual(
    turns.map((row) => row.special_id),
    [
      'special.swap_turn',
      'special.partner_choice',
      'special.wild_card',
      'special.pair_challenge',
      'special.surprise_question',
    ],
  )
  assert.deepEqual(
    turns.map((row) => [row.player_one_points, row.player_two_points]),
    [
      [0, 2],
      [0, 1],
      [4, 0],
      [2, 2],
      [turn.option === 'a' ? 1 : 2, 0],
    ],
  )
})

test('either player can lower the level at once: the cards above it go, with no points and no penalty', async () => {
  const players = await playing([3, 3], areaMember)
  const { one, two, room, session } = players
  await stack(session, [{ card: 'provocative.unshared_wish' }])
  await draw(one, session, 1)
  await choose(one, session, 1, 'b')

  // Player two lowers it to Leve: the card on screen (a +3 option) goes, and it's still player
  // one's turn.
  assert.equal(await lower(two, session, 1), 1)
  const game = await read(one, room)
  assert.equal(game?.level, 1)
  assert.equal(game?.turn, null)
  assert.equal(game?.currentPlayerId, one)
  assert.equal(game?.playerOneScore, 0)
  assert.equal(game?.lastTurn?.outcome, 'removed')
  assert.equal((await read(two, room))?.myLevel, 1)
  for (const { card_id } of await deckOf(session)) {
    const card = await cardOf(card_id)
    assert.equal(Math.max(card.a, card.b), 1, card_id)
  }
  assert.equal(game?.cardsLeft, (await deckOf(session)).length)

  // Going up takes a new game.
  await assert.rejects(lower(one, session, 2), /level_unavailable/)
  // The same level again changes nothing.
  assert.equal(await lower(one, session, 1), 1)
  await playTurn(players)
})

test('if a player can no longer enter the 18+ area, the game drops to level 2 at its next move', async () => {
  const { one, two, room, session } = await playing([3, 3], areaMember)
  await stack(session, [{ card: 'provocative.boldest_date' }, { card: 'flirt.chemistry' }])
  await draw(one, session, 1)
  await choose(one, session, 1, 'a')

  await db.setSwitch('adult_area', false)
  try {
    // The move is out of date: what the drop did is kept, and the app reads the game again.
    await resolve(one, session, 1, 'done')
    const game = await read(two, room)
    assert.equal(game?.level, 2)
    assert.equal(game?.playerOneScore, 0)
    assert.equal(game?.lastTurn?.outcome, 'removed')
    assert.equal(game?.currentPlayerId, one)
    assert.equal(game?.maxLevel, 2)
    await draw(one, session, 2)
    assert.equal((await read(one, room))?.turn?.cardId, 'flirt.chemistry')
  } finally {
    await db.setSwitch('adult_area')
  }
})

test('couples cards only for two players in Modo Casal together', async () => {
  await db.setSwitch('couples_mode')
  await settings(60 - 5, 0)
  try {
    const one = await db.addPlayer()
    const two = await db.addPlayer()
    await db.closeRoom(one, await db.openRoom(one, two))
    const [{ couple_id }] = await db.as<{ couple_id: string }>(
      one,
      'select * from invite_couple_partner($1)',
      [two],
    )
    await db.as(two, 'select answer_couple_invitation($1, true)', [couple_id])
    const room = await db.openRoom(one, two)
    // Linked, but neither has confirmed: no couples cards yet.
    await ready(one, room)
    await ready(two, room)
    let game = await read(one, room)
    assert.equal(game?.couplesCards, false)
    let deck = await deckOf(game?.id ?? '')
    assert.ok(deck.every(({ card_id }) => !card_id.startsWith('couples.')))
    assert.equal(deck.length, 30, 'every Leve and Flertante card but the couples ones')

    const [{ version }] = await db.owner<{ version: string }>(
      'select participation_version as version from private.couple_settings',
    )
    for (const player of [one, two]) {
      await db.as(player, 'select join_couples_mode($1, $2, $3)', [couple_id, version, 'pt-BR'])
    }
    await db.restart(one, game?.id ?? '')
    await ready(two, room)
    game = await read(one, room)
    assert.equal(game?.couplesCards, true)
    deck = await deckOf(game?.id ?? '')
    assert.equal(deck.filter(({ card_id }) => card_id.startsWith('couples.')).length, 7)
  } finally {
    await settings(16, 3)
    await db.setSwitch('couples_mode', false)
  }
})

test('the next game deals the cards the two haven’t had first', async () => {
  await settings(5, 0)
  try {
    const players = await playing([1, 1])
    for (let turn = 1; turn <= 5; turn++) await playTurn(players)
    const first = (await history(players.one, players.session)).map(({ card_id }) => card_id)
    assert.equal(first.length, 5)

    // Play again: the same deck, each player's last level; the other player is asked again.
    await db.restart(players.two, players.session)
    let game = await read(players.one, players.room)
    assert.equal(game?.status, 'waiting')
    assert.equal(game?.deck, 'seduction')
    assert.equal(game?.playerTwoReady, true)
    assert.equal(game?.playerOneReady, false)
    await ready(players.one, players.room, { level: 1 })
    game = await read(players.one, players.room)
    assert.equal(game?.status, 'active')
    const second = (await deckOf(game?.id ?? '')).map(({ card_id }) => card_id)
    assert.equal(second.length, 5)
    assert.ok(
      second.every((card) => !first.includes(card)),
      'none of the first game’s 5',
    )
  } finally {
    await settings(16, 3)
  }
})

test('a game ends with its room, a block or a deleted account, and a turn left open counts for nothing', async () => {
  const closing = await playing()
  await draw(closing.one, closing.session, 1)
  await db.closeRoom(closing.two, closing.room)
  let game = await read(closing.one, closing.room)
  assert.equal(game?.status, 'abandoned')
  assert.equal(game?.turn, null)
  assert.equal(game?.completedTurns, 0)
  await assert.rejects(draw(closing.one, closing.session, 1), /room_closed/)

  const blocking = await playing()
  await db.as(blocking.two, 'select block_player($1)', [blocking.one])
  assert.equal((await read(blocking.two, blocking.room))?.status, 'abandoned')

  const finishing = await playing()
  await draw(finishing.one, finishing.session, 1)
  await db.finish(finishing.two, finishing.session)
  game = await read(finishing.one, finishing.room)
  assert.equal(game?.status, 'completed')
  assert.equal(game?.turn, null)
  assert.equal((await history(finishing.one, finishing.session)).length, 0)

  const deleting = await playing()
  await playTurn(deleting)
  await db.owner('delete from auth.users where id = $1', [deleting.two])
  assert.equal(
    (await db.owner('select 1 from game_sessions where id = $1', [deleting.session])).length,
    0,
  )
  assert.equal(
    (await db.owner('select 1 from card_game_turns where session_id = $1', [deleting.session]))
      .length,
    0,
  )
})

test('the classic deck plays as before, and an old app can’t play Cartas da Sedução', async () => {
  const { room, game } = await db.startGame(await db.addPlayer(), await db.addPlayer())
  const [one, two] = [game.player_one_id as string, game.player_two_id as string]
  await db.draw(one, game.id, 1)
  const classic = await read(two, room)
  assert.equal(classic?.deck, 'classic')
  assert.ok(classic?.card?.id)
  assert.ok(classic?.card?.text)
  await db.complete(one, game.id, 1)
  assert.equal((await read(one, room))?.currentPlayerId, two)
  await assert.rejects(draw(two, game.id, 2), /invalid_request/)

  const seduction = await playing()
  await assert.rejects(db.draw(seduction.one, seduction.session, 1), /update_required/)
  await draw(seduction.one, seduction.session, 1)
  await assert.rejects(db.complete(seduction.one, seduction.session, 1), /update_required/)
  // What old apps read is still there, without what they don't know.
  const [old] = await db.as<Record<string, unknown>>(
    seduction.one,
    'select id, status, current_player_id, current_card_id, completed_turns, deck_size from game_sessions where id = $1',
    [seduction.session],
  )
  assert.equal(old?.status, 'active')
  assert.equal(old?.current_card_id, null)
})

test('players read games only through get_card_game, and only their own; the deck stays hidden', async () => {
  const { one, room, session } = await playing()
  const stranger = await db.addPlayer()
  await assert.rejects(read(stranger, room), /room_not_found/)
  await assert.rejects(history(stranger, session), /game_not_found/)
  await assert.rejects(db.as(one, 'select * from private.seduction_card_decks'), DENIED)
  await assert.rejects(db.as(one, 'select * from card_game_turns'), DENIED)
  await assert.rejects(db.as(one, 'select * from seduction_cards'), DENIED)
  await assert.rejects(
    db.as(one, 'select player_two_level from game_sessions where id = $1', [session]),
    DENIED,
  )
  await assert.rejects(
    db.as(one, 'update game_sessions set player_one_score = 100 where id = $1', [session]),
    DENIED,
  )
  await assert.rejects(draw(stranger, session, 1), /game_not_found/)
  await assert.rejects(db.as(null, 'select get_card_game($1)', [room]), DENIED)
})

test('the deck, the catalogue’s rules and the settings refuse what doesn’t fit', async () => {
  await assert.rejects(
    db.owner(
      `insert into seduction_cards (id, kind, category, option_a_level, option_b_level)
       values ('romance.x', 'standard', 'romance', 1, 3)`,
    ),
    /seduction_cards_classification_matches_levels/,
  )
  await assert.rejects(
    db.owner(
      `insert into seduction_cards (id, kind, category, option_a_level, option_b_level)
       values ('flirt.x', 'standard', 'romance', 1, 1)`,
    ),
    /seduction_cards_id_format/,
  )
  await assert.rejects(
    db.owner(
      `insert into seduction_cards (id, kind, special_effect) values ('special.x', 'special', 'x')`,
    ),
    /seduction_cards_special/,
  )
  await assert.rejects(
    db.owner('update private.seduction_card_settings set special_count = 6'),
    /seduction_card_settings_limits/,
  )
  const { one, room } = await playing()
  await assert.rejects(ready(one, room, { level: 4 }), /invalid_request/)
  await assert.rejects(ready(one, room, { deck: 'other' }), /invalid_request/)
})
