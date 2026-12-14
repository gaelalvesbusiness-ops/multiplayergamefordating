// What's deleted each night, and what never is.
import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { createDatabase } from './database.ts'

const db = await createDatabase()
after(() => db.close())

const clean = () => db.owner('select private.delete_old_records()')

/** Which of these are still in the table, in the order given. */
async function remaining(table: string, ids: string[]): Promise<string[]> {
  const rows = await db.owner<{ id: string }>(`select id from ${table}`)
  return ids.filter((id) => rows.some((row) => row.id === id))
}

/** Moves an invitation into the past, to the day it ended. */
const ageInvitation = (id: string, column: string, daysAgo: number) =>
  db.owner(
    `update game_invitations
     set created_at = now() - interval '90 days', ${column} = now() - make_interval(days => $2)
     where id = $1`,
    [id, daysAgo],
  )

const closeRoom = async (player: string, room: string, daysAgo: number) => {
  await db.closeRoom(player, room)
  await db.owner(
    'update game_rooms set closed_at = now() - make_interval(days => $2) where id = $1',
    [room, daysAgo],
  )
}

/** Finishes the game in a room, in the past. */
const finishGame = async (player: string, room: string, daysAgo: number) => {
  const { id } = await db.latestGame(room)
  await db.finish(player, id)
  await db.owner(
    `update game_sessions
     set created_at = finished_at - make_interval(days => $2),
         finished_at = finished_at - make_interval(days => $2)
     where id = $1`,
    [id, daysAgo],
  )
  return id
}

test('invitations, 30 days after they end', async () => {
  const [inviter, friend] = [await db.addPlayer(), await db.addPlayer()]
  const end = async (column: string, daysAgo: number) => {
    const { id, token } = await db.invite(inviter)
    if (column === 'declined_at') await db.as(friend, 'select decline_invitation($1)', [token])
    if (column === 'cancelled_at') await db.as(inviter, 'select cancel_invitation($1)', [id])
    await ageInvitation(id, column, daysAgo)
    return id
  }

  const old = [
    await end('declined_at', 31),
    await end('cancelled_at', 31),
    await end('expires_at', 31),
  ]
  const recent = [
    await end('declined_at', 29),
    await end('cancelled_at', 29),
    await end('expires_at', 29),
  ]
  const { id: waiting } = await db.invite(inviter)

  await clean()
  assert.deepEqual(await remaining('game_invitations', [...old, ...recent, waiting]), [
    ...recent,
    waiting,
  ])
})

test('rooms, 30 days after they close', async () => {
  const [inviter, friend] = [await db.addPlayer(), await db.addPlayer()]
  const { room: old, game } = await db.startGame(inviter, friend)
  const recent = await db.openRoom(inviter, friend)
  const open = await db.openRoom(inviter, friend)
  await db.owner(`update game_invitations set accepted_at = now() - interval '90 days'
    where status = 'accepted'`)
  await closeRoom(inviter, old, 31)
  await closeRoom(inviter, recent, 29)

  await clean()
  assert.deepEqual(await remaining('game_rooms', [old, recent, open]), [recent, open])
  assert.deepEqual(await remaining('game_sessions', [game.id]), [])
})

test('earlier games in an open room, 30 days after they finish', async () => {
  const [inviter, friend] = [await db.addPlayer(), await db.addPlayer()]
  const { room } = await db.startGame(inviter, friend)
  const playAgain = async () => {
    for (const player of [inviter, friend]) await db.ready(player, room)
  }

  const older = await finishGame(inviter, room, 45)
  await playAgain()
  const old = await finishGame(inviter, room, 40)

  // The latest game stays however old it is, because it's still on their screens.
  await clean()
  assert.deepEqual(await remaining('game_sessions', [older, old]), [old])

  await playAgain()
  const { id: playing } = await db.latestGame(room)
  await clean()
  assert.deepEqual(await remaining('game_sessions', [old, playing]), [playing])
})

test('counts of moves, the next day', async () => {
  const [inviter, friend] = [await db.addPlayer(), await db.addPlayer()]
  await db.startGame(inviter, friend)
  await db.owner('update private.game_action_counts set day = day - 1 where player_id = $1', [
    inviter,
  ])

  await clean()
  assert.deepEqual(
    await db.owner('select player_id from private.game_action_counts where player_id in ($1, $2)', [
      inviter,
      friend,
    ]),
    [{ player_id: friend }],
  )
})

/** Moves an interaction into the past: asked for `made` days ago, and closed `closed` days ago if it has been. */
const ageInteraction = (id: string, made: number, closed = 0) =>
  db.owner(
    `update interactions
     set created_at = now() - make_interval(days => $2),
         expires_at = now() - make_interval(days => $2) + interval '1 hour',
         accepted_at = case when accepted_at is null then null else now() - make_interval(days => $2) end,
         closed_at = case when closed_at is null then null else now() - make_interval(days => $3) end
     where id = $1`,
    [id, made, closed],
  )

