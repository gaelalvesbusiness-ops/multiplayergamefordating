// Likes, skips and mutual matches.
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createDatabase } from './database.ts'

const DENIED = /permission denied/

const db = await createDatabase()
after(() => db.close())
before(() => db.openDiscovery())

interface Liked {
  outcome: 'liked' | 'matched'
  match_id: string | null
}

const like = async (player: string, target: string) =>
  (await db.as<Liked>(player, 'select * from like_player($1)', [target]))[0]
const skip = (player: string, target: string) => db.as(player, 'select skip_player($1)', [target])
const matchesOf = (player: string) =>
  db.as<{ match_id: string; player_id: string; username: string; is_new: boolean }>(
    player,
    'select * from get_my_matches()',
  )
const matchRows = (one: string, two: string) =>
  db.owner<{ id: string; status: string; end_reason: string | null }>(
    `select id, status, end_reason from matches
     where player_one_id = least($1::uuid, $2::uuid) and player_two_id = greatest($1::uuid, $2::uuid)`,
    [one, two],
  )
const shownTo = async (viewer: string) =>
  (await db.as<{ id: string }>(viewer, 'select id from get_discovery_candidates(20)')).map(
    ({ id }) => id,
  )
const messages = async () => {
  const rows = await db.owner<{ topic: string; event: string }>(
    'select topic, event from realtime.messages',
  )
  await db.owner('truncate realtime.messages')
  return rows
}

test('a like on its own doesn’t make a match, and nobody can see it', async () => {
  const [ana, bia] = [await db.addMember('Ana'), await db.addMember('Bia')]
  assert.deepEqual(await like(ana, bia), { outcome: 'liked', match_id: null })
  assert.deepEqual(await matchRows(ana, bia), [])
  assert.deepEqual(await matchesOf(ana), [])
  assert.deepEqual(await matchesOf(bia), [])
  // Bia can't find out that Ana liked her.
  await assert.rejects(db.as(bia, 'select * from discovery_actions'), DENIED)
  // Ana doesn't see Bia again, but Bia still sees Ana.
  assert.ok(!(await shownTo(ana)).includes(bia))
  assert.ok((await shownTo(bia)).includes(ana))
})

test('liking back makes exactly one match, which both players see', async () => {
  const [caio, duda] = [await db.addMember('Caio'), await db.addMember('Duda')]
  await like(caio, duda)
  await messages()
  const result = await like(duda, caio)
  assert.equal(result?.outcome, 'matched')
  const rows = await matchRows(caio, duda)
  assert.equal(rows.length, 1)
  assert.equal(result?.match_id, rows[0]?.id)

  const [forCaio] = await matchesOf(caio)
  const [forDuda] = await matchesOf(duda)
  assert.deepEqual([forCaio?.username, forCaio?.player_id, forCaio?.is_new], ['Duda', duda, true])
  assert.deepEqual([forDuda?.username, forDuda?.player_id, forDuda?.is_new], ['Caio', caio, true])

  // Both apps are told, on their own channels, and nobody else's.
  assert.deepEqual(
    (await messages()).sort((a, b) => a.topic.localeCompare(b.topic)),
    [...[`player:${caio}`, `player:${duda}`].sort().map((topic) => ({ topic, event: 'matches' }))],
  )

  // Neither is shown to the other any more.
  assert.ok(!(await shownTo(caio)).includes(duda))
  assert.ok(!(await shownTo(duda)).includes(caio))
})

test('a match is announced once, on any device: seeing it is remembered', async () => {
  const [eli, fê] = [await db.addMember('Eli'), await db.addMember('Fe_')]
  await like(eli, fê)
  const { match_id: id } = (await like(fê, eli)) ?? {}
  await messages()
  await db.as(fê, 'select mark_match_seen($1)', [id])
  assert.equal((await matchesOf(fê))[0]?.is_new, false)
  assert.equal((await matchesOf(eli))[0]?.is_new, true)
  // Fê's other devices are told. Eli isn't, so they can't tell when Fê saw it.
  assert.deepEqual(await messages(), [{ topic: `player:${fê}`, event: 'matches' }])
  // Seeing it again changes nothing, so nobody is told.
  await db.as(fê, 'select mark_match_seen($1)', [id])
  assert.deepEqual(await messages(), [])
  // Others can't mark it.
  const stranger = await db.addMember()
  await assert.rejects(db.as(stranger, 'select mark_match_seen($1)', [id]), /match_not_found/)
})

