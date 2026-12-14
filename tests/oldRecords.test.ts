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
