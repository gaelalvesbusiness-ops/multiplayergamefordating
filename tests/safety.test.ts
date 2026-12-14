// Blocking and reporting players, and what deleting an account takes with it.
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { awayFromMinuteEnd, createDatabase } from './database.ts'

const DENIED = /permission denied/

const db = await createDatabase()
after(() => db.close())
before(() => db.openDiscovery())

const like = (player: string, target: string) =>
  db.as<{ outcome: string; match_id: string | null }>(player, 'select * from like_player($1)', [
    target,
  ])
const block = (player: string, target: string) => db.as(player, 'select block_player($1)', [target])
const unblock = (player: string, target: string) =>
  db.as(player, 'select unblock_player($1)', [target])
const report = (player: string, target: string, reason = 'harassment', details?: string) =>
  db.as(player, 'select report_player($1, $2, $3)', [target, reason, details ?? null])
const shownTo = async (viewer: string) =>
  (await db.as<{ id: string }>(viewer, 'select id from get_discovery_candidates(20)')).map(
    ({ id }) => id,
  )
const matchesOf = (player: string) =>
  db.as<{ match_id: string }>(player, 'select match_id from get_my_matches()')

async function matchBetween(one: string, two: string): Promise<string> {
  await like(one, two)
  const [result] = await like(two, one)
  assert.equal(result?.outcome, 'matched')
  return result?.match_id ?? ''
}

test('blocking hides both players from each other, and stops them liking each other', async () => {
  const [ana, bia] = [await db.addMember('Ana'), await db.addMember('Bia')]
  await like(bia, ana)
  await block(ana, bia)
  assert.ok(!(await shownTo(ana)).includes(bia))
  assert.ok(!(await shownTo(bia)).includes(ana))
  // Bia had already liked Ana, but Ana's like can't make a match now.
  await assert.rejects(like(ana, bia), /player_unavailable/)
  await assert.rejects(like(bia, ana), /player_unavailable/)
  assert.deepEqual(
    await db.owner(
      'select 1 from matches where $1 in (player_one_id, player_two_id) and $2 in (player_one_id, player_two_id)',
      [ana, bia],
    ),
    [],
  )
})

test('blocking ends a match for both, and unblocking doesn’t bring it back', async () => {
  const [caio, duda] = [await db.addMember('Caio'), await db.addMember('Duda')]
  const id = await matchBetween(caio, duda)
  await db.owner('truncate realtime.messages')

  await block(duda, caio)
  assert.deepEqual(await matchesOf(caio), [])
  assert.deepEqual(await matchesOf(duda), [])
  // Both apps are told that their matches changed. Nothing says why.
  const sent = await db.owner<{ topic: string; event: string; payload: object }>(
    'select topic, event, payload from realtime.messages order by topic',
  )
  assert.deepEqual(
    sent,
    [`player:${caio}`, `player:${duda}`].sort().map((topic) => ({
      topic,
      event: 'matches',
      payload: {},
    })),
  )

  await unblock(duda, caio)
  assert.deepEqual(await matchesOf(caio), [])
  assert.deepEqual(await matchesOf(duda), [])
  assert.deepEqual(await db.owner('select status, end_reason from matches where id = $1', [id]), [
    { status: 'ended', end_reason: 'blocked' },
  ])
  // Liking again doesn't make a new one.
  await assert.rejects(like(caio, duda), /player_unavailable/)
})

test('blocking closes shared rooms, and stops new invitations between the two', async () => {
  const [eli, fred] = [await db.addPlayer('Eli'), await db.addPlayer('Fred')]
  const { room } = await db.startGame(eli, fred)
  await block(fred, eli)
  assert.deepEqual(await db.owner('select status from game_rooms where id = $1', [room]), [
    { status: 'closed' },
  ])
  assert.equal((await db.latestGame(room)).status, 'abandoned')
  await assert.rejects(db.ready(eli, room), /room_closed/)

  // Either way round: the link looks like it doesn't work.
  const fromEli = await db.invite(eli)
  assert.deepEqual(await db.as(fred, 'select * from check_invitation($1)', [fromEli.token]), [])
  await assert.rejects(db.accept(fred, fromEli.token), /invitation_not_found/)
  const fromFred = await db.invite(fred)
  await assert.rejects(db.accept(eli, fromFred.token), /invitation_not_found/)
  // Nor can either decline the other's, which would tell them something.
  await assert.rejects(
    db.as(fred, 'select decline_invitation($1)', [fromEli.token]),
    /invitation_not_found/,
  )
  await assert.rejects(
    db.as(eli, 'select decline_invitation($1)', [fromFred.token]),
    /invitation_not_found/,
  )
  assert.deepEqual(
    await db.owner('select status from game_invitations where id in ($1, $2)', [
      fromEli.id,
      fromFred.id,
    ]),
    [{ status: 'pending' }, { status: 'pending' }],
  )

  // Someone else can still accept, and after unblocking, so can they.
  const other = await db.addPlayer()
  await db.accept(other, fromEli.token)
  await unblock(fred, eli)
  const again = await db.invite(eli)
  assert.equal((await db.as(fred, 'select * from check_invitation($1)', [again.token])).length, 1)
  await db.accept(fred, again.token)
})

