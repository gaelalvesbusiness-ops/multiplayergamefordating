import { isQuizCategory, type QuizCategory } from '@/content/quiz/types'
import { translate } from '@/i18n/translate'
import { getSupabase } from '@/lib/supabase'
import { isMissingFromDatabase, toFailure, type Failure, type Result } from './failures'

/**
 * Entre Nós: a quiz two players answer, each in their own time. Only ids go to and from the
 * database: each player reads the questions and answers in their own language, from
 * src/content/quiz. Every answer reaches the other player as soon as it's given
 * (supabase/migrations/20261223120000_add_quiz.sql).
 */

/** How the two can play together: a match, friends, or the same room. The database decides. */
export type QuizContext = 'match' | 'friend' | 'room'

export type QuizStatus =
  'invited' | 'active' | 'completed' | 'declined' | 'cancelled' | 'expired' | 'ended'

const STATUSES: QuizStatus[] = [
  'invited',
  'active',
  'completed',
  'declined',
  'cancelled',
  'expired',
  'ended',
]
const CONTEXTS: QuizContext[] = ['match', 'friend', 'room']

/** Whether nothing more can happen in it. */
export function isQuizOver(status: QuizStatus): boolean {
  return status !== 'invited' && status !== 'active'
}

export interface QuizPlayer {
  id: string
  username: string
  avatarId: string | null
}

/** A quiz the player is in: an invitation, one under way, or one in their history. */
export interface QuizSession {
  id: string
  context: QuizContext
  matchId: string | null
  roomId: string | null
  partner: QuizPlayer
  /** Whether this player sent the invitation. */
  invitedByMe: boolean
  /** Null for a mix of categories. */
  category: QuizCategory | null
  /** In the order they're asked. */
  questionIds: string[]
  status: QuizStatus
  createdAt: string
  /** When an invitation stops waiting for an answer. */
  expiresAt: string
  acceptedAt: string | null
  completedAt: string | null
  /** When it was declined, cancelled, expired or ended. */
  closedAt: string | null
  /** Whether this player declined, cancelled or left it. */
  closedByMe: boolean
  myAnswers: number
  partnerAnswers: number
  /** The other player's answers this player hasn't read yet. */
  unreadAnswers: number
  lastActivityAt: string
}

export interface QuizAnswer {
  /** 1 is the first question. */
  questionNumber: number
  questionId: string
  byMe: boolean
  optionId: string
  answeredAt: string
}

export interface QuizPartner extends QuizPlayer {
  context: QuizContext
  /** The room from an invitation link the two are both in, if there's one. */
  roomId: string | null
}

const toStatus = (value: string): QuizStatus =>
  STATUSES.includes(value as QuizStatus) ? (value as QuizStatus) : 'ended'
const toContext = (value: string): QuizContext =>
  CONTEXTS.includes(value as QuizContext) ? (value as QuizContext) : 'friend'

/**
 * The player's quizzes, the latest first. Null when the database doesn't have the quiz yet
 * (before add_quiz.sql).
 */
export async function getMyQuizzes(): Promise<Result<QuizSession[] | null>> {
  const { data, error, status } = await getSupabase().rpc('get_my_quizzes')
  if (error && isMissingFromDatabase(error)) return { data: null, failure: null }
  if (error) return { data: null, failure: toFailure(error, status) }
  return {
    data: data.map((row) => ({
      id: row.session_id,
      context: toContext(row.context),
      matchId: row.match_id ?? null,
      roomId: row.room_id ?? null,
      partner: {
        id: row.partner_id,
        username: row.partner_username,
        avatarId: row.partner_avatar_id ?? null,
      },
      invitedByMe: row.invited_by_me,
      category: isQuizCategory(row.category_id) ? row.category_id : null,
      questionIds: row.question_ids,
      status: toStatus(row.status),
      createdAt: row.created_at,
      expiresAt: row.expires_at,
      acceptedAt: row.accepted_at ?? null,
      completedAt: row.completed_at ?? null,
      closedAt: row.closed_at ?? null,
      closedByMe: row.closed_by_me,
      myAnswers: row.my_answers,
      partnerAnswers: row.partner_answers,
      unreadAnswers: row.unread_answers,
      lastActivityAt: row.last_activity_at,
    })),
    failure: null,
  }
}

