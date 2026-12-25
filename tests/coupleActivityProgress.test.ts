// Modo Casal's activity catalogue in the database (add_couple_activity_catalogue.sql): what the
// two partners have done or skipped, for the two of them only, and the Kama Sutra draft pack,
// which is off, so never drawn, until the client approves it and it's switched on.
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createDatabase } from './database.ts'

const db = await createDatabase()
after(() => db.close())
before(async () => {
  await db.openDiscovery()
  for (const name of ['couples_mode', 'couple_activities']) await db.setSwitch(name)
})

const NOTICE = '2026-12-22-draft'
const PACKS = ['essentials', 'intimate', 'kama_sutra']

interface Progress {
  activity_id: string
  done_count: number
  skipped_count: number
  last_done_at: Date | null
}

const progress = (player: string, couple: string) =>
  db.as<Progress>(player, 'select * from get_couple_activity_progress($1)', [couple])

/** Two friends, linked as partners, who have both confirmed Modo Casal. */
async function together() {
  const one = await db.addPlayer()
  const two = await db.addPlayer()
  await db.closeRoom(one, await db.openRoom(one, two))
  const [{ couple_id: couple }] = await db.as<{ couple_id: string }>(
    one,
    'select * from invite_couple_partner($1)',
    [two],
  )
  await db.as(two, 'select answer_couple_invitation($1, true)', [couple])
  for (const player of [one, two]) {
    await db.as(player, 'select join_couples_mode($1, $2, $3)', [couple, NOTICE, 'pt-BR'])
  }
  return { one, two, couple }
}

/** And both have agreed to couples challenges, open to `focuses` only. */
async function withActivities(focuses?: string[]) {
  const players = await together()
  for (const player of [players.one, players.two]) {
    await db.as(player, 'select join_couple_activities($1, $2, $3)', [
      players.couple,
      NOTICE,
      'pt-BR',
    ])
    if (focuses) await db.as(player, 'select set_couple_focuses($1, $2)', [players.couple, focuses])
  }
  return players
}

/** A session both have joined at level 2, each app saying it can show every pack. */
async function session(one: string, two: string, couple: string) {
  const [{ id }] = await db.as<{ id: string }>(one, 'select start_couple_session($1) as id', [
    couple,
  ])
  for (const player of [one, two]) {
    await db.as(player, 'select * from join_couple_session($1, 2, true, $2)', [id, PACKS])
  }
  return id
}

const draw = async (player: string, session: string, card: number) =>
  (
    await db.as<{ activity_id: string }>(player, 'select * from draw_couple_activity($1, $2)', [
      session,
      card,
    ])
  )[0].activity_id
const resolve = (player: string, session: string, card: number, outcome: string) =>
  db.as(player, 'select resolve_couple_activity($1, $2, $3)', [session, card, outcome])

/** Draws and completes cards until none is left; returns what was drawn. */
async function drawAll(player: string, session: string): Promise<string[]> {
  const drawn: string[] = []
  for (let card = 1; card <= 40; card++) {
    try {
      drawn.push(await draw(player, session, card))
    } catch (error) {
      assert.match(String(error), /couple_no_activities/)
      return drawn
    }
    await resolve(player, session, card, 'done')
  }
  throw new Error('More cards than activities')
}

