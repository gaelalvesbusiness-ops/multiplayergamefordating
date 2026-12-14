// The AI companion's database: who may use it, every limit, the history and what's kept. The
// Edge Function's side is in aiHandler.test.ts.
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { after, test } from 'node:test'
import { aiFunctions } from './aiStore.ts'
import { createDatabase } from './database.ts'

const db = await createDatabase()
after(() => db.close())
const ai = aiFunctions(db)
await db.setSwitch('ai_companion')
await db.setAiSettings({ allow_mock_replies: true })

const DENIED = /permission denied/

interface Message {
  id: string
  request_id: string
  role: string
  body: string
  status: string
  language: string
  is_mock: boolean
}

const messages = (player: string, conversation: string, before?: string, size?: number) =>
  db.as<Message>(player, 'select * from get_ai_messages($1, $2, $3)', [
    conversation,
    before ?? null,
    size ?? 30,
  ])
const conversations = (player: string) =>
  db.as<{ id: string; status: string; message_count: number; preview: string | null }>(
    player,
    'select * from get_ai_conversations()',
  )
const status = async (player: string) =>
  (
    await db.as<{
      available: boolean
      conversation_id: string | null
      daily_limit: number
      used_today: number
      max_message_length: number
    }>(player, 'select * from get_ai_companion_status()')
  )[0]
const request = async (id: string) =>
  (
    await db.owner<{
      status: string
      failure_reason: string | null
      attempt: number
      reserved_microusd: string | number
      cost_microusd: string | number
      input_tokens: number
      output_tokens: number
    }>('select * from private.ai_requests where id = $1', [id])
  )[0]
const spentToday = async () =>
  Number(
    (
      await db.owner<{ spent: string }>(
        `select coalesce(sum(spent_microusd), 0) as spent from private.ai_spend
         where day = (now() at time zone 'utc')::date`,
      )
    )[0]?.spent ?? 0,
  )
/** Settles every reply still being written, so a test starts with none. */
const settle = () =>
  db.owner(
    `update private.ai_requests set status = 'failed', failure_reason = 'provider_error',
       finished_at = now() where status = 'reserved'`,
  )
/** A whole turn: the player's message and a reply. */
async function talk(player: string, conversation: string | null = null, body = 'Hello!') {
  const id = randomUUID()
  const turn = await ai.begin(player, { request: id, conversation, body })
  await ai.finish(id, { reply: `About “${body}”.` })
  return { id, conversation: turn.conversation_id }
}

test('a turn stores the message and the reply, and the next one gets them as context', async () => {
  const sam = await db.addMember()
  const first = randomUUID()
  const turn = await ai.begin(sam, { request: first, body: '  How do I win?  ' })
  assert.equal(turn.outcome, 'started')
  assert.equal(turn.body, 'How do I win?')
  assert.equal(turn.attempt, 1)
  assert.deepEqual(turn.context, [])
  assert.equal(turn.max_reply_chars, 1500)

  const done = await ai.finish(first, { reply: 'Three in a row.' })
  assert.equal(done.outcome, 'completed')
  assert.equal(done.reply?.body, 'Three in a row.')
  assert.equal(done.reply?.status, 'shown')
  assert.equal(done.reply?.is_mock, true)

  const second = await ai.begin(sam, {
    conversation: turn.conversation_id,
    body: 'And in Spanish?',
    language: 'es',
  })
  assert.equal(second.conversation_id, turn.conversation_id)
  assert.deepEqual(second.context, [
    { role: 'player', body: 'How do I win?' },
    { role: 'companion', body: 'Three in a row.' },
  ])

  const history = await messages(sam, turn.conversation_id)
  assert.deepEqual(
    history.map((m) => [m.role, m.status, m.language]),
    [
      ['player', 'answered', 'en'],
      ['companion', 'shown', 'en'],
      ['player', 'pending', 'es'],
    ],
  )
  const [listed] = await conversations(sam)
  assert.equal(listed?.message_count, 3)
  assert.equal(listed?.preview, 'How do I win?')
  assert.equal((await status(sam))?.conversation_id, turn.conversation_id)
})

