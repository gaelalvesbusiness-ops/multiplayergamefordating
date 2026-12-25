import { translate } from '@/i18n/translate'
import { getSupabase } from '@/lib/supabase'
import { isMissingFromDatabase, toFailure, type Failure, type Result } from './failures'

/**
 * Modo Casal: a private mode for two people who already know each other. A player invites one
 * partner, with a private link or directly (a friend, or the other player of their room: never a
 * match); the partner accepts; both confirm they're taking part; then their private dashboard is
 * open to both. Either can leave, or remove the partner, at any time.
 *
 * Couples challenges are activities for two partners in the same place, drawn by the server one
 * at a time, so both see the same card. Only ids go to and from the database: each partner reads
 * the activities in their own language, from src/content/coupleActivities
 * (supabase/migrations/20261225120000_add_couples_mode.sql).
 */

/** The versions of the notices partners confirm. The database refuses any other. */
export const COUPLES_NOTICE_VERSION = '2026-12-22-draft'
export const COUPLE_ACTIVITIES_NOTICE_VERSION = '2026-12-22-draft'

/**
 * invited: waiting for an answer. linked: the two are partners. The rest: an invitation that came
 * to nothing, or a couple that ended. The other partner never learns why.
 */
export type CoupleStatus = 'invited' | 'linked' | 'declined' | 'cancelled' | 'expired' | 'ended'

/**
 * How the invitation was sent: a private link, or directly to a friend, the other player of a room or
 * a match. A couple made from a match ends with the match; the others, with the friendship.
 */
export type InvitedVia = 'link' | 'friend' | 'room' | 'match'

const STATUSES: CoupleStatus[] = ['invited', 'linked', 'declined', 'cancelled', 'expired', 'ended']
const VIAS: InvitedVia[] = ['link', 'friend', 'room', 'match']

const toStatus = (value: string): CoupleStatus =>
  STATUSES.includes(value as CoupleStatus) ? (value as CoupleStatus) : 'ended'
const toVia = (value: string): InvitedVia =>
  VIAS.includes(value as InvitedVia) ? (value as InvitedVia) : 'link'

export interface CouplePartner {
  id: string
  username: string
  avatarId: string | null
}

/** A couple the player is in, an invitation sent or received, or one that ended recently. */
export interface Couple {
  id: string
  status: CoupleStatus
  invitedByMe: boolean
  invitedVia: InvitedVia
  /** Null for a link nobody has accepted yet. */
  partner: CouplePartner | null
  /** Whether each has confirmed they're taking part. The dashboard needs both. */
  myJoined: boolean
  partnerJoined: boolean
  /** Whether each has agreed to couples challenges. Sessions need both. */
  myActivities: boolean
  partnerActivities: boolean
  /** The focuses this player is open to. The partner's are never shown. */
  myFocuses: string[]
  /** The highest level this player may choose: 3 in the 18+ area, otherwise 2. */
  myMaxLevel: number
  /** Whether both can enter the 18+ area now, which the most intimate activities need. */
  bothInArea: boolean
  /** Their match, if they also have one: only for the private experiences it can open. */
  matchId: string | null
  /** Their open card-game room, if there's one. */
  roomId: string | null
  createdAt: string
  expiresAt: string
  acceptedAt: string | null
  /** When both had confirmed, the first time. */
  startedAt: string | null
  closedAt: string | null
  closedByMe: boolean
  updatedAt: string
}

/** Whether the two are partners and both have confirmed: the dashboard is open. */
export function isCoupleOpen(couple: Couple): boolean {
  return couple.status === 'linked' && couple.myJoined && couple.partnerJoined
}

/** Whether couples challenges are open to the two. */
export function areActivitiesOpen(couple: Couple): boolean {
  return isCoupleOpen(couple) && couple.myActivities && couple.partnerActivities
}

/**
 * The player's couples: their partner first, then invitations waiting, then those that ended or
 * came to nothing recently. Null when the database doesn't have Modo Casal yet (before
 * add_couples_mode.sql).
 */
