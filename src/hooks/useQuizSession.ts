import { useCallback, useEffect, useRef, useState } from 'react'
import { findQuestion, isWrittenQuestion, writtenQuestion, type QuizQuestion } from '@/content/quiz'
import { findQuiz, useQuiz, type AnswerOutcome } from '@/hooks/useQuiz'
import { useVisible } from '@/hooks/useVisible'
import { getQuizAnswers, markQuizRead, type QuizAnswer, type QuizSession } from '@/services/quiz'
import { getQuizCustomQuestions } from '@/services/quizQuestions'

/** An answer as the player sees it: from the database, or still waiting on this device. */
export interface ShownAnswer {
  optionId: string
  /** Still on this device, waiting to be sent. */
  waiting: boolean
}

/** Both players' answers to one question. */
export interface QuestionAnswers {
  mine: ShownAnswer | null
  theirs: ShownAnswer | null
}

export type AnswersState =
  | { status: 'loading' }
  | { status: 'failed'; message: string; code: string }
  | { status: 'ready'; byQuestion: Map<number, QuestionAnswers> }

/** The questions players wrote in a quiz, once it has started: read once, they never change. */
export type WrittenState =
  | { status: 'none' }
  | { status: 'loading' }
  | { status: 'failed'; message: string }
  | { status: 'ready' }

/**
 * One quiz the player is in, and every answer in it. The other player's answers are read again
 * as soon as the database says there's a new one; the player's own show at once, even before
 * they've reached the database. While the quiz is on screen, the other's answers count as read.
 */
export function useQuizSession(sessionId: string): {
  quiz: QuizSession | undefined
  /** Whether the player's quizzes are still being read for the first time. */
  loadingQuiz: boolean
  answers: AnswersState
  answer: (questionNumber: number, optionId: string) => Promise<AnswerOutcome>
  reload: () => Promise<void>
  /** A question of the quiz: the catalogue's, or one a player wrote. */
  questionOf: (id: string) => QuizQuestion | undefined
  written: WrittenState
  reloadWritten: () => void
} {
  const hub = useQuiz()
  const { changes, pending } = hub
  const quiz = findQuiz(hub.state, sessionId)
  const visible = useVisible()
  const [loaded, setLoaded] = useState<{
    sessionId: string
    state:
      { status: 'failed'; message: string; code: string } | { status: 'ready'; rows: QuizAnswer[] }
  } | null>(null)
  const latestRequest = useRef(0)

  const reload = useCallback(async () => {
    const request = ++latestRequest.current
    const { data, failure } = await getQuizAnswers(sessionId)
    if (request !== latestRequest.current) return
    setLoaded((current) => {
      if (!failure) return { sessionId, state: { status: 'ready', rows: data } }
      // Anything already showing is better than an error.
      if (current?.sessionId === sessionId && current.state.status === 'ready') return current
      return {
        sessionId,
        state: { status: 'failed', message: failure.message, code: failure.code },
      }
    })
  }, [sessionId])

  // Read again when the quizzes show a new answer: each comes with a live update, and an answer is
  // never changed once given. After a failed reading, at the next reading of the quizzes.
  const known = quiz !== undefined
  const answersGiven = quiz ? quiz.myAnswers + quiz.partnerAnswers : 0
  const failed = loaded?.sessionId === sessionId && loaded.state.status === 'failed'
  const retry = failed ? changes : 0
  useEffect(() => {
    if (!known) return
    void reload()
  }, [known, reload, answersGiven, retry])

  // On screen, the other player's answers are read.
  const unread = quiz?.unreadAnswers ?? 0
  const { refreshAfterChange } = hub
  useEffect(() => {
    if (!visible || unread === 0) return
    void markQuizRead(sessionId).then((failure) => {
      if (!failure) void refreshAfterChange()
    })
  }, [visible, unread, sessionId, refreshAfterChange])

  let answers: AnswersState = { status: 'loading' }
  const state = loaded?.sessionId === sessionId ? loaded.state : null
  if (state?.status === 'failed') answers = state
  else if (state?.status === 'ready') {
    const byQuestion = new Map<number, QuestionAnswers>()
    const entry = (number: number) => {
      const found = byQuestion.get(number) ?? { mine: null, theirs: null }
      byQuestion.set(number, found)
      return found
    }
    for (const row of state.rows) {
      entry(row.questionNumber)[row.byMe ? 'mine' : 'theirs'] = {
        optionId: row.optionId,
        waiting: false,
      }
    }
    for (const waiting of pending) {
      if (waiting.sessionId !== sessionId) continue
      const found = entry(waiting.questionNumber)
      found.mine ??= { optionId: waiting.optionId, waiting: true }
    }
    answers = { status: 'ready', byQuestion }
  }

  const { answer: give } = hub
  const answer = useCallback(
    async (questionNumber: number, optionId: string) => {
      const outcome = await give(sessionId, questionNumber, optionId)
      if (outcome.status !== 'waiting') void reload()
      return outcome
    },
    [give, sessionId, reload],
  )

  // Questions players wrote: read once the quiz has started, and only if it has one.
  const needsWritten =
    quiz !== undefined && quiz.acceptedAt !== null && quiz.questionIds.some(isWrittenQuestion)
  const [writtenLoaded, setWrittenLoaded] = useState<{
    sessionId: string
    questions: Map<string, QuizQuestion> | null
    message: string
  } | null>(null)
  const [writtenAttempt, setWrittenAttempt] = useState(0)
  useEffect(() => {
    if (!needsWritten) return
    let current = true
    void getQuizCustomQuestions(sessionId).then(({ data, failure }) => {
      if (!current) return
      setWrittenLoaded({
        sessionId,
        questions: data
          ? new Map(
              data.map((row) => [
                row.questionId,
                writtenQuestion(row.questionId, row.body, row.options),
              ]),
            )
          : null,
        message: failure?.message ?? '',
      })
    })
    return () => {
      current = false
    }
  }, [needsWritten, sessionId, writtenAttempt])
  const reloadWritten = useCallback(() => {
    setWrittenLoaded(null)
    setWrittenAttempt((value) => value + 1)
  }, [])

  const writtenNow = writtenLoaded?.sessionId === sessionId ? writtenLoaded : null
  let written: WrittenState = { status: 'none' }
  if (needsWritten) {
    if (!writtenNow) written = { status: 'loading' }
    else if (!writtenNow.questions) written = { status: 'failed', message: writtenNow.message }
    else written = { status: 'ready' }
  }
  const writtenQuestions = writtenNow?.questions
  const questionOf = useCallback(
    (id: string) => findQuestion(id) ?? writtenQuestions?.get(id),
    [writtenQuestions],
  )

  return {
    quiz,
    loadingQuiz: hub.state.status === 'loading',
    answers,
    answer,
    reload,
    questionOf,
    written,
    reloadWritten,
  }
}
