// Tic-tac-toe between two matched players: the database is the referee, whatever the app sends.
import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { createDatabase } from './database.ts'

const db = await createDatabase()
after(() => db.close())
await db.openDiscovery()
await db.setSwitch('tic_tac_toe')

const RESTRICTED = /account_restricted/
const DENIED = /permission denied|row-level security/

interface Game {
  id: string
  room_id: string
  round: number
  player_x_id: string
  player_o_id: string
  board: string
  move_count: number
  status: string
  winner_id: string | null
  winning_line: number[] | null
  ended_by: string | null
  x_wants_rematch: boolean
  o_wants_rematch: boolean
}

const ask = async (player: string, match: string, kind = 'tic_tac_toe') =>
  (
    await db.as<{ interaction_id: string; status: string; room_id: string | null }>(
      player,
      'select * from request_interaction($1, $2)',
      [match, kind],
    )
  )[0]
const accept = async (player: string, id: string) =>
  (
    await db.as<{ status: string; room_id: string | null }>(
      player,
      'select * from accept_interaction($1)',
      [id],
    )
  )[0]
const join = (player: string, game: string) => db.as(player, 'select join_tic_tac_toe($1)', [game])
const move = (player: string, game: string, square: number, number: number) =>
  db.as(player, 'select play_tic_tac_toe($1, $2, $3)', [game, square, number])
const rematch = (player: string, game: string, wanted = true) =>
  db.as(player, 'select request_tic_tac_toe_rematch($1, $2)', [game, wanted])
/** The games in a room, as one of its players sees them, first to last. */
const games = (player: string, room: string) =>
  db.as<Game>(player, 'select * from tic_tac_toe_games where room_id = $1 order by round', [room])
const latest = async (player: string, room: string) => (await games(player, room)).at(-1) as Game
const roomStatus = async (room: string) =>
  (await db.owner<{ status: string }>('select status from game_rooms where id = $1', [room]))[0]
    ?.status

/** Two matched members, one of whom asked for tic-tac-toe, which the other accepted. */
async function opened() {
  const one = await db.addMember()
  const two = await db.addMember()
  const match = await db.makeMatch(one, two)
  const { interaction_id } = await ask(one, match)
  const { room_id } = await accept(two, interaction_id)
  const room = room_id as string
  const game = await latest(one, room)
  return { one, two, match, interaction: interaction_id, room, game }
}

/** As opened(), with both players in the room, so the game has started. */
async function playing() {
  const setup = await opened()
  await join(setup.one, setup.game.id)
  await join(setup.two, setup.game.id)
  return setup
}

/** Plays squares in turn, X first, from the start of `game`. */
async function playOut(game: Game, squares: number[]) {
  for (const [index, square] of squares.entries()) {
    const player = index % 2 === 0 ? game.player_x_id : game.player_o_id
    await move(player, game.id, square, index + 1)
  }
}

test('accepting opens one room with one game, the player who asked as X, on an empty board', async () => {
  const { one, two, room, game } = await opened()
  const [row] = await db.owner<{ game: string; interaction_id: string | null }>(
    'select game, interaction_id from game_rooms where id = $1',
    [room],
  )
  assert.equal(row?.game, 'tic_tac_toe')
  assert.ok(row?.interaction_id)
  assert.equal(game.board, '---------')
  assert.equal(game.status, 'waiting')
  assert.equal(game.player_x_id, one)
  assert.equal(game.player_o_id, two)
  assert.equal(game.round, 1)
  assert.equal((await games(two, room)).length, 1)
  // Players can read the room's game, so the app knows which to show.
  assert.deepEqual(await db.as(two, 'select game from game_rooms where id = $1', [room]), [
    { game: 'tic_tac_toe' },
  ])
})

test('nothing starts until it’s accepted, and asking twice, or both at once, makes one game', async () => {
  const one = await db.addMember()
  const two = await db.addMember()
  const match = await db.makeMatch(one, two)
  const first = await ask(one, match)
  assert.equal(first.status, 'pending')
  assert.equal(first.room_id, null)
  assert.equal((await ask(one, match)).interaction_id, first.interaction_id)
  // The other player asks too: that's a yes from each.
  const both = await ask(two, match)
  assert.equal(both.status, 'accepted')
  assert.equal(
    (await db.owner('select id from game_rooms where interaction_id = $1', [first.interaction_id]))
      .length,
    1,
  )
  assert.equal((await games(one, both.room_id as string)).length, 1)
  // Accepting again gives the same room.
  assert.equal((await accept(two, first.interaction_id)).room_id, both.room_id)
  assert.equal((await games(one, both.room_id as string)).length, 1)
})

