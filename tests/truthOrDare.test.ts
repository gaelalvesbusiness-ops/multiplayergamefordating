// Verdade ou Desafio: a truth-or-dare game for two around a wheel (add_truth_or_dare.sql). The
// database invites, agrees the level, spins, draws and keeps the turns, whatever the app asks.
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { awayFromMinuteEnd, createDatabase } from './database.ts'

const db = await createDatabase()
after(() => db.close())
before(async () => {
  await db.openDiscovery()
  await db.setSwitch('truth_or_dare')
})

const DENIED = /permission denied/

interface Game {
  game_id: string
  context: string
  match_id: string | null
  room_id: string | null
  partner_id: string
  partner_username: string
  invited_by_me: boolean
  status: string
  turn_count: number
  turn_number: number
  my_turn: boolean
  turn_status: string | null
  level: number | null
  my_level: number | null
  partner_has_chosen: boolean
  max_level: number
  proposed_level: number | null
  proposed_by_me: boolean
  segments: string[]
  done_count: number
  passed_count: number
  expires_at: Date
  created_at: Date
  closed_by_me: boolean
}

interface Turn {
  turn_number: number
  by_me: boolean
  segment_id: string
  landing: number
  chosen_kind: string | null
  prompt_id: string | null
  level: number
  status: string
  resolved_by_me: boolean
}

interface Spin {
  spun_turn: number
  segment_id: string
  landing: number
  turn_status: string
  prompt_id: string | null
}

const invite = async (player: string, partner: string, turns: number | null = null) =>
  (
    await db.as<{ game_id: string; status: string }>(
      player,
      'select * from invite_to_truth_or_dare($1, $2)',
      [partner, turns],
    )
  )[0]
const accept = async (player: string, game: string) =>
  (await db.as<{ status: string }>(player, 'select accept_truth_or_dare($1) as status', [game]))[0]
    .status
const close = async (player: string, game: string) =>
  (await db.as<{ status: string }>(player, 'select close_truth_or_dare($1) as status', [game]))[0]
    .status
const setLevel = async (player: string, game: string, level: number) =>
  (
    await db.as<{ status: string; game_level: number | null; proposed_level: number | null }>(
      player,
      'select * from set_truth_or_dare_level($1, $2)',
      [game, level],
    )
  )[0]
const answerRaise = async (player: string, game: string, yes: boolean) =>
  (
    await db.as<{ level: number }>(player, 'select answer_truth_or_dare_raise($1, $2) as level', [
      game,
      yes,
    ])
  )[0].level
const spin = async (player: string, game: string, turn: number) =>
  (await db.as<Spin>(player, 'select * from spin_truth_or_dare($1, $2)', [game, turn]))[0]
const choose = async (player: string, game: string, turn: number, kind: string) =>
  (
    await db.as<{ prompt: string }>(
      player,
      'select choose_truth_or_dare_for_partner($1, $2, $3) as prompt',
      [game, turn, kind],
    )
  )[0].prompt
const resolve = async (player: string, game: string, turn: number, outcome: string) =>
  (
    await db.as<{ status: string }>(
      player,
      'select resolve_truth_or_dare_turn($1, $2, $3) as status',
      [game, turn, outcome],
    )
  )[0].status
const games = (player: string) => db.as<Game>(player, 'select * from get_my_truth_or_dare_games()')
const gameOf = async (player: string, game: string) =>
  (await games(player)).find((row) => row.game_id === game)
const turns = (player: string, game: string) =>
  db.as<Turn>(player, 'select * from get_truth_or_dare_turns($1)', [game])
const partners = (player: string) =>
  db.as<{ player_id: string; context: string; room_id: string | null }>(
    player,
    'select * from get_truth_or_dare_partners()',
  )
const statusOf = async (game: string) =>
  (
    await db.owner<{ status: string; closed_reason: string | null; level: number | null }>(
      'select status, closed_reason, level from truth_or_dare_games where id = $1',
      [game],
    )
  )[0]
const promptOf = async (id: string) =>
  (
    await db.owner<{ kind: string; level: number }>(
      'select kind, level from truth_or_dare_prompts where id = $1',
      [id],
    )
  )[0]

/** The topics told about games since the last call, and that the messages were empty. */
async function toldNow(): Promise<string[]> {
  const sent = await db.owner<{ topic: string; payload: object }>(
    `select topic, payload from realtime.messages where event = 'truth_or_dare' order by topic`,
  )
  await db.owner('truncate realtime.messages')
  for (const { payload } of sent) assert.deepEqual(payload, {})
  return [...new Set(sent.map(({ topic }) => topic))]
}
const topics = (...players: string[]) => players.map((player) => `player:${player}`).sort()

