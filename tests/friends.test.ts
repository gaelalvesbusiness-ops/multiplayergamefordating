// Friends: players who have played together through an invitation link.
import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { createDatabase } from './database.ts'

const db = await createDatabase()
after(() => db.close())

const DENIED = /permission denied/

interface FriendRow {
  player_id: string
  username: string
  avatar_id: string
  friends_since: Date
  last_played_at: Date
  room_id: string | null
}

const friendsOf = (player: string) => db.as<FriendRow>(player, 'select * from get_my_friends()')
const namesOf = async (player: string) => (await friendsOf(player)).map(({ username }) => username)
const removeFriend = (player: string, friend: string | null) =>
  db.as(player, 'select remove_friend($1)', [friend])
const block = (player: string, target: string) => db.as(player, 'select block_player($1)', [target])
const unblock = (player: string, target: string) =>
  db.as(player, 'select unblock_player($1)', [target])
const suspend = async (player: string) =>
  (
    await db.asService<{ id: string }>(
      `insert into moderation_actions (user_id, action, reason, created_by)
       values ($1, 'suspend', 'test', 'moderator') returning id`,
      [player],
    )
  )[0]?.id
const lift = (action: string | undefined) =>
  db.asService('update moderation_actions set lifted_at = now() where id = $1', [action])
/** Who was told that their friends have changed, since the messages were last cleared. */
const toldAboutFriends = async () =>
  (
    await db.owner<{ topic: string }>(
      `select distinct topic from realtime.messages where event = 'friends' order by topic`,
    )
  ).map(({ topic }) => topic)
const topics = (...players: string[]) => players.map((player) => `player:${player}`).sort()

test('accepting an invitation makes both players friends', async () => {
  const [ana, bia, stranger] = [
    await db.addPlayer('Ana_F'),
    await db.addPlayer('Bia_F'),
    await db.addPlayer(),
  ]
  await db.owner('truncate realtime.messages')
  const room = await db.openRoom(ana, bia)

  const [friend] = await friendsOf(ana)
  assert.equal(friend?.player_id, bia)
  assert.equal(friend?.username, 'Bia_F')
  assert.equal(friend?.avatar_id, 'koa')
  assert.equal(friend?.room_id, room)
  assert.ok(friend?.friends_since)
  assert.ok(friend?.last_played_at)
  assert.deepEqual(await namesOf(bia), ['Ana_F'])
  assert.deepEqual(await friendsOf(stranger), [])
  // Both apps are told.
  assert.deepEqual(await toldAboutFriends(), topics(ana, bia))
})

test('players only see their friends’ name and picture, not the table', async () => {
  const [one, two] = [await db.addPlayer(), await db.addPlayer()]
  await db.openRoom(one, two)
  await assert.rejects(db.as(one, 'select * from friendships'), DENIED)
  await assert.rejects(db.as(null, 'select * from get_my_friends()'), DENIED)
  await assert.rejects(db.as(null, 'select remove_friend($1)', [one]), DENIED)
  const columns = Object.keys((await friendsOf(one))[0] ?? {}).sort()
  assert.deepEqual(columns, [
    'avatar_id',
    'friends_since',
    'last_played_at',
    'player_id',
    'room_id',
    'username',
  ])
})

test('playing again keeps one friendship, with the latest game and the open room', async () => {
  const [caio, duda] = [await db.addPlayer('Caio_F'), await db.addPlayer('Duda_F')]
  const first = await db.openRoom(caio, duda)
  const [before] = await friendsOf(caio)
  await db.closeRoom(caio, first)

  // Still friends with no open room.
  const [closed] = await friendsOf(caio)
  assert.equal(closed?.room_id, null)

  // Duda invites this time.
  const { room: second } = await db.startGame(duda, caio)
  const after = await friendsOf(caio)
  assert.equal(after.length, 1)
  assert.equal(after[0]?.room_id, second)
  assert.deepEqual(after[0]?.friends_since, before?.friends_since)
  assert.ok((after[0]?.last_played_at.getTime() ?? 0) > (before?.last_played_at.getTime() ?? 0))
  assert.equal(
    (
      await db.owner(
        'select 1 from friendships where $1 in (player_one_id, player_two_id) and $2 in (player_one_id, player_two_id)',
        [caio, duda],
      )
    ).length,
    1,
  )
})