test('the game starts once both players are in the room, and not before', async () => {
  const { one, two, game, room } = await opened()
  await assert.rejects(move(one, game.id, 4, 1), /game_not_started/)
  await join(one, game.id)
  await join(one, game.id)
  assert.equal((await latest(one, room)).status, 'waiting')
  await join(two, game.id)
  assert.equal((await latest(one, room)).status, 'active')
  // Joining after it started changes nothing.
  await join(two, game.id)
  assert.equal((await latest(two, room)).status, 'active')
})

test('X moves first, then the players take turns; out of turn is refused', async () => {
  const { one, two, game, room } = await playing()
  await assert.rejects(move(two, game.id, 4, 1), /not_your_turn/)
  await move(one, game.id, 4, 1)
  await assert.rejects(move(one, game.id, 0, 2), /not_your_turn/)
  await move(two, game.id, 0, 2)
  const now = await latest(one, room)
  assert.equal(now.board, 'o---x----')
  assert.equal(now.move_count, 2)
})

test('a taken square, a square off the board, and an out-of-date move are refused', async () => {
  const { one, two, game, room } = await playing()
  await move(one, game.id, 4, 1)
  await assert.rejects(move(two, game.id, 4, 2), /square_taken/)
  for (const square of [-1, 9]) {
    await assert.rejects(move(two, game.id, square, 2), /invalid_move/)
  }
  await assert.rejects(
    db.as(two, 'select play_tic_tac_toe($1, null, 2)', [game.id]),
    /invalid_move/,
  )
  await assert.rejects(move(two, game.id, 0, 5), /move_out_of_date/)
  await assert.rejects(move(two, game.id, 0, 1), /move_out_of_date/)
  // The same move sent again after a lost reply is played once.
  await move(two, game.id, 0, 2)
  await move(two, game.id, 0, 2)
  assert.equal((await latest(one, room)).move_count, 2)
  assert.equal(
    (await db.owner('select id from tic_tac_toe_moves where game_id = $1', [game.id])).length,
    2,
  )
})

test('a row, a column or a diagonal wins, with its line, and nothing can be played after', async () => {
  const cases: [number[], number[]][] = [
    [
      [0, 3, 1, 4, 2],
      [0, 1, 2],
    ],
    [
      [1, 0, 4, 2, 7],
      [1, 4, 7],
    ],
    [
      [0, 1, 4, 2, 8],
      [0, 4, 8],
    ],
    // O wins on the other diagonal.
    [
      [0, 2, 1, 4, 8, 6],
      [2, 4, 6],
    ],
  ]
  for (const [squares, line] of cases) {
    const { one, two, game, room } = await playing()
    await playOut(game, squares)
    const done = await latest(one, room)
    assert.equal(done.status, 'completed')
    assert.deepEqual(done.winning_line, line)
    assert.equal(done.winner_id, squares.length % 2 === 1 ? one : two)
    const next = squares.length + 1
    const free = [0, 1, 2, 3, 4, 5, 6, 7, 8].find((square) => !squares.includes(square)) as number
    for (const player of [one, two]) {
      await assert.rejects(move(player, game.id, free, next), /game_over/)
    }
  }
})

test('a full board with no line is a draw', async () => {
  const { one, game, room } = await playing()
  await playOut(game, [0, 1, 2, 4, 3, 5, 7, 6, 8])
  const done = await latest(one, room)
  assert.equal(done.status, 'draw')
  assert.equal(done.winner_id, null)
  assert.equal(done.board, 'xoxxoooxx')
  assert.equal(done.move_count, 9)
})

test('nobody outside the game can see it, join it, or play in it', async () => {
  const { one, game, room } = await playing()
  const stranger = await db.addMember()
  assert.deepEqual(await games(stranger, room), [])
  await assert.rejects(join(stranger, game.id), /game_not_found/)
  await assert.rejects(move(stranger, game.id, 4, 1), /game_not_found/)
  await assert.rejects(rematch(stranger, game.id), /game_not_found/)
  await assert.rejects(db.as(null, 'select join_tic_tac_toe($1)', [game.id]), DENIED)
  assert.equal((await latest(one, room)).move_count, 0)
})