/** Two members who have matched, and ways for them to ask and answer. */
async function matched() {
  await db.openDiscovery()
  const one = await db.addMember()
  const two = await db.addMember()
  const match = await db.makeMatch(one, two)
  const ask = async (player: string, kind = 'conversation') =>
    (
      await db.as<{ interaction_id: string }>(player, 'select * from request_interaction($1, $2)', [
        match,
        kind,
      ])
    )[0].interaction_id
  const answer = (player: string, action: string, id: string) =>
    db.as(player, `select * from ${action}_interaction($1)`, [id])
  const send = (player: string, id: string, message: string) =>
    db.as(player, 'select * from send_interaction_message($1, $2, gen_random_uuid())', [
      id,
      message,
    ])
  return { one, two, match, ask, answer, send }
}

test('interactions: requests nobody took up, 30 days after they close', async () => {
  const { one, two, ask, answer } = await matched()
  const declined: string[] = []
  for (const daysAgo of [31, 29]) {
    const id = await ask(one)
    await answer(two, 'decline', id)
    await ageInteraction(id, 40, daysAgo)
    declined.push(id)
  }
  const cancelled = await ask(one)
  await answer(one, 'cancel', cancelled)
  await ageInteraction(cancelled, 40, 31)
  // Nobody answered: it's marked expired, and it expired long enough ago to go.
  const unanswered = await ask(two, 'social')
  await ageInteraction(unanswered, 40)
  const waiting = await ask(two, 'game')

  await clean()
  assert.deepEqual(await remaining('interactions', [...declined, cancelled, unanswered, waiting]), [
    declined[1],
    waiting,
  ])
})

test('interactions: conversations a year after they end, and messages after a year', async () => {
  const { one, two, ask, answer, send } = await matched()
  const ended = []
  for (const daysAgo of [366, 200]) {
    const id = await ask(one, 'social')
    await answer(two, 'accept', id)
    await send(two, id, 'gestures.wave')
    await answer(one, 'end', id)
    await ageInteraction(id, daysAgo + 10, daysAgo)
    await db.owner(
      `update interaction_messages set created_at = now() - make_interval(days => $2)
       where interaction_id = $1`,
      [id, daysAgo + 5],
    )
    ended.push(id)
  }
  const talking = await ask(one)
  await answer(two, 'accept', talking)
  await send(one, talking, 'greetings.hello')
  await send(two, talking, 'greetings.hi_there')
  await db.owner(
    `update interaction_messages set created_at = now() - interval '400 days'
     where interaction_id = $1 and message_id = 'greetings.hello'`,
    [talking],
  )
  const messages = async (id: string) =>
    (
      await db.owner<{ message_id: string }>(
        'select message_id from interaction_messages where interaction_id = $1',
        [id],
      )
    ).map(({ message_id }) => message_id)

  await clean()
  assert.deepEqual(await remaining('interactions', [...ended, talking]), [ended[1], talking])
  assert.deepEqual(await messages(ended[0]), [])
  assert.deepEqual(await messages(talking), ['greetings.hi_there'])
})

test('interactions: everything in a match 30 days after it ends, its game room included', async () => {
  const found = []
  for (const daysAgo of [31, 29]) {
    const { one, two, match, ask, answer, send } = await matched()
    const talking = await ask(one)
    await answer(two, 'accept', talking)
    await send(one, talking, 'greetings.hello')
    const game = await ask(two, 'game')
    await answer(one, 'accept', game)
    await db.as(one, 'select remove_match($1)', [match])
    await db.owner(
      `update matches set ended_at = now() - make_interval(days => $2) where id = $1`,
      [match, daysAgo],
    )
    await db.owner(
      `update game_rooms set closed_at = now() - make_interval(days => $2) where interaction_id = $1`,
      [game, daysAgo],
    )
    found.push({ talking, game, match })
  }

  await clean()
  const [old, recent] = found
  assert.deepEqual(
    await remaining('interactions', [old.talking, old.game, recent.talking, recent.game]),
    [recent.talking, recent.game],
  )
  assert.equal(
    (
      await db.owner<{ n: number }>(
        'select count(*)::int as n from game_rooms where interaction_id in ($1, $2)',
        [old.game, recent.game],
      )
    )[0]?.n,
    1,
  )
  // The matches themselves stay, so the two aren't shown to each other again.
  assert.deepEqual(await remaining('matches', [old.match, recent.match]), [old.match, recent.match])
})

test('interactions: nothing between two players while either has an open report', async () => {
  const { one, two, ask, answer, send } = await matched()
  const talking = await ask(one)
  await answer(two, 'accept', talking)
  await send(one, talking, 'greetings.hello')
  await answer(one, 'end', talking)
  await ageInteraction(talking, 400, 380)
  await db.owner(
    `update interaction_messages set created_at = now() - interval '390 days'
     where interaction_id = $1`,
    [talking],
  )
  await db.as(two, `select report_player($1, 'harassment', null, 'conversation')`, [one])

  await clean()
  assert.deepEqual(await remaining('interactions', [talking]), [talking])
  assert.equal(
    (
      await db.owner<{ n: number }>(
        'select count(*)::int as n from interaction_messages where interaction_id = $1',
        [talking],
      )
    )[0]?.n,
    1,
  )

  // Once a moderator has closed it, the usual rules apply.
  await db.owner(
    `update player_reports set status = 'dismissed', reviewed_at = now() where reporter_id = $1`,
    [two],
  )
  await clean()
  assert.deepEqual(await remaining('interactions', [talking]), [])
})