test('the blocked player can’t find out, and only the blocker can unblock', async () => {
  const [gil, hel] = [await db.addMember('Gil'), await db.addMember('Hel')]
  await block(gil, hel)
  assert.deepEqual(await db.as(hel, 'select player_id from get_blocked_players()'), [])
  await assert.rejects(db.as(hel, 'select * from player_blocks'), DENIED)
  assert.deepEqual(
    (await db.as<{ username: string }>(gil, 'select username from get_blocked_players()')).map(
      ({ username }) => username,
    ),
    ['Hel'],
  )
  // Hel "unblocking" Gil changes nothing.
  await unblock(hel, gil)
  assert.equal((await db.as(gil, 'select * from get_blocked_players()')).length, 1)
  // Blocking twice is fine; blocking yourself or nobody isn't.
  await block(gil, hel)
  await assert.rejects(block(gil, gil), /own_profile/)
  await assert.rejects(block(gil, '00000000-0000-4000-8000-000000000000'), /player_not_found/)
  await assert.rejects(db.as(null, 'select block_player($1)', [hel]), DENIED)
})

test('blocking works even when discovery is off, or the blocker isn’t verified', async () => {
  const [ivo, jo] = [await db.addPlayer('Ivo'), await db.addPlayer('Jo_')]
  await db.openDiscovery(false)
  try {
    await block(ivo, jo)
    await report(ivo, jo, 'spam')
  } finally {
    await db.openDiscovery()
  }
  assert.equal((await db.as(ivo, 'select * from get_blocked_players()')).length, 1)
})

test('reports are kept privately, and only their reporter sees their status', async () => {
  const [kai, lia, mo] = [
    await db.addMember('Kai'),
    await db.addMember('Lia'),
    await db.addMember('Mo_'),
  ]
  await report(kai, lia, 'underage', '  Says she is 16.  ')
  assert.deepEqual(
    await db.owner(
      'select reporter_id, reported_id, reason, details, context, status from player_reports where reporter_id = $1',
      [kai],
    ),
    [
      {
        reporter_id: kai,
        reported_id: lia,
        reason: 'underage',
        details: 'Says she is 16.',
        context: 'profile',
        status: 'open',
      },
    ],
  )
  assert.deepEqual(await db.as(kai, 'select username, reason, status from get_my_reports()'), [
    { username: 'Lia', reason: 'underage', status: 'open' },
  ])

  // Nobody else can see it: not the reported player, not anyone else, not logged out.
  for (const player of [lia, mo]) {
    assert.deepEqual(await db.as(player, 'select * from get_my_reports()'), [])
    await assert.rejects(db.as(player, 'select * from player_reports'), DENIED)
  }
  await assert.rejects(db.as(null, 'select * from player_reports'), DENIED)
  await assert.rejects(db.as(null, 'select * from get_my_reports()'), DENIED)
  // Nor change it.
  await assert.rejects(db.as(kai, `update player_reports set status = 'dismissed'`), DENIED)
  await assert.rejects(
    db.as(
      kai,
      `insert into player_reports (reporter_id, reported_id, reason) values ($1, $2, 'spam')`,
      [lia, mo],
    ),
    DENIED,
  )
  // Moderators, with the secret key, can.
  await db.asService(
    `update player_reports set status = 'actioned', reviewed_at = now(), moderator_note = 'Suspended' where reported_id = $1`,
    [lia],
  )
  assert.deepEqual(await db.as(kai, 'select status from get_my_reports()'), [
    { status: 'actioned' },
  ])
})

