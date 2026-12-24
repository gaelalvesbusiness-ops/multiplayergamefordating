import { createContext, use } from 'react'
import type { PendingAnswer } from '@/lib/quizQueue'
import type { Failure } from '@/services/failures'
import type { QuizSession } from '@/services/quiz'

export type QuizzesState =
  | { status: 'loading' }
  /** The quiz is switched off, the player can't use it, or the database doesn't have it yet. */
  | { status: 'off' }
  | { status: 'failed'; message: string }
  | { status: 'ready'; quizzes: QuizSession[] }

/** What became of an answer: it reached the database, it waits for a connection, or it can't. */
export type AnswerOutcome =
  { status: 'sent' } | { status: 'waiting' } | { status: 'failed'; failure: Failure }

export interface QuizHub {
  state: QuizzesState
  /** Sends any answers waiting on the device, then reads the quizzes again now. */
  refresh: () => Promise<void>
  /**
   * After the player's own change: reads the quizzes again once, together with the change's own
   * live update (see src/lib/liveRefresh.ts). Resolves once they've been read.
   */
  refreshAfterChange: () => Promise<void>
  /**
   * Goes up each time the quizzes have been read again: after a live update, a reconnection or a
   * regular check. An open quiz reads its answers again when their number changes.
   */
  changes: number
  /** Invitations waiting for this player's answer, and the other players' unread answers. */
  attention: number
  /** The player's answers waiting to be sent, kept on the device. */
  pending: PendingAnswer[]
  /** Gives an answer: kept on the device first, then sent. */
  answer: (sessionId: string, questionNumber: number, optionId: string) => Promise<AnswerOutcome>
  /** Whether live updates are working. */
  connected: boolean
}

export const QuizContext = createContext<QuizHub | null>(null)

/** The player's quizzes. Needs QuizProvider (in AppLayout). */
export function useQuiz(): QuizHub {
  const hub = use(QuizContext)
  if (!hub) throw new Error('useQuiz needs a QuizProvider')
  return hub
}

/** One of the player's quizzes, once they're loaded. */
export function findQuiz(state: QuizzesState, sessionId: string): QuizSession | undefined {
  return state.status === 'ready' ? state.quizzes.find(({ id }) => id === sessionId) : undefined
}