test('the same request sent again gets the same reply, and counts nothing', async () => {
  const sam = await db.addMember()
  const { id, conversation } = await talk(sam)
  const used = (await status(sam))?.used_today
  const spent = await spentToday()

  const again = await ai.begin(sam, { request: id, body: 'Something else' })
  assert.equal(again.outcome, 'duplicate')
  assert.equal(again.conversation_id, conversation)
  assert.equal(again.reply?.body, 'About “Hello!”.')
  assert.equal((await ai.finish(id)).outcome, 'duplicate')

  assert.equal((await status(sam))?.used_today, used)
  assert.equal(await spentToday(), spent)
  assert.equal((await messages(sam, conversation)).length, 2)
  // Another player can't use it.
  const kim = await db.addMember()
  await assert.rejects(ai.begin(kim, { request: id }), /invalid_request/)
})

test('nothing starts while the companion is off, or for anyone who may not use it', async () => {
  const sam = await db.addMember()
  await db.setSwitch('ai_companion', false)
  try {
    await assert.rejects(ai.begin(sam), /ai_unavailable/)
    await assert.rejects(ai.recordBlocked(sam, randomUUID()), /ai_unavailable/)
    assert.equal((await status(sam))?.available, false)
  } finally {
    await db.setSwitch('ai_companion')
  }
  assert.equal((await status(sam))?.available, true)

  // Not a verified adult.
  const unverified = await db.addMember(undefined, { verified: false })
  await assert.rejects(ai.begin(unverified), /ai_not_eligible/)
  await assert.rejects(ai.recordBlocked(unverified, randomUUID()), /ai_not_eligible/)
  assert.equal((await status(unverified))?.available, false)
  // Not a player at all.
  await assert.rejects(ai.begin(randomUUID()), /ai_not_eligible/)
  // Suspended.
  const suspended = await db.addMember()
  await db.owner(
    `insert into moderation_actions (user_id, action, reason, starts_at, ends_at, created_by)
     values ($1, 'suspend', 'A test.', now(), now() + interval '7 days', 'tests')`,
    [suspended],
  )
  await assert.rejects(ai.begin(suspended), /ai_not_eligible/)
  assert.equal((await status(suspended))?.available, false)
})

test('test replies only where they are allowed, and an outside provider only when it is on', async () => {
  const sam = await db.addMember()
  await db.setAiSettings({ allow_mock_replies: false })
  try {
    await assert.rejects(ai.begin(sam), /ai_unavailable/)
    // Nor does it fall back to the outside provider, which is off.
    await assert.rejects(ai.begin(sam, { provider: 'anthropic', model: 'x' }), /ai_unavailable/)
    assert.equal((await status(sam))?.available, false)
  } finally {
    await db.setAiSettings({ allow_mock_replies: true })
  }

  // Started while test replies were allowed, finished after they stopped being: not stored.
  const id = randomUUID()
  await ai.begin(sam, { request: id })
  await db.setAiSettings({ allow_mock_replies: false })
  try {
    await assert.rejects(ai.finish(id), /ai_unavailable/)
  } finally {
    await db.setAiSettings({ allow_mock_replies: true })
  }
  await ai.fail(id, { reason: 'configuration' })

  await db.setSwitch('ai_provider')
  try {
    const turn = await ai.begin(sam, { provider: 'anthropic', model: 'claude-haiku-5-5' })
    assert.equal(turn.outcome, 'started')
    await db.setSwitch('ai_provider', false)
    await assert.rejects(ai.begin(sam, { provider: 'anthropic' }), /ai_unavailable/)
  } finally {
    await db.setSwitch('ai_provider', false)
  }
})