const suspend = async (player: string) =>
  (
    await db.asService<{ id: string }>(
      `insert into moderation_actions (user_id, action, reason, created_by)
       values ($1, 'suspend', 'test', 'moderator') returning id`,
      [player],
    )
  )[0].id

/** Two players who are friends: one invited the other, and their room has closed. */
async function friends(make = () => db.addPlayer()) {
  const one = await make()
  const two = await make()
  const room = await db.openRoom(one, two)
  await db.closeRoom(one, room)
  return { one, two }
}

/** A verified adult who can enter the 18+ area: a recent high-assurance check, guidelines agreed. */
async function areaMember(): Promise<string> {
  const player = await db.addMember()
  await db.recordAgeCheck(player, 'passed', { assurance: 'high' })
  const [{ version }] = await db.owner<{ version: string }>(
    'select guidelines_version as version from private.experience_settings',
  )
  await db.as(player, 'select give_area_agreement($1, $2)', [version, 'pt-BR'])
  return player
}

/** A game between two friends, at the levels they choose, being played. */
async function started(
  levels: [number, number] = [1, 1],
  count: number | null = null,
  make?: () => Promise<string>,
) {
  const players = await friends(make)
  const { game_id } = await invite(players.one, players.two, count)
  await accept(players.two, game_id)
  await setLevel(players.one, game_id, levels[0])
  await setLevel(players.two, game_id, levels[1])
  return { ...players, game: game_id }
}

/** Whose turn `turn` is: the player who invited has the odd ones. */
const turnOf = (players: { one: string; two: string }, turn: number) =>
  turn % 2 === 1 ? players.one : players.two

/** Plays turn `turn` through: its player spins, then says they did it (or chooses, if asked). */
async function playTurn(players: { one: string; two: string; game: string }, turn: number) {
  const player = turnOf(players, turn)
  const other = player === players.one ? players.two : players.one
  const result = await spin(player, players.game, turn)
  if (result.turn_status === 'choosing') await choose(other, players.game, turn, 'truth')
  return resolve(player, players.game, turn, 'done')
}

/** Only these segments are on, while `run` runs: the wheel is drawn again at each spin. */
async function onlySegments<T>(segments: string[], run: () => Promise<T>): Promise<T> {
  await db.owner(
    `update truth_or_dare_segments set is_active = id = any ($1::text[])
     where id in ('truth', 'dare', 'surprise', 'special', 'partner_choice')`,
    [segments],
  )
  try {
    return await run()
  } finally {
    await db.owner(
      `update truth_or_dare_segments set is_active = true
       where id in ('truth', 'dare', 'surprise', 'special', 'partner_choice')`,
    )
  }
}

// --- The switch, partners and invitations ----------------------------------------------------

test('the game is off until the project turns it on', async () => {
  await db.setSwitch('truth_or_dare', false)
  try {
    const { one, two } = await friends()
    const available = await db.as<{ feature: string; available: boolean }>(
      one,
      'select * from get_feature_availability()',
    )
    assert.deepEqual(
      available.find(({ feature }) => feature === 'truth_or_dare'),
      { feature: 'truth_or_dare', available: false },
    )
    await assert.rejects(invite(one, two), /truth_or_dare_unavailable/)
    await assert.rejects(games(one), /truth_or_dare_unavailable/)
    await assert.rejects(partners(one), /truth_or_dare_unavailable/)
  } finally {
    await db.setSwitch('truth_or_dare')
  }
})

test('players can invite their matches, their friends, and the other player in their room', async () => {
  const [member, match, friend, roommate, stranger] = [
    await db.addMember(),
    await db.addMember(),
    await db.addPlayer(),
    await db.addPlayer(),
    await db.addPlayer(),
  ]
  const matchId = await db.makeMatch(member, match)
  const room = await db.openRoom(member, friend)
  await db.closeRoom(member, room)
  const shared = await db.openRoom(roommate, member)
  await db.as(member, 'select remove_friend($1)', [roommate])

  const found = await partners(member)
  const contexts = Object.fromEntries(found.map((row) => [row.player_id, row.context]))
  assert.deepEqual(contexts, { [match]: 'match', [friend]: 'friend', [roommate]: 'room' })
  assert.equal(found.find((row) => row.player_id === roommate)?.room_id, shared)

  const asMatch = await invite(member, match)
  assert.equal((await gameOf(member, asMatch.game_id))?.match_id, matchId)
  const inRoom = await invite(member, roommate)
  assert.equal((await gameOf(roommate, inRoom.game_id))?.room_id, shared)
  await assert.rejects(invite(member, stranger), /truth_or_dare_partner_not_found/)
  await assert.rejects(invite(member, member), /invalid_request/)
})