export async function getMyCouples(): Promise<Result<Couple[] | null>> {
  const { data, error, status } = await getSupabase().rpc('get_my_couples')
  if (error && isMissingFromDatabase(error)) return { data: null, failure: null }
  if (error) return { data: null, failure: toFailure(error, status) }
  return {
    data: data.map((row) => ({
      id: row.couple_id,
      status: toStatus(row.status),
      invitedByMe: row.invited_by_me,
      invitedVia: toVia(row.invited_via),
      partner: row.partner_id
        ? {
            id: row.partner_id,
            username: row.partner_username,
            avatarId: row.partner_avatar_id ?? null,
          }
        : null,
      myJoined: row.my_joined,
      partnerJoined: row.partner_joined,
      myActivities: row.my_activities,
      partnerActivities: row.partner_activities,
      myFocuses: row.my_focuses ?? [],
      myMaxLevel: row.my_max_level,
      bothInArea: row.both_in_area,
      matchId: row.match_id ?? null,
      roomId: row.room_id ?? null,
      createdAt: row.created_at,
      expiresAt: row.expires_at,
      acceptedAt: row.accepted_at ?? null,
      startedAt: row.started_at ?? null,
      closedAt: row.closed_at ?? null,
      closedByMe: row.closed_by_me,
      updatedAt: row.updated_at,
    })),
    failure: null,
  }
}

// --- Invitations -------------------------------------------------------------------------------

export interface CoupleLink {
  coupleId: string
  /** The secret part of the link. This is the only time it can be read. */
  token: string
  expiresAt: string
}

/** A private link to invite a partner. It replaces the player's invitation waiting, if any. */
export async function createCoupleLink(): Promise<Result<CoupleLink>> {
  const { data, error, status } = await getSupabase().rpc('create_couple_link').maybeSingle()
  if (error) return { data: null, failure: toFailure(error, status) }
  if (!data) return unknown()
  return {
    data: { coupleId: data.couple_id, token: data.token, expiresAt: data.expires_at },
    failure: null,
  }
}

/** What a partner link shows whoever opened it. `used`: someone else accepted it. */
export interface CoupleLinkInfo {
  /** Only for the player who made it, or who accepted it. */
  coupleId: string | null
  status: CoupleStatus | 'used'
  expiresAt: string
  isOwn: boolean
  /** Only while it can be accepted, or to the player who accepted it. */
  inviter: { username: string; avatarId: string | null } | null
}

/** Null when there's no such link, or it's from someone this player can't be partners with. */
export async function checkCoupleLink(token: string): Promise<Result<CoupleLinkInfo | null>> {
  const { data, error, status } = await getSupabase()
    .rpc('check_couple_link', { invitation_token: token })
    .maybeSingle()
  if (error) return { data: null, failure: toFailure(error, status) }
  if (!data) return { data: null, failure: null }
  return {
    data: {
      coupleId: data.couple_id ?? null,
      status: data.status === 'used' ? 'used' : toStatus(data.status),
      expiresAt: data.expires_at,
      isOwn: data.is_own,
      inviter: data.inviter_username
        ? { username: data.inviter_username, avatarId: data.inviter_avatar_id ?? null }
        : null,
    },
    failure: null,
  }
}

/** Accepts or declines a partner link. Declining always works. */
export async function answerCoupleLink(
  token: string,
  accept: boolean,
): Promise<Result<{ coupleId: string | null; status: CoupleStatus }>> {
  const { data, error, status } = await getSupabase()
    .rpc('answer_couple_link', { invitation_token: token, accept })
    .maybeSingle()
  if (error) return { data: null, failure: toFailure(error, status) }
  if (!data) return unknown()
  return {
    data: { coupleId: data.couple_id ?? null, status: toStatus(data.status) },
    failure: null,
  }
}

/**
 * Invites a friend, or the other player of an open room, to be the player's partner. If they've
 * already invited this player, the two are linked.
 */
export async function inviteCouplePartner(
  partnerId: string,
): Promise<Result<{ coupleId: string; status: CoupleStatus }>> {
  const { data, error, status } = await getSupabase()
    .rpc('invite_couple_partner', { partner_id: partnerId })
    .maybeSingle()
  if (error) return { data: null, failure: toFailure(error, status) }
  if (!data) return unknown()
  return { data: { coupleId: data.couple_id, status: toStatus(data.status) }, failure: null }
}

/** Accepts or declines a direct invitation. Declining always works. */
export async function answerCoupleInvitation(
  coupleId: string,
  accept: boolean,
): Promise<Result<CoupleStatus>> {
  return statusOf(
    await getSupabase().rpc('answer_couple_invitation', { couple_id: coupleId, accept }),
  )
}