test('repeating a like, or liking after a match, makes nothing new', async () => {
  const [gil, hel] = [await db.addMember('Gil'), await db.addMember('Hel')]
  assert.equal((await like(gil, hel))?.outcome, 'liked')
  assert.equal((await like(gil, hel))?.outcome, 'liked')
  assert.deepEqual(
    await db.owner('select count(*)::int as n from discovery_actions where player_id = $1', [gil]),
    [{ n: 1 }],
  )
  const matched = await like(hel, gil)
  // A lost reply, sent again, by either player.
  assert.deepEqual(await like(hel, gil), matched)
  assert.deepEqual(await like(gil, hel), matched)
  assert.equal((await matchRows(gil, hel)).length, 1)
})

// The test database runs one transaction at a time, so these take turns. What makes simultaneous
// likes safe on a real server is the lock in like_player() and the unique pair in matches; this
// checks the second directly. See docs/milestone-2/step-3/testing-report.md.
test('two players liking each other in quick succession get exactly one match', async () => {
  const [ivo, jo] = [await db.addMember('Ivo'), await db.addMember('Jo_')]
  const results = await Promise.all([like(ivo, jo), like(jo, ivo)])
  assert.deepEqual(results.map((result) => result?.outcome).sort(), ['liked', 'matched'])
  assert.equal((await matchRows(ivo, jo)).length, 1)

  // Even if both likes were somehow saved first, the database keeps one match per pair.
  const [kai, lia] = [await db.addMember('Kai'), await db.addMember('Lia')]
  await db.owner(
    `insert into discovery_actions (player_id, target_id, action) values ($1, $2, 'like'), ($2, $1, 'like')`,
    [kai, lia],
  )
  await Promise.all([like(kai, lia), like(lia, kai), like(kai, lia)])
  assert.equal((await matchRows(kai, lia)).length, 1)
  await assert.rejects(
    db.owner(
      'insert into matches (player_one_id, player_two_id) values (least($1::uuid, $2::uuid), greatest($1::uuid, $2::uuid))',
      [kai, lia],
    ),
    /matches_pair_key/,
  )
})

test('nobody can like or match themselves', async () => {
  const me = await db.addMember('Solo')
  await assert.rejects(like(me, me), /own_profile/)
  await assert.rejects(skip(me, me), /own_profile/)
  await assert.rejects(
    db.owner('insert into matches (player_one_id, player_two_id) values ($1, $1)', [me]),
    /matches_pair_in_order/,
  )
})

test('matches can only be made by two likes, through the database', async () => {
  const [mia, noa, oto] = [
    await db.addMember('Mia'),
    await db.addMember('Noa'),
    await db.addMember('Oto'),
  ]
  for (const sql of [
    `insert into matches (player_one_id, player_two_id) values (least('${mia}'::uuid, '${noa}'::uuid), greatest('${mia}'::uuid, '${noa}'::uuid))`,
    `insert into discovery_actions (player_id, target_id, action) values ('${noa}', '${mia}', 'like')`,
    `update matches set status = 'active'`,
  ]) {
    await assert.rejects(db.as(mia, sql), DENIED, sql)
  }
  // Liking for someone else isn't possible: the player always comes from the session.
  await like(mia, noa)
  assert.deepEqual(await matchRows(mia, noa), [])
  assert.deepEqual(await matchRows(noa, oto), [])
  await assert.rejects(db.as(null, `select * from like_player('${noa}')`), DENIED)
})

test('players can’t like someone who isn’t eligible, even by asking directly', async () => {
  const me = await db.addMember('Picky')
  const unverified = await db.addMember('NoCheck', { verified: false })
  const notIn = await db.addMember('NotIn', { discoverable: false })
  const busy = await db.addMember('Busy')
  await db.as(busy, `select update_public_profile('{"availability_status": "busy"}')`)
  const unknown = '00000000-0000-4000-8000-000000000000'
  for (const target of [unverified, notIn, busy, unknown]) {
    await assert.rejects(like(me, target), /player_unavailable/, target)
    await assert.rejects(skip(me, target), /player_unavailable/, target)
  }
})

