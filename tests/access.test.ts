// What players can see and change, whatever their app asks for.
import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { createDatabase } from './database.ts'

const db = await createDatabase()
after(() => db.close())

const TABLES = [
  'age_verifications',
  'ai_conversations',
  'ai_message_reports',
  'ai_messages',
  'card_game_turns',
  'couple_activities',
  'couple_activity_packs',
  'couple_consents',
  'couple_members',
  'couple_session_cards',
  'couple_sessions',
  'couples',
  'discovery_actions',
  'discovery_preferences',
  'experience_themes',
  'friendships',
  'game_cards',
  'game_invitations',
  'game_rooms',
  'game_round_responses',
  'game_sessions',
  'interaction_messages',
  'interactions',
  'matches',
  'moderation_actions',
  'player_blocks',
  'player_reports',
  'predefined_messages',
  'profiles',
  'public_profiles',
  'quiz_answers',
  'quiz_categories',
  'quiz_custom_questions',
  'quiz_questions',
  'quiz_sessions',
  'seduction_cards',
  'shop_items',
  'tic_tac_toe_games',
  'tic_tac_toe_moves',
  'truth_or_dare_games',
  'truth_or_dare_prompts',
  'truth_or_dare_segments',
  'truth_or_dare_turns',
  'view_once_photo_consents',
  'view_once_photos',
]
const DENIED = /permission denied/

test('every table has row level security', async () => {
  const tables = await db.owner(
    `select relname, relrowsecurity from pg_class
     where relnamespace = 'public'::regnamespace and relkind = 'r' order by relname`,
  )
  assert.deepEqual(
    tables,
    TABLES.map((relname) => ({ relname, relrowsecurity: true })),
  )
})

test('nobody who is logged out can read or change a table', async () => {
  for (const table of TABLES) {
    await assert.rejects(db.as(null, `select id from ${table}`), DENIED)
    await assert.rejects(db.as(null, `insert into ${table} (id) values (default)`), DENIED)
    await assert.rejects(db.as(null, `delete from ${table}`), DENIED)
  }
})

test('players can only add, change or remove the things their app needs to', async () => {
  const player = await db.addPlayer()
  for (const table of TABLES) {
    await assert.rejects(db.as(player, `insert into ${table} (id) values (default)`), DENIED)
    await assert.rejects(db.as(player, `update ${table} set id = id`), DENIED)
    await assert.rejects(db.as(player, `delete from ${table}`), DENIED)
    await assert.rejects(db.as(player, `truncate ${table}`), DENIED)
  }
})

test('every function players can run needs a login, and has a fixed search path', async () => {
  const functions = await db.owner<{ name: string; anyone: boolean; fixed: boolean }>(
    `select oid::regprocedure::text as name, has_function_privilege('anon', oid, 'execute') as anyone,
       coalesce('search_path=""' = any (proconfig), false) as fixed
     from pg_proc where pronamespace = 'public'::regnamespace`,
  )
  // 14 from Milestone 1 and Step 2, 14 for discovery, matching, blocking and reporting, 9 for
  // interactions, 4 for tic-tac-toe and what's available, 9 for players' AI conversations and
  // consent, 4 that only the AI companion's Edge Function can run, 13 for the 18+ area's
  // themed experiences, 1 for a match's game history, 2 for friends, 8 for the quiz, 11 for
  // Verdade ou Desafio, 24 for Modo Casal and its couples challenges (2 of them in Verdade ou
  // Desafio), 7 for view-once photos, 7 for Cartas da Sedução, 5 for its view-once photos, 6
  // for answers sent in the game, 8 for questions players write for the quiz and 1 for whether a
  // quiz can be skipped (designated testers), 1 for what a couple has done in the catalogue of
  // couples challenges, 7 for the moderators' console (each refuses anyone not a moderator),
  // 7 for the shop: 4 for players and 3 that only its Edge Function can run, 4 for the avatar
  // creator, and 6 for push notifications: 4 for players and 2 that only its Edge Function can run.
  assert.equal(functions.length, 172)
  for (const { name, anyone, fixed } of functions) {
    assert.equal(anyone, false, name)
    assert.equal(fixed, true, name)
  }
})