test('messages must have something in them, and not too much', async () => {
  const sam = await db.addMember()
  await assert.rejects(ai.begin(sam, { body: '   ' }), /ai_message_empty/)
  await assert.rejects(ai.begin(sam, { body: 'a'.repeat(501) }), /ai_message_too_long/)
  await assert.rejects(ai.begin(sam, { language: 'fr' }), /invalid_request/)
  await assert.rejects(ai.begin(sam, { reserve: -1 }), /invalid_request/)
  await assert.rejects(ai.begin(sam, { provider: 'Not a name!' }), /invalid_request/)

  // Replies that are empty or too long are withheld, whatever the Edge Function says.
  for (const reply of ['', '   ', 'a'.repeat(1501)]) {
    const id = randomUUID()
    await ai.begin(sam, { request: id })
    const done = await ai.finish(id, { reply })
    assert.equal(done.reply?.status, 'withheld')
    assert.equal(done.reply?.body, '')
  }
})

test('one message at a time for each player, until the earlier one is given up on', async () => {
  await settle()
  const sam = await db.addMember()
  const first = randomUUID()
  const turn = await ai.begin(sam, { request: first })
  await assert.rejects(ai.begin(sam), /ai_busy/)
  // Sending the same one again while it's being answered doesn't start it twice.
  await assert.rejects(ai.begin(sam, { request: first }), /ai_in_progress/)

  // Its reply never came.
  await db.owner(
    `update private.ai_requests set started_at = now() - interval '5 minutes' where id = $1`,
    [first],
  )
  const [shown] = await messages(sam, turn.conversation_id)
  assert.equal(shown?.status, 'interrupted')
  const spent = await spentToday()
  const nextId = randomUUID()
  const next = await ai.begin(sam, { request: nextId, conversation: turn.conversation_id })
  assert.equal(next.outcome, 'started')
  // It was settled as interrupted, at the whole reservation.
  assert.equal((await request(first))?.status, 'interrupted')
  assert.equal(await spentToday(), spent + 1000)
  // A reply arriving after that is thrown away.
  assert.equal((await ai.finish(first)).outcome, 'discarded')
  // It can still be sent again, once the other has its reply.
  await ai.finish(nextId)
  const retried = await ai.begin(sam, { request: first })
  assert.equal(retried.outcome, 'started')
})

test('a message can be sent again after the provider failed, a few times', async () => {
  const sam = await db.addMember()
  await db.setAiSettings({ per_minute: 100 })
  try {
    const id = randomUUID()
    const turn = await ai.begin(sam, { request: id, body: 'Tell me a fun fact.' })
    assert.equal((await ai.fail(id, { reason: 'rate_limited', cost: 5 })).outcome, 'failed')
    let [shown] = await messages(sam, turn.conversation_id)
    assert.equal(shown?.status, 'failed')
    assert.equal(shown?.body, 'Tell me a fun fact.')

    // The second try uses the stored message, not a new one.
    const second = await ai.begin(sam, { request: id, body: 'ignored' })
    assert.equal(second.attempt, 2)
    assert.equal(second.message_id, turn.message_id)
    assert.equal(second.body, 'Tell me a fun fact.')
    // A late reply to the first try is thrown away; the second's is kept.
    assert.equal((await ai.finish(id, { attempt: 1 })).outcome, 'discarded')
    assert.equal((await ai.fail(id, { attempt: 1 })).outcome, 'discarded')
    await ai.fail(id, { attempt: 2, reason: 'timeout', cost: null })
    assert.equal(Number((await request(id))?.cost_microusd), 5 + 1000)

    await ai.begin(sam, { request: id })
    await ai.fail(id, { attempt: 3 })
    await assert.rejects(ai.begin(sam, { request: id }), /ai_retry_limit/)
    ;[shown] = await messages(sam, turn.conversation_id)
    assert.equal(shown?.status, 'failed')
  } finally {
    await db.setAiSettings({ per_minute: 6 })
  }
})

