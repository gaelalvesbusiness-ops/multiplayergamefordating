// Not the content's index: that would bring every prompt into the app's first download.
import { isSegment, type Segment } from '@/content/truthOrDare/segments'
import { isLevel, type Level } from '@/content/truthOrDare/types'
import { translate } from '@/i18n/translate'
import { getSupabase } from '@/lib/supabase'
import { isMissingFromDatabase, toFailure, type Failure, type Result } from './failures'
import {
  RESPONSE_LIMIT,
  toGameResponses,
  type GameResponse,
  type SentResponse,
} from './gameResponses'

/**
 * Verdade ou Desafio: a truth-or-dare game for two, around a wheel. The server decides everything
 * that matters: whose turn it is, where the wheel stops, what it asks, and the level, which never
 * goes above what both players chose. Only ids go to and from the database: each player reads the
 * prompts in their own language, from src/content/truthOrDare
 * (supabase/migrations/20261224120000_add_truth_or_dare.sql).
 */

/** How the two can play together: a match, friends, or the same room. The database decides. */
export type TruthOrDareContext = 'match' | 'friend' | 'room'

/**
 * invited: waiting for the other player. setup: both choosing a level. active: being played.
 * completed: every turn played. The rest: closed before the end.
 */
export type TruthOrDareStatus =
  'invited' | 'setup' | 'active' | 'completed' | 'declined' | 'cancelled' | 'expired' | 'ended'

/**
 * choosing: the other player is choosing truth or dare. open: the prompt is on screen. The rest:
 * the turn is over.
 */
export type TurnStatus = 'choosing' | 'open' | 'done' | 'skipped' | 'declined'

/** How a turn ends: done by the player whose turn it was, or passed on by either player. */
export type TurnOutcome = 'done' | 'skipped' | 'declined'

const STATUSES: TruthOrDareStatus[] = [
  'invited',
  'setup',
  'active',
  'completed',
  'declined',
  'cancelled',
  'expired',
  'ended',
]
const TURN_STATUSES: TurnStatus[] = ['choosing', 'open', 'done', 'skipped', 'declined']
const CONTEXTS: TruthOrDareContext[] = ['match', 'friend', 'room']

/** Whether nothing more can happen in it. */
export function isTruthOrDareOver(status: TruthOrDareStatus): boolean {
  return status !== 'invited' && status !== 'setup' && status !== 'active'
}

/** Whether a turn is over. */
export function isTurnOver(status: TurnStatus): boolean {
  return status === 'done' || status === 'skipped' || status === 'declined'
}

export interface TruthOrDarePlayer {
  id: string
  username: string
  avatarId: string | null
}

/** A game the player is in: an invitation, one being set up or played, or one in their history. */
export interface TruthOrDareGame {
  id: string
  context: TruthOrDareContext
  matchId: string | null
  roomId: string | null
  partner: TruthOrDarePlayer
  /** Whether this player sent the invitation. They spin first. */
  invitedByMe: boolean
  status: TruthOrDareStatus
  turnCount: number
  /** The turn being played, from 1. */
  turnNumber: number
  /** Whether the turn being played is this player's. */
  myTurn: boolean
  /** Null until the turn being played has been spun. */
  turnStatus: TurnStatus | null
  /** The level the game is at. Null until both players have chosen. */
  level: Level | null
  /** This player's own choice. The other's is never shown, only whether they've chosen. */
  myLevel: Level | null
  partnerHasChosen: boolean
  /** The highest level this player can choose now: 4 in the 18+ area, otherwise 2. */
  maxLevel: Level
  /** A request to go up, until the other player answers it. */
  proposedLevel: Level | null
  proposedByMe: boolean
  /** The wheel's segments, in order around it: only those the two can play. */
  segments: Segment[]
  doneCount: number
  /** Turns skipped or declined. */
  passedCount: number
  createdAt: string
  /** When an invitation stops waiting for an answer. */
  expiresAt: string
  acceptedAt: string | null
  startedAt: string | null
  completedAt: string | null
  /** When it was declined, cancelled, expired or ended. */
  closedAt: string | null
  /** Whether this player declined, cancelled or left it. */
  closedByMe: boolean
  lastActivityAt: string
}

/** A turn that has been spun. */
export interface TruthOrDareTurn {
  turnNumber: number
  /** Whether it was this player's turn. */
  byMe: boolean
  segment: Segment
  /** Where in its segment the wheel stopped, between 0 and 1: the same on both screens. */
  landing: number
  /** On a partner's choice, what the other player chose. */
  chosenKind: 'truth' | 'dare' | null
  /** Null while the other player chooses, or if it was skipped first, and for a couples challenge. */
  promptId: string | null
  /** For a couples challenge: the couples activity drawn (src/content/coupleActivities). */
  activityId: string | null
  level: Level
  status: TurnStatus
  resolvedByMe: boolean
  spunAt: string
  resolvedAt: string | null
  /** The answers sent in this round, as this player sees them. Empty while answers are off. */
  responses: GameResponse[]
}