test('an invitation waits an hour, has 10 turns unless chosen, and is accepted by the other player', async () => {
  const { one, two } = await friends()
  const before = Date.now()
  const { game_id, status } = await invite(one, two)
  assert.equal(status, 'invited')
  const mine = await gameOf(one, game_id)
  const theirs = await gameOf(two, game_id)
  assert.equal(mine?.invited_by_me, true)
  assert.equal(theirs?.invited_by_me, false)
  assert.equal(mine?.turn_count, 10)
  const waits = new Date(String(mine?.expires_at)).getTime() - before
  assert.ok(waits > 59 * 60_000 && waits <= 61 * 60_000, `waits ${waits} ms`)

  await assert.rejects(accept(one, game_id), /own_request/)
  assert.equal(await accept(two, game_id), 'setup')
  assert.equal(await accept(two, game_id), 'setup', 'accepting again is fine')

  const other = await friends()
  const longer = await invite(other.one, other.two, 20)
  assert.equal((await gameOf(other.two, longer.game_id))?.turn_count, 20)
  for (const count of [0, 3, 42, -2]) {
    await assert.rejects(invite(other.two, other.one, count), /invalid_request/, String(count))
  }
})

test('two players have one game open at a time; inviting each other is a yes', async () => {
  const { one, two } = await friends()
  const first = await invite(one, two)
  assert.deepEqual(await invite(one, two), first, 'the same invitation')
  assert.deepEqual(await invite(two, one), { game_id: first.game_id, status: 'setup' })
  await assert.rejects(invite(one, two), /truth_or_dare_already_open/)
})

test('invitations can be declined, cancelled and run out; games can be left at any time', async () => {
  const { one, two } = await friends()
  const declined = await invite(one, two)
  assert.equal(await close(two, declined.game_id), 'declined')
  await assert.rejects(invite(one, two), /request_cooldown/)
  await assert.rejects(accept(two, declined.game_id), /truth_or_dare_declined/)

  const them = await friends()
  const cancelled = await invite(them.one, them.two)
  assert.equal(await close(them.one, cancelled.game_id), 'cancelled')
  assert.equal(await close(them.one, cancelled.game_id), 'cancelled', 'again changes nothing')
  const late = await invite(them.one, them.two)
  await db.owner(
    `update truth_or_dare_games set expires_at = now() - interval '1 second' where id = $1`,
    [late.game_id],
  )
  await assert.rejects(accept(them.two, late.game_id), /truth_or_dare_expired/)

  // Leaving while choosing levels, or in the middle of a turn: ended for both, nothing else.
  const setup = await friends()
  const inSetup = await invite(setup.one, setup.two)
  await accept(setup.two, inSetup.game_id)
  assert.equal(await close(setup.two, inSetup.game_id), 'ended')

  const playing = await started()
  await spin(playing.one, playing.game, 1)
  assert.equal(await close(playing.two, playing.game), 'ended')
  assert.deepEqual(await statusOf(playing.game), {
    status: 'ended',
    closed_reason: 'left',
    level: 1,
  })
  await assert.rejects(spin(playing.two, playing.game, 2), /truth_or_dare_closed/)
  const again = await invite(playing.two, playing.one)
  assert.equal(again.status, 'invited', 'leaving costs nothing: they can play again at once')
})

test('invitations that come to nothing are limited, games that are played are not', async () => {
  const { one, two } = await friends()
  const earlier = (status: string, count: number, players = [one, two]) =>
    db.owner(
      `insert into truth_or_dare_games (context, player_one_id, player_two_id, turn_count, status,
         expires_at, accepted_at, started_at, level, player_one_level, player_two_level,
         completed_at, closed_at, closed_reason)
       select 'friend', $1, $2, 10, $3, now(),
         case when $3 = 'completed' then now() end, case when $3 = 'completed' then now() end,
         case when $3 = 'completed' then 1 end, case when $3 = 'completed' then 1 end,
         case when $3 = 'completed' then 1 end, case when $3 = 'completed' then now() end,
         case when $3 = 'completed' then null else now() end,
         case when $3 = 'completed' then null else $3 end
       from generate_series(1, $4)`,
      [...players, status, count],
    )
  await earlier('cancelled', 10)
  await assert.rejects(invite(one, two), /too_many_requests/)
  // The other player can still invite.
  const theirs = await invite(two, one)
  assert.equal(await accept(one, theirs.game_id), 'setup')

  // Games that were played don't count.
  const other = await friends()
  await earlier('completed', 30, [other.one, other.two])
  assert.equal((await invite(other.one, other.two)).status, 'invited')
})