test('an unsafe message loses its text, and is never sent again', async () => {
  const sam = await db.addMember()
  const { conversation } = await talk(sam)
  const id = randomUUID()
  await ai.begin(sam, { request: id, conversation, body: 'Something the classifier flags' })
  await ai.fail(id, { reason: 'unsafe_input', cost: 3 })
  const history = await messages(sam, conversation)
  assert.deepEqual(
    history.map((m) => [m.status, m.body]),
    [
      ['answered', 'Hello!'],
      ['shown', 'About “Hello!”.'],
      ['blocked', ''],
    ],
  )
  await assert.rejects(ai.begin(sam, { request: id }), /ai_message_blocked/)
  // Nor is it in the next turn's context.
  const next = await ai.begin(sam, { conversation })
  assert.equal(next.context.length, 2)
  // Unknown reasons are refused.
  await assert.rejects(ai.fail(next.message_id, { reason: 'because' }), /invalid_request/)
})

test('messages stopped before the provider are counted, but nothing of them is stored', async () => {
  const sam = await db.addMember()
  const id = randomUUID()
  await ai.recordBlocked(sam, id, 'personal_info')
  await ai.recordBlocked(sam, id, 'personal_info')
  assert.equal((await status(sam))?.used_today, 1)
  assert.equal((await request(id))?.status, 'blocked')
  assert.deepEqual(await conversations(sam), [])
  await assert.rejects(ai.begin(sam, { request: id }), /ai_message_blocked/)
  const kim = await db.addMember()
  await assert.rejects(ai.recordBlocked(kim, id), /invalid_request/)
  await assert.rejects(ai.recordBlocked(sam, randomUUID(), 'Not a reason'), /invalid_request/)
})

test('each player has a limit a minute and a day', async () => {
  const sam = await db.addMember()
  // Counted in a minute that won't end during the test.
  await db.owner(
    `insert into private.ai_usage_counts (player_id, minute, this_minute, day, today)
     values ($1, date_trunc('minute', clock_timestamp()) + interval '1 hour', 0,
             (clock_timestamp() at time zone 'utc')::date, 0)`,
    [sam],
  )
  for (let i = 0; i < 6; i++) await talk(sam, null)
  await assert.rejects(ai.begin(sam), /ai_rate_limited/)
  // Stopped messages count too.
  await assert.rejects(ai.recordBlocked(sam, randomUUID()), /ai_rate_limited/)

  const kim = await db.addMember()
  await db.setAiSettings({ per_minute: 100, per_day: 3 })
  try {
    for (let i = 0; i < 3; i++) await talk(kim)
    await assert.rejects(ai.begin(kim), /ai_daily_limit/)
    const now = await status(kim)
    assert.equal(now?.daily_limit, 3)
    assert.equal(now?.used_today, 3)
  } finally {
    await db.setAiSettings({ per_minute: 6, per_day: 50 })
  }
})

test('the whole app has a limit on replies being written at once', async () => {
  await settle()
  await db.setAiSettings({ in_flight_total: 2 })
  const started: string[] = []
  try {
    for (let i = 0; i < 2; i++) {
      const id = randomUUID()
      await ai.begin(await db.addMember(), { request: id })
      started.push(id)
    }
    await assert.rejects(ai.begin(await db.addMember()), /ai_capacity/)
  } finally {
    for (const id of started) await ai.fail(id)
    await db.setAiSettings({ in_flight_total: 25 })
  }
})

test('spending stops at the daily and monthly budgets, counting replies being written', async () => {
  await settle()
  const spent = await spentToday()
  await db.setAiSettings({ daily_budget_microusd: spent + 2500 })
  const players = [await db.addMember(), await db.addMember(), await db.addMember()]
  try {
    const one = randomUUID()
    await ai.begin(players[0], { request: one })
    const two = randomUUID()
    // 1000 reserved for the first, 1000 for this: within 2500.
    await ai.begin(players[1], { request: two })
    // A third would make 3000.
    await assert.rejects(ai.begin(players[2]), /ai_budget_reached/)
    // Costs are settled at what they were, never more than a turn's limit.
    await ai.finish(one, { cost: 10 })
    await ai.finish(two, { cost: 10_000_000 })
    assert.equal(await spentToday(), spent + 10 + 100_000)
    await assert.rejects(ai.begin(players[2]), /ai_budget_reached/)
    // Reservations are at least the minimum, and at most a turn's limit.
    await db.setAiSettings({ daily_budget_microusd: 1_000_000_000 })
    const big = randomUUID()
    await ai.begin(players[2], { request: big, reserve: 1_000_000 })
    assert.equal(Number((await request(big))?.reserved_microusd), 100_000)
    await ai.fail(big, { cost: 0 })

    const month = Number(
      (
        await db.owner<{ spent: string }>(
          `select sum(spent_microusd) as spent from private.ai_spend
           where day >= date_trunc('month', (now() at time zone 'utc'))::date`,
        )
      )[0]?.spent,
    )
    await db.setAiSettings({ monthly_budget_microusd: month + 500 })
    await assert.rejects(ai.begin(players[2]), /ai_budget_reached/)
  } finally {
    await db.setAiSettings({
      daily_budget_microusd: 2_000_000,
      monthly_budget_microusd: 30_000_000,
    })
  }
})

