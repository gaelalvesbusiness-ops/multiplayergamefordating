import { translate } from '@/i18n/translate'
import { getSupabase } from '@/lib/supabase'
import { isMissingFromDatabase, toFailure, type Failure, type Result } from './failures'
import type { ReportReason } from './safety'

/**
 * Minha curiosidade: questions players write for Entre Nós, for one partner, at most a few a
 * day. One may come up, mixed with the others, in the next quiz between the two, without saying
 * who wrote it (supabase/migrations/20261231140000_add_personalized_quiz_questions.sql). The
 * database decides everything: how many are left today, whom they can be for, when they're asked.
 */

/** Until the database says otherwise. */
export const QUESTION_LIMITS = { perDay: 2, maxLength: 250, optionMaxLength: 80 }
export const MIN_OPTIONS = 3
export const MAX_OPTIONS = 4

/** An answer that skips a question, with no penalty. */
export const SKIPPED = 'skipped'

export interface QuizQuestionStatus {
  /** Whether the player can write questions now. */
  available: boolean
  perDay: number
  remaining: number
  maxLength: number
  optionMaxLength: number
  /** Whether they want questions written by players in their quizzes. */
  receive: boolean
  /** When the day starts again (midnight in São Paulo). */
  resetsAt: string
}

export type MyQuestionStatus = 'queued' | 'used'

export interface MyQuizQuestion {
  id: string
  partner: { id: string; username: string; avatarId: string | null }
  body: string
  options: string[]
  status: MyQuestionStatus
  createdAt: string
  /** When it was asked. */
  usedAt: string | null
  /** When a waiting one is deleted if it hasn't been asked. */
  expiresAt: string | null
}

/** A written question in a quiz: its text and its options', as their author wrote them. */
export interface CustomQuestionText {
  questionId: string
  body: string
  options: string[]
}

/** Null when the database doesn't have written questions yet. */
export async function getQuizQuestionStatus(): Promise<Result<QuizQuestionStatus | null>> {
  const { data, error, status } = await getSupabase().rpc('get_quiz_question_status').maybeSingle()
  if (error && isMissingFromDatabase(error)) return { data: null, failure: null }
  if (error) return { data: null, failure: toFailure(error, status) }
  if (!data) {
    return { data: null, failure: { code: 'unknown', message: translate('failures.unknown') } }
  }
  return {
    data: {
      available: data.available,
      perDay: data.per_day,
      remaining: data.remaining,
      maxLength: data.max_length,
      optionMaxLength: data.option_max_length,
      receive: data.receive,
      resetsAt: data.resets_at,
    },
    failure: null,
  }
}

export async function getMyQuizQuestions(): Promise<Result<MyQuizQuestion[]>> {
  const { data, error, status } = await getSupabase().rpc('get_my_quiz_questions')
  if (error) return { data: null, failure: toFailure(error, status) }
  return {
    data: data.map((row) => ({
      id: row.question_id,
      partner: {
        id: row.partner_id,
        username: row.partner_username,
        avatarId: row.partner_avatar_id ?? null,
      },
      body: row.body,
      options: row.options,
      status: row.status === 'used' ? 'used' : 'queued',
      createdAt: row.created_at,
      usedAt: row.used_at ?? null,
      expiresAt: row.expires_at ?? null,
    })),
    failure: null,
  }
}

export interface QuestionToWrite {
  partnerId: string
  body: string
  options: string[]
}

/** Writes a question. Returns how many more the player can write today. */
export async function createQuizQuestion(question: QuestionToWrite): Promise<Result<number>> {
  const { data, error, status } = await getSupabase()
    .rpc('create_quiz_question', {
      partner_id: question.partnerId,
      body: question.body,
      options: question.options,
    })
    .maybeSingle()
  if (error) return { data: null, failure: toFailure(error, status) }
  return { data: data?.remaining ?? 0, failure: null }
}

/** Changes a question that's still waiting. */
export async function updateQuizQuestion(
  id: string,
  body: string,
  options: string[],
): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('update_quiz_question', {
    question_id: id,
    body,
    options,
  })
  return error && toFailure(error, status)
}

/** Deletes a question that's still waiting. Today's count stays as it was. */
export async function deleteQuizQuestion(id: string): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('delete_quiz_question', { question_id: id })
  return error && toFailure(error, status)
}

/** Whether the player wants questions written by players in their quizzes. */
export async function setQuizQuestionPreference(receive: boolean): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('set_quiz_question_preference', { receive })
  return error && toFailure(error, status)
}

/** The written questions of a quiz that has started, the same for both players. */
export async function getQuizCustomQuestions(
  sessionId: string,
): Promise<Result<CustomQuestionText[]>> {
  const { data, error, status } = await getSupabase().rpc('get_quiz_custom_questions', {
    session_id: sessionId,
  })
  if (error) return { data: null, failure: toFailure(error, status) }
  return {
    data: data.map((row) => ({
      questionId: row.question_id,
      body: row.body,
      options: row.options,
    })),
    failure: null,
  }
}

/**
 * Whether this quiz's questions can be skipped: Minha curiosidade on for both players, which a
 * designated tester's partner may not have (add_designated_testers.sql). A database without the
 * function, or one that can't answer, says nothing new: the app offers skipping as it did, and the
 * database still decides.
 */
export async function canSkipQuizQuestions(sessionId: string): Promise<boolean> {
  const { data, error } = await getSupabase().rpc('can_skip_quiz_questions', {
    session_id: sessionId,
  })
  if (error) return true
  return data
}

/** Reports a question of a quiz, whoever wrote it: the reply is the same. */
export async function reportQuizQuestion(
  sessionId: string,
  questionNumber: number,
  reason: ReportReason,
  details: string,
): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('report_quiz_question', {
    session_id: sessionId,
    question_number: questionNumber,
    reason,
    ...(details.trim() ? { details: details.trim() } : {}),
  })
  return error && toFailure(error, status)
}