test('a function players call that is stable or immutable writes nothing, so the API can run it read-only', async () => {
  // The API (PostgREST) runs a stable or immutable function in a read-only transaction: anything
  // it, or a function it calls, writes or locks fails there. Each body is read, and so is every
  // function of the app's it calls, however deep.
  const functions = await db.owner<{ name: string; volatility: string; body: string }>(
    `select n.nspname || '.' || p.proname as name, p.provolatile as volatility, p.prosrc as body
     from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname in ('public', 'private') and p.prokind = 'f'`,
  )
  const byName = new Map(functions.map((f) => [f.name, f]))
  const WRITES =
    /\b(insert\s+into|update\s+(public|private)\.|delete\s+from|for\s+(no\s+key\s+)?update|for\s+(key\s+)?share|realtime\.send|cron\.)/i
  const writes = (name: string, seen = new Set<string>()): string | null => {
    const fn = byName.get(name)
    if (!fn || seen.has(name)) return null
    seen.add(name)
    const body = fn.body.replace(/--[^\n]*/g, '')
    const found = WRITES.exec(body)
    if (found) return `${name}: ${found[0]}`
    for (const call of body.matchAll(/\b(public|private)\.([a-z_]+)\s*\(/g)) {
      const deeper = writes(`${call[1]}.${call[2]}`, seen)
      if (deeper) return `${name} -> ${deeper}`
    }
    return null
  }
  const readOnly = await db.owner<{ name: string }>(
    `select n.nspname || '.' || p.proname as name from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.prokind = 'f' and p.provolatile <> 'v'
       and has_function_privilege('authenticated', p.oid, 'execute')`,
  )
  assert.ok(readOnly.length >= 10, `${readOnly.length} read-only functions`)
  for (const { name } of readOnly) assert.equal(writes(name), null, name)
  // And the scan finds what it's looking for: reading an experience's messages closes lapsed ones.
  assert.notEqual(writes('public.get_experience_messages'), null)
})

test('players cannot run the functions behind the scenes', async () => {
  const player = await db.addPlayer()
  await assert.rejects(db.as(player, 'select private.delete_old_records()'), DENIED)
  await assert.rejects(db.as(player, 'select * from private.game_action_counts'), DENIED)
  await assert.rejects(db.as(player, 'select * from private.request_counts'), DENIED)
  await assert.rejects(db.as(player, 'select * from private.feature_switches'), DENIED)
  await assert.rejects(db.as(player, `update private.feature_switches set enabled = true`), DENIED)
  await assert.rejects(db.as(player, 'select private.find_candidates($1)', [player]), DENIED)
  await assert.rejects(db.as(player, 'select private.is_verified_adult($1)', [player]), DENIED)
  await assert.rejects(
    db.as(player, 'select * from private.interactions_for($1)', [player]),
    DENIED,
  )
  await assert.rejects(db.as(player, 'select private.lock_players($1, $1)', [player]), DENIED)
  await assert.rejects(db.as(player, 'select private.under_report($1, $1)', [player]), DENIED)
  for (const table of [
    'ai_settings',
    'ai_requests',
    'ai_usage_counts',
    'ai_spend',
    'ai_consents',
  ]) {
    await assert.rejects(db.as(player, `select * from private.${table}`), DENIED, table)
  }
  await assert.rejects(
    db.as(player, 'update private.ai_settings set allow_mock_replies = true'),
    DENIED,
  )
  await assert.rejects(db.as(player, 'select private.lock_tic_tac_toe($1, $1)', [player]), DENIED)
  await assert.rejects(db.as(player, 'select private.can_use_ai_companion($1)', [player]), DENIED)
  await assert.rejects(
    db.as(
      player,
      `insert into private.ai_consents (player_id, notice_version, provider, language)
       values ($1, '2026-12-14-draft', 'mock', 'en')`,
      [player],
    ),
    DENIED,
  )
  await assert.rejects(
    db.as(player, 'select private.require_ai_consent($1, null)', [player]),
    DENIED,
  )
  // The 18+ area: its settings, agreements, consents and preferences, and the checks behind it.
  for (const table of [
    'experience_settings',
    'area_agreements',
    'experience_consents',
    'experience_preferences',
  ]) {
    await assert.rejects(db.as(player, `select * from private.${table}`), DENIED, table)
  }
  await assert.rejects(
    db.as(player, `update private.experience_settings set required_assurance = 'basic'`),
    DENIED,
  )
  await assert.rejects(
    db.as(
      player,
      `insert into private.area_agreements (player_id, guidelines_version, language)
       values ($1, '2026-12-15-draft', 'en')`,
      [player],
    ),
    DENIED,
  )
  await assert.rejects(
    db.as(
      player,
      `insert into private.experience_preferences (player_id, open_to_invitations, themes)
       values ($1, true, '{elegant_lounge}')`,
      [player],
    ),
    DENIED,
  )
  for (const sql of [
    'select private.can_enter_area($1)',
    'select * from private.themes_between($1, $1)',
    'select private.close_open_experiences($1, $1, null)',
    'select private.area_agreement_state($1, null)',
    'select private.area_check_until($1, null)',
  ]) {
    await assert.rejects(db.as(player, sql, [player]), DENIED, sql)
  }
  // Nor hold the area's switch, which would keep it from being turned off.
  for (const exclusive of [true, false]) {
    await assert.rejects(
      db.as(player, 'select private.lock_area_switch($1)', [exclusive]),
      DENIED,
      String(exclusive),
    )
  }
})

test('only the secret key can run the server functions of the AI companion, the shop and push notifications', async () => {
  const player = await db.addPlayer()
  const calls: [string, unknown[]][] = [
    [
      'select ai_begin_turn($1, gen_random_uuid(), null, $2, $3, $4, null, 0)',
      [player, 'hello', 'en', 'mock'],
    ],
    ['select ai_finish_turn(gen_random_uuid(), 1, $1, false, 0, 0, 0)', ['hello']],
    ['select ai_fail_turn(gen_random_uuid(), 1, $1, 0)', ['timeout']],
    ['select ai_record_blocked($1, gen_random_uuid(), $2)', [player, 'personal_info']],
    ['select * from shop_settings_for_service()', []],
    [
      "select shop_record_purchase($1, 'premium_monthly', 'test', 'test-1', null, 'test', 'active', now(), null, null)",
      [player],
    ],
    ["select shop_update_purchase('test', 'test-1', null, 'refunded', null, null)", []],
    ['select * from push_claim(10)', []],
    ["select push_report(1, true, '{}')", []],
  ]
  for (const someone of [player, null]) {
    for (const [sql, values] of calls) {
      await assert.rejects(db.as(someone, sql, values), DENIED, sql)
    }
  }
  const allowed = await db.owner<{ name: string }>(
    `select oid::regprocedure::text as name from pg_proc
     where pronamespace = 'public'::regnamespace
       and has_function_privilege('service_role', oid, 'execute')
       and not has_function_privilege('authenticated', oid, 'execute')
     order by 1`,
  )
  assert.deepEqual(
    allowed.map(({ name }) => name),
    [
      'ai_begin_turn(uuid,uuid,uuid,text,text,text,text,bigint)',
      'ai_fail_turn(uuid,integer,text,bigint)',
      'ai_finish_turn(uuid,integer,text,boolean,integer,integer,bigint)',
      'ai_record_blocked(uuid,uuid,text)',
      'push_claim(integer)',
      'push_report(bigint,boolean,text[])',
      'shop_record_purchase(uuid,text,text,text,text,text,text,timestamp with time zone,timestamp with time zone,boolean)',
      'shop_settings_for_service()',
      'shop_update_purchase(text,text,text,text,timestamp with time zone,boolean)',
    ],
  )
})

test('a table or function that a migration adds starts out private', async () => {
  await db.owner('create table new_table (id int)')
  await db.owner(`create function new_function() returns int language sql as 'select 1'`)
  const player = await db.addPlayer()
  for (const someone of [player, null]) {
    await assert.rejects(db.as(someone, 'select * from new_table'), DENIED)
    await assert.rejects(db.as(someone, 'truncate new_table'), DENIED)
    await assert.rejects(db.as(someone, 'select new_function()'), DENIED)
  }
  await db.owner('drop table new_table')
  await db.owner('drop function new_function()')
})

test('players can only see and edit their own profile', async () => {
  const [me, someone] = [await db.addPlayer('Ada'), await db.addPlayer('Grace')]
  assert.deepEqual(await db.as(me, 'select id, username from profiles'), [
    { id: me, username: 'Ada' },
  ])

  await db.as(me, `update profiles set avatar_id = 'luna'`)
  const profiles = await db.owner('select id, avatar_id from profiles where id in ($1, $2)', [
    me,
    someone,
  ])
  assert.equal(profiles.find(({ id }) => id === me)?.avatar_id, 'luna')
  assert.equal(profiles.find(({ id }) => id === someone)?.avatar_id, 'koa')
})

test('usernames are unique, and some are reserved', async () => {
  await db.addPlayer('Taken')
  const player = await db.addPlayer()
  const rename = (username: string) =>
    db.as(player, 'update profiles set username = $1', [username])

  await assert.rejects(rename('tAKEN'), /profiles_username_key/)
  await assert.rejects(rename('Admin_1'), /violates check constraint/)
  await assert.rejects(rename('a b'), /violates check constraint/)
  await rename('Free_1')
})

test('friends can see each other in an open room, and nobody else can', async () => {
  const [one, two, stranger] = [
    await db.addPlayer('One'),
    await db.addPlayer('Two'),
    await db.addPlayer(),
  ]
  const room = await db.openRoom(one, two)
  const friend = (player: string) => db.as(player, 'select * from get_friend($1)', [room])

  assert.deepEqual(await friend(one), [{ username: 'Two', avatar_id: 'koa' }])
  assert.deepEqual(await friend(two), [{ username: 'One', avatar_id: 'koa' }])
  assert.deepEqual(await friend(stranger), [])

  await db.closeRoom(one, room)
  assert.deepEqual(await friend(one), [])
})

test('players can only listen to their own live updates', async () => {
  const [one, two, stranger] = [await db.addPlayer(), await db.addPlayer(), await db.addPlayer()]
  const room = await db.openRoom(one, two)
  const canListen = async (player: string | null, topic: string) =>
    (await db.as(player, 'select 1 from realtime.messages limit 1', [], { topic })).length > 0
  const canSend = (player: string, extension: string) =>
    db
      .as(player, 'insert into realtime.messages (extension) values ($1)', [extension], {
        topic: `room:${room}`,
      })
      .then(
        () => true,
        () => false,
      )

  assert.equal(await canListen(one, `room:${room}`), true)
  assert.equal(await canListen(two, `room:${room}`), true)
  assert.equal(await canListen(stranger, `room:${room}`), false)
  assert.equal(await canListen(null, `room:${room}`), false)
  assert.equal(await canListen(one, `player:${one}`), true)
  assert.equal(await canListen(two, `player:${one}`), false)

  // They can show that they're there, but they can't send messages.
  assert.equal(await canSend(one, 'presence'), true)
  assert.equal(await canSend(one, 'broadcast'), false)
  assert.equal(await canSend(stranger, 'presence'), false)

  await db.closeRoom(one, room)
  assert.equal(await canListen(one, `room:${room}`), false)
})
