// Interactions between matched players: asking, answering, predefined conversations, flirting and
// games, and the rules that keep them safe, whatever the app asks.
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { after, test } from 'node:test'
import { GESTURES, RETIRED_GESTURES } from '../src/lib/messageCatalog.ts'
import { awayFromMinuteEnd, createDatabase } from './database.ts'

const db = await createDatabase()
after(() => db.close())
await db.openDiscovery()

// Either no right at all, or no rule that allows it.
const DENIED = /permission denied|row-level security/
const HOUR = 3600

interface Outcome {
  interaction_id: string
  status: string
  room_id: string | null
}

interface Shown {
  interaction_id: string
  match_id: string
  kind: string
  status: string
  is_mine: boolean
  expires_at: string
  closed_by_me: boolean
  room_id: string | null
  unread_count: number
}

interface Message {
  id: string
  interaction_id: string
  is_mine: boolean
  message_id: string
  created_at: string
}

const ask = async (player: string, match: string, kind = 'conversation') =>
  (await db.as<Outcome>(player, 'select * from request_interaction($1, $2)', [match, kind]))[0]
const accept = async (player: string, id: string) =>
  (
    await db.as<{ status: string; room_id: string | null }>(
      player,
      'select * from accept_interaction($1)',
      [id],
    )
  )[0]
const decline = (player: string, id: string) =>
  db.as(player, 'select decline_interaction($1)', [id])
const cancel = (player: string, id: string) => db.as(player, 'select cancel_interaction($1)', [id])
const end = (player: string, id: string) => db.as(player, 'select end_interaction($1)', [id])
const send = async (player: string, id: string, message: string, client = randomUUID()) =>
  (
    await db.as<{ id: string; created_at: string }>(
      player,
      'select * from send_interaction_message($1, $2, $3)',
      [id, message, client],
    )
  )[0]
const shown = (player: string) => db.as<Shown>(player, 'select * from get_my_interactions()')
const history = (
  player: string,
  match: string,
  {
    kind = 'conversation',
    before = null,
    after = null,
    size = 30,
  }: { kind?: string; before?: string | null; after?: string | null; size?: number } = {},
) =>
  db.as<Message>(player, 'select * from get_interaction_messages($1, $2, $3, $4, $5)', [
    match,
    kind,
    before,
    after,
    size,
  ])
const statusOf = async (id: string) =>
  (await db.owner<{ status: string }>('select status from interactions where id = $1', [id]))[0]
    ?.status
const roomStatus = async (room: string) =>
  (await db.owner<{ status: string }>('select status from game_rooms where id = $1', [room]))[0]
    ?.status

/** Two verified members who have matched. */
async function pair() {
  const one = await db.addMember()
  const two = await db.addMember()
  return { one, two, match: await db.makeMatch(one, two) }
}

/** Two matched members talking: one asked for a conversation, and the other accepted. */
async function talking(kind = 'conversation') {
  const players = await pair()
  const { interaction_id } = await ask(players.one, players.match, kind)
  await accept(players.two, interaction_id)
  return { ...players, id: interaction_id }
}

/** The topics told about interactions since the last call, and that the messages were empty. */
async function toldNow(): Promise<string[]> {
  const told = await db.owner<{ topic: string; payload: object }>(
    `select topic, payload from realtime.messages where event = 'interactions' order by topic`,
  )
  await db.owner('truncate realtime.messages')
  for (const { payload } of told) assert.deepEqual(payload, {})
  return told.map(({ topic }) => topic)
}

test('a matched player can ask for each kind of interaction, and nothing starts until it’s accepted', async () => {
  const { one, two, match } = await pair()
  for (const kind of ['conversation', 'social', 'game']) {
    const asked = await ask(one, match, kind)
    assert.equal(asked.status, 'pending')
    assert.equal(asked.room_id, null)

    const [theirs] = (await shown(two)).filter((row) => row.interaction_id === asked.interaction_id)
    assert.equal(theirs?.status, 'pending')
    assert.equal(theirs?.is_mine, false)
    assert.equal(theirs?.kind, kind)
    const [ours] = (await shown(one)).filter((row) => row.interaction_id === asked.interaction_id)
    assert.equal(ours?.is_mine, true)
  }

  // Waiting for an answer: nothing can be sent, and no room is open.
  const [conversation] = (await shown(one)).filter((row) => row.kind === 'conversation')
  await assert.rejects(
    send(one, conversation.interaction_id, 'greetings.hello'),
    /interaction_pending/,
  )
  await assert.rejects(
    send(two, conversation.interaction_id, 'greetings.hello'),
    /interaction_pending/,
  )
  assert.equal(
    (
      await db.owner<{ n: number }>(
        'select count(*)::int as n from game_rooms r join interactions i on i.id = r.interaction_id where i.match_id = $1',
        [match],
      )
    )[0]?.n,
    0,
  )

  // Once accepted, it has started for both.
  assert.deepEqual(await accept(two, conversation.interaction_id), {
    status: 'accepted',
    room_id: null,
  })
  await send(one, conversation.interaction_id, 'greetings.hello')
  await send(two, conversation.interaction_id, 'responses.thank_you')
})