test('a skipped player leaves the queue, and comes back after 30 days', async () => {
  const [pam, rui] = [await db.addMember('Pam'), await db.addMember('Rui')]
  assert.ok((await shownTo(pam)).includes(rui))
  await skip(pam, rui)
  assert.ok(!(await shownTo(pam)).includes(rui))
  // Rui can still find Pam, and like her.
  assert.ok((await shownTo(rui)).includes(pam))

  await db.owner(
    `update discovery_actions set created_at = now() - interval '31 days' where player_id = $1`,
    [pam],
  )
  assert.ok((await shownTo(pam)).includes(rui))
  // Changing their mind: a like replaces the skip.
  assert.equal((await like(pam, rui))?.outcome, 'liked')
  assert.deepEqual(
    await db.owner('select action from discovery_actions where player_id = $1', [pam]),
    [{ action: 'like' }],
  )
})

test('removing a match ends it for both, and old likes don’t bring it back', async () => {
  const [sol, téo] = [await db.addMember('Sol'), await db.addMember('Teo')]
  await like(sol, téo)
  const { match_id: id } = (await like(téo, sol)) ?? {}
  await messages()

  await db.as(sol, 'select remove_match($1)', [id])
  assert.deepEqual(await matchesOf(sol), [])
  assert.deepEqual(await matchesOf(téo), [])
  assert.deepEqual(
    (await messages()).map(({ event }) => event),
    ['matches', 'matches'],
  )
  // Removing it again is fine.
  await db.as(téo, 'select remove_match($1)', [id])

  // Not shown to each other, and liking again doesn't recreate it.
  assert.ok(!(await shownTo(sol)).includes(téo))
  assert.ok(!(await shownTo(téo)).includes(sol))
  await assert.rejects(like(sol, téo), /player_unavailable/)
  await assert.rejects(like(téo, sol), /player_unavailable/)
  assert.deepEqual(await matchRows(sol, téo), [{ id, status: 'ended', end_reason: 'removed' }])
})

test('only the two players can remove their match', async () => {
  const [uma, val, xan] = [
    await db.addMember('Uma'),
    await db.addMember('Val'),
    await db.addMember('Xan'),
  ]
  await like(uma, val)
  const { match_id: id } = (await like(val, uma)) ?? {}
  await assert.rejects(db.as(xan, 'select remove_match($1)', [id]), /match_not_found/)
  await assert.rejects(db.as(null, 'select remove_match($1)', [id]), DENIED)
  assert.equal((await matchesOf(uma)).length, 1)
})

test('a match partner’s change of availability reaches the other player, and hidden isn’t shown', async () => {
  const [yan, zoe] = [await db.addMember('Yan'), await db.addMember('Zoe')]
  await like(yan, zoe)
  await like(zoe, yan)
  await messages()
  await db.as(zoe, `select update_public_profile('{"availability_status": "busy"}')`)
  assert.deepEqual(await messages(), [{ topic: `player:${yan}`, event: 'matches' }])
  assert.equal(
    (await db.as<{ availability: string }>(yan, 'select availability from get_my_matches()'))[0]
      ?.availability,
    'busy',
  )
  await db.as(zoe, `select update_public_profile('{"availability_status": "hidden"}')`)
  assert.equal(
    (
      await db.as<{ availability: string | null }>(yan, 'select availability from get_my_matches()')
    )[0]?.availability,
    null,
  )
})

test('a match with someone who is suspended isn’t shown, and liking is limited', async () => {
  const [amy, ben] = [await db.addMember('Amy'), await db.addMember('Ben')]
  await like(amy, ben)
  await like(ben, amy)
  await db.asService(
    `insert into moderation_actions (user_id, action, reason, created_by) values ($1, 'suspend', 'test', 'moderator')`,
    [ben],
  )
  assert.deepEqual(await matchesOf(amy), [])
  await assert.rejects(matchesOf(ben), /discovery_unavailable/)

  const keen = await db.addMember('Keen')
  await db.owner(
    `insert into private.request_counts (player_id, kind, minute, this_minute, day, today)
     values ($1, 'like', date_trunc('minute', clock_timestamp()), 0,
       (clock_timestamp() at time zone 'utc')::date, 200)`,
    [keen],
  )
  await assert.rejects(like(keen, amy), /too_many_requests/)
})
