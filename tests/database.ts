import { PGlite } from '@electric-sql/pglite'
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto'
import { randomUUID } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'

const MIGRATIONS = new URL('../supabase/migrations/', import.meta.url)

/** The parts of Supabase that the migrations rely on, with the permissions it gives by default. */
const SUPABASE = `
  create role anon;
  create role authenticated;
  create role service_role bypassrls;

  create schema auth;
  create schema cron;
  create schema extensions;
  create schema realtime;
  grant usage on schema auth, public, realtime to anon, authenticated;
  alter default privileges in schema public
    grant truncate, references, trigger on tables to anon, authenticated;

  create table auth.users (id uuid primary key, raw_user_meta_data jsonb);
  create table auth.identities (
    user_id uuid references auth.users on delete cascade,
    identity_data jsonb
  );
  create function auth.jwt() returns jsonb language sql stable as
    $$ select nullif(current_setting('request.jwt.claims', true), '')::jsonb $$;
  create function auth.uid() returns uuid language sql stable as
    $$ select (auth.jwt() ->> 'sub')::uuid $$;

  -- pg_cron's jobs, as Supabase keeps them, so the tests can see what's scheduled. Nothing runs them.
  create table cron.job (jobname text primary key, schedule text not null, command text not null);
  create function cron.schedule(name text, schedule text, command text)
    returns bigint language sql security definer as $$
      insert into cron.job values (name, schedule, command)
      on conflict (jobname) do update set schedule = excluded.schedule, command = excluded.command;
      select 1::bigint
    $$;
  create function cron.unschedule(name text)
    returns boolean language sql security definer as $$
      with gone as (delete from cron.job j where j.jobname = name returning 1)
      select exists (select 1 from gone)
    $$;

  create table realtime.messages (
    topic text, extension text, payload jsonb, private boolean, event text
  );
  alter table realtime.messages enable row level security;
  grant select, insert on realtime.messages to anon, authenticated;
  create function realtime.topic() returns text language sql stable as
    $$ select current_setting('realtime.topic', true) $$;
  create function realtime.send(payload jsonb, event text, topic text, private boolean)
    returns void language sql as
    $$ insert into realtime.messages values (topic, 'broadcast', payload, private, event) $$;
  create publication supabase_realtime;
`

type Row = Record<string, unknown>

/**
 * Waits, if needed, until at least `seconds` are left in this minute of the clock. Limits are
 * counted per minute of the clock, so requests on either side of a minute's end are counted
 * apart: a test that makes a minute's worth of requests starts here, or it could fail now and
 * then for no reason.
 */
export async function awayFromMinuteEnd(seconds = 10) {
  const left = 60_000 - (Date.now() % 60_000)
  if (left < seconds * 1000) await new Promise((resolve) => setTimeout(resolve, left + 50))
}

export interface Game extends Row {
  id: string
  status: string
  current_player_id: string | null
  current_card_id: string | null
  drawn_card_ids: string[]
  completed_turns: number
}

/**
 * Starts an empty copy of the database in memory, and applies every migration to it. With
 * `before`, it stops at the migration whose name starts with that, so a test can set up data the
 * way it was and then call `migrate()` to apply the rest.
 */