/** Cancels the player's own invitation, while it's waiting. */
export async function cancelCoupleInvitation(coupleId: string): Promise<Result<CoupleStatus>> {
  return statusOf(await getSupabase().rpc('cancel_couple_invitation', { couple_id: coupleId }))
}

// --- Taking part -------------------------------------------------------------------------------

/** Confirms that the player takes part, having read the notice. Returns whether both have. */
export async function joinCouplesMode(
  coupleId: string,
  language: string,
): Promise<Result<boolean>> {
  const { data, error, status } = await getSupabase().rpc('join_couples_mode', {
    couple_id: coupleId,
    notice_version: COUPLES_NOTICE_VERSION,
    language,
  })
  if (error) return { data: null, failure: toFailure(error, status) }
  return { data, failure: null }
}

/**
 * Leaves Modo Casal: the dashboard closes for both, an open session ends, the couples challenge
 * leaves their wheel. The two stay linked until either removes the link.
 */
export async function leaveCouplesMode(coupleId: string): Promise<Result<CoupleStatus>> {
  return statusOf(await getSupabase().rpc('leave_couples_mode', { couple_id: coupleId }))
}

/** Ends the link for both, and deletes what the two did in Modo Casal. */
export async function removeCouplePartner(coupleId: string): Promise<Result<CoupleStatus>> {
  return statusOf(await getSupabase().rpc('remove_couple_partner', { couple_id: coupleId }))
}

/** A card-game room for the two: their open one, or a new one. */
export async function openCoupleRoom(coupleId: string): Promise<Result<string>> {
  const { data, error, status } = await getSupabase().rpc('open_couple_room', {
    couple_id: coupleId,
  })
  if (error) return { data: null, failure: toFailure(error, status) }
  return { data, failure: null }
}

// --- What they played together -----------------------------------------------------------------

export type CoupleHistoryGame =
  'cards' | 'tic_tac_toe' | 'quiz' | 'truth_or_dare' | 'couple_activities'

export interface CoupleHistoryEntry {
  game: CoupleHistoryGame
  id: string
  /** won, lost or draw (Tic-tac-toe), completed (played to the end) or ended (stopped before). */
  result: 'won' | 'lost' | 'draw' | 'completed' | 'ended'
  /** The same answers in a quiz; what was done in Verdade ou Desafio and couples challenges. */
  detail: number | null
  startedAt: string | null
  finishedAt: string
}

const HISTORY_GAMES: CoupleHistoryGame[] = [
  'cards',
  'tic_tac_toe',
  'quiz',
  'truth_or_dare',
  'couple_activities',
]
const RESULTS: CoupleHistoryEntry['result'][] = ['won', 'lost', 'draw', 'completed', 'ended']

export async function getCoupleHistory(coupleId: string): Promise<Result<CoupleHistoryEntry[]>> {
  const { data, error, status } = await getSupabase().rpc('get_couple_history', {
    couple_id: coupleId,
  })
  if (error) return { data: null, failure: toFailure(error, status) }
  return {
    data: data.flatMap((row) => {
      if (!HISTORY_GAMES.includes(row.game as CoupleHistoryGame)) return []
      const result = RESULTS.includes(row.result as CoupleHistoryEntry['result'])
        ? (row.result as CoupleHistoryEntry['result'])
        : 'ended'
      return [
        {
          game: row.game as CoupleHistoryGame,
          id: row.id,
          result,
          detail: row.detail ?? null,
          startedAt: row.started_at ?? null,
          finishedAt: row.finished_at,
        },
      ]
    }),
    failure: null,
  }
}

/** What the two's completed Entre Nós quizzes say, by category. */
export interface CoupleInsight {
  categoryId: string
  /** Questions both answered. */
  questions: number
  /** Of those, answered the same. */
  same: number
  quizzes: number
}

export async function getCoupleInsights(coupleId: string): Promise<Result<CoupleInsight[]>> {
  const { data, error, status } = await getSupabase().rpc('get_couple_insights', {
    couple_id: coupleId,
  })
  if (error) return { data: null, failure: toFailure(error, status) }
  return {
    data: data.map((row) => ({
      categoryId: row.category_id,
      questions: row.questions,
      same: row.same,
      quizzes: row.quizzes,
    })),
    failure: null,
  }
}