export interface TruthOrDarePartner extends TruthOrDarePlayer {
  context: TruthOrDareContext
  /** The room from an invitation link the two are both in, if there's one. */
  roomId: string | null
}

const toStatus = (value: string): TruthOrDareStatus =>
  STATUSES.includes(value as TruthOrDareStatus) ? (value as TruthOrDareStatus) : 'ended'
const toTurnStatus = (value: string): TurnStatus =>
  TURN_STATUSES.includes(value as TurnStatus) ? (value as TurnStatus) : 'skipped'
const toContext = (value: string): TruthOrDareContext =>
  CONTEXTS.includes(value as TruthOrDareContext) ? (value as TruthOrDareContext) : 'friend'
const toLevel = (value: number | null | undefined): Level | null => (isLevel(value) ? value : null)

/**
 * The player's games, the latest first. Null when the database doesn't have the game yet (before
 * add_truth_or_dare.sql).
 */
export async function getMyTruthOrDareGames(): Promise<Result<TruthOrDareGame[] | null>> {
  const { data, error, status } = await getSupabase().rpc('get_my_truth_or_dare_games')
  if (error && isMissingFromDatabase(error)) return { data: null, failure: null }
  if (error) return { data: null, failure: toFailure(error, status) }
  return {
    data: data.map((row) => ({
      id: row.game_id,
      context: toContext(row.context),
      matchId: row.match_id ?? null,
      roomId: row.room_id ?? null,
      partner: {
        id: row.partner_id,
        username: row.partner_username,
        avatarId: row.partner_avatar_id ?? null,
      },
      invitedByMe: row.invited_by_me,
      status: toStatus(row.status),
      turnCount: row.turn_count,
      turnNumber: row.turn_number,
      myTurn: row.my_turn,
      turnStatus: row.turn_status ? toTurnStatus(row.turn_status) : null,
      level: toLevel(row.level),
      myLevel: toLevel(row.my_level),
      partnerHasChosen: row.partner_has_chosen,
      maxLevel: toLevel(row.max_level) ?? 2,
      proposedLevel: toLevel(row.proposed_level),
      proposedByMe: row.proposed_by_me,
      // Anything this version of the app can't draw stays off its wheel.
      segments: (row.segments ?? []).filter(isSegment),
      doneCount: row.done_count,
      passedCount: row.passed_count,
      createdAt: row.created_at,
      expiresAt: row.expires_at,
      acceptedAt: row.accepted_at ?? null,
      startedAt: row.started_at ?? null,
      completedAt: row.completed_at ?? null,
      closedAt: row.closed_at ?? null,
      closedByMe: row.closed_by_me,
      lastActivityAt: row.last_activity_at,
    })),
    failure: null,
  }
}

/** Every turn of a game that has been spun, in order. */
export async function getTruthOrDareTurns(gameId: string): Promise<Result<TruthOrDareTurn[]>> {
  const { data, error, status } = await getSupabase().rpc('get_truth_or_dare_turns', {
    game_id: gameId,
  })
  if (error) return { data: null, failure: toFailure(error, status) }
  return {
    data: data.flatMap((row) => {
      if (!isSegment(row.segment_id)) return []
      return [
        {
          turnNumber: row.turn_number,
          byMe: row.by_me,
          segment: row.segment_id,
          landing: row.landing,
          chosenKind:
            row.chosen_kind === 'truth' || row.chosen_kind === 'dare' ? row.chosen_kind : null,
          promptId: row.prompt_id ?? null,
          activityId: row.activity_id ?? null,
          level: toLevel(row.level) ?? 1,
          status: toTurnStatus(row.status),
          resolvedByMe: row.resolved_by_me,
          spunAt: row.spun_at,
          resolvedAt: row.resolved_at ?? null,
          // Before add_game_responses.sql there's no such column.
          responses: toGameResponses(row.responses),
        },
      ]
    }),
    failure: null,
  }
}

/** Who the player can invite: their matches, friends, and the other player in their rooms. */
export async function getTruthOrDarePartners(): Promise<Result<TruthOrDarePartner[]>> {
  const { data, error, status } = await getSupabase().rpc('get_truth_or_dare_partners')
  if (error) return { data: null, failure: toFailure(error, status) }
  return {
    data: data.map((row) => ({
      id: row.player_id,
      username: row.username,
      avatarId: row.avatar_id ?? null,
      context: toContext(row.context),
      roomId: row.room_id ?? null,
    })),
    failure: null,
  }
}