test('only the other player can accept, and nobody outside the match can see or answer', async () => {
  const { one, two, match } = await pair()
  const stranger = await db.addMember()
  const { interaction_id: id } = await ask(one, match)

  await assert.rejects(accept(one, id), /own_request/)
  await assert.rejects(decline(one, id), /own_request/)
  await assert.rejects(accept(stranger, id), /interaction_not_found/)
  await assert.rejects(decline(stranger, id), /interaction_not_found/)
  await assert.rejects(cancel(stranger, id), /interaction_not_found/)
  await assert.rejects(cancel(two, id), /interaction_not_found/)
  await assert.rejects(end(stranger, id), /interaction_not_found/)
  await assert.rejects(send(stranger, id, 'greetings.hello'), /interaction_not_found/)
  await assert.rejects(ask(stranger, match), /match_not_found/)
  await assert.rejects(history(stranger, match), /match_not_found/)
  assert.deepEqual(await shown(stranger), [])
  assert.equal(await statusOf(id), 'pending')
})

test('players who aren’t matched can’t ask anything of each other, nor can anyone ask themselves', async () => {
  const one = await db.addMember()
  const two = await db.addMember()
  // Liked, but not matched.
  await db.as(one, 'select * from like_player($1)', [two])
  for (const made_up of [randomUUID(), one, two]) {
    await assert.rejects(ask(one, made_up), /match_not_found/)
  }
  // A match is always between two players, so asking one's own is asking the other.
  const { match } = await pair()
  await assert.rejects(ask(one, match), /match_not_found/)
  await assert.rejects(
    db.owner(
      `insert into interactions (match_id, kind, requester_id, recipient_id, expires_at)
       values ($1, 'conversation', $2, $2, now() + interval '1 day')`,
      [match, one],
    ),
    /interactions_two_players/,
  )
})

test('asking again gives the same request, and both asking at once starts it, once', async () => {
  const { one, two, match } = await pair()
  const first = await ask(one, match)
  const again = await ask(one, match)
  assert.equal(again.interaction_id, first.interaction_id)
  assert.equal(again.status, 'pending')

  // The other player asks for the same: that's a yes from both.
  const crossed = await ask(two, match)
  assert.deepEqual(crossed, {
    interaction_id: first.interaction_id,
    status: 'accepted',
    room_id: null,
  })
  assert.deepEqual(await accept(two, first.interaction_id), { status: 'accepted', room_id: null })
  assert.deepEqual(await accept(one, first.interaction_id), { status: 'accepted', room_id: null })
  assert.equal((await ask(one, match)).interaction_id, first.interaction_id)

  // One of each kind at a time, but different kinds can be open together.
  const social = await ask(two, match, 'social')
  assert.notEqual(social.interaction_id, first.interaction_id)
  const counts = await db.owner<{ kind: string; n: number }>(
    `select kind, count(*)::int as n from interactions where match_id = $1 group by kind order by kind`,
    [match],
  )
  assert.deepEqual(counts, [
    { kind: 'conversation', n: 1 },
    { kind: 'social', n: 1 },
  ])
  // The database itself refuses a second open one of a kind.
  await assert.rejects(
    db.owner(
      `insert into interactions (match_id, kind, requester_id, recipient_id, expires_at)
       values ($1, 'social', $2, $3, now() + interval '1 day')`,
      [match, one, two],
    ),
    /interactions_one_open_per_kind/,
  )
})

test('a request can be declined, cancelled or left to expire, and each is final', async () => {
  const { one, two, match } = await pair()

  const declined = await ask(one, match)
  await decline(two, declined.interaction_id)
  await decline(two, declined.interaction_id)
  assert.equal(await statusOf(declined.interaction_id), 'declined')
  await assert.rejects(accept(two, declined.interaction_id), /interaction_declined/)
  await assert.rejects(cancel(one, declined.interaction_id), /interaction_declined/)
  // The player who was declined waits an hour before asking for the same again.
  await assert.rejects(ask(one, match), /request_cooldown/)
  // The other player isn't held back, and nor is another kind.
  const social = await ask(one, match, 'social')
  assert.equal(social.status, 'pending')
  await db.owner(
    `update interactions set closed_at = now() - interval '61 minutes' where id = $1`,
    [declined.interaction_id],
  )
  const cancelled = await ask(one, match)
  assert.equal(cancelled.status, 'pending')

  await cancel(one, cancelled.interaction_id)
  await cancel(one, cancelled.interaction_id)
  assert.equal(await statusOf(cancelled.interaction_id), 'cancelled')
  await assert.rejects(accept(two, cancelled.interaction_id), /interaction_cancelled/)
  await assert.rejects(decline(two, cancelled.interaction_id), /interaction_cancelled/)
  await assert.rejects(end(one, cancelled.interaction_id), /interaction_cancelled/)

  // Invitations to talk or swap gestures wait 48 hours for an answer; games, an hour.
  const conversation = await ask(two, match)
  const game = await ask(two, match, 'game')
  const lifetimes = await db.owner<{ kind: string; hours: number }>(
    `select kind, extract(epoch from expires_at - created_at)::int / 3600 as hours
     from interactions where id in ($1, $2, $3) order by kind`,
    [conversation.interaction_id, game.interaction_id, social.interaction_id],
  )
  assert.deepEqual(lifetimes, [
    { kind: 'conversation', hours: 48 },
    { kind: 'game', hours: 1 },
    { kind: 'social', hours: 48 },
  ])

  await db.owner(
    `update interactions set created_at = now() - interval '49 hours',
       expires_at = now() - interval '1 hour' where id in ($1, $2)`,
    [conversation.interaction_id, game.interaction_id],
  )
  // Shown as expired straight away, and it can't be accepted.
  for (const player of [one, two]) {
    const rows = (await shown(player)).filter((row) =>
      [conversation.interaction_id, game.interaction_id].includes(row.interaction_id),
    )
    assert.deepEqual(
      rows.map((row) => row.status),
      ['expired', 'expired'],
    )
  }
  await assert.rejects(accept(one, conversation.interaction_id), /interaction_expired/)
  await assert.rejects(accept(one, game.interaction_id), /interaction_expired/)
  // Declining or cancelling it marks it expired; so does asking again, which makes a new one.
  await decline(one, game.interaction_id)
  assert.equal(await statusOf(game.interaction_id), 'expired')
  const fresh = await ask(two, match)
  assert.notEqual(fresh.interaction_id, conversation.interaction_id)
  assert.equal(await statusOf(conversation.interaction_id), 'expired')
})