// --- Levels -----------------------------------------------------------------------------------

test('each player chooses a level privately; the game starts at the lower once both have', async () => {
  const { one, two } = await friends()
  const { game_id } = await invite(one, two)
  await accept(two, game_id)
  await assert.rejects(spin(one, game_id, 1), /truth_or_dare_not_started/)

  assert.deepEqual(await setLevel(two, game_id, 2), {
    status: 'setup',
    game_level: null,
    proposed_level: null,
  })
  const waiting = await gameOf(one, game_id)
  assert.equal(waiting?.partner_has_chosen, true)
  assert.equal(waiting?.my_level, null)
  assert.equal(waiting?.level, null, 'nothing about the other’s choice but that they made it')

  // Either can change their mind until both have chosen.
  await setLevel(two, game_id, 1)
  assert.deepEqual(await setLevel(one, game_id, 2), {
    status: 'active',
    game_level: 1,
    proposed_level: null,
  })
  const mine = await gameOf(one, game_id)
  const theirs = await gameOf(two, game_id)
  assert.equal(mine?.my_level, 2)
  assert.equal(theirs?.my_level, 1)
  assert.equal(mine?.level, 1)
  assert.equal(mine?.max_level, 2, 'without the 18+ area, levels 1 and 2')
  assert.ok((mine?.segments.length ?? 0) >= 4)
  for (const bad of [0, 5, -1]) {
    await assert.rejects(setLevel(one, game_id, bad), /invalid_request/, String(bad))
  }
})

test('levels 3 and 4 need both players to be able to enter the 18+ area', async () => {
  let off: Awaited<ReturnType<typeof started>> | undefined
  await db.setSwitch('adult_area')
  try {
    // Only one of the two can: the other can't choose above 2, and the game stays at 2 at most.
    const adult = await areaMember()
    const plain = await db.addMember()
    const room = await db.openRoom(adult, plain)
    await db.closeRoom(adult, room)
    const { game_id } = await invite(adult, plain)
    await accept(plain, game_id)
    await assert.rejects(setLevel(plain, game_id, 3), /level_unavailable/)
    await setLevel(adult, game_id, 4)
    await setLevel(plain, game_id, 2)
    assert.equal((await statusOf(game_id)).level, 2)
    await assert.rejects(setLevel(adult, game_id, 3), /level_unavailable/, 'can’t even ask')
    assert.equal((await gameOf(adult, game_id))?.max_level, 4)
    assert.equal((await gameOf(plain, game_id))?.max_level, 2)

    // Both can: the game goes as far as both chose.
    const both = await started([4, 3], null, areaMember)
    assert.equal((await statusOf(both.game)).level, 3)
    const turn = await spin(both.one, both.game, 1)
    if (turn.prompt_id) assert.ok((await promptOf(turn.prompt_id)).level <= 3)
    // Going lower drops a request to go higher.
    assert.equal((await setLevel(both.two, both.game, 4)).proposed_level, 4)
    assert.deepEqual(await setLevel(both.one, both.game, 2), {
      status: 'active',
      game_level: 2,
      proposed_level: null,
    })
    off = await started([2, 2], null, areaMember)
  } finally {
    await db.setSwitch('adult_area', false)
  }

  // The area switched off: nobody can go above 2, not even those who could before.
  assert.ok(off)
  await assert.rejects(setLevel(off.one, off.game, 3), /level_unavailable/)
  assert.equal((await gameOf(off.one, off.game))?.max_level, 2)
})

test('a game above 2 drops to 2 as soon as either player can’t enter the 18+ area', async () => {
  await db.setSwitch('adult_area')
  try {
    const { one, two, game } = await started([4, 4], null, areaMember)
    await onlySegments(['truth'], async () => {
      const first = await spin(one, game, 1)
      assert.equal((await promptOf(String(first.prompt_id))).level, 4)
      // Two's check runs out, as time passes.
      await db.owner('alter table age_verifications disable trigger close_experiences_on_age_check')
      try {
        await db.owner(
          `update age_verifications set checked_at = now() - interval '25 hours'
           where user_id = $1 and assurance = 'high'`,
          [two],
        )
      } finally {
        await db.owner(
          'alter table age_verifications enable trigger close_experiences_on_age_check',
        )
      }
      const now = await gameOf(one, game)
      assert.equal(now?.level, 2, 'the next read drops it')
      const [turn] = await turns(two, game)
      assert.ok(
        turn.level <= 2 && (await promptOf(String(turn.prompt_id))).level <= 2,
        'the prompt on screen is replaced by one at 2 or below',
      )
    })
  } finally {
    await db.setSwitch('adult_area', false)
  }
})

