import type { PostgrestError } from '@supabase/supabase-js'
import { translate } from '@/i18n/translate'
import { isCountryCode, type CountryCode } from '@/lib/countries'
import { getSupabase } from '@/lib/supabase'
import { isTalkLanguage, type TalkLanguage } from '@/lib/talkLanguages'
import type { Json } from '@/types/database'
import { isMissingFromDatabase, toFailure, type Failure, type Result } from './failures'
import { AVAILABILITIES, type Availability } from './preferences'

/**
 * Whether the player can use discovery now, decided by the database:
 *
 * - `profile_incomplete`: no username or avatar yet
 * - `closed`: discovery is switched off for everyone
 * - `restricted`: suspended or banned
 * - `unverified`: no age check has been passed
 * - `not_opted_in`: hasn't chosen to appear, or which languages they talk in
 * - `ready`: can use it
 */
export type DiscoveryStatus =
  'profile_incomplete' | 'closed' | 'restricted' | 'unverified' | 'not_opted_in' | 'ready'

const STATUSES: DiscoveryStatus[] = [
  'profile_incomplete',
  'closed',
  'restricted',
  'unverified',
  'not_opted_in',
  'ready',
]

export interface DiscoverySettings {
  status: DiscoveryStatus
  /** Whether the player has chosen to appear in discovery. */
  discoverable: boolean
  /** The languages they talk in. */
  languages: TalkLanguage[]
  showOnline: boolean
  /** Only players who talk in this language, or null for anyone. */
  filterLanguage: TalkLanguage | null
  /** Only players who show this country, or null for anywhere. */
  filterCountry: CountryCode | null
}

/** Statuses in which the player may see their matches. */
export function canSeeMatches(status: DiscoveryStatus): boolean {
  return status === 'ready' || status === 'not_opted_in'
}

/** What a player may see of another: what they've chosen to show, and nothing else. */
export interface OtherPlayer {
  id: string
  username: string
  avatarId: string
  /** Null when they're hidden. */
  availability: Availability | null
  /** Only true if they show it. */
  online: boolean
  /** Only if they show it. */
  countryCode: CountryCode | null
}

export interface Candidate extends OtherPlayer {
  languages: TalkLanguage[]
  /** Whether they talk in one of the viewer's languages. */
  sharesLanguage: boolean
}

export interface Match {
  id: string
  player: OtherPlayer
  createdAt: string
  /** Not seen yet by this player, on any device. */
  isNew: boolean
}

export async function getDiscoverySettings(): Promise<Result<DiscoverySettings>> {
  const { data, error, status } = await getSupabase().rpc('get_discovery_status').maybeSingle()
  if (error) return { data: null, failure: describe(error, status) }
  return data ? { data: toSettings(data), failure: null } : unknown()
}

/** What can be changed, under its database name. Only the settings given are changed. */
export interface DiscoveryChanges {
  discoverable?: boolean
  languages?: TalkLanguage[]
  show_online?: boolean
  filter_language?: TalkLanguage | null
  filter_country?: CountryCode | null
}

export async function updateDiscoverySettings(
  changes: DiscoveryChanges,
): Promise<Result<DiscoverySettings>> {
  const { data, error, status } = await getSupabase()
    .rpc('update_discovery_settings', { changes: changes as Json })
    .maybeSingle()
  if (error) return { data: null, failure: describe(error, status) }
  return data ? { data: toSettings(data), failure: null } : unknown()
}

/** The most cards asked for at once. The database allows 20. */
export const PAGE_SIZE = 10

/** The next cards, leaving out the ones the app already has. */
export async function getCandidates(alreadyHave: string[]): Promise<Result<Candidate[]>> {
  const { data, error, status } = await getSupabase().rpc('get_discovery_candidates', {
    page_size: PAGE_SIZE,
    // The database takes at most 100.
    exclude_ids: alreadyHave.slice(-100),
  })
  if (error) return { data: null, failure: describe(error, status) }
  return { data: data.map(toCandidate), failure: null }
}

/** One eligible player, picked at random. Null when there's nobody. */
export async function getRandomCandidate(): Promise<Result<Candidate | null>> {
  const { data, error, status } = await getSupabase().rpc('get_random_candidate').maybeSingle()
  if (error) return { data: null, failure: describe(error, status) }
  return { data: data && toCandidate(data), failure: null }
}

export type LikeOutcome = { matched: false } | { matched: true; matchId: string }

export async function likePlayer(id: string): Promise<Result<LikeOutcome>> {
  const { data, error, status } = await getSupabase()
    .rpc('like_player', { target: id })
    .maybeSingle()
  if (error) return { data: null, failure: describe(error, status) }
  if (!data) return unknown()
  return {
    data:
      data.outcome === 'matched' && data.match_id
        ? { matched: true, matchId: data.match_id }
        : { matched: false },
    failure: null,
  }
}

export async function skipPlayer(id: string): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('skip_player', { target: id })
  return error && describe(error, status)
}

export async function getMatches(): Promise<Result<Match[]>> {
  const { data, error, status } = await getSupabase().rpc('get_my_matches')
  if (error) return { data: null, failure: describe(error, status) }
  return {
    data: data.map((row) => ({
      id: row.match_id,
      player: toOtherPlayer({ ...row, id: row.player_id }),
      createdAt: row.created_at,
      isNew: row.is_new,
    })),
    failure: null,
  }
}

/** So the match isn't announced again, here or on another device. */
export async function markMatchSeen(id: string): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('mark_match_seen', { match_id: id })
  return error && describe(error, status)
}

/** Ends the match for both players. */
export async function removeMatch(id: string): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('remove_match', { match_id: id })
  return error && describe(error, status)
}

function toSettings(row: {
  status: string
  discoverable: boolean
  languages: string[]
  show_online: boolean
  filter_language: string | null
  filter_country: string | null
}): DiscoverySettings {
  return {
    status: STATUSES.includes(row.status as DiscoveryStatus)
      ? (row.status as DiscoveryStatus)
      : 'closed',
    discoverable: row.discoverable,
    languages: (row.languages ?? []).filter(isTalkLanguage),
    showOnline: row.show_online,
    filterLanguage: isTalkLanguage(row.filter_language) ? row.filter_language : null,
    filterCountry: isCountryCode(row.filter_country) ? row.filter_country : null,
  }
}

interface PlayerRow {
  id: string
  username: string
  avatar_id: string
  availability: string | null
  online: boolean
  country_code: string | null
}

function toOtherPlayer(row: PlayerRow): OtherPlayer {
  return {
    id: row.id,
    username: row.username,
    avatarId: row.avatar_id,
    availability: AVAILABILITIES.includes(row.availability as Availability)
      ? (row.availability as Availability)
      : null,
    online: row.online === true,
    countryCode: isCountryCode(row.country_code) ? row.country_code : null,
  }
}

function toCandidate(
  row: PlayerRow & { languages: string[] | null; shares_language: boolean },
): Candidate {
  return {
    ...toOtherPlayer(row),
    languages: (row.languages ?? []).filter(isTalkLanguage),
    sharesLanguage: row.shares_language,
  }
}

function unknown(): { data: null; failure: Failure } {
  return { data: null, failure: { code: 'unknown', message: translate('failures.unknown') } }
}

/** Until the database has discovery, says so rather than "something went wrong". */
function describe(error: PostgrestError, status: number): Failure {
  if (isMissingFromDatabase(error)) {
    return { code: 'not_ready', message: translate('discover.notReady') }
  }
  return toFailure(error, status)
}
