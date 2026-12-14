// The rules of the card game.
import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { createDatabase } from './database.ts'

const db = await createDatabase()
after(() => db.close())

const addPair = async () => [await db.addPlayer(), await db.addPlayer()] as const

test('it starts once both players are ready, and the inviter goes first', async () => {
  const [inviter, friend] = await addPair()
  const room = await db.openRoom(inviter, friend)

  await db.ready(friend, room)
  assert.equal((await db.latestGame(room)).status, 'waiting')

  await db.ready(inviter, room)
  const game = await db.latestGame(room)
  assert.equal(game.status, 'active')
  assert.equal(game.current_player_id, inviter)
})

test('players can stop being ready until it starts', async () => {
  const [inviter, friend] = await addPair()
  const room = await db.openRoom(inviter, friend)

  await db.ready(inviter, room)
  await db.ready(inviter, room, false)
  await db.ready(friend, room)
  assert.equal((await db.latestGame(room)).status, 'waiting')
})

test('players take turns to draw a card and complete it', async () => {
  const [inviter, friend] = await addPair()
  const { room, game } = await db.startGame(inviter, friend)

  await assert.rejects(db.draw(friend, game.id, 1), /not_your_turn/)
  await assert.rejects(db.complete(inviter, game.id, 1), /no_card_drawn/)
  await db.draw(inviter, game.id, 1)
  await assert.rejects(db.draw(inviter, game.id, 1), /card_already_drawn/)
  await assert.rejects(db.complete(friend, game.id, 1), /not_your_turn/)
  await db.complete(inviter, game.id, 1)

  const next = await db.latestGame(room)
  assert.equal(next.current_player_id, friend)
  assert.equal(next.completed_turns, 1)
  assert.equal(next.current_card_id, null)
})

test('both players see the card in play, and nothing else in the deck', async () => {
  const [inviter, friend] = await addPair()
  const { room, game } = await db.startGame(inviter, friend)
  const cards = (player: string) => db.as(player, 'select id from game_cards')
  assert.deepEqual(await cards(inviter), [])

  await db.draw(inviter, game.id, 1)
  const inPlay = [{ id: (await db.latestGame(room)).current_card_id }]
  assert.deepEqual(await cards(inviter), inPlay)
  assert.deepEqual(await cards(friend), inPlay)
  assert.deepEqual(await cards(await db.addPlayer()), [])
})

test('a request from an earlier turn does nothing', async () => {
  const [inviter, friend] = await addPair()
  const { game } = await db.startGame(inviter, friend)
  for (const [turn, player] of [
    [1, inviter],
    [2, friend],
  ] as const) {
    await db.draw(player, game.id, turn)
    await db.complete(player, game.id, turn)
  }
  await assert.rejects(db.draw(inviter, game.id, 1), /turn_over/)
})

test('every card comes up once, and then the game is over', async () => {
  const [inviter, friend] = await addPair()
  const { room, game } = await db.startGame(inviter, friend)

  for (let turn = 1; turn <= 24; turn++) {
    const player = turn % 2 === 1 ? inviter : friend
    await db.draw(player, game.id, turn)
    await db.complete(player, game.id, turn)
  }
  const { status, drawn_card_ids: drawn } = await db.latestGame(room)
  assert.equal(status, 'completed')
  assert.equal(new Set(drawn).size, 24)
})

test('the deck is in Brazilian Portuguese', async () => {
  const cards = await db.owner<{ body: string }>('select body from game_cards where is_active')
  assert.equal(cards.length, 24)
  for (const { body } of cards) {
    assert.doesNotMatch(body, /\b(you|your|friend|the)\b/i, body)
  }
  const questions = await db.owner("select 1 from game_cards where category = 'question'")
  assert.equal(questions.length, 12)
})

test('either player can finish the game, and they can play again', async () => {
  const [inviter, friend] = await addPair()
  const { room, game } = await db.startGame(inviter, friend)

  await db.finish(friend, game.id)
  assert.equal((await db.latestGame(room)).status, 'completed')
  await assert.rejects(db.draw(inviter, game.id, 1), /game_not_active/)

  for (const player of [inviter, friend]) await db.ready(player, room)
  const again = await db.latestGame(room)
  assert.notEqual(again.id, game.id)
  assert.equal(again.status, 'active')
})

test('restarting waits for the other player to agree', async () => {
  const [inviter, friend] = await addPair()
  const { room, game } = await db.startGame(inviter, friend)

  await db.restart(inviter, game.id)
  assert.equal((await db.latestGame(room)).status, 'waiting')
  await db.ready(friend, room)
  assert.equal((await db.latestGame(room)).status, 'active')
})

test('closing the room ends the game', async () => {
  const [inviter, friend] = await addPair()
  const { room, game } = await db.startGame(inviter, friend)

  await db.closeRoom(friend, room)
  assert.equal((await db.latestGame(room)).status, 'abandoned')
  await assert.rejects(db.draw(inviter, game.id, 1), /room_closed/)
  await assert.rejects(db.ready(inviter, room), /room_closed/)
})

test('nobody outside the room can see or change its game', async () => {
  const [inviter, friend] = await addPair()
  const { room, game } = await db.startGame(inviter, friend)
  const stranger = await db.addPlayer()

  assert.deepEqual(await db.as(stranger, 'select id from game_sessions'), [])
  await assert.rejects(db.ready(stranger, room), /room_not_found/)
  for (const move of [
    db.draw(stranger, game.id, 1),
    db.complete(stranger, game.id, 1),
    db.finish(stranger, game.id),
    db.restart(stranger, game.id),
  ]) {
    await assert.rejects(move, /game_not_found/)
  }
})

test('a player can only make so many moves and edits in a minute', async () => {
  const [inviter, friend] = await addPair()
  const room = await db.openRoom(inviter, friend)
  await db.ready(inviter, room)
  // Set ahead, so the minute can't run out during the test.
  await db.owner(
    `update private.game_action_counts
     set actions_this_minute = 119, minute = now() + interval '5 minutes'
     where player_id = $1`,
    [inviter],
  )

  await db.ready(inviter, room, false)
  await assert.rejects(db.ready(inviter, room), /too_many_actions/)
  await assert.rejects(
    db.as(inviter, `update profiles set avatar_id = 'luna' where id = $1`, [inviter]),
    /too_many_actions/,
  )
  await db.ready(friend, room)
  await db.closeRoom(inviter, room)
})