test('what the two have done and skipped, by activity, the same for both partners', async () => {
  const { one, two, couple } = await withActivities()
  // Nothing yet.
  assert.deepEqual(await progress(one, couple), [])

  const first = await session(one, two, couple)
  const a = await draw(one, first, 1)
  await resolve(two, first, 1, 'done')
  const b = await draw(two, first, 2)
  await resolve(one, first, 2, 'skipped')
  const c = await draw(one, first, 3)
  // The card on screen, neither done nor skipped, doesn't count.
  await db.as(one, 'select end_couple_session($1)', [first])

  const mine = await progress(one, couple)
  assert.deepEqual(await progress(two, couple), mine)
  assert.deepEqual(
    mine.map(({ activity_id, done_count, skipped_count }) => ({
      activity_id,
      done_count,
      skipped_count,
    })),
    [
      { activity_id: a, done_count: 1, skipped_count: 0 },
      { activity_id: b, done_count: 0, skipped_count: 1 },
    ].sort((x, y) => (x.activity_id < y.activity_id ? -1 : 1)),
  )
  assert.ok(!mine.some(({ activity_id }) => activity_id === c))
  // When it was last done; never for one only skipped.
  assert.ok(mine.find(({ activity_id }) => activity_id === a)?.last_done_at instanceof Date)
  assert.equal(mine.find(({ activity_id }) => activity_id === b)?.last_done_at, null)

  // Done again in a later session: counted twice, the latest time kept.
  const second = await session(one, two, couple)
  const [{ before }] = await db.owner<{ before: Date }>(
    `select max(resolved_at) as before from couple_session_cards where activity_id = $1`,
    [a],
  )
  const drawn = await drawAll(one, second)
  // Every open activity at level 2 comes up once in a session: the 36 essentials, the draft
  // never (it's off), `a` and `b` among them.
  assert.equal(drawn.length, 36)
  assert.ok(drawn.every((id) => id.startsWith('essentials.')))
  assert.ok(drawn.includes(a) && drawn.includes(b))
  const later = await progress(two, couple)
  const again = later.find(({ activity_id }) => activity_id === a)
  assert.equal(again?.done_count, 2)
  assert.ok((again?.last_done_at?.getTime() ?? 0) >= before.getTime())
  // Skipped once, then done: both counted.
  const other = later.find(({ activity_id }) => activity_id === b)
  assert.deepEqual([other?.done_count, other?.skipped_count], [1, 1])
  // Everything drawn and done in the second session is there, done at least once.
  for (const id of drawn) {
    assert.ok((later.find(({ activity_id }) => activity_id === id)?.done_count ?? 0) >= 1, id)
  }
})

test('only the two partners see it, while Modo Casal and couples challenges are open to them', async () => {
  const { one, two, couple } = await withActivities()
  const stranger = await db.addPlayer()
  await assert.rejects(progress(stranger, couple), /couple_not_found/)
  await assert.rejects(
    db.as(null, 'select * from get_couple_activity_progress($1)', [couple]),
    /permission denied/,
  )

  // Linked but not both confirmed: not yet.
  const waiting = await together()
  await db.as(waiting.two, 'select leave_couples_mode($1)', [waiting.couple])
  await assert.rejects(progress(waiting.one, waiting.couple), /couple_not_joined/)

  // The switch off: nobody.
  await db.setSwitch('couple_activities', false)
  try {
    await assert.rejects(progress(one, couple), /couple_activities_unavailable/)
  } finally {
    await db.setSwitch('couple_activities')
  }
  assert.deepEqual(await progress(two, couple), [])

  // A suspended partner gets nothing, and the couple ends for both.
  await db.asService(
    `insert into moderation_actions (user_id, action, reason, created_by)
     values ($1, 'suspend', 'test', 'moderator')`,
    [two],
  )
  await assert.rejects(progress(two, couple), /account_restricted/)
  await assert.rejects(progress(one, couple), /couple_not_found/)
})

test('the Kama Sutra draft pack is off, so never drawn, even when both apps can show it', async () => {
  const [pack] = await db.owner<{ restricted: boolean; is_active: boolean }>(
    `select restricted, is_active from couple_activity_packs where id = 'kama_sutra'`,
  )
  assert.deepEqual(pack, { restricted: false, is_active: false })
  assert.deepEqual(
    await db.owner<{ n: number }>(
      `select count(*)::int as n from couple_activities where pack_id = 'kama_sutra' and level <= 2`,
    ),
    [{ n: 12 }],
  )

  // Comfort only: six essentials and, if it were on, two of the draft.
  const { one, two, couple } = await withActivities(['comfort'])
  const off = await drawAll(one, await session(one, two, couple))
  assert.equal(off.length, 6)
  assert.ok(
    off.every((id) => id.startsWith('essentials.')),
    off.join(', '),
  )

  // Switched on, as a later migration would once the client approves it: then it can come up.
  await db.owner(`update couple_activity_packs set is_active = true where id = 'kama_sutra'`)
  try {
    const on = await drawAll(two, await session(two, one, couple))
    assert.deepEqual(on.filter((id) => id.startsWith('kama_sutra.')).sort(), [
      'kama_sutra.combing_hair',
      'kama_sutra.sesame_and_rice',
    ])
  } finally {
    await db.owner(`update couple_activity_packs set is_active = false where id = 'kama_sutra'`)
  }
})