test('conversations: a new one ends the open one, and only the newest are kept', async () => {
  const sam = await db.addMember()
  await db.setAiSettings({ per_minute: 100, max_conversations: 2 })
  try {
    const first = (await talk(sam)).conversation
    const second = (await talk(sam)).conversation
    let listed = await conversations(sam)
    assert.deepEqual(
      listed.map((c) => [c.id, c.status]),
      [
        [second, 'open'],
        [first, 'ended'],
      ],
    )
    await assert.rejects(ai.begin(sam, { conversation: first }), /ai_conversation_ended/)
    const third = (await talk(sam)).conversation
    listed = await conversations(sam)
    assert.deepEqual(
      listed.map((c) => c.id),
      [third, second],
    )
    await assert.rejects(messages(sam, first), /ai_conversation_not_found/)
  } finally {
    await db.setAiSettings({ per_minute: 6, max_conversations: 20 })
  }
})

test('a conversation has a limit on its length', async () => {
  const sam = await db.addMember()
  await db.setAiSettings({ max_messages_per_conversation: 4 })
  try {
    const { conversation } = await talk(sam)
    await talk(sam, conversation)
    await assert.rejects(ai.begin(sam, { conversation }), /ai_conversation_full/)
  } finally {
    await db.setAiSettings({ max_messages_per_conversation: 200 })
  }
})

test('the context sent with a message is limited, newest kept', async () => {
  const sam = await db.addMember()
  await db.setAiSettings({ per_minute: 100, context_messages: 3, context_chars: 25 })
  try {
    let { conversation } = await talk(sam, null, 'one')
    for (const body of ['two', 'three']) ({ conversation } = await talk(sam, conversation, body))
    const turn = await ai.begin(sam, { conversation, body: 'four' })
    // Of the last three messages, those within 25 characters, oldest first.
    assert.deepEqual(turn.context, [
      { role: 'player', body: 'three' },
      { role: 'companion', body: 'About “three”.' },
    ])
  } finally {
    await db.setAiSettings({ per_minute: 6, context_messages: 12, context_chars: 6000 })
  }
})

test('history is read a page at a time, newest page first', async () => {
  const sam = await db.addMember()
  await db.setAiSettings({ per_minute: 100 })
  try {
    let conversation: string | null = null
    for (let i = 1; i <= 5; i++) ({ conversation } = await talk(sam, conversation, `m${i}`))
    const id = conversation as string
    const newest = await messages(sam, id, undefined, 4)
    assert.deepEqual(
      newest.map((m) => m.body),
      ['m4', 'About “m4”.', 'm5', 'About “m5”.'],
    )
    const older = await messages(sam, id, newest[0]?.id, 4)
    assert.deepEqual(
      older.map((m) => m.body),
      ['m2', 'About “m2”.', 'm3', 'About “m3”.'],
    )
    const oldest = await messages(sam, id, older[0]?.id, 4)
    assert.deepEqual(
      oldest.map((m) => m.body),
      ['m1', 'About “m1”.'],
    )
    // Pages are at most 50.
    assert.equal((await messages(sam, id, undefined, 1000)).length, 10)
  } finally {
    await db.setAiSettings({ per_minute: 6 })
  }
})