test('either player can end an interaction, for both, and ending again is fine', async () => {
  const { one, two, match, id } = await talking()
  await end(two, id)
  await end(two, id)
  await end(one, id)
  assert.equal(await statusOf(id), 'ended')
  await assert.rejects(send(one, id, 'greetings.hello'), /interaction_ended/)
  const [mine] = (await shown(two)).filter((row) => row.interaction_id === id)
  assert.equal(mine?.status, 'ended')
  assert.equal(mine?.closed_by_me, true)
  const [theirs] = (await shown(one)).filter((row) => row.interaction_id === id)
  assert.equal(theirs?.closed_by_me, false)
  // They can ask to talk again.
  assert.equal((await ask(one, match)).status, 'pending')
})

test('predefined messages arrive in order, as ids, for both players', async () => {
  const { one, two, match, id } = await talking()
  await send(one, id, 'greetings.hello')
  await send(two, id, 'greetings.hi_there')
  await send(one, id, 'general.how_are_you')
  await send(two, id, 'responses.doing_well')

  const forOne = await history(one, match)
  const forTwo = await history(two, match)
  assert.deepEqual(
    forOne.map((message) => message.message_id),
    ['greetings.hello', 'greetings.hi_there', 'general.how_are_you', 'responses.doing_well'],
  )
  assert.deepEqual(
    forOne.map((message) => message.is_mine),
    [true, false, true, false],
  )
  assert.deepEqual(
    forTwo.map((message) => message.is_mine),
    [false, true, false, true],
  )
  assert.deepEqual(
    forTwo.map((message) => message.id),
    forOne.map((message) => message.id),
  )
  // Nothing but the id is kept: there's no text to read in any language.
  const columns = await db.owner<{ column_name: string }>(
    `select column_name from information_schema.columns
     where table_name = 'interaction_messages' order by ordinal_position`,
  )
  assert.deepEqual(
    columns.map(({ column_name }) => column_name),
    ['id', 'interaction_id', 'sender_id', 'message_id', 'client_id', 'created_at'],
  )
})

test('a message sent again after a lost reply is stored once', async () => {
  const { one, match, id } = await talking()
  const client = randomUUID()
  const first = await send(one, id, 'greetings.hello', client)
  const again = await send(one, id, 'greetings.hello', client)
  assert.deepEqual(again, first)
  assert.equal((await history(one, match)).length, 1)
  // Even once the conversation has ended, the repeat gets the same answer.
  await end(one, id)
  assert.deepEqual(await send(one, id, 'greetings.hello', client), first)
  await assert.rejects(send(one, id, 'greetings.hello'), /interaction_ended/)
})