test('reports are checked, can’t be repeated while open, and are limited', async () => {
  const [nia, oto] = [await db.addMember('Nia'), await db.addMember('Oto')]
  await assert.rejects(report(nia, oto, 'boring'), /invalid_report/)
  await assert.rejects(report(nia, oto, 'spam', 'x'.repeat(1001)), /invalid_report/)
  await assert.rejects(report(nia, nia), /own_profile/)
  await assert.rejects(report(nia, '00000000-0000-4000-8000-000000000000'), /player_not_found/)
  await assert.rejects(
    db.as(nia, 'select report_player($1, $2, null, $3)', [oto, 'spam', 'chat']),
    /invalid_report/,
  )

  await report(nia, oto, 'spam')
  await assert.rejects(report(nia, oto, 'harassment'), /already_reported/)
  assert.equal(
    (await db.owner('select * from player_reports where reporter_id = $1', [nia])).length,
    1,
  )

  // Once a moderator has closed it, another report can follow.
  await db.asService(
    `update player_reports set status = 'dismissed', reviewed_at = now() where reporter_id = $1`,
    [nia],
  )
  await report(nia, oto, 'harassment')

  // At most 3 a minute and 10 a day.
  const reporter = await db.addPlayer()
  const targets = await Promise.all([1, 2, 3, 4].map(() => db.addPlayer()))
  await awayFromMinuteEnd()
  for (const target of targets.slice(0, 3)) await report(reporter, target)
  await assert.rejects(report(reporter, targets[3] ?? ''), /too_many_reports/)
})

test('deleting an account takes its discovery data, likes, matches and blocks, and keeps reports without it', async () => {
  const [pam, rui, sol] = [
    await db.addMember('Pam'),
    await db.addMember('Rui'),
    await db.addMember('Sol'),
  ]
  await matchBetween(pam, rui)
  await like(pam, sol)
  await block(sol, pam)
  await report(rui, pam, 'fake_profile')
  await report(pam, sol, 'spam')
  await db.updateDiscovery(pam, { filter_country: 'BR' })
  await db.owner('truncate realtime.messages')

  await db.as(pam, 'select delete_account()', [], {
    token: { amr: [{ method: 'password', timestamp: Math.floor(Date.now() / 1000) }] },
  })

  for (const [table, column] of [
    ['public_profiles', 'id'],
    ['discovery_preferences', 'id'],
    ['discovery_actions', 'player_id'],
    ['discovery_actions', 'target_id'],
    ['matches', 'player_one_id'],
    ['matches', 'player_two_id'],
    ['player_blocks', 'blocker_id'],
    ['player_blocks', 'blocked_id'],
    ['age_verifications', 'user_id'],
    ['private.request_counts', 'player_id'],
  ] as const) {
    assert.deepEqual(
      await db.owner(`select 1 from ${table} where ${column} = $1`, [pam]),
      [],
      `${table}.${column}`,
    )
  }
  // Rui's app is told the match has gone.
  assert.ok(
    (await db.owner<{ topic: string }>('select topic from realtime.messages')).some(
      ({ topic }) => topic === `player:${rui}`,
    ),
  )
  assert.deepEqual(await matchesOf(rui), [])
  // The reports stay for moderators, without Pam.
  assert.deepEqual(
    await db.owner<{ reason: string; pam_gone: boolean }>(
      `select reason, (reporter_id is null or reported_id is null) as pam_gone
       from player_reports where reason in ('fake_profile', 'spam') and (reporter_id in ($1, $2) or reported_id in ($1, $2))
       order by reason`,
      [rui, sol],
    ),
    [
      { reason: 'fake_profile', pam_gone: true },
      { reason: 'spam', pam_gone: true },
    ],
  )
})

test('the nightly clean-up lets skipped players come back and forgets old likes, but keeps matches and blocks', async () => {
  const [tom, uma, val, xan] = [
    await db.addMember('Tom'),
    await db.addMember('Uma'),
    await db.addMember('Val'),
    await db.addMember('Xan'),
  ]
  await db.as(tom, 'select skip_player($1)', [uma])
  await like(tom, val)
  await matchBetween(tom, xan)
  await block(uma, val)
  await db.owner(
    `update discovery_actions set created_at = now() - interval '200 days' where player_id = $1`,
    [tom],
  )

  await db.owner('select private.delete_old_records()')
  assert.deepEqual(
    await db.owner('select target_id from discovery_actions where player_id = $1', [tom]),
    [{ target_id: xan }],
  )
  assert.equal((await matchesOf(tom)).length, 1)
  assert.equal((await db.as(uma, 'select * from get_blocked_players()')).length, 1)
})