test('a modified app can’t change the board, the winner or whose turn it is directly', async () => {
  const { one, game } = await playing()
  for (const sql of [
    `update tic_tac_toe_games set board = 'xxx------', status = 'completed', winner_id = '${one}'`,
    `update tic_tac_toe_games set move_count = 1`,
    `insert into tic_tac_toe_moves (game_id, move_number, square, player_id)
       values ('${game.id}', 1, 4, '${one}')`,
    `delete from tic_tac_toe_games`,
    `insert into tic_tac_toe_games (room_id, player_x_id, player_o_id)
       values ('${game.room_id}', '${one}', '${game.player_o_id}')`,
    `select * from tic_tac_toe_moves`,
  ]) {
    await assert.rejects(db.as(one, sql), DENIED, sql)
  }
  // Even the database's owner can't store a board that breaks the rules.
  for (const sql of [
    `update tic_tac_toe_games set board = 'xx-------', move_count = 2 where id = '${game.id}'`,
    `update tic_tac_toe_games set board = 'xxxooo---', move_count = 6 where id = '${game.id}'`,
    `update tic_tac_toe_games set status = 'draw', finished_at = now() where id = '${game.id}'`,
  ]) {
    await assert.rejects(db.owner(sql), /check constraint/, sql)
  }
})

test('a rematch needs both players; the next game swaps symbols, so the other player starts', async () => {
  const { one, two, game, room } = await playing()
  await assert.rejects(rematch(one, game.id), /game_not_over/)
  await playOut(game, [0, 3, 1, 4, 2])
  await rematch(one, game.id)
  await rematch(one, game.id)
  assert.equal((await games(one, room)).length, 1)
  // Changing their mind, then asking again.
  await rematch(one, game.id, false)
  await rematch(one, game.id)
  await rematch(two, game.id)
  const all = await games(two, room)
  assert.equal(all.length, 2)
  const second = all[1]
  assert.ok(second)
  assert.equal(second.round, 2)
  assert.equal(second.status, 'active')
  assert.equal(second.player_x_id, two)
  assert.equal(second.player_o_id, one)
  assert.equal(second.board, '---------')
  // Asking again for the first game starts nothing more.
  await rematch(one, game.id)
  await rematch(two, game.id)
  assert.equal((await games(one, room)).length, 2)
  await move(two, second.id, 4, 1)
  assert.equal((await latest(one, room)).board, '----x----')
})

test('leaving closes the room: the game is abandoned, by that player, and the interaction ends', async () => {
  const { one, two, game, room, interaction } = await playing()
  await move(one, game.id, 4, 1)
  await db.closeRoom(two, room)
  const done = await latest(one, room)
  assert.equal(done.status, 'abandoned')
  assert.equal(done.ended_by, two)
  assert.equal(await roomStatus(room), 'closed')
  assert.equal(
    (
      await db.owner<{ status: string }>('select status from interactions where id = $1', [
        interaction,
      ])
    )[0]?.status,
    'ended',
  )
  await assert.rejects(move(two, game.id, 0, 2), /room_closed/)
  await assert.rejects(rematch(one, game.id), /room_closed/)
})

test('ending the interaction, or leaving before it starts, cancels a game that hadn’t started', async () => {
  const { one, game, room, interaction } = await opened()
  await db.as(one, 'select end_interaction($1)', [interaction])
  const done = await latest(one, room)
  assert.equal(done.status, 'cancelled')
  assert.equal(done.ended_by, one)
  assert.equal(await roomStatus(room), 'closed')
  await assert.rejects(join(one, game.id), /room_closed/)
})

test('blocking during a game ends it for both, without saying why, and nothing more can be played', async () => {
  const { one, two, match, game, room } = await playing()
  await move(one, game.id, 4, 1)
  await db.as(two, 'select block_player($1)', [one])
  const done = await latest(one, room)
  assert.equal(done.status, 'abandoned')
  // As if they had left: nothing says they blocked.
  assert.equal(done.ended_by, two)
  await assert.rejects(move(two, game.id, 0, 2), /room_closed/)
  // And they can't start another.
  await assert.rejects(ask(one, match), /match_not_found/)
  await assert.rejects(ask(two, match), /match_not_found/)
})