test('either player lowers the level at once; going up takes both', async () => {
  const { one, two, game } = await started([2, 2])
  // Down, alone, at once.
  assert.deepEqual(await setLevel(two, game, 1), {
    status: 'active',
    game_level: 1,
    proposed_level: null,
  })
  // Up: a request, until the other says yes.
  assert.deepEqual(await setLevel(two, game, 2), {
    status: 'active',
    game_level: 1,
    proposed_level: 2,
  })
  const asked = await gameOf(one, game)
  assert.equal(asked?.proposed_level, 2)
  assert.equal(asked?.proposed_by_me, false)
  assert.equal((await gameOf(two, game))?.proposed_by_me, true)
  await assert.rejects(setLevel(one, game, 2), /raise_pending/, 'one request at a time')
  assert.equal(await answerRaise(two, game, true), 1, 'not their own')
  assert.equal(await answerRaise(one, game, false), 1)
  assert.equal((await statusOf(game)).level, 1)

  await setLevel(two, game, 2)
  assert.equal(await answerRaise(one, game, true), 2)
  assert.equal((await statusOf(game)).level, 2)
  assert.equal((await gameOf(one, game))?.proposed_level, null)

  // Asking for the level the game is at takes back the player's own request.
  await setLevel(one, game, 1)
  await setLevel(two, game, 2)
  await setLevel(two, game, 1)
  assert.equal((await gameOf(one, game))?.proposed_level, null)
  assert.equal((await statusOf(game)).level, 1)
})

test('lowering the level replaces a prompt on screen that’s now above it', async () => {
  const { one, two, game } = await started([2, 2])
  await db.owner(`update truth_or_dare_prompts set is_active = level = 2 where kind = 'dare'`)
  try {
    await onlySegments(['dare'], async () => {
      const first = await spin(one, game, 1)
      assert.equal((await promptOf(String(first.prompt_id))).level, 2)
      await db.owner(`update truth_or_dare_prompts set is_active = true where kind = 'dare'`)
      await setLevel(two, game, 1)
      const [turn] = await turns(one, game)
      assert.equal(turn.status, 'open')
      assert.equal(turn.level, 1)
      assert.notEqual(turn.prompt_id, first.prompt_id)
      assert.equal((await promptOf(String(turn.prompt_id))).level, 1)
    })
  } finally {
    await db.owner(`update truth_or_dare_prompts set is_active = true where kind = 'dare'`)
  }
})

// --- Spins and turns --------------------------------------------------------------------------

test('the server spins: both players see the same result, told at once', async () => {
  const { one, two, game } = await started([2, 2])
  await db.owner('truncate realtime.messages')
  const result = await spin(one, game, 1)
  assert.deepEqual(await toldNow(), topics(one, two))

  const game1 = await gameOf(one, game)
  assert.ok(game1?.segments.includes(result.segment_id))
  assert.ok(result.landing > 0.1 && result.landing < 0.9)
  const [mine] = await turns(one, game)
  const [theirs] = await turns(two, game)
  for (const key of ['turn_number', 'segment_id', 'landing', 'prompt_id', 'status'] as const) {
    assert.equal(mine[key], theirs[key], key)
  }
  assert.equal(mine.by_me, true)
  assert.equal(theirs.by_me, false)
  if (result.prompt_id) {
    const prompt = await promptOf(result.prompt_id)
    assert.ok(prompt.level <= 2)
  }
})

test('a second spin, a retry or two spins at once spin once', async () => {
  const { one, two, game } = await started()
  const first = await spin(one, game, 1)
  assert.deepEqual(await spin(one, game, 1), first, 'the same result again')
  const results = await Promise.allSettled([spin(one, game, 1), spin(two, game, 1)])
  assert.deepEqual(results[0], { status: 'fulfilled', value: first })
  assert.equal(results[1].status, 'rejected')
  assert.ok(results[1].status === 'rejected')
  assert.match(String(results[1].reason), /not_your_turn/)
  assert.equal((await turns(one, game)).length, 1)
})