test('the friend played with last comes first, counting card games', async () => {
  const [eva, older, newer] = [
    await db.addPlayer('Eva_F'),
    await db.addPlayer('Older_F'),
    await db.addPlayer('Newer_F'),
  ]
  const { room } = await db.startGame(older, eva)
  await db.openRoom(newer, eva)
  const setRoomTime = (friend: string, daysAgo: number) =>
    db.owner(
      `update friendships set last_room_at = now() - make_interval(days => $3)
       where $1 in (player_one_id, player_two_id) and $2 in (player_one_id, player_two_id)`,
      [eva, friend, daysAgo],
    )
  await setRoomTime(older, 2)
  await setRoomTime(newer, 2)
  // The card game with Older_F started after both rooms opened.
  assert.deepEqual(await namesOf(eva), ['Older_F', 'Newer_F'])

  await db.owner(
    `update game_sessions set started_at = now() - interval '3 days' where room_id = $1`,
    [room],
  )
  await setRoomTime(newer, 1)
  assert.deepEqual(await namesOf(eva), ['Newer_F', 'Older_F'])
  const [, last] = await friendsOf(eva)
  assert.ok(Date.now() - (last?.last_played_at.getTime() ?? 0) > 47 * 3_600_000)
})

test('removing a friend takes them off both lists, and a new invitation brings them back', async () => {
  const [fabi, gil] = [await db.addPlayer('Fabi_F'), await db.addPlayer('Gil_F')]
  const room = await db.openRoom(fabi, gil)
  await db.owner('truncate realtime.messages')

  await removeFriend(gil, fabi)
  assert.deepEqual(await friendsOf(fabi), [])
  assert.deepEqual(await friendsOf(gil), [])
  assert.deepEqual(await toldAboutFriends(), topics(fabi, gil))
  // Their room stays open.
  const [{ status }] = await db.owner<{ status: string }>(
    'select status from game_rooms where id = $1',
    [room],
  )
  assert.equal(status, 'active')

  // Removing again is fine.
  await removeFriend(gil, fabi)
  await removeFriend(fabi, gil)

  await db.openRoom(gil, fabi)
  assert.deepEqual(await namesOf(fabi), ['Gil_F'])
})

test('removing someone who isn’t a friend changes nothing and says nothing', async () => {
  const [hana, ian, stranger] = [await db.addPlayer(), await db.addPlayer(), await db.addPlayer()]
  await db.openRoom(hana, ian)
  await removeFriend(stranger, hana)
  await removeFriend(hana, hana)
  await removeFriend(hana, null)
  await removeFriend(hana, '00000000-0000-0000-0000-000000000000')
  assert.equal((await friendsOf(hana)).length, 1)
  assert.equal((await friendsOf(ian)).length, 1)
})

test('blocking ends the friendship for both, and unblocking doesn’t bring it back', async () => {
  const [joa, kim] = [await db.addPlayer('Joa_F'), await db.addPlayer('Kim_F')]
  await db.openRoom(joa, kim)
  await db.owner('truncate realtime.messages')

  await block(kim, joa)
  assert.deepEqual(await friendsOf(joa), [])
  assert.deepEqual(await friendsOf(kim), [])
  // Joa's app is told just as if Kim had removed them.
  assert.deepEqual(await toldAboutFriends(), topics(joa, kim))

  // While the block lasts, neither can accept the other's invitation.
  await assert.rejects(db.openRoom(joa, kim), /invitation_not_found/)
  await assert.rejects(db.openRoom(kim, joa), /invitation_not_found/)

  await unblock(kim, joa)
  assert.deepEqual(await friendsOf(joa), [])
  await db.openRoom(joa, kim)
  assert.deepEqual(await namesOf(kim), ['Joa_F'])
})

test('reporting and blocking from the report ends the friendship too', async () => {
  const [lia, max] = [await db.addPlayer(), await db.addPlayer()]
  await db.openRoom(lia, max)
  await db.as(lia, 'select report_player($1, $2, null, $3)', [max, 'harassment', 'profile'])
  // A report alone doesn't.
  assert.equal((await friendsOf(lia)).length, 1)
  await block(lia, max)
  assert.deepEqual(await friendsOf(lia), [])
  assert.deepEqual(await friendsOf(max), [])
})