export async function createDatabase({ before }: { before?: string } = {}) {
  const db = new PGlite({ extensions: { pgcrypto } })
  await db.exec(SUPABASE)

  const pending = readdirSync(MIGRATIONS).sort()
  if (before && !pending.some((name) => name.startsWith(before))) {
    throw new Error(`There's no migration called ${before}.`)
  }

  /** Applies the migrations that haven't been, up to `until` if it's given. */
  async function migrate(until?: string) {
    while (pending.length > 0 && !(until && pending[0].startsWith(until))) {
      const name = pending.shift() ?? ''
      const sql = readFileSync(new URL(name, MIGRATIONS), 'utf8')
      // PGlite doesn't have this extension, so SUPABASE stands in for the part that's used.
      await db.exec(sql.replace(/^create extension .* pg_cron .*$/m, ''))
    }
  }

  await migrate(before)

  /** Runs SQL as the database's owner, who can do anything. */
  async function owner<T = Row>(sql: string, values: unknown[] = []): Promise<T[]> {
    return (await db.query<T>(sql, values)).rows
  }

  /**
   * Runs SQL the way the API does for a player, or for someone who's logged out if it's null.
   * `readOnly` runs it in a read-only transaction, as the API runs a stable or immutable function.
   */
  function as<T = Row>(
    player: string | null,
    sql: string,
    values: unknown[] = [],
    {
      token = {},
      topic = '',
      readOnly = false,
    }: { token?: object; topic?: string; readOnly?: boolean } = {},
  ): Promise<T[]> {
    return db.transaction(async (tx) => {
      if (readOnly) await tx.exec('set transaction read only')
      await tx.query(
        `select set_config('request.jwt.claims', $1, true), set_config('realtime.topic', $2, true)`,
        [player ? JSON.stringify({ sub: player, ...token }) : '', topic],
      )
      await tx.exec(`set local role ${player ? 'authenticated' : 'anon'}`)
      return (await tx.query<T>(sql, values)).rows
    })
  }

  /** Runs SQL with the secret key (service_role), as a trusted server-side service would. */
  function asService<T = Row>(sql: string, values: unknown[] = []): Promise<T[]> {
    return db.transaction(async (tx) => {
      await tx.exec('set local role service_role')
      return (await tx.query<T>(sql, values)).rows
    })
  }

  async function register(details: object): Promise<string> {
    const id = randomUUID()
    await owner('insert into auth.users (id, raw_user_meta_data) values ($1, $2)', [id, details])
    return id
  }

  let players = 0

  /** Adds a player with a finished profile. Returns their id. */
  async function addPlayer(username = `Player_${++players}`): Promise<string> {
    const id = await register({ date_of_birth: '1990-01-01', age_confirmed: true })
    await owner(`update profiles set username = $2, avatar_id = 'koa' where id = $1`, [
      id,
      username,
    ])
    return id
  }

  async function invite(player: string) {
    const [invitation] = await as<{ id: string; token: string }>(
      player,
      'select * from create_invitation()',
    )
    return invitation
  }

  async function accept(player: string, token: string): Promise<string> {
    const [room] = await as<{ id: string }>(player, 'select accept_invitation($1) as id', [token])
    return room.id
  }

  /** Opens a room between two players. Returns its id. */
  async function openRoom(inviter: string, friend: string): Promise<string> {
    return accept(friend, (await invite(inviter)).token)
  }

  const ready = (player: string, room: string, isReady = true) =>
    as(player, 'select set_ready($1, $2)', [room, isReady])

  /** Opens a room between two players, and starts a game in it. */
  async function startGame(inviter: string, friend: string) {
    const room = await openRoom(inviter, friend)
    await ready(inviter, room)
    await ready(friend, room)
    return { room, game: await latestGame(room) }
  }

  /** Switches discovery on or off for everyone, as the project's owner would. */
  async function openDiscovery(open = true) {
    await owner(`update private.feature_switches set enabled = $1 where name = 'discovery'`, [open])
  }

  /** Switches a feature on or off for everyone, as the project's owner would. */
  async function setSwitch(name: string, on = true) {
    await owner(`update private.feature_switches set enabled = $2 where name = $1`, [name, on])
  }

  /** Changes the AI companion's settings, as the project's owner would. */
  async function setAiSettings(changes: Record<string, number | boolean | string>) {
    for (const [column, value] of Object.entries(changes)) {
      if (!/^[a-z_]+$/.test(column)) throw new Error(`not a setting: ${column}`)
      await owner(`update private.ai_settings set ${column} = $1`, [value])
    }
  }

  let checks = 0

  /** Records an age check's outcome, as the trusted verification service would. */
  async function recordAgeCheck(
    player: string,
    outcome = 'passed',
    {
      checkedAt,
      validUntil,
      assurance = 'basic',
    }: { checkedAt?: string; validUntil?: string; assurance?: 'basic' | 'high' } = {},
  ) {
    await asService(
      `insert into age_verifications
         (user_id, provider, provider_reference, method, outcome, checked_at, valid_until, assurance)
       values ($1, 'test-provider', $2, $6, $3, coalesce($4, now()), $5, $7)`,
      [
        player,
        `check-${++checks}`,
        outcome,
        checkedAt ?? null,
        validUntil ?? null,
        assurance === 'high' ? 'document_liveness' : 'facial_estimation',
        assurance,
      ],
    )
  }

  const updateDiscovery = (player: string, changes: object) =>
    as(player, 'select * from update_discovery_settings($1::jsonb)', [JSON.stringify(changes)])

  interface MemberOptions {
    languages?: string[]
    country?: string
    showCountry?: boolean
    showOnline?: boolean
    verified?: boolean
    discoverable?: boolean
  }

  /** Adds a verified adult who has chosen to appear in discovery. Returns their id. */
  async function addMember(username?: string, options: MemberOptions = {}): Promise<string> {
    const { languages = ['pt'], verified = true, discoverable = true } = options
    const player = await addPlayer(username)
    if (verified) await recordAgeCheck(player)
    await updateDiscovery(player, {
      languages,
      discoverable,
      show_online: options.showOnline ?? false,
    })
    if (options.country) {
      await as(player, 'select update_public_profile($1::jsonb)', [
        JSON.stringify({
          country_code: options.country,
          show_country: options.showCountry ?? false,
        }),
      ])
    }
    return player
  }

  /** Two members who like each other, which makes a match. Discovery must be open. Returns its id. */
  async function makeMatch(one: string, two: string): Promise<string> {
    await as(one, 'select * from like_player($1)', [two])
    const [{ match_id }] = await as<{ match_id: string }>(two, 'select * from like_player($1)', [
      one,
    ])
    return match_id
  }

  async function latestGame(room: string): Promise<Game> {
    const [game] = await owner<Game>(
      'select * from game_sessions where room_id = $1 order by created_at desc limit 1',
      [room],
    )
    return game
  }

  /**
   * Applies one later migration on its own, skipping those before it, as a project that has only
   * some of them would (the live project has only Steps 1-5).
   */
  async function applyOnly(name: string) {
    const index = pending.indexOf(name)
    if (index < 0) throw new Error(`There's no pending migration called ${name}.`)
    pending.splice(index, 1)
    await db.exec(readFileSync(new URL(name, MIGRATIONS), 'utf8'))
  }

  return {
    migrate: () => migrate(),
    applyOnly,
    owner,
    as,
    asService,
    register,
    addPlayer,
    openDiscovery,
    setSwitch,
    setAiSettings,
    recordAgeCheck,
    updateDiscovery,
    addMember,
    makeMatch,
    invite,
    accept,
    openRoom,
    startGame,
    latestGame,
    ready,
    draw: (player: string, game: string, turn: number) =>
      as(player, 'select draw_card($1, $2)', [game, turn]),
    complete: (player: string, game: string, turn: number) =>
      as(player, 'select complete_turn($1, $2)', [game, turn]),
    finish: (player: string, game: string) => as(player, 'select finish_game($1)', [game]),
    restart: (player: string, game: string) => as(player, 'select restart_game($1)', [game]),
    closeRoom: (player: string, room: string) => as(player, 'select close_room($1)', [room]),
    close: () => db.close(),
  }
}