test('only the player whose turn it is spins, and only that turn', async () => {
  const players = await started()
  const { one, two, game } = players
  await assert.rejects(spin(two, game, 1), /not_your_turn/)
  await assert.rejects(spin(one, game, 2), /turn_over/)
  await playTurn(players, 1)
  assert.equal((await gameOf(two, game))?.my_turn, true)
  assert.equal((await gameOf(one, game))?.my_turn, false)
  await assert.rejects(spin(one, game, 2), /not_your_turn/)
  assert.equal((await spin(one, game, 1)).spun_turn, 1, 'their own last spin, as it was')
  await assert.rejects(spin(two, game, 1), /not_your_turn/)
  assert.equal((await spin(two, game, 2)).spun_turn, 2)
})

test('the player whose turn it is says it’s done; either can skip or decline, with no penalty', async () => {
  const players = await started()
  await onlySegments(['truth', 'dare'], () => played(players))
})

async function played({ one, two, game }: { one: string; two: string; game: string }) {
  await spin(one, game, 1)
  await assert.rejects(resolve(two, game, 1, 'done'), /not_your_turn/)
  await assert.rejects(resolve(one, game, 1, 'won'), /invalid_request/)
  assert.equal(await resolve(two, game, 1, 'skipped'), 'active')
  assert.equal(await resolve(two, game, 1, 'skipped'), 'active', 'again changes nothing')
  await assert.rejects(resolve(one, game, 1, 'done'), /turn_over/)

  await spin(two, game, 2)
  assert.equal(await resolve(two, game, 2, 'declined'), 'active')
  await spin(one, game, 3)
  assert.equal(await resolve(one, game, 3, 'done'), 'active')

  const row = await gameOf(one, game)
  assert.equal(row?.turn_number, 4)
  assert.equal(row?.done_count, 1)
  assert.equal(row?.passed_count, 2)
  const history = await turns(two, game)
  assert.deepEqual(
    history.map((turn) => [turn.status, turn.resolved_by_me]),
    [
      ['skipped', true],
      ['declined', true],
      ['done', false],
    ],
  )
}

test('a declined prompt never comes back for the two; none repeats in a game while there are others', async () => {
  const players = await started([1, 1], 10)
  const { one, two, game } = players
  await onlySegments(['truth'], async () => {
    const first = await spin(one, game, 1)
    await resolve(two, game, 1, 'declined')
    const seen = [first.prompt_id]
    for (let turn = 2; turn <= 10; turn++) {
      const result = await spin(turnOf(players, turn), game, turn)
      assert.ok(!seen.includes(result.prompt_id), `turn ${turn} repeated ${result.prompt_id}`)
      seen.push(result.prompt_id)
      await resolve(turnOf(players, turn), game, turn, 'done')
    }
    // A new game: the declined one still never comes; the rest come back, longest ago first.
    const next = await invite(one, two)
    await accept(two, next.game_id)
    await setLevel(one, next.game_id, 1)
    await setLevel(two, next.game_id, 1)
    const again = await spin(one, next.game_id, 1)
    assert.notEqual(again.prompt_id, first.prompt_id)
    assert.equal(again.prompt_id, seen[1], 'the one they had longest ago')
  })
})

test('the partner’s choice: the other player chooses truth or dare, and the server draws it', async () => {
  const { one, two, game } = await started()
  await onlySegments(['partner_choice'], async () => {
    const result = await spin(one, game, 1)
    assert.deepEqual(
      [result.segment_id, result.turn_status, result.prompt_id],
      ['partner_choice', 'choosing', null],
    )
    assert.equal((await gameOf(two, game))?.turn_status, 'choosing')
    await assert.rejects(choose(one, game, 1, 'dare'), /not_your_turn/)
    await assert.rejects(choose(two, game, 1, 'surprise'), /invalid_request/)
    await assert.rejects(resolve(one, game, 1, 'done'), /invalid_request/, 'nothing to do yet')
    const prompt = await choose(two, game, 1, 'dare')
    assert.equal((await promptOf(prompt)).kind, 'dare')
    assert.equal(await choose(two, game, 1, 'dare'), prompt, 'the same choice again')
    await assert.rejects(choose(two, game, 1, 'truth'), /turn_over/)
    const [turn] = await turns(one, game)
    assert.deepEqual([turn.chosen_kind, turn.prompt_id, turn.status], ['dare', prompt, 'open'])
    assert.equal(await resolve(one, game, 1, 'done'), 'active')
  })
})