test('a suspended friend isn’t listed while it lasts, and a suspended player can’t list friends', async () => {
  const [nia, oto, pia] = [
    await db.addPlayer('Nia_F'),
    await db.addPlayer('Oto_F'),
    await db.addPlayer('Pia_F'),
  ]
  await db.openRoom(nia, oto)
  await db.openRoom(pia, oto)
  await db.owner('truncate realtime.messages')

  const action = await suspend(oto)
  assert.deepEqual(await friendsOf(nia), [])
  assert.deepEqual(await friendsOf(pia), [])
  await assert.rejects(friendsOf(oto), /account_restricted/)
  // Oto and both friends are told.
  assert.deepEqual(await toldAboutFriends(), topics(nia, oto, pia))

  await lift(action)
  assert.deepEqual(await namesOf(nia), ['Oto_F'])
  assert.deepEqual((await namesOf(oto)).sort(), ['Nia_F', 'Pia_F'])
})

test('deleting an account deletes its friendships, and tells its friends', async () => {
  const [quin, rui] = [await db.addPlayer(), await db.addPlayer()]
  await db.openRoom(quin, rui)
  await db.owner('truncate realtime.messages')
  const recently = {
    token: { amr: [{ method: 'password', timestamp: Math.floor(Date.now() / 1000) - 10 }] },
  }

  await db.as(quin, 'select delete_account()', [], recently)

  assert.deepEqual(await friendsOf(rui), [])
  assert.deepEqual(
    await db.owner('select 1 from friendships where $1 in (player_one_id, player_two_id)', [quin]),
    [],
  )
  assert.ok((await toldAboutFriends()).includes(`player:${rui}`))
})

test('a game between matches doesn’t make friends', async () => {
  await db.openDiscovery()
  await db.setSwitch('tic_tac_toe')
  const [sol, téo] = [await db.addMember(), await db.addMember()]
  const match = await db.makeMatch(sol, téo)
  const [{ interaction_id }] = await db.as<{ interaction_id: string }>(
    sol,
    'select * from request_interaction($1, $2)',
    [match, 'tic_tac_toe'],
  )
  const [{ room_id }] = await db.as<{ room_id: string | null }>(
    téo,
    'select * from accept_interaction($1)',
    [interaction_id],
  )
  assert.ok(room_id)
  assert.deepEqual(await friendsOf(sol), [])
  assert.deepEqual(await friendsOf(téo), [])
})

test('the number of requests is limited, as with matches', async () => {
  const player = await db.addPlayer()
  const [{ count }] = await db.owner<{ count: number }>(
    `select count(*)::int as count from private.request_counts where player_id = $1`,
    [player],
  )
  await friendsOf(player)
  await removeFriend(player, null)
  const counted = await db.owner<{ kind: string; today: number }>(
    `select kind, today from private.request_counts where player_id = $1 order by kind`,
    [player],
  )
  assert.equal(count, 0)
  assert.deepEqual(counted, [
    { kind: 'browse', today: 1 },
    { kind: 'safety', today: 1 },
  ])
})

test('players who already had a room from an invitation become friends, unless one blocked the other', async () => {
  const old = await createDatabase({ before: '20261219120000' })
  try {
    const [one, two, three, four] = [
      await old.addPlayer('One_F'),
      await old.addPlayer('Two_F'),
      await old.addPlayer('Three_F'),
      await old.addPlayer('Four_F'),
    ]
    const first = await old.openRoom(one, two)
    await old.closeRoom(one, first)
    await old.openRoom(two, one)
    await old.openRoom(three, one)
    await old.openRoom(four, one)
    await old.as(four, 'select block_player($1)', [one])
    await old.owner('truncate realtime.messages')

    await old.migrate()

    const listed = await old.as<{ username: string }>(one, 'select username from get_my_friends()')
    assert.deepEqual(listed.map(({ username }) => username).sort(), ['Three_F', 'Two_F'])
    assert.deepEqual(
      await old.owner('select 1 from friendships where $1 in (player_one_id, player_two_id)', [
        four,
      ]),
      [],
    )
    // Nobody's app is told: they read their lists when they open them.
    assert.deepEqual(await old.owner(`select 1 from realtime.messages where event = 'friends'`), [])
  } finally {
    await old.close()
  }
})