test('only messages from the list are accepted, and only for their kind of interaction', async () => {
  const { one, two, match, id } = await talking()
  const social = (await ask(one, match, 'social')).interaction_id
  await accept(two, social)

  for (const made_up of [
    'Hello, call me on 555-0100',
    'greetings.Hello',
    'greetings.hello ',
    'greetings',
    '',
    "greetings.hello'; drop table interactions; --",
  ]) {
    await assert.rejects(send(one, id, made_up), /invalid_message/, made_up)
  }
  await assert.rejects(send(one, id, null as unknown as string), /invalid_request/)
  // Flirting gestures are for the social interaction, and messages for conversations.
  await assert.rejects(send(one, id, 'gestures.wink'), /invalid_message/)
  await assert.rejects(send(one, social, 'greetings.hello'), /invalid_message/)
  await send(one, social, 'gestures.wink')
  // A message that has been switched off can't be sent, but keeps its meaning where it was.
  await send(one, id, 'reactions.wow')
  await db.owner(`update predefined_messages set is_active = false where id = 'reactions.wow'`)
  await assert.rejects(send(two, id, 'reactions.wow'), /invalid_message/)
  assert.deepEqual(
    (await history(two, match)).map((message) => message.message_id),
    ['reactions.wow'],
  )
  await db.owner(`update predefined_messages set is_active = true where id = 'reactions.wow'`)
  // Games have no messages.
  const game = (await ask(one, match, 'game')).interaction_id
  await accept(two, game)
  await assert.rejects(send(one, game, 'greetings.hello'), /invalid_message/)

  // Nor can anything be written another way.
  for (const sql of [
    `insert into interaction_messages (interaction_id, sender_id, message_id, client_id)
       values ('${id}', '${one}', 'greetings.hello', gen_random_uuid())`,
    `update interaction_messages set message_id = 'greetings.hello'`,
    `delete from interaction_messages`,
    `insert into interactions (match_id, kind, requester_id, recipient_id, expires_at)
       values ('${match}', 'conversation', '${one}', '${two}', now() + interval '1 day')`,
    `update interactions set status = 'accepted'`,
    `delete from interactions`,
    `insert into predefined_messages (id, category, interaction_kind, sort_order)
       values ('greetings.free_text', 'greetings', 'conversation', 99)`,
    `update predefined_messages set is_active = true`,
    `update game_rooms set interaction_id = null`,
  ]) {
    await assert.rejects(db.as(one, sql), DENIED, sql)
  }
})

test('flirting replaced the friendly gestures: each flirt can be sent, the old gestures can’t, and histories keep them', async () => {
  const { one, two, match, id } = await talking('social')

  // A history from before: a friendly gesture sent while it was still offered.
  await db.owner(`update predefined_messages set is_active = true where id = 'gestures.wave'`)
  await send(two, id, 'gestures.wave')
  await db.owner(`update predefined_messages set is_active = false where id = 'gestures.wave'`)

  for (const gesture of RETIRED_GESTURES) {
    await assert.rejects(send(one, id, `gestures.${gesture}`), /invalid_message/, gesture)
  }
  for (const gesture of GESTURES) await send(one, id, `gestures.${gesture}`)

  // Both read the same history, the old gesture included, each as theirs or the other's.
  const expected = ['gestures.wave', ...GESTURES.map((gesture) => `gestures.${gesture}`)]
  for (const [player, mine] of [
    [one, (index: number) => index > 0],
    [two, (index: number) => index === 0],
  ] as const) {
    const read = await history(player, match, { kind: 'social' })
    assert.deepEqual(
      read.map((message) => message.message_id),
      expected,
    )
    assert.deepEqual(
      read.map((message) => message.is_mine),
      expected.map((_, index) => mine(index)),
    )
  }

  // Flirting is only between the two: it ends for both, and asks for a yes again.
  await end(two, id)
  await assert.rejects(send(one, id, 'gestures.wink'), /interaction_ended/)
  const again = await ask(one, match, 'social')
  assert.equal(again.status, 'pending')
  await assert.rejects(send(one, again.interaction_id, 'gestures.wink'), /interaction_pending/)
})

test('a request runs out by the database’s clock: 48 hours to talk or flirt, an hour for a game', async () => {
  const { one, two, match } = await pair()
  await db.setSwitch('tic_tac_toe')
  const conversation = (await ask(one, match)).interaction_id
  const social = (await ask(one, match, 'social')).interaction_id
  const game = (await ask(one, match, 'game')).interaction_id
  const ticTacToe = (await ask(two, match, 'tic_tac_toe')).interaction_id
  await db.setSwitch('tic_tac_toe', false)
  const ids = [conversation, social, game, ticTacToe]

  // Exactly, whatever the app's clock says: the app is never asked when.
  const lifetimes = await db.owner<{ kind: string; seconds: number }>(
    `select kind, extract(epoch from expires_at - created_at)::int as seconds
     from interactions where id = any($1) order by kind`,
    [ids],
  )
  assert.deepEqual(lifetimes, [
    { kind: 'conversation', seconds: 48 * HOUR },
    { kind: 'game', seconds: HOUR },
    { kind: 'social', seconds: 48 * HOUR },
    { kind: 'tic_tac_toe', seconds: HOUR },
  ])
  // Each player is told the same moment, to show it.
  for (const player of [one, two]) {
    const told = new Map((await shown(player)).map((row) => [row.interaction_id, row.expires_at]))
    const stored = await db.owner<{ id: string; expires_at: string }>(
      'select id, expires_at from interactions where id = any($1)',
      [ids],
    )
    for (const row of stored) {
      assert.equal(String(told.get(row.id)), String(row.expires_at), row.id)
    }
  }

  /** Moves a request back in time, as if it had been made `ago` before now. */
  const age = (id: string, ago: string, lifetime: string) =>
    db.owner(
      `update interactions set created_at = now() - $2::interval,
         expires_at = now() - $2::interval + $3::interval where id = $1`,
      [id, ago, lifetime],
    )

  // A minute before the end, it can still be accepted.
  await age(conversation, '47 hours 59 minutes', '48 hours')
  assert.equal((await accept(two, conversation)).status, 'accepted')
  await age(game, '59 minutes', '1 hour')
  assert.equal((await accept(two, game)).status, 'accepted')

  // At the end, it can't: it shows as expired to both, and can't be answered.
  await age(social, '48 hours', '48 hours')
  await age(ticTacToe, '1 hour', '1 hour')
  await assert.rejects(accept(two, social), /interaction_expired/)
  await assert.rejects(accept(one, ticTacToe), /interaction_expired/)
  for (const player of [one, two]) {
    const statuses = new Map((await shown(player)).map((row) => [row.interaction_id, row.status]))
    assert.equal(statuses.get(social), 'expired')
    assert.equal(statuses.get(ticTacToe), 'expired')
  }
  // A new request starts its own 48 hours.
  const fresh = await ask(one, match, 'social')
  assert.notEqual(fresh.interaction_id, social)
  assert.equal(fresh.status, 'pending')
})