// --- Couples challenges ------------------------------------------------------------------------

/** Agrees to couples challenges, having read the notice. Returns whether both have. */
export async function joinCoupleActivities(
  coupleId: string,
  language: string,
): Promise<Result<boolean>> {
  const { data, error, status } = await getSupabase().rpc('join_couple_activities', {
    couple_id: coupleId,
    notice_version: COUPLE_ACTIVITIES_NOTICE_VERSION,
    language,
  })
  if (error) return { data: null, failure: toFailure(error, status) }
  return { data, failure: null }
}

/** Withdraws the agreement: an open session ends, and the couples challenge leaves the wheel. */
export async function leaveCoupleActivities(coupleId: string): Promise<Result<true>> {
  const { error, status } = await getSupabase().rpc('leave_couple_activities', {
    couple_id: coupleId,
  })
  if (error) return { data: null, failure: toFailure(error, status) }
  return { data: true, failure: null }
}

/** The focuses the player is open to, privately. Returns them as kept. */
export async function setCoupleFocuses(
  coupleId: string,
  focuses: string[],
): Promise<Result<string[]>> {
  const { data, error, status } = await getSupabase().rpc('set_couple_focuses', {
    couple_id: coupleId,
    focuses,
  })
  if (error) return { data: null, failure: toFailure(error, status) }
  return { data, failure: null }
}

/** waiting: until both have joined. active: drawing. ended: by either, or it couldn't go on. */
export type CoupleSessionStatus = 'waiting' | 'active' | 'ended'

/** open: on screen. withdrawn: no longer allowed for the two, so taken away. */
export type CoupleCardStatus = 'open' | 'done' | 'skipped' | 'withdrawn'

const SESSION_STATUSES: CoupleSessionStatus[] = ['waiting', 'active', 'ended']
const CARD_STATUSES: CoupleCardStatus[] = ['open', 'done', 'skipped', 'withdrawn']
const toSessionStatus = (value: string): CoupleSessionStatus =>
  SESSION_STATUSES.includes(value as CoupleSessionStatus) ? (value as CoupleSessionStatus) : 'ended'
const toCardStatus = (value: string): CoupleCardStatus =>
  CARD_STATUSES.includes(value as CoupleCardStatus) ? (value as CoupleCardStatus) : 'withdrawn'

export interface CoupleSession {
  id: string
  status: CoupleSessionStatus
  startedByMe: boolean
  /** The level it plays at: the lower of the two choices. Null until both have joined. */
  level: number | null
  /** This player's own choice. The partner's is never shown, only whether they've joined. */
  myLevel: number | null
  myJoined: boolean
  partnerJoined: boolean
  /** How many cards have been drawn: the one on screen is this number. */
  cardNumber: number
  cardActivityId: string | null
  cardStatus: CoupleCardStatus | null
  doneCount: number
  skippedCount: number
  myMaxLevel: number
  createdAt: string
  startedAt: string | null
  endedAt: string | null
  endedByMe: boolean
  updatedAt: string
}

/** The couple's sessions: the open one first, then the latest ended. */
export async function getCoupleSessions(coupleId: string): Promise<Result<CoupleSession[]>> {
  const { data, error, status } = await getSupabase().rpc('get_couple_sessions', {
    couple_id: coupleId,
  })
  if (error) return { data: null, failure: toFailure(error, status) }
  return {
    data: data.map((row) => ({
      id: row.session_id,
      status: toSessionStatus(row.status),
      startedByMe: row.started_by_me,
      level: row.level ?? null,
      myLevel: row.my_level ?? null,
      myJoined: row.my_joined,
      partnerJoined: row.partner_joined,
      cardNumber: row.card_number,
      cardActivityId: row.card_activity_id ?? null,
      cardStatus: row.card_status ? toCardStatus(row.card_status) : null,
      doneCount: row.done_count,
      skippedCount: row.skipped_count,
      myMaxLevel: row.my_max_level,
      createdAt: row.created_at,
      startedAt: row.started_at ?? null,
      endedAt: row.ended_at ?? null,
      endedByMe: row.ended_by_me,
      updatedAt: row.updated_at,
    })),
    failure: null,
  }
}