test('only the player can see, end or delete their conversations', async () => {
  const sam = await db.addMember()
  const kim = await db.addMember()
  const { conversation } = await talk(sam)
  const [, reply] = await messages(sam, conversation)

  await assert.rejects(messages(kim, conversation), /ai_conversation_not_found/)
  await assert.rejects(
    db.as(kim, 'select end_ai_conversation($1)', [conversation]),
    /ai_conversation_not_found/,
  )
  await assert.rejects(
    db.as(kim, 'select delete_ai_conversation($1)', [conversation]),
    /ai_conversation_not_found/,
  )
  await assert.rejects(
    db.as(kim, 'select report_ai_message($1, $2)', [reply?.id, 'unsafe']),
    /ai_message_not_found/,
  )
  await assert.rejects(ai.begin(kim, { conversation }), /ai_conversation_not_found/)
  assert.deepEqual(await conversations(kim), [])
  await db.as(kim, 'select delete_ai_history()')
  assert.equal((await messages(sam, conversation)).length, 2)

  // Not even directly, and not logged out.
  for (const table of ['ai_conversations', 'ai_messages', 'ai_message_reports']) {
    await assert.rejects(db.as(sam, `select * from ${table}`), DENIED)
    await assert.rejects(db.as(null, `select * from ${table}`), DENIED)
  }
  await assert.rejects(db.as(null, 'select * from get_ai_conversations()'), DENIED)
  await assert.rejects(db.as(sam, 'select * from private.ai_requests'), DENIED)
})

test('ending and deleting conversations, and the whole history', async () => {
  const sam = await db.addMember()
  await db.setAiSettings({ per_minute: 100 })
  try {
    const { conversation } = await talk(sam)
    await db.as(sam, 'select end_ai_conversation($1)', [conversation])
    await db.as(sam, 'select end_ai_conversation($1)', [conversation])
    assert.equal((await status(sam))?.conversation_id, null)
    assert.equal((await messages(sam, conversation)).length, 2)

    await db.as(sam, 'select delete_ai_conversation($1)', [conversation])
    await assert.rejects(messages(sam, conversation), /ai_conversation_not_found/)

    // A reply being written while its conversation is deleted is thrown away, and paid for.
    const id = randomUUID()
    const turn = await ai.begin(sam, { request: id })
    await db.as(sam, 'select delete_ai_conversation($1)', [turn.conversation_id])
    const spent = await spentToday()
    assert.equal((await ai.finish(id, { cost: 7 })).outcome, 'discarded')
    assert.equal(await spentToday(), spent + 7)
    assert.equal(
      (await db.owner('select 1 from ai_messages where request_id = $1', [id])).length,
      0,
    )

    await talk(sam)
    await talk(sam)
    await db.as(sam, 'select delete_ai_history()')
    assert.deepEqual(await conversations(sam), [])
    assert.equal(
      (
        await db.owner(
          'select 1 from ai_messages m join ai_conversations c on c.id = m.conversation_id where c.player_id = $1',
          [sam],
        )
      ).length,
      0,
    )
  } finally {
    await db.setAiSettings({ per_minute: 6 })
  }
})

test('replies can be reported once, and the report outlives the conversation', async () => {
  const sam = await db.addMember()
  const { conversation } = await talk(sam)
  const [mine, reply] = await messages(sam, conversation)
  const report = (id: string | undefined, reason = 'inaccurate', details: string | null = null) =>
    db.as(sam, 'select report_ai_message($1, $2, $3)', [id, reason, details])

  await assert.rejects(report(mine?.id), /ai_message_not_found/)
  await assert.rejects(report(reply?.id, 'rude'), /invalid_report/)
  await assert.rejects(report(reply?.id, 'other', 'x'.repeat(1001)), /invalid_report/)
  await report(reply?.id, 'inaccurate', '  That is wrong.  ')
  await assert.rejects(report(reply?.id), /already_reported/)

  await db.as(sam, 'select delete_ai_conversation($1)', [conversation])
  const [kept] = await db.asService<{
    reporter_id: string
    message_id: string | null
    reason: string
    details: string
    reply_text: string
    status: string
  }>('select * from ai_message_reports where reporter_id = $1', [sam])
  assert.equal(kept?.message_id, null)
  assert.equal(kept?.reply_text, 'About “Hello!”.')
  assert.equal(kept?.details, 'That is wrong.')
  assert.equal(kept?.status, 'open')
  // Moderators can read them, not change them, with the secret key.
  await assert.rejects(db.asService(`update ai_message_reports set status = 'dismissed'`), DENIED)
})