test('a private invitation link still lasts 24 hours, and likes never run out', async () => {
  const player = await db.addPlayer()
  const { id } = await db.invite(player)
  const [link] = await db.owner<{ seconds: number }>(
    `select extract(epoch from expires_at - created_at)::int as seconds
     from game_invitations where id = $1`,
    [id],
  )
  assert.equal(link?.seconds, 24 * HOUR)

  // A like has no expiry: it waits until the other player likes back, skips, or it's cleared
  // after six months unanswered.
  const columns = await db.owner<{ column_name: string }>(
    `select column_name from information_schema.columns
     where table_schema = 'public' and table_name = 'discovery_actions'`,
  )
  assert.equal(
    columns.some((column) => column.column_name.includes('expire')),
    false,
  )
})

test('only the two players can read their messages and interactions', async () => {
  const { one, two, match, id } = await talking()
  await send(one, id, 'greetings.hello')
  const stranger = await db.addMember()
  for (const player of [one, two, stranger]) {
    for (const sql of [
      'select * from interactions',
      'select * from interaction_messages',
      'select * from predefined_messages',
    ]) {
      await assert.rejects(db.as(player, sql), DENIED, sql)
    }
  }
  await assert.rejects(history(stranger, match), /match_not_found/)
  assert.deepEqual(await shown(stranger), [])
  // Nobody logged out can run anything.
  for (const sql of [
    `select * from request_interaction('${match}', 'conversation')`,
    `select * from accept_interaction('${id}')`,
    `select decline_interaction('${id}')`,
    `select cancel_interaction('${id}')`,
    `select end_interaction('${id}')`,
    `select * from send_interaction_message('${id}', 'greetings.hello', gen_random_uuid())`,
    'select * from get_my_interactions()',
    `select * from get_interaction_messages('${match}', 'conversation')`,
    `select mark_interactions_read('${match}', 'conversation')`,
  ]) {
    await assert.rejects(db.as(null, sql), DENIED, sql)
  }
})

test('history comes in bounded pages, backwards and to catch up', async () => {
  const { one, two, match, id } = await talking()
  const ids: string[] = []
  for (let n = 0; n < 7; n++) {
    ids.push((await send(n % 2 ? two : one, id, 'reactions.haha')).id)
  }
  const newest = await history(two, match, { size: 3 })
  assert.deepEqual(
    newest.map((message) => message.id),
    ids.slice(4),
  )
  const earlier = await history(two, match, { size: 3, before: newest[0].id })
  assert.deepEqual(
    earlier.map((message) => message.id),
    ids.slice(1, 4),
  )
  const missed = await history(two, match, { size: 50, after: ids[2] })
  assert.deepEqual(
    missed.map((message) => message.id),
    ids.slice(3),
  )
  for (const size of [0, 51, -1]) {
    await assert.rejects(history(two, match, { size }), /invalid_request/)
  }
  await assert.rejects(history(two, match, { before: ids[0], after: ids[1] }), /invalid_request/)
  await assert.rejects(history(two, match, { before: randomUUID() }), /invalid_request/)
  await assert.rejects(history(two, match, { kind: 'game' }), /invalid_request/)
  // History carries on across conversations in the same match.
  await end(one, id)
  const next = (await ask(two, match)).interaction_id
  await accept(one, next)
  await send(two, next, 'greetings.hello')
  const all = await history(one, match, { size: 50 })
  assert.equal(all.length, 8)
  assert.deepEqual([...new Set(all.map((message) => message.interaction_id))], [id, next])
})

test('unread counts are each player’s own, and reading isn’t shown to the other', async () => {
  const { one, two, match, id } = await talking()
  await send(one, id, 'greetings.hello')
  await send(one, id, 'general.how_are_you')
  await send(two, id, 'greetings.hi_there')
  const unread = async (player: string) =>
    (await shown(player)).find((row) => row.interaction_id === id)?.unread_count
  assert.equal(await unread(two), 2)
  assert.equal(await unread(one), 1)

  await toldNow()
  await db.as(two, 'select mark_interactions_read($1, $2)', [match, 'conversation'])
  assert.equal(await unread(two), 0)
  assert.equal(await unread(one), 1)
  // Only the reader's own devices are told.
  assert.deepEqual(await toldNow(), [`player:${two}`])
  // Reading again, with nothing new, changes nothing and tells nobody.
  await db.as(two, 'select mark_interactions_read($1, $2)', [match, 'conversation'])
  assert.deepEqual(await toldNow(), [])
  // Nor can the other player learn when it was read.
  const row = (await shown(one)).find((found) => found.interaction_id === id)
  assert.ok(row && !Object.keys(row).some((key) => key.includes('read_at')))
  await assert.rejects(
    db.as(two, 'select mark_interactions_read($1, $2)', [match, 'game']),
    /invalid_request/,
  )
})

