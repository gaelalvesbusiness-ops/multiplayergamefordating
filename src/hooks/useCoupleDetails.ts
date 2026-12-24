import { useCallback, useEffect, useRef, useState } from 'react'
import { useCouple } from '@/hooks/useCouple'
import { useQuiz, type QuizzesState } from '@/hooks/useQuiz'
import { useTruthOrDare, type TruthOrDareState } from '@/hooks/useTruthOrDare'
import {
  getCoupleHistory,
  getCoupleInsights,
  getCoupleSessions,
  type CoupleHistoryEntry,
  type CoupleInsight,
  type CoupleSession,
} from '@/services/couples'
import type { Result } from '@/services/failures'

export type Loadable<T> =
  { status: 'loading' } | { status: 'failed'; message: string } | { status: 'ready'; value: T }

export interface CoupleDetails {
  history: Loadable<CoupleHistoryEntry[]>
  insights: Loadable<CoupleInsight[]>
  sessions: Loadable<CoupleSession[]>
  reload: () => Promise<void>
}

const LOADING = { status: 'loading' } as const

/**
 * Where each of the couple's quizzes or games stands, as one text: it changes when one starts,
 * ends or goes, which is when the history and the insights can change. Answers and turns don't
 * change it.
 */
export function standings(state: QuizzesState | TruthOrDareState, partnerId: string): string {
  if (state.status !== 'ready') return state.status
  const items = 'quizzes' in state ? state.quizzes : state.games
  return items
    .filter((item) => item.partner.id === partnerId)
    .map((item) => `${item.id}:${item.status}`)
    .sort()
    .join(',')
}

/**
 * What an open couple's dashboard shows besides the couple itself: what they played together,
 * what their quizzes say, and their couples challenges sessions. Read again whenever Modo Casal is
 * (after a live update, a reconnection or a regular check), and when one of the two's quizzes or
 * Verdade ou Desafio games starts or ends: not on every answer or turn. One reading at a time:
 * asking during one reads once more after it, for everyone who asked. Something already showing
 * stays if reading it again fails.
 */
export function useCoupleDetails(
  coupleId: string,
  partnerId: string,
  withSessions: boolean,
): CoupleDetails {
  const { changes } = useCouple()
  const quizzes = standings(useQuiz().state, partnerId)
  const games = standings(useTruthOrDare().state, partnerId)
  const [loaded, setLoaded] = useState<{
    coupleId: string
    history: Loadable<CoupleHistoryEntry[]>
    insights: Loadable<CoupleInsight[]>
    sessions: Loadable<CoupleSession[]>
  } | null>(null)
  const latestRequest = useRef(0)

  const readOnce = useCallback(async () => {
    const request = ++latestRequest.current
    const [history, insights, sessions] = await Promise.all([
      getCoupleHistory(coupleId),
      getCoupleInsights(coupleId),
      withSessions ? getCoupleSessions(coupleId) : Promise.resolve(null),
    ])
    if (request !== latestRequest.current) return
    setLoaded((current) => {
      const before = current?.coupleId === coupleId ? current : null
      function next<T>(result: Result<T>, previous: Loadable<T> | undefined): Loadable<T> {
        if (!result.failure) return { status: 'ready', value: result.data }
        if (previous?.status === 'ready') return previous
        return { status: 'failed', message: result.failure.message }
      }
      return {
        coupleId,
        history: next<CoupleHistoryEntry[]>(history, before?.history),
        insights: next<CoupleInsight[]>(insights, before?.insights),
        sessions: sessions
          ? next<CoupleSession[]>(sessions, before?.sessions)
          : { status: 'ready', value: [] },
      }
    })
  }, [coupleId, withSessions])

  // The reading under way, and the one more that follows it for whoever asked meanwhile.
  const reading = useRef<Promise<void> | null>(null)
  const queued = useRef<Promise<void> | null>(null)
  const reload = useCallback((): Promise<void> => {
    if (!reading.current) {
      const current: Promise<void> = readOnce().finally(() => {
        if (reading.current === current) reading.current = null
      })
      reading.current = current
      return current
    }
    queued.current ??= reading.current.then(() => {
      queued.current = null
      return reload()
    })
    return queued.current
  }, [readOnce])

  useEffect(() => {
    void reload()
  }, [reload, changes, quizzes, games])

  const shown = loaded?.coupleId === coupleId ? loaded : null
  return {
    history: shown?.history ?? LOADING,
    insights: shown?.insights ?? LOADING,
    sessions: shown?.sessions ?? LOADING,
    reload,
  }
}