/**
 * Invites a player. If they've already invited this player, the game starts being set up.
 * `turnCount` is left to the database unless given.
 */
export async function inviteToTruthOrDare(
  partnerId: string,
  turnCount?: number,
): Promise<Result<{ gameId: string; status: TruthOrDareStatus }>> {
  const { data, error, status } = await getSupabase()
    .rpc('invite_to_truth_or_dare', {
      partner_id: partnerId,
      ...(turnCount ? { turn_count: turnCount } : {}),
    })
    .maybeSingle()
  if (error) return { data: null, failure: toFailure(error, status) }
  if (!data) return unknown()
  return { data: { gameId: data.game_id, status: toStatus(data.status) }, failure: null }
}

export async function acceptTruthOrDare(gameId: string): Promise<Result<TruthOrDareStatus>> {
  const { data, error, status } = await getSupabase().rpc('accept_truth_or_dare', {
    game_id: gameId,
  })
  if (error) return { data: null, failure: toFailure(error, status) }
  return { data: toStatus(data), failure: null }
}

/**
 * Declines an invitation, cancels the player's own, or leaves a game. Always allowed, with no
 * penalty.
 */
export async function closeTruthOrDare(gameId: string): Promise<Result<TruthOrDareStatus>> {
  const { data, error, status } = await getSupabase().rpc('close_truth_or_dare', {
    game_id: gameId,
  })
  if (error) return { data: null, failure: toFailure(error, status) }
  return { data: toStatus(data), failure: null }
}

export interface LevelChange {
  status: TruthOrDareStatus
  /** The level the game is at now: null while the other player still chooses. */
  level: Level | null
  /** A request to go up, waiting for the other player. */
  proposedLevel: Level | null
}

/**
 * Before the game: the player's private choice of level. During it: the same or lower applies at
 * once; higher asks the other player.
 */
export async function setTruthOrDareLevel(
  gameId: string,
  level: Level,
): Promise<Result<LevelChange>> {
  const { data, error, status } = await getSupabase()
    .rpc('set_truth_or_dare_level', { game_id: gameId, level })
    .maybeSingle()
  if (error) return { data: null, failure: toFailure(error, status) }
  if (!data) return unknown()
  return {
    data: {
      status: toStatus(data.status),
      level: toLevel(data.game_level),
      proposedLevel: toLevel(data.proposed_level),
    },
    failure: null,
  }
}

/** Says yes or no to the other player's request to go up. Returns the game's level. */
export async function answerTruthOrDareRaise(
  gameId: string,
  accept: boolean,
): Promise<Result<Level | null>> {
  const { data, error, status } = await getSupabase().rpc('answer_truth_or_dare_raise', {
    game_id: gameId,
    accept,
  })
  if (error) return { data: null, failure: toFailure(error, status) }
  return { data: toLevel(data), failure: null }
}

export interface Spin {
  turnNumber: number
  segment: Segment | null
  landing: number
  status: TurnStatus
  promptId: string | null
  /** For a couples challenge: the couples activity drawn. */
  activityId: string | null
}

/**
 * Spins the wheel for turn `turnNumber`. The server decides where it stops. Spinning the same turn
 * again (a second tap, a retry) gives the same result.
 */
export async function spinTruthOrDare(gameId: string, turnNumber: number): Promise<Result<Spin>> {
  const { data, error, status } = await getSupabase()
    .rpc('spin_truth_or_dare', { game_id: gameId, turn_number: turnNumber })
    .maybeSingle()
  if (error) return { data: null, failure: toFailure(error, status) }
  if (!data) return unknown()
  return {
    data: {
      turnNumber: data.spun_turn,
      segment: isSegment(data.segment_id) ? data.segment_id : null,
      landing: data.landing,
      status: toTurnStatus(data.turn_status),
      promptId: data.prompt_id ?? null,
      activityId: data.activity_id ?? null,
    },
    failure: null,
  }
}

/** On a partner's choice: chooses truth or dare for the other player. The server draws it. */
export async function chooseForPartner(
  gameId: string,
  turnNumber: number,
  kind: 'truth' | 'dare',
): Promise<Result<string>> {
  const { data, error, status } = await getSupabase().rpc('choose_truth_or_dare_for_partner', {
    game_id: gameId,
    turn_number: turnNumber,
    kind,
  })
  if (error) return { data: null, failure: toFailure(error, status) }
  return { data, failure: null }
}

/**
 * Ends a turn: done (only the player whose turn it is), skipped or declined (either player).
 * Returns the game's status: completed after the last turn.
 */
export async function resolveTruthOrDareTurn(
  gameId: string,
  turnNumber: number,
  outcome: TurnOutcome,
): Promise<Result<TruthOrDareStatus>> {
  const { data, error, status } = await getSupabase().rpc('resolve_truth_or_dare_turn', {
    game_id: gameId,
    turn_number: turnNumber,
    outcome,
  })
  if (error) return { data: null, failure: toFailure(error, status) }
  return { data: toStatus(data), failure: null }
}