test('both players are told about every change, with empty messages, and nobody else is', async () => {
  const { one, two, match } = await pair()
  const stranger = await db.addMember()
  await toldNow()
  const both = [`player:${one}`, `player:${two}`].sort()

  const { interaction_id: id } = await ask(one, match)
  assert.deepEqual(await toldNow(), both)
  await ask(one, match)
  assert.deepEqual(await toldNow(), [], 'asking again changes nothing, so tells nobody')
  await accept(two, id)
  assert.deepEqual(await toldNow(), both)
  await send(two, id, 'greetings.hello')
  assert.deepEqual(await toldNow(), both)
  await end(one, id)
  assert.deepEqual(await toldNow(), both)
  await end(one, id)
  assert.deepEqual(await toldNow(), [])

  const declined = (await ask(two, match, 'social')).interaction_id
  await toldNow()
  await decline(one, declined)
  assert.deepEqual(await toldNow(), both)
  const cancelled = (await ask(two, match, 'game')).interaction_id
  await toldNow()
  await cancel(two, cancelled)
  assert.deepEqual(await toldNow(), both)

  const everything = await db.owner<{ topic: string }>('select topic from realtime.messages')
  assert.equal(
    everything.some(({ topic }) => topic === `player:${stranger}`),
    false,
  )
})

test('a game interaction opens one private room for the two, where the card game is played', async () => {
  const { one, two, match } = await pair()
  const asked = await ask(one, match, 'game')
  const started = await accept(two, asked.interaction_id)
  assert.equal(started?.status, 'accepted')
  const room = started?.room_id as string
  assert.ok(room)
  // Accepting again, or asking again, gives the same room.
  assert.deepEqual(await accept(two, asked.interaction_id), started)
  assert.equal((await ask(two, match, 'game')).room_id, room)
  assert.equal((await shown(one)).find((row) => row.kind === 'game')?.room_id, room)

  const [stored] = await db.owner<Record<string, unknown>>(
    'select player_one_id, player_two_id, invitation_id, interaction_id, status from game_rooms where id = $1',
    [room],
  )
  assert.deepEqual(stored, {
    player_one_id: one,
    player_two_id: two,
    invitation_id: null,
    interaction_id: asked.interaction_id,
    status: 'active',
  })
  // Both players see the room, as with an invitation, and nobody else does. It has no
  // invitation, which is how the app knows where it came from: the column naming the
  // interaction isn't for players.
  for (const player of [one, two]) {
    assert.deepEqual(
      await db.as(player, 'select id, invitation_id from game_rooms where id = $1', [room]),
      [{ id: room, invitation_id: null }],
    )
    await assert.rejects(db.as(player, 'select interaction_id from game_rooms'), DENIED)
  }
  assert.deepEqual(
    await db.as(await db.addPlayer(), 'select id from game_rooms where id = $1', [room]),
    [],
  )

  // The game is the same game, with the player who asked going first.
  await db.ready(one, room)
  await db.ready(two, room)
  const game = await db.latestGame(room)
  assert.equal(game.status, 'active')
  assert.equal(game.current_player_id, one)
  await db.draw(one, game.id, 1)
  await db.complete(one, game.id, 1)
  assert.equal((await db.latestGame(room)).completed_turns, 1)
  assert.equal(
    (await db.as<{ username: string }>(two, 'select * from get_friend($1)', [room])).length,
    1,
  )

  // Leaving the room ends the interaction, for both.
  await db.closeRoom(two, room)
  assert.equal(await statusOf(asked.interaction_id), 'ended')
  assert.equal((await db.latestGame(room)).status, 'abandoned')
  const row = (await shown(two)).find((found) => found.interaction_id === asked.interaction_id)
  assert.equal(row?.closed_by_me, true)

  // Ending the interaction closes its room.
  const again = await ask(two, match, 'game')
  const second = (await accept(one, again.interaction_id))?.room_id as string
  assert.notEqual(second, room)
  await end(two, again.interaction_id)
  assert.equal(await roomStatus(second), 'closed')
})