test('a suspension during a game ends it, and the suspended player can’t play or start another', async () => {
  const { one, two, match, game, room } = await playing()
  await move(one, game.id, 4, 1)
  await db.owner(
    `insert into moderation_actions (user_id, action, reason, created_by)
     values ($1, 'suspend', 'Testing.', 'tests')`,
    [two],
  )
  const done = await latest(one, room)
  assert.equal(done.status, 'abandoned')
  assert.equal(done.ended_by, null)
  await assert.rejects(move(two, game.id, 0, 2), RESTRICTED)
  await assert.rejects(move(one, game.id, 0, 3), /room_closed|move_out_of_date/)
  await assert.rejects(ask(two, match), /discovery_unavailable/)
  await assert.rejects(ask(one, match), /match_not_found/)
})

test('removing the match ends the game and closes its room', async () => {
  const { one, two, match, game, room } = await playing()
  await move(one, game.id, 4, 1)
  await db.as(two, 'select remove_match($1)', [match])
  assert.equal((await latest(one, room)).status, 'abandoned')
  assert.equal(await roomStatus(room), 'closed')
  await assert.rejects(move(two, game.id, 0, 2), /room_closed/)
  await assert.rejects(ask(one, match), /match_not_found/)
})

test('deleting an account deletes its games and moves, and the other player’s room with them', async () => {
  const { one, two, game, room } = await playing()
  await move(one, game.id, 4, 1)
  await db.as(two, 'select delete_account()', [], {
    token: { amr: [{ method: 'password', timestamp: Math.floor(Date.now() / 1000) }] },
  })
  assert.deepEqual(await games(one, room), [])
  assert.deepEqual(await db.owner('select id from tic_tac_toe_games where id = $1', [game.id]), [])
  assert.deepEqual(
    await db.owner('select id from tic_tac_toe_moves where game_id = $1', [game.id]),
    [],
  )
  assert.deepEqual(await db.owner('select id from game_rooms where id = $1', [room]), [])
})

test('every change tells the room’s channel, with an empty message, and nobody else', async () => {
  const { one, two, game, room } = await opened()
  await db.owner('truncate realtime.messages')
  await join(one, game.id)
  await join(two, game.id)
  await move(one, game.id, 4, 1)
  const told = await db.owner<{ topic: string; event: string; payload: object }>(
    `select topic, event, payload from realtime.messages`,
  )
  assert.ok(told.length >= 3)
  for (const message of told) {
    assert.deepEqual(message, { topic: `room:${room}`, event: 'changed', payload: {} })
  }
})

test('a card game can’t start in a tic-tac-toe room, nor a tic-tac-toe game in a card room', async () => {
  const { one, two, room } = await playing()
  await assert.rejects(db.ready(one, room), /wrong_game/)
  const cardRoom = await db.openRoom(one, two)
  await assert.rejects(
    db.owner(
      `insert into tic_tac_toe_games (room_id, player_x_id, player_o_id) values ($1, $2, $3)`,
      [cardRoom, one, two],
    ),
    /room_not_found/,
  )
  // Card games still start as before.
  await db.ready(one, cardRoom)
  await db.ready(two, cardRoom)
  assert.equal((await db.latestGame(cardRoom)).status, 'active')
})

test('while it’s switched off, tic-tac-toe can’t be asked for, accepted or rematched, but a game can finish', async () => {
  const { one, two, game, room } = await playing()
  const three = await db.addMember()
  const four = await db.addMember()
  const otherMatch = await db.makeMatch(three, four)
  const pending = await ask(three, otherMatch)
  await db.setSwitch('tic_tac_toe', false)
  try {
    const shown = await db.as<{ feature: string; available: boolean }>(
      one,
      'select * from get_feature_availability()',
    )
    assert.equal(shown.find(({ feature }) => feature === 'tic_tac_toe')?.available, false)
    const fresh = await db.makeMatch(one, three)
    await assert.rejects(ask(one, fresh), /feature_unavailable/)
    await assert.rejects(accept(four, pending.interaction_id), /feature_unavailable/)
    await playOut(game, [0, 3, 1, 4, 2])
    assert.equal((await latest(two, room)).status, 'completed')
    await assert.rejects(rematch(one, game.id), /feature_unavailable/)
    // Other kinds of interaction work as before.
    assert.equal((await ask(one, fresh, 'conversation')).status, 'pending')
  } finally {
    await db.setSwitch('tic_tac_toe')
  }
})