/**
 * The couples challenge (Modo Casal): whether the two could have it on their wheel, since they're
 * partners who both agreed to couples challenges, and whether each has said, for this game, that
 * they're together. Null when the database doesn't have Modo Casal yet.
 */
export interface GameTogether {
  available: boolean
  meTogether: boolean
  partnerTogether: boolean
}

export async function getTruthOrDareTogether(gameId: string): Promise<Result<GameTogether | null>> {
  const { data, error, status } = await getSupabase()
    .rpc('get_truth_or_dare_couple', { game_id: gameId })
    .maybeSingle()
  if (error && isMissingFromDatabase(error)) return { data: null, failure: null }
  if (error) return { data: null, failure: toFailure(error, status) }
  if (!data) return { data: null, failure: null }
  return {
    data: {
      available: data.available,
      meTogether: data.my_together,
      partnerTogether: data.partner_together,
    },
    failure: null,
  }
}

/**
 * Says whether the two are together, in the same place, with the packs this app can show. Once
 * both say yes, the couples challenge can come up. No takes it off at once. Returns the wheel.
 */
export async function setTruthOrDareTogether(
  gameId: string,
  together: boolean,
  packs: string[],
): Promise<Result<Segment[]>> {
  const { data, error, status } = await getSupabase().rpc('set_truth_or_dare_together', {
    game_id: gameId,
    together,
    packs,
  })
  if (error) return { data: null, failure: toFailure(error, status) }
  return { data: (data ?? []).filter(isSegment), failure: null }
}

/**
 * How a game is played now (add_game_responses.sql): with answers sent in the game, at a
 * distance, or aloud, together. Null when the database doesn't have answers yet.
 */
export interface GameMode {
  /** Whether answers in the game are on. Off, the game is played as before, aloud. */
  responsesOn: boolean
  /** Both players said they're together: answers aloud, as before. */
  inPerson: boolean
  meInPerson: boolean
  partnerInPerson: boolean
  /** The most characters in an answer. */
  maxLength: number
}

/**
 * A database without answers in the game (before add_game_responses.sql) doesn't have the
 * function: asked once a page load, then not again.
 */
let modeMissing = false

export async function getTruthOrDareMode(gameId: string): Promise<Result<GameMode | null>> {
  if (modeMissing) return { data: null, failure: null }
  const { data, error, status } = await getSupabase()
    .rpc('get_truth_or_dare_mode', { game_id: gameId })
    .maybeSingle()
  if (error && isMissingFromDatabase(error)) {
    modeMissing = true
    return { data: null, failure: null }
  }
  if (error) return { data: null, failure: toFailure(error, status) }
  if (!data) return { data: null, failure: null }
  return {
    data: {
      responsesOn: data.responses_on,
      inPerson: data.in_person,
      meInPerson: data.me_in_person,
      partnerInPerson: data.partner_in_person,
      maxLength: data.max_length || RESPONSE_LIMIT,
    },
    failure: null,
  }
}

/**
 * Says whether the player is in the same place as the other player. Both saying yes makes it a
 * game played aloud; no makes it a game at a distance at once. Returns whether it's in person now.
 */
export async function setTruthOrDareInPerson(
  gameId: string,
  inPerson: boolean,
): Promise<Result<boolean>> {
  const { data, error, status } = await getSupabase().rpc('set_truth_or_dare_in_person', {
    game_id: gameId,
    in_person: inPerson,
  })
  if (error) return { data: null, failure: toFailure(error, status) }
  return { data: data === true, failure: null }
}

/**
 * Sends the player's answer to turn `turnNumber`: `body`, and for a multiple choice `choice`, from 1.
 * `clientId` is made once per answer, so a retry after a lost connection sends it once.
 */
export async function sendTruthOrDareResponse(
  gameId: string,
  turnNumber: number,
  clientId: string,
  answer: { body?: string; choice?: number },
): Promise<Result<SentResponse>> {
  const { data, error, status } = await getSupabase()
    .rpc('send_truth_or_dare_response', {
      game_id: gameId,
      turn_number: turnNumber,
      client_id: clientId,
      ...(answer.body ? { body: answer.body } : {}),
      ...(answer.choice ? { choice: answer.choice } : {}),
    })
    .maybeSingle()
  if (error) return { data: null, failure: toFailure(error, status) }
  if (!data) return unknown()
  return { data: { id: data.response_id, sentAt: data.sent_at }, failure: null }
}

function unknown(): { data: null; failure: Failure } {
  return { data: null, failure: { code: 'unknown', message: translate('failures.unknown') } }
}