test('a declined or expired game request opens nothing, and invitation links work as before', async () => {
  const { one, two, match } = await pair()
  const declined = await ask(one, match, 'game')
  await decline(two, declined.interaction_id)
  const expired = await ask(two, match, 'game')
  await db.owner(
    `update interactions set created_at = now() - interval '2 hours',
       expires_at = now() - interval '1 hour' where id = $1`,
    [expired.interaction_id],
  )
  await assert.rejects(accept(one, expired.interaction_id), /interaction_expired/)
  assert.equal(
    (
      await db.owner<{ n: number }>(
        'select count(*)::int as n from game_rooms where interaction_id in ($1, $2)',
        [declined.interaction_id, expired.interaction_id],
      )
    )[0]?.n,
    0,
  )

  // A private invitation, as in Milestone 1, between the same two players and anyone else.
  const room = await db.openRoom(one, two)
  const [stored] = await db.owner<{ invitation_id: string | null; interaction_id: string | null }>(
    'select invitation_id, interaction_id from game_rooms where id = $1',
    [room],
  )
  assert.ok(stored?.invitation_id)
  assert.equal(stored?.interaction_id, null)
  const other = await db.addPlayer()
  await db.startGame(other, one)
  // A room always has exactly one origin.
  await assert.rejects(
    db.owner(`insert into game_rooms (player_one_id, player_two_id) values ($1, $2)`, [one, two]),
    /game_rooms_one_origin/,
  )
})

test('blocking ends everything between the two, and nothing more can be asked, sent or read', async () => {
  const { one, two, match, id } = await talking()
  await send(one, id, 'greetings.hello')
  const pending = (await ask(two, match, 'social')).interaction_id
  const game = (await ask(one, match, 'game')).interaction_id
  const room = (await accept(two, game))?.room_id as string
  await toldNow()

  await db.as(two, 'select block_player($1)', [one])

  assert.equal(await statusOf(id), 'ended')
  assert.equal(await statusOf(pending), 'cancelled')
  assert.equal(await statusOf(game), 'ended')
  assert.equal(await roomStatus(room), 'closed')
  // Both apps are told, and neither learns why.
  assert.deepEqual([...new Set(await toldNow())].sort(), [`player:${one}`, `player:${two}`].sort())
  for (const player of [one, two]) {
    assert.deepEqual(await shown(player), [])
    await assert.rejects(history(player, match), /match_not_found/)
    await assert.rejects(ask(player, match), /match_not_found/)
  }
  await assert.rejects(send(one, id, 'greetings.hello'), /interaction_ended/)
  await assert.rejects(accept(one, pending), /interaction_cancelled/)
  // Unblocking brings nothing back.
  await db.as(two, 'select unblock_player($1)', [one])
  await assert.rejects(ask(one, match), /match_not_found/)
  assert.deepEqual(await shown(one), [])
})

test('removing a match ends its interactions and closes its game room', async () => {
  const { one, two, match, id } = await talking()
  const game = (await ask(two, match, 'game')).interaction_id
  const room = (await accept(one, game))?.room_id as string
  const pending = (await ask(one, match, 'social')).interaction_id
  // A room from a private invitation between the same two isn't part of the match.
  const invited = await db.openRoom(one, two)

  await db.as(one, 'select remove_match($1)', [match])

  assert.equal(await statusOf(id), 'ended')
  assert.equal(await statusOf(game), 'ended')
  assert.equal(await statusOf(pending), 'cancelled')
  assert.equal(await roomStatus(room), 'closed')
  assert.equal(await roomStatus(invited), 'active')
  for (const player of [one, two]) {
    await assert.rejects(ask(player, match), /match_not_found/)
    await assert.rejects(history(player, match), /match_not_found/)
    assert.deepEqual(await shown(player), [])
  }
})

test('a suspension closes the player’s interactions, and they can’t start, send or read any', async () => {
  const { one, two, match, id } = await talking()
  await send(two, id, 'greetings.hello')
  const pending = (await ask(two, match, 'game')).interaction_id
  const otherMatch = await pair()
  const elsewhere = (await ask(otherMatch.one, otherMatch.match)).interaction_id
  await toldNow()

  const [{ id: suspension }] = await db.owner<{ id: string }>(
    `insert into moderation_actions (user_id, action, reason, ends_at, created_by)
     values ($1, 'suspend', 'A test.', now() + interval '7 days', 'tests') returning id`,
    [one],
  )
  assert.equal(await statusOf(id), 'ended')
  assert.equal(await statusOf(pending), 'cancelled')
  // Other players' interactions carry on.
  assert.equal(await statusOf(elsewhere), 'pending')
  assert.ok((await toldNow()).includes(`player:${two}`))

  for (const call of [
    () => ask(one, match),
    () => accept(one, pending),
    () => send(one, id, 'greetings.hello'),
    () => shown(one),
    () => history(one, match),
  ]) {
    await assert.rejects(call(), /discovery_unavailable/)
  }
  // The other player doesn't see them, and can't reach them.
  assert.deepEqual(await shown(two), [])
  await assert.rejects(ask(two, match), /match_not_found/)
  await assert.rejects(history(two, match), /match_not_found/)

  // When it's lifted, their match is back, but interactions have to be asked for again.
  await db.owner('update moderation_actions set lifted_at = now() where id = $1', [suspension])
  assert.equal(await statusOf(id), 'ended')
  assert.equal((await shown(two)).find((row) => row.interaction_id === id)?.status, 'ended')
  assert.equal((await ask(two, match)).status, 'pending')
})

