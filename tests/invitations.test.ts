// Inviting a friend, and the room it opens.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { after, test } from 'node:test'
import { createDatabase } from './database.ts'

const db = await createDatabase()
after(() => db.close())

const decline = (player: string, token: string) =>
  db.as(player, 'select decline_invitation($1)', [token])
const cancel = (player: string, id: string) => db.as(player, 'select cancel_invitation($1)', [id])
const rooms = (player: string) => db.as(player, 'select id, status from game_rooms')

test('accepting an invitation opens a room for the two players', async () => {
  const [inviter, friend, stranger] = [
    await db.addPlayer(),
    await db.addPlayer(),
    await db.addPlayer(),
  ]
  const id = await db.openRoom(inviter, friend)

  assert.deepEqual(await rooms(inviter), [{ id, status: 'active' }])
  assert.deepEqual(await rooms(friend), [{ id, status: 'active' }])
  assert.deepEqual(await rooms(stranger), [])
})

test('the secret part of the link is only ever kept as a hash', async () => {
  const player = await db.addPlayer()
  const { id, token } = await db.invite(player)
  assert.match(token, /^[\w-]{43}$/)

  const [row] = await db.owner<{ invitation_token_hash: Uint8Array }>(
    'select * from game_invitations where id = $1',
    [id],
  )
  const hash = createHash('sha256').update(token).digest('hex')
  assert.equal(Buffer.from(row.invitation_token_hash).toString('hex'), hash)
  assert.equal(JSON.stringify(row).includes(token), false)
})

test('an invitation only works once', async () => {
  const [inviter, friend, stranger] = [
    await db.addPlayer(),
    await db.addPlayer(),
    await db.addPlayer(),
  ]
  const { token } = await db.invite(inviter)
  await db.accept(friend, token)

  await assert.rejects(db.accept(friend, token), /invitation_accepted/)
  await assert.rejects(db.accept(stranger, token), /invitation_accepted/)
  assert.equal((await rooms(inviter)).length, 1)
})

test('players cannot answer their own invitation, or cancel anyone else’s', async () => {
  const [inviter, stranger] = [await db.addPlayer(), await db.addPlayer()]
  const { id, token } = await db.invite(inviter)

  await assert.rejects(db.accept(inviter, token), /own_invitation/)
  await assert.rejects(decline(inviter, token), /own_invitation/)
  await assert.rejects(cancel(stranger, id), /invitation_not_found/)
  await assert.rejects(db.accept(stranger, 'made-up'), /invitation_not_found/)
})

test('an invitation that was declined, cancelled or has expired cannot be used', async () => {
  const [inviter, friend] = [await db.addPlayer(), await db.addPlayer()]

  const declined = await db.invite(inviter)
  await decline(friend, declined.token)
  await assert.rejects(db.accept(friend, declined.token), /invitation_declined/)

  const cancelled = await db.invite(inviter)
  await cancel(inviter, cancelled.id)
  await assert.rejects(db.accept(friend, cancelled.token), /invitation_cancelled/)

  const expired = await db.invite(inviter)
  await db.owner(
    `update game_invitations
     set created_at = now() - interval '25 hours', expires_at = now() - interval '1 hour'
     where id = $1`,
    [expired.id],
  )
  await assert.rejects(db.accept(friend, expired.token), /invitation_expired/)
})

test('players need a finished profile', async () => {
  const newcomer = await db.register({ date_of_birth: '1990-01-01', age_confirmed: true })
  await assert.rejects(db.invite(newcomer), /profile_incomplete/)
  const { token } = await db.invite(await db.addPlayer())
  await assert.rejects(db.accept(newcomer, token), /profile_incomplete/)
})

test('each player can make 20 invitations a day', async () => {
  const player = await db.addPlayer()
  for (let count = 0; count < 20; count++) await db.invite(player)
  await assert.rejects(db.invite(player), /too_many_invitations/)
})

test('either player can close the room, and nobody else can', async () => {
  const [inviter, friend, stranger] = [
    await db.addPlayer(),
    await db.addPlayer(),
    await db.addPlayer(),
  ]
  const id = await db.openRoom(inviter, friend)

  await assert.rejects(db.closeRoom(stranger, id), /room_not_found/)
  await db.closeRoom(friend, id)
  assert.deepEqual(await rooms(inviter), [{ id, status: 'closed' }])
})