test('the wheel has only segments that are on and have something to ask at the level', async () => {
  const { one, game } = await started()
  const wheel = (await gameOf(one, game))?.segments
  assert.deepEqual(wheel, ['truth', 'dare', 'surprise', 'special', 'partner_choice'])
  assert.ok(!wheel?.includes('view_once_photo') && !wheel?.includes('couples_challenge'))

  await db.owner(`update truth_or_dare_prompts set is_active = false where kind = 'surprise'`)
  try {
    const result = await spin(one, game, 1)
    assert.notEqual(result.segment_id, 'surprise')
    assert.deepEqual((await gameOf(one, game))?.segments, [
      'truth',
      'dare',
      'special',
      'partner_choice',
    ])
  } finally {
    await db.owner(`update truth_or_dare_prompts set is_active = true where kind = 'surprise'`)
  }
})

test('a game is complete after its last turn, once, and can be played again', async () => {
  const players = await started([1, 1], 4)
  const { one, two, game } = players
  for (let turn = 1; turn <= 3; turn++) await playTurn(players, turn)
  await onlySegments(['truth'], () => spin(two, game, 4))
  const finals = await Promise.allSettled([
    resolve(two, game, 4, 'done'),
    resolve(two, game, 4, 'done'),
    resolve(one, game, 4, 'skipped'),
  ])
  assert.deepEqual(
    finals.map((result) => (result.status === 'fulfilled' ? result.value : 'refused')),
    ['completed', 'completed', 'refused'],
  )
  const row = await gameOf(one, game)
  assert.equal(row?.status, 'completed')
  assert.equal(row?.done_count, 4)
  assert.equal((await turns(two, game)).length, 4)
  await assert.rejects(spin(one, game, 5), /truth_or_dare_completed|turn_over/)
  await assert.rejects(setLevel(one, game, 2), /truth_or_dare_completed/)

  // Again: a new invitation, and the history keeps the first.
  const replay = await invite(two, one, 4)
  assert.equal(replay.status, 'invited')
  assert.notEqual(replay.game_id, game)
  const listed = (await games(one)).map((row) => [row.game_id, row.status])
  assert.deepEqual(
    listed.sort(),
    [
      [game, 'completed'],
      [replay.game_id, 'invited'],
    ].sort(),
  )
})

test('a player who comes back finds the game where it was', async () => {
  const players = await started()
  const { one, two, game } = players
  await playTurn(players, 1)
  const result = await spin(two, game, 2)
  // As if one's app had closed and opened again: everything is read from the database.
  const back = await gameOf(one, game)
  assert.deepEqual(
    [back?.turn_number, back?.my_turn, back?.turn_status, back?.done_count],
    [2, false, result.turn_status, 1],
  )
  const history = await turns(one, game)
  assert.equal(history.length, 2)
  assert.equal(history[1].landing, result.landing)
  assert.equal(history[1].prompt_id, result.prompt_id)
})

// --- Who can see and change a game ------------------------------------------------------------

test('nobody else can see, spin or change a game', async () => {
  const { one, game } = await started()
  const stranger = await db.addPlayer()
  await assert.rejects(turns(stranger, game), /truth_or_dare_not_found/)
  await assert.rejects(spin(stranger, game, 1), /truth_or_dare_not_found/)
  await assert.rejects(resolve(stranger, game, 1, 'skipped'), /truth_or_dare_not_found/)
  await assert.rejects(setLevel(stranger, game, 1), /truth_or_dare_not_found/)
  await assert.rejects(close(stranger, game), /truth_or_dare_not_found/)
  await assert.rejects(accept(stranger, game), /truth_or_dare_not_found/)
  assert.deepEqual(await games(stranger), [])
  for (const table of ['truth_or_dare_games', 'truth_or_dare_turns', 'truth_or_dare_prompts']) {
    await assert.rejects(db.as(one, `select * from ${table}`), DENIED, table)
  }
  await assert.rejects(
    db.as(one, `update truth_or_dare_games set level = 4 where id = $1`, [game]),
    DENIED,
  )
})