/** Starts a session, or returns the one open. */
export async function startCoupleSession(coupleId: string): Promise<Result<string>> {
  const { data, error, status } = await getSupabase().rpc('start_couple_session', {
    couple_id: coupleId,
  })
  if (error) return { data: null, failure: toFailure(error, status) }
  return { data, failure: null }
}

/**
 * Joins a session, or changes the player's level in it, saying the two are together, with the
 * packs this app can show. Returns the session's status and the level it plays at.
 */
export async function joinCoupleSession(
  sessionId: string,
  level: number,
  packs: string[],
): Promise<Result<{ status: CoupleSessionStatus; level: number | null }>> {
  const { data, error, status } = await getSupabase()
    .rpc('join_couple_session', { session_id: sessionId, level, together: true, packs })
    .maybeSingle()
  if (error) return { data: null, failure: toFailure(error, status) }
  if (!data) return unknown()
  return {
    data: { status: toSessionStatus(data.status), level: data.session_level ?? null },
    failure: null,
  }
}

export interface DrawnCard {
  cardNumber: number
  activityId: string
  status: CoupleCardStatus
}

/** Draws card `cardNumber`, the next. Drawing the same number again gives the same card. */
export async function drawCoupleActivity(
  sessionId: string,
  cardNumber: number,
): Promise<Result<DrawnCard>> {
  const { data, error, status } = await getSupabase()
    .rpc('draw_couple_activity', { session_id: sessionId, card_number: cardNumber })
    .maybeSingle()
  if (error) return { data: null, failure: toFailure(error, status) }
  if (!data) return unknown()
  return {
    data: {
      cardNumber: data.drawn_card,
      activityId: data.activity_id,
      status: toCardStatus(data.card_status),
    },
    failure: null,
  }
}

/** Completes or skips card `cardNumber`, with no penalty. Returns the card's status. */
export async function resolveCoupleActivity(
  sessionId: string,
  cardNumber: number,
  outcome: 'done' | 'skipped',
): Promise<Result<CoupleCardStatus>> {
  const { data, error, status } = await getSupabase().rpc('resolve_couple_activity', {
    session_id: sessionId,
    card_number: cardNumber,
    outcome,
  })
  if (error) return { data: null, failure: toFailure(error, status) }
  return { data: toCardStatus(data), failure: null }
}

/** Ends a session, for both. Always works. */
export async function endCoupleSession(sessionId: string): Promise<Result<true>> {
  const { error, status } = await getSupabase().rpc('end_couple_session', {
    session_id: sessionId,
  })
  if (error) return { data: null, failure: toFailure(error, status) }
  return { data: true, failure: null }
}

function statusOf({
  data,
  error,
  status,
}: {
  data: string | null
  error: Parameters<typeof toFailure>[0] | null
  status: number
}): Result<CoupleStatus> {
  if (error) return { data: null, failure: toFailure(error, status) }
  return { data: toStatus(data ?? ''), failure: null }
}

function unknown(): { data: null; failure: Failure } {
  return { data: null, failure: { code: 'unknown', message: translate('failures.unknown') } }
}

// --- The catalogue -----------------------------------------------------------------------------

/** How often the two have done or skipped an activity in their sessions. */
export interface CoupleActivityProgress {
  activityId: string
  doneCount: number
  skippedCount: number
  /** When they last did it; null if they only ever skipped it. */
  lastDoneAt: string | null
}

/**
 * For the catalogue: what the two have done or skipped, by activity. `missing` when the database
 * doesn't have it yet (20270101120000_add_couple_activity_catalogue.sql isn't applied): the
 * catalogue then shows the activities without what was done.
 */
export async function getCoupleActivityProgress(
  coupleId: string,
): Promise<Result<CoupleActivityProgress[] | 'missing'>> {
  const { data, error, status } = await getSupabase().rpc('get_couple_activity_progress', {
    couple_id: coupleId,
  })
  if (error) {
    if (isMissingFromDatabase(error)) return { data: 'missing', failure: null }
    return { data: null, failure: toFailure(error, status) }
  }
  return {
    data: data.map((row) => ({
      activityId: row.activity_id,
      doneCount: row.done_count,
      skippedCount: row.skipped_count,
      lastDoneAt: row.last_done_at ?? null,
    })),
    failure: null,
  }
}
