import type { PostgrestError } from '@supabase/supabase-js'
import { translate } from '@/i18n/translate'
import { getSupabase } from '@/lib/supabase'
import { isMissingFromDatabase, toFailure, type Failure, type Result } from './failures'

export const REPORT_REASONS = [
  'underage',
  'harassment',
  'inappropriate',
  'fake_profile',
  'spam',
  'other_safety',
] as const

/** The reasons offered for a view-once photo (services/photos.ts). */
export const PHOTO_REPORT_REASONS = [
  'inappropriate',
  'consent_violation',
  'harassment',
  'underage',
  'unwanted_interaction',
  'other_safety',
] as const

/** The reasons offered for an answer written in a game (services/gameResponses.ts). */
export const RESPONSE_REPORT_REASONS = [
  'harassment',
  'unwanted_interaction',
  'consent_violation',
  'inappropriate',
  'underage',
  'spam',
  'other_safety',
] as const

/** The reasons offered in an experience in the 18+ area: see services/experiences.ts. */
export const EXPERIENCE_REPORT_REASONS = [
  'harassment',
  'underage',
  'unwanted_interaction',
  'consent_violation',
  'inappropriate',
  'other_safety',
] as const

export type ReportReason =
  (typeof REPORT_REASONS)[number] | (typeof EXPERIENCE_REPORT_REASONS)[number]

const ALL_REASONS: readonly string[] = [...REPORT_REASONS, ...EXPERIENCE_REPORT_REASONS]

/**
 * Where the reporter saw the player. From a conversation or an experience, moderators can read
 * its messages; from a photo or an answer sent in a game, they can see it.
 */
export type ReportContext =
  | 'discovery'
  | 'match'
  | 'profile'
  | 'conversation'
  | 'experience'
  | 'photo'
  | 'response'
  | 'quiz_question'

export type ReportStatus = 'open' | 'reviewing' | 'actioned' | 'dismissed'

/** The longest a report's details can be. The database checks it too. */
export const MAX_REPORT_DETAILS = 1000

export interface BlockedPlayer {
  id: string
  username: string
  avatarId: string
  blockedAt: string
}

export interface SentReport {
  id: string
  /** Null if that account has been deleted. */
  username: string | null
  reason: ReportReason
  status: ReportStatus
  createdAt: string
}

/**
 * Blocks a player, both ways: neither sees the other in discovery, their match ends, and rooms
 * they share close. The other player isn't told.
 */
export async function blockPlayer(id: string): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('block_player', { target: id })
  return error && describe(error, status)
}

/** They can be found again in discovery. An ended match stays ended. */
export async function unblockPlayer(id: string): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('unblock_player', { target: id })
  return error && describe(error, status)
}

export async function getBlockedPlayers(): Promise<Result<BlockedPlayer[]>> {
  const { data, error, status } = await getSupabase().rpc('get_blocked_players')
  if (error) return { data: null, failure: describe(error, status) }
  return {
    data: data.map((row) => ({
      id: row.player_id,
      username: row.username,
      avatarId: row.avatar_id,
      blockedAt: row.blocked_at,
    })),
    failure: null,
  }
}

export async function reportPlayer(report: {
  playerId: string
  reason: ReportReason
  details: string
  context: ReportContext
}): Promise<Failure | null> {
  const details = report.details.trim()
  const { error, status } = await getSupabase().rpc('report_player', {
    target: report.playerId,
    reason: report.reason,
    context: report.context,
    ...(details ? { details } : {}),
  })
  return error && describe(error, status)
}

export async function getMyReports(): Promise<Result<SentReport[]>> {
  const { data, error, status } = await getSupabase().rpc('get_my_reports')
  if (error) return { data: null, failure: describe(error, status) }
  return {
    data: data.map((row) => ({
      id: row.report_id,
      username: row.username ?? null,
      reason: ALL_REASONS.includes(row.reason) ? (row.reason as ReportReason) : 'other_safety',
      status: (['open', 'reviewing', 'actioned', 'dismissed'] as const).includes(
        row.status as ReportStatus,
      )
        ? (row.status as ReportStatus)
        : 'open',
      createdAt: row.created_at,
    })),
    failure: null,
  }
}

function describe(error: PostgrestError, status: number): Failure {
  if (isMissingFromDatabase(error)) {
    return { code: 'not_ready', message: translate('discover.notReady') }
  }
  return toFailure(error, status)
}
