// Signing up, and deleting an account.
import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { createDatabase } from './database.ts'

const db = await createDatabase()
after(() => db.close())

function birthday(yearsAgo: number, daysLater = 0): string {
  const date = new Date()
  date.setUTCFullYear(date.getUTCFullYear() - yearsAgo)
  date.setUTCDate(date.getUTCDate() + daysLater)
  return date.toISOString().slice(0, 10)
}

test('an adult can sign up, and their date of birth is not kept', async () => {
  const id = await db.register({ date_of_birth: birthday(18), age_confirmed: true })
  const [user] = await db.owner('select raw_user_meta_data from auth.users where id = $1', [id])
  assert.deepEqual(user, { raw_user_meta_data: {} })
})

test('signing up makes one empty profile', async () => {
  const id = await db.register({ date_of_birth: birthday(30), age_confirmed: true })
  const profiles = await db.owner('select username, avatar_id from profiles where id = $1', [id])
  assert.deepEqual(profiles, [{ username: null, avatar_id: null }])
})

test('a sign-up that fails leaves nothing behind', async () => {
  const count = () =>
    db.owner(`select (select count(*)::int from auth.users) as users,
      (select count(*)::int from profiles) as profiles`)
  const before = await count()

  await assert.rejects(db.register({ date_of_birth: birthday(10), age_confirmed: true }))
  // Supabase adds the user before it sends the email, then undoes that if it can't.
  await assert.rejects(
    db.owner(`do $$ begin
      insert into auth.users (id, raw_user_meta_data) values
        (gen_random_uuid(), '{"date_of_birth": "1990-01-01", "age_confirmed": true}');
      raise 'email rate limit exceeded';
    end $$`),
    /email rate limit exceeded/,
  )

  assert.deepEqual(await count(), before)
})

test('nobody under 18 can sign up, or anyone who does not say', async () => {
  const tooYoung = /declared age of 18 or over/
  const attempts = [
    // Two days, because the database allows one for time zones.
    { date_of_birth: birthday(18, 2), age_confirmed: true },
    { date_of_birth: birthday(10), age_confirmed: true },
    { date_of_birth: birthday(30), age_confirmed: false },
    { date_of_birth: birthday(30) },
    { date_of_birth: '1990-02-31', age_confirmed: true },
    { date_of_birth: '1850-01-01', age_confirmed: true },
    { age_confirmed: true },
    {},
  ]
  for (const details of attempts) await assert.rejects(db.register(details), tooYoung)
})

// How long ago the player entered their password, in seconds.
const loggedIn = (secondsAgo: number, method = 'password') => ({
  token: { amr: [{ method, timestamp: Math.floor(Date.now() / 1000) - secondsAgo }] },
})

const isThere = async (id: string) =>
  (await db.owner('select 1 from auth.users where id = $1', [id])).length > 0

test('deleting an account takes everything in it', async () => {
  const [me, friend] = [await db.addPlayer(), await db.addPlayer()]
  const { room } = await db.startGame(me, friend)
  await db.invite(me)
  await db.owner('truncate realtime.messages')

  await db.as(me, 'select delete_account()', [], loggedIn(10))

  assert.equal(await isThere(me), false)
  // Their friend's app hears that the room has gone.
  const told = await db.owner('select 1 from realtime.messages where topic = $1', [
    `player:${friend}`,
  ])
  assert.equal(told.length > 0, true)
  const [left] = await db.owner(
    `select (select count(*)::int from profiles where id = $1) as profiles,
       (select count(*)::int from game_invitations where inviter_id = $1) as invitations,
       (select count(*)::int from game_rooms where id = $2) as rooms,
       (select count(*)::int from game_sessions where room_id = $2) as games`,
    [me, room],
  )
  assert.deepEqual(left, { profiles: 0, invitations: 0, rooms: 0, games: 0 })
})

test('deleting an account leaves friends alone', async () => {
  const [me, friend] = [await db.addPlayer(), await db.addPlayer()]
  const { token } = await db.invite(friend)
  await db.accept(me, token)

  await db.as(me, 'select delete_account()', [], loggedIn(10))

  assert.equal(await isThere(friend), true)
  const sent = await db.owner(
    'select status, accepted_by from game_invitations where inviter_id = $1',
    [friend],
  )
  assert.deepEqual(sent, [{ status: 'accepted', accepted_by: null }])
})

test('deleting an account needs a password entered in the last five minutes', async () => {
  const me = await db.addPlayer()
  const deleteAccount = (options?: object) => db.as(me, 'select delete_account()', [], options)

  for (const options of [undefined, loggedIn(301), loggedIn(10, 'otp'), { token: { amr: [] } }]) {
    await assert.rejects(deleteAccount(options), /password_needed/)
  }
  await assert.rejects(db.as(null, 'select delete_account()'), /permission denied/)
  assert.equal(await isThere(me), true)

  await deleteAccount(loggedIn(299))
  assert.equal(await isThere(me), false)
})
