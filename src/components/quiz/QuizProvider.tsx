import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { useAutoRefresh } from '@/hooks/useAutoRefresh'
import { useFeatures } from '@/hooks/useFeatures'
import { QuizContext, type AnswerOutcome, type QuizzesState } from '@/hooks/useQuiz'
import { newClientId } from '@/lib/clientId'
import { createLiveRead, type LiveRead } from '@/lib/liveRefresh'
import {
  flushPending,
  readPending,
  savePending,
  type AnswerStorage,
  type FlushOutcome,
  type PendingAnswer,
} from '@/lib/quizQueue'
import { watchPlayer } from '@/services/live'
import { getMyQuizzes, submitQuizAnswer } from '@/services/quiz'

/** Live updates that keep coming are read at most this often: see src/lib/liveRefresh.ts. */
const LIVE_UPDATE_GAP = 300

function deviceStorage(): AnswerStorage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage
  } catch {
    return null
  }
}

/**
 * Holds the player's quizzes, and keeps them up to date while they're logged in and the quiz is
 * on: through live updates, which come with every answer the other player gives, and regular
 * checks. Answers wait on the device until they reach the database, and are sent again whenever
 * the quizzes are read: after a reconnection, coming back to the app, or coming back online.
 */
export function QuizProvider({ children }: { children: ReactNode }) {
  const { status, user } = useAuth()
  const userId = status === 'loggedIn' && user ? user.id : null
  const { features } = useFeatures()
  const on = features?.quiz === true

  // Labelled with their owner, so they're never shown to whoever logs in next.
  const [loaded, setLoaded] = useState<{ userId: string; state: QuizzesState } | null>(null)
  const [pending, setPending] = useState<{ userId: string; answers: PendingAnswer[] } | null>(null)
  const [changes, setChanges] = useState(0)
  const [connected, setConnected] = useState(false)
  const latestRequest = useRef(0)
  const shownRequest = useRef(0)
  const liveRead = useRef<LiveRead | null>(null)
  // One send at a time, in order, so an answer is never sent before the one before it.
  const sending = useRef<Promise<unknown>>(Promise.resolve())

  let state: QuizzesState
  if (!userId || !features) state = { status: 'loading' }
  else if (!on) state = { status: 'off' }
  else state = loaded?.userId === userId ? loaded.state : { status: 'loading' }

  const showPending = useCallback((owner: string) => {
    setPending({ userId: owner, answers: readPending(deviceStorage(), owner) })
  }, [])

  /** Sends what's waiting, after anything already being sent. */
  const flush = useCallback(
    (owner: string, only?: string): Promise<FlushOutcome> => {
      const next = sending.current.then(() =>
        flushPending(
          deviceStorage(),
          owner,
          async (answer) => (await submitQuizAnswer(answer)).failure,
          only,
        ),
      )
      sending.current = next.catch(() => {})
      return next.finally(() => showPending(owner))
    },
    [showPending],
  )

  const refresh = useCallback((): Promise<void> => {
    if (!userId || !on) return Promise.resolve()
    const request = ++latestRequest.current
    const owner = userId

    // Waiting answers first, so the list that follows has them.
    const reading = flush(owner)
      .catch(() => null)
      .then(() => getMyQuizzes())
      .then(({ data, failure }) => {
        // Shown unless a newer answer already is.
        if (request < shownRequest.current) return
        shownRequest.current = request
        if (failure) {
          setLoaded((current) =>
            // Anything already showing is better than an error.
            current?.userId === owner && current.state.status === 'ready'
              ? current
              : { userId: owner, state: { status: 'failed', message: failure.message } },
          )
          return
        }
        setLoaded({
          userId: owner,
          state: data === null ? { status: 'off' } : { status: 'ready', quizzes: data },
        })
        setChanges((count) => count + 1)
      })
    // It covers the live updates already in: see src/lib/liveRefresh.ts.
    liveRead.current?.started(reading)
    return reading
  }, [userId, on, flush])

  // Live updates can come in bursts: both players answering at once.
  useEffect(() => {
    if (!userId || !on) return
    const live = createLiveRead(refresh, { gap: LIVE_UPDATE_GAP })
    liveRead.current = live
    // Sends what waited on this device, then reads the quizzes.
    void refresh()
    let joining = true
    const stopWatching = watchPlayer(
      userId,
      {
        onChange: live.live,
        onConnection: (isConnected) => {
          setConnected(isConnected)
          live.connection(isConnected)
          // Catch up on anything missed while disconnected, and send what waited.
          if (isConnected && !joining) live.live()
        },
      },
      'quiz',
    )
    joining = false

    return () => {
      stopWatching()
      setConnected(false)
      live.stop()
      if (liveRead.current === live) liveRead.current = null
    }
  }, [userId, on, refresh])

  // After the player's own change: one read, with the change's own live update.
  const refreshAfterChange = useCallback(
    (): Promise<void> => liveRead.current?.afterChange() ?? refresh(),
    [refresh],
  )

  useAutoRefresh(refresh, connected, 'browse')

  const answer = useCallback(
    async (sessionId: string, questionNumber: number, optionId: string): Promise<AnswerOutcome> => {
      if (!userId) return { status: 'waiting' }
      const kept = savePending(deviceStorage(), userId, {
        sessionId,
        questionNumber,
        optionId,
        clientId: newClientId(),
        savedAt: new Date().toISOString(),
      })
      showPending(userId)
      const outcome = await flush(userId, sessionId)
      const dropped = outcome.dropped.find(({ answer }) => answer.clientId === kept.clientId)
      if (dropped) {
        void refresh()
        return { status: 'failed', failure: dropped.failure }
      }
      if (outcome.sent.some(({ clientId }) => clientId === kept.clientId)) {
        // Live updates bring the rest; this device reads the quizzes with the answer's own.
        void refreshAfterChange()
        return { status: 'sent' }
      }
      return { status: 'waiting' }
    },
    [userId, flush, refresh, refreshAfterChange, showPending],
  )

  // The database marks invitations that ran out each time it lists them.
  const quizzes = state.status === 'ready' ? state.quizzes : []
  const attention =
    quizzes.filter((quiz) => quiz.status === 'invited' && !quiz.invitedByMe).length +
    quizzes
      .filter((quiz) => quiz.status === 'active' || quiz.status === 'completed')
      .reduce((total, quiz) => total + quiz.unreadAnswers, 0)

  return (
    <QuizContext
      value={{
        state,
        refresh,
        refreshAfterChange,
        changes,
        attention,
        pending: pending?.userId === userId ? pending.answers : [],
        answer,
        connected,
      }}
    >
      {children}
    </QuizContext>
  )
}