test('a game ends when the two can no longer play together, and nobody learns why', async () => {
  // A block.
  {
    const { one, two, game } = await started()
    await db.as(two, 'select block_player($1)', [one])
    assert.deepEqual(await statusOf(game), { status: 'ended', closed_reason: 'blocked', level: 1 })
    assert.deepEqual(await games(one), [])
    assert.deepEqual(await games(two), [])
    await assert.rejects(turns(one, game), /truth_or_dare_not_found/)
    await assert.rejects(spin(one, game, 1), /truth_or_dare_closed|truth_or_dare_not_found/)
    await assert.rejects(invite(one, two), /truth_or_dare_partner_not_found/)
  }
  // No longer friends.
  {
    const { one, two, game } = await started()
    await db.as(one, 'select remove_friend($1)', [two])
    assert.equal((await statusOf(game)).closed_reason, 'friend_removed')
  }
  // A match removed.
  {
    const [one, two] = [await db.addMember(), await db.addMember()]
    const match = await db.makeMatch(one, two)
    const { game_id } = await invite(one, two)
    await db.as(two, 'select remove_match($1)', [match])
    assert.equal((await statusOf(game_id)).closed_reason, 'match_ended')
  }
  // A room closed, for a game from it.
  {
    const [one, two] = [await db.addPlayer(), await db.addPlayer()]
    const room = await db.openRoom(one, two)
    await db.as(one, 'select remove_friend($1)', [two])
    const { game_id } = await invite(one, two)
    await accept(two, game_id)
    await db.closeRoom(two, room)
    assert.equal((await statusOf(game_id)).closed_reason, 'room_closed')
  }
  // A suspension.
  {
    const { one, two, game } = await started()
    await suspend(one)
    assert.equal((await statusOf(game)).closed_reason, 'restricted')
    await assert.rejects(games(one), /account_restricted/)
    assert.deepEqual(await games(two), [])
  }
})

test('turning the game off keeps games for later; leaving still works', async () => {
  const { one, two, game } = await started()
  await db.setSwitch('truth_or_dare', false)
  try {
    await assert.rejects(spin(one, game, 1), /truth_or_dare_unavailable/)
    assert.equal(await close(two, game), 'ended')
  } finally {
    await db.setSwitch('truth_or_dare')
  }
})

test('deleting an account deletes its games, and the other player is told', async () => {
  const players = await started()
  const { one, two, game } = players
  await playTurn(players, 1)
  await db.owner('truncate realtime.messages')
  await db.as(one, 'select delete_account()', [], {
    token: { amr: [{ method: 'password', timestamp: Math.floor(Date.now() / 1000) - 10 }] },
  })
  assert.equal(await statusOf(game), undefined)
  assert.ok((await toldNow()).includes(`player:${two}`))
  assert.deepEqual(await games(two), [])
})

test('the nightly clean-up expires, ends and deletes old games, except under a report', async () => {
  await awayFromMinuteEnd()
  const job = await db.owner<{ schedule: string; command: string }>(
    `select schedule, command from cron.job where jobname = 'delete-old-truth-or-dare'`,
  )
  assert.deepEqual(job, [
    { schedule: '50 3 * * *', command: 'select private.delete_old_truth_or_dare()' },
  ])

  const invited = await friends()
  const waiting = await invite(invited.one, invited.two)
  await db.owner(
    `update truth_or_dare_games set expires_at = now() - interval '1 minute' where id = $1`,
    [waiting.game_id],
  )

  const idle = await started()
  await spin(idle.one, idle.game, 1)
  await db.owner(
    `update truth_or_dare_turns set spun_at = now() - interval '2 days' where game_id = $1`,
    [idle.game],
  )
  await db.owner(
    `update truth_or_dare_games set updated_at = now() - interval '2 days' where id = $1`,
    [idle.game],
  )

  const old = await started([1, 1], 2)
  await playTurn(old, 1)
  await playTurn(old, 2)
  await db.owner(
    `update truth_or_dare_games set completed_at = now() - interval '181 days' where id = $1`,
    [old.game],
  )

  const reported = await started([1, 1], 2)
  await playTurn(reported, 1)
  await playTurn(reported, 2)
  await db.owner(
    `update truth_or_dare_games set completed_at = now() - interval '181 days' where id = $1`,
    [reported.game],
  )
  await db.as(reported.one, `select report_player($1, 'harassment')`, [reported.two])

  const recent = await started([1, 1], 2)
  await playTurn(recent, 1)
  await playTurn(recent, 2)

  await db.owner('select private.delete_old_truth_or_dare()')
  assert.deepEqual(await statusOf(waiting.game_id), {
    status: 'expired',
    closed_reason: 'expired',
    level: null,
  })
  assert.equal((await statusOf(idle.game)).closed_reason, 'inactive')
  assert.equal(await statusOf(old.game), undefined)
  assert.equal(
    (await db.owner('select 1 from truth_or_dare_turns where game_id = $1', [old.game])).length,
    0,
  )
  assert.equal((await statusOf(reported.game)).status, 'completed', 'kept while under a report')
  assert.equal((await statusOf(recent.game)).status, 'completed')
})