test('deleting an account deletes everything the companion kept about it', async () => {
  const sam = await db.addMember()
  await db.setAiSettings({ per_minute: 100 })
  try {
    const { conversation } = await talk(sam)
    const [, reply] = await messages(sam, conversation)
    await db.as(sam, 'select report_ai_message($1, $2)', [reply?.id, 'other'])
    const pending = randomUUID()
    await ai.begin(sam, { request: pending, conversation })

    await db.as(sam, 'select delete_account()', [], {
      token: { amr: [{ method: 'password', timestamp: Math.floor(Date.now() / 1000) - 10 }] },
    })
    for (const [table, column] of [
      ['ai_conversations', 'player_id'],
      ['ai_message_reports', 'reporter_id'],
      ['private.ai_requests', 'player_id'],
      ['private.ai_usage_counts', 'player_id'],
    ]) {
      assert.equal(
        (await db.owner(`select 1 from ${table} where ${column} = $1`, [sam])).length,
        0,
        table,
      )
    }
    // The reply being written when it happened is paid for, and goes nowhere.
    const spent = await spentToday()
    assert.equal((await ai.finish(pending, { cost: 9 })).outcome, 'discarded')
    assert.equal(await spentToday(), spent + 9)
  } finally {
    await db.setAiSettings({ per_minute: 6 })
  }
})

test('old records are deleted on schedule', async () => {
  const sam = await db.addMember()
  const { id, conversation } = await talk(sam)
  const [, reply] = await messages(sam, conversation)
  await db.as(sam, 'select report_ai_message($1, $2)', [reply?.id, 'other'])
  const recent = await talk(sam)

  await db.owner(
    `update ai_conversations set last_message_at = now() - interval '13 months' where id = $1`,
    [conversation],
  )
  await db.owner(
    `update private.ai_requests set created_at = now() - interval '91 days' where id = $1`,
    [id],
  )
  await db.owner(
    `update private.ai_usage_counts set day = day - 1, minute = minute - interval '1 day'
     where player_id = $1`,
    [sam],
  )
  await db.owner(
    `insert into private.ai_spend (day, spent_microusd)
     values ((now() at time zone 'utc')::date - 401, 5), ((now() at time zone 'utc')::date - 399, 5)
     on conflict do nothing`,
  )
  await db.owner(
    `update ai_message_reports set status = 'dismissed', reviewed_at = now() - interval '25 months'
     where reporter_id = $1`,
    [sam],
  )

  await db.owner('select private.delete_old_records()')

  const left = async (sql: string, values: unknown[] = []) => (await db.owner(sql, values)).length
  assert.equal(await left('select 1 from ai_conversations where id = $1', [conversation]), 0)
  assert.equal(await left('select 1 from ai_conversations where id = $1', [recent.conversation]), 1)
  assert.equal(await left('select 1 from private.ai_requests where id = $1', [id]), 0)
  assert.equal(await left('select 1 from private.ai_requests where id = $1', [recent.id]), 1)
  assert.equal(await left('select 1 from private.ai_usage_counts where player_id = $1', [sam]), 0)
  assert.equal(
    await left(`select 1 from private.ai_spend where day = (now() at time zone 'utc')::date - 401`),
    0,
  )
  assert.equal(
    await left(`select 1 from private.ai_spend where day = (now() at time zone 'utc')::date - 399`),
    1,
  )
  assert.equal(await left('select 1 from ai_message_reports where reporter_id = $1', [sam]), 0)
})