test('unverified players, and everyone while discovery is off, can’t use interactions', async () => {
  const { one, two, match, id } = await talking()
  const unverified = await db.addMember(undefined, { verified: false })
  for (const call of [
    () => ask(unverified, match),
    () => shown(unverified),
    () => history(unverified, match),
    () => accept(unverified, id),
    () => send(unverified, id, 'greetings.hello'),
  ]) {
    await assert.rejects(call(), /discovery_unavailable/)
  }
  // An age check that has been revoked counts as none.
  await db.recordAgeCheck(one, 'revoked')
  await assert.rejects(send(one, id, 'greetings.hello'), /discovery_unavailable/)
  assert.deepEqual(await shown(two), [])
  await db.recordAgeCheck(one, 'passed')
  await send(one, id, 'greetings.hello')

  // Switched off for everyone, as it is on the live project.
  await db.openDiscovery(false)
  try {
    for (const player of [one, two]) {
      await assert.rejects(ask(player, match), /discovery_unavailable/)
      await assert.rejects(shown(player), /discovery_unavailable/)
      await assert.rejects(send(player, id, 'greetings.hello'), /discovery_unavailable/)
    }
    // Stopping still works.
    await end(two, id)
    assert.equal(await statusOf(id), 'ended')
  } finally {
    await db.openDiscovery()
  }
})

test('deleting an account deletes its interactions and messages, and tells the other player', async () => {
  const { one, two, match, id } = await talking()
  await send(one, id, 'greetings.hello')
  await send(two, id, 'greetings.hi_there')
  const game = (await ask(one, match, 'game')).interaction_id
  const room = (await accept(two, game))?.room_id as string
  await db.as(two, `select report_player($1, 'spam', null, 'conversation')`, [one])
  await toldNow()

  await db.as(one, 'select delete_account()', [], {
    token: { amr: [{ method: 'password', timestamp: Math.floor(Date.now() / 1000) }] },
  })

  for (const [table, column] of [
    ['interactions', 'match_id'],
    ['matches', 'id'],
  ] as const) {
    assert.equal(
      (
        await db.owner<{ n: number }>(
          `select count(*)::int as n from ${table} where ${column} = $1`,
          [match],
        )
      )[0]?.n,
      0,
      table,
    )
  }
  assert.equal(
    (
      await db.owner<{ n: number }>(
        'select count(*)::int as n from interaction_messages where interaction_id = $1',
        [id],
      )
    )[0]?.n,
    0,
  )
  assert.equal(await roomStatus(room), undefined)
  assert.ok((await toldNow()).includes(`player:${two}`))
  assert.deepEqual(await shown(two), [])
  // The report is kept for moderators, without the player or the conversation.
  assert.deepEqual(
    await db.owner(
      `select reported_id, interaction_id, context from player_reports where reporter_id = $1`,
      [two],
    ),
    [{ reported_id: null, interaction_id: null, context: 'conversation' }],
  )
})

test('a report from a conversation keeps which one, for moderators only', async () => {
  const { one, two, match, id } = await talking()
  await send(one, id, 'reactions.haha')
  await db.as(two, `select report_player($1, 'harassment', null, 'conversation')`, [one])
  assert.deepEqual(
    await db.owner('select interaction_id, context from player_reports where reporter_id = $1', [
      two,
    ]),
    [{ interaction_id: id, context: 'conversation' }],
  )
  // A moderator, with the secret key, can read what was sent: ids from the list, never free text.
  assert.deepEqual(
    await db.asService(
      `select msg.message_id from player_reports r
       join interaction_messages msg on msg.interaction_id = r.interaction_id
       where r.reporter_id = $1`,
      [two],
    ),
    [{ message_id: 'reactions.haha' }],
  )
  // From anywhere else, no conversation is attached.
  const other = await db.addMember()
  await db.as(other, `select report_player($1, 'spam', null, 'conversation')`, [two])
  assert.deepEqual(
    await db.owner('select interaction_id from player_reports where reporter_id = $1', [other]),
    [{ interaction_id: null }],
  )
  await assert.rejects(
    db.as(one, `select report_player($1, 'spam', null, 'chat')`, [two]),
    /invalid_report/,
  )
  void match
})

test('asking and sending too often is refused', async () => {
  const { one, two, match, id } = await talking()
  await db.owner('delete from private.request_counts')
  await awayFromMinuteEnd()
  for (let n = 0; n < 30; n++) await send(one, id, 'reactions.haha')
  await assert.rejects(send(one, id, 'reactions.haha'), /too_many_messages/)
  // The other player isn't affected.
  await send(two, id, 'reactions.haha')

  // At most 10 requests a day in one match, however they end.
  await db.owner('delete from private.request_counts')
  const other = await pair()
  for (let n = 0; n < 10; n++) {
    const asked = await ask(other.one, other.match)
    await cancel(other.one, asked.interaction_id)
  }
  await db.owner('delete from private.request_counts')
  await assert.rejects(ask(other.one, other.match), /too_many_requests/)
  // And at most 20 requests or answers a minute.
  const third = await pair()
  const kinds = ['conversation', 'social', 'game']
  await awayFromMinuteEnd()
  await assert.rejects(
    (async () => {
      for (let n = 0; n < 21; n++) await ask(third.one, third.match, kinds[n % 3])
    })(),
    /too_many_requests/,
  )
  void match
})