test('unverified players, and everyone while discovery is off, can’t ask for a game', async () => {
  const one = await db.addMember()
  const two = await db.addMember()
  const match = await db.makeMatch(one, two)
  await db.openDiscovery(false)
  try {
    await assert.rejects(ask(one, match), /discovery_unavailable/)
    assert.equal(
      (
        await db.as<{ feature: string; available: boolean }>(
          one,
          'select * from get_feature_availability()',
        )
      ).find(({ feature }) => feature === 'tic_tac_toe')?.available,
      false,
    )
  } finally {
    await db.openDiscovery()
  }
  const unverified = await db.addMember(undefined, { verified: false })
  await assert.rejects(ask(unverified, match), /discovery_unavailable/)
})

test('a player can only make so many moves in a minute', async () => {
  const { one, game } = await playing()
  // Set ahead, so the minute can't run out during the test.
  await db.owner(
    `insert into private.game_action_counts (player_id, minute, actions_this_minute, day, actions_today)
     values ($1, date_trunc('minute', clock_timestamp()) + interval '5 minutes', 120,
       (clock_timestamp() at time zone 'utc')::date, 120)
     on conflict (player_id) do update set actions_this_minute = 120, minute = excluded.minute`,
    [one],
  )
  await assert.rejects(move(one, game.id, 4, 1), /too_many_actions/)
})

// A match's game history (add_match_game_history.sql).

interface HistoryRow {
  game: string
  room_id: string
  round: number | null
  result: string
}

const history = (player: string, match: string) =>
  db.as<HistoryRow>(player, 'select game, room_id, round, result from get_match_game_history($1)', [
    match,
  ])

test('a match’s game history lists the games both finished, newest first, with each one’s result', async () => {
  const { one, two, match, game, room } = await playing()
  // Nothing has finished yet.
  assert.deepEqual(await history(one, match), [])

  // One wins the first round, the second is a draw, and the third is left part-way.
  await playOut(game, [0, 3, 1, 4, 2])
  await rematch(one, game.id)
  await rematch(two, game.id)
  const second = await latest(one, room)
  await playOut(second, [0, 1, 2, 4, 3, 5, 7, 6, 8])
  await rematch(one, second.id)
  await rematch(two, second.id)
  const third = await latest(one, room)
  await move(third.player_x_id, third.id, 4, 1)
  await db.closeRoom(two, room)

  // A card game between them, from an invitation link, played to the end, then one left.
  const cards = await db.startGame(two, one)
  await db.finish(one, cards.game.id)
  const { room: cardRoom2, game: leftCards } = await db.startGame(one, two)
  await db.restart(two, leftCards.id)

  // Each sees their own result. Newest first.
  const mine = await history(one, match)
  const theirs = await history(two, match)
  assert.equal(mine.length, 5)
  const summary = (rows: HistoryRow[]) =>
    rows.map(({ game, round, result }) => [game, round, result])
  assert.deepEqual(summary(mine), [
    ['cards', null, 'ended'],
    ['cards', null, 'completed'],
    ['tic_tac_toe', 3, 'ended'],
    ['tic_tac_toe', 2, 'draw'],
    ['tic_tac_toe', 1, 'won'],
  ])
  assert.deepEqual(summary(theirs), [
    ['cards', null, 'ended'],
    ['cards', null, 'completed'],
    ['tic_tac_toe', 3, 'ended'],
    ['tic_tac_toe', 2, 'draw'],
    ['tic_tac_toe', 1, 'lost'],
  ])
  assert.equal(mine[0]?.room_id, cardRoom2)

  // A game that never started isn't history: the new card game restarting made.
  const waiting = await db.owner<{ n: number }>(
    `select count(*)::int as n from game_sessions where room_id = $1 and started_at is null`,
    [cardRoom2],
  )
  assert.equal(waiting[0]?.n, 1)
})

test('only the two players of an active match can read its game history', async () => {
  const { one, two, match, game } = await playing()
  await playOut(game, [0, 3, 1, 4, 2])
  const stranger = await db.addMember()
  await assert.rejects(history(stranger, match), /match_not_found/)
  await assert.rejects(db.as(null, 'select * from get_match_game_history($1)', [match]), DENIED)
  await assert.rejects(
    db.asService('select * from get_match_game_history($1)', [match]),
    /permission denied/,
  )
  // Blocking ends the match, and with it the history.
  assert.equal((await history(two, match)).length, 1)
  await db.as(two, 'select block_player($1)', [one])
  await assert.rejects(history(one, match), /match_not_found/)
  await assert.rejects(history(two, match), /match_not_found/)
})