/** Every answer given in a quiz, the player's and the other's, as soon as it's given. */
export async function getQuizAnswers(sessionId: string): Promise<Result<QuizAnswer[]>> {
  const { data, error, status } = await getSupabase().rpc('get_quiz_answers', {
    session_id: sessionId,
  })
  if (error) return { data: null, failure: toFailure(error, status) }
  return {
    data: data.map((row) => ({
      questionNumber: row.question_number,
      questionId: row.question_id,
      byMe: row.by_me,
      optionId: row.option_id,
      answeredAt: row.answered_at,
    })),
    failure: null,
  }
}

/** Who the player can invite: their matches, friends, and the other player in their rooms. */
export async function getQuizPartners(): Promise<Result<QuizPartner[]>> {
  const { data, error, status } = await getSupabase().rpc('get_quiz_partners')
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
 * Invites a player to a quiz in a category, or a mix when it's null. If they've already invited
 * this player to the same one, it starts. `questionCount` is left to the database unless given.
 */
export async function inviteToQuiz(
  partnerId: string,
  category: QuizCategory | null,
  questionCount?: number,
): Promise<Result<{ sessionId: string; status: QuizStatus }>> {
  const { data, error, status } = await getSupabase()
    .rpc('invite_to_quiz', {
      partner_id: partnerId,
      ...(category ? { category_id: category } : {}),
      ...(questionCount ? { question_count: questionCount } : {}),
    })
    .maybeSingle()
  if (error) return { data: null, failure: toFailure(error, status) }
  if (!data) return unknown()
  return { data: { sessionId: data.session_id, status: toStatus(data.status) }, failure: null }
}

export async function acceptQuiz(sessionId: string): Promise<Result<QuizStatus>> {
  const { data, error, status } = await getSupabase().rpc('accept_quiz', { session_id: sessionId })
  if (error) return { data: null, failure: toFailure(error, status) }
  return { data: toStatus(data), failure: null }
}

/** Declines an invitation, cancels the player's own, or leaves a quiz under way. */
export async function closeQuiz(sessionId: string): Promise<Result<QuizStatus>> {
  const { data, error, status } = await getSupabase().rpc('close_quiz', { session_id: sessionId })
  if (error) return { data: null, failure: toFailure(error, status) }
  return { data: toStatus(data), failure: null }
}

export interface AnswerToSend {
  sessionId: string
  questionNumber: number
  optionId: string
  /** Made by the app, once per answer: the same answer sent again is kept once. */
  clientId: string
}

/** Sends one answer. Sending it again with the same clientId changes nothing. */
export async function submitQuizAnswer(
  answer: AnswerToSend,
): Promise<Result<{ answeredAt: string; status: QuizStatus }>> {
  const { data, error, status } = await getSupabase()
    .rpc('submit_quiz_answer', {
      session_id: answer.sessionId,
      question_number: answer.questionNumber,
      option_id: answer.optionId,
      client_id: answer.clientId,
    })
    .maybeSingle()
  if (error) return { data: null, failure: toFailure(error, status) }
  if (!data) return unknown()
  return { data: { answeredAt: data.answered_at, status: toStatus(data.status) }, failure: null }
}

/** The player has seen the other's answers so far. */
export async function markQuizRead(sessionId: string): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('mark_quiz_read', { session_id: sessionId })
  return error && toFailure(error, status)
}

function unknown(): { data: null; failure: Failure } {
  return { data: null, failure: { code: 'unknown', message: translate('failures.unknown') } }
}
