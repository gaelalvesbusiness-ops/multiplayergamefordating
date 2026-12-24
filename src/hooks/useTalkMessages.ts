import { useCallback, useEffect, useRef, useState } from 'react'
import { useInteractions } from '@/hooks/useInteractions'
import { newClientId } from '@/lib/clientId'
import type { PredefinedMessageId, TalkKind } from '@/lib/messageCatalog'
import {
  EXPERIENCE_PAGE_SIZE,
  getExperienceMessages,
  sendExperienceMessage,
} from '@/services/experiences'
import type { Failure, Result } from '@/services/failures'
import { getMessages, PAGE_SIZE, sendMessage, type TalkMessage } from '@/services/interactions'

export type HistoryState =
  | { status: 'loading' }
  | { status: 'failed'; message: string }
  | { status: 'ready'; messages: TalkMessage[]; hasEarlier: boolean }

/** A message on its way, or one that couldn't be sent. */
export interface PendingMessage {
  clientId: string
  messageId: PredefinedMessageId
  state: 'sending' | 'failed'
  reason: string | null
}

export type EarlierState = { status: 'idle' | 'loading' } | { status: 'failed'; message: string }

/** Catching up reads at most this many pages at once. Anything after waits for the next change. */
const CATCH_UP_PAGES = 10

/** Reads a page of messages: the newest, the one before `before`, or those after `after`. */
type ReadPage = (page: { before?: string; after?: string }) => Promise<Result<TalkMessage[]>>

type SendOne = (
  interactionId: string,
  messageId: PredefinedMessageId,
  clientId: string,
) => Promise<Result<{ id: string; createdAt: string }>>

/**
 * A match's messages of one kind, from every time they've talked, oldest first. New ones are read
 * whenever the player's interactions change, so a live update, a reconnection or the regular check
 * brings them in. Only the newest page is read at first; earlier ones on request.
 */
export function useTalkMessages(matchId: string, kind: TalkKind) {
  const readPage = useCallback<ReadPage>(
    (page) => getMessages(matchId, kind, page),
    [matchId, kind],
  )
  return useMessageLog(readPage, sendMessage, PAGE_SIZE)
}

/** An experience's messages, oldest first, kept up to date in the same way. */
export function useExperienceMessages(interactionId: string) {
  const readPage = useCallback<ReadPage>(
    (page) => getExperienceMessages(interactionId, page),
    [interactionId],
  )
  return useMessageLog(readPage, sendExperienceMessage, EXPERIENCE_PAGE_SIZE)
}

function useMessageLog(readPage: ReadPage, sendOne: SendOne, pageSize: number) {
  const { changes, refresh } = useInteractions()
  const [history, setHistory] = useState<HistoryState>({ status: 'loading' })
  const [pending, setPending] = useState<PendingMessage[]>([])
  const [earlier, setEarlier] = useState<EarlierState>({ status: 'idle' })

  // What's known so far, for reading on from the newest.
  const known = useRef<TalkMessage[] | null>(null)
  const running = useRef(false)
  const again = useRef(false)

  const add = useCallback((more: TalkMessage[], hasEarlier?: boolean) => {
    const messages = merge(known.current ?? [], more)
    known.current = messages
    setHistory((current) => ({
      status: 'ready',
      messages,
      hasEarlier: hasEarlier ?? (current.status === 'ready' && current.hasEarlier),
    }))
  }, [])

  const sync = useCallback(async () => {
    // One at a time. Changes while reading are caught by reading again.
    if (running.current) {
      again.current = true
      return
    }
    running.current = true
    try {
      do {
        again.current = false
        if (!known.current) {
          const { data, failure } = await readPage({})
          if (failure) {
            setHistory({ status: 'failed', message: failure.message })
            return
          }
          add(data, data.length === pageSize)
          continue
        }
        for (let page = 0; page < CATCH_UP_PAGES; page++) {
          const newest = known.current.at(-1)
          const { data, failure } = await readPage(newest ? { after: newest.id } : {})
          // What's showing stays. The next change tries again.
          if (failure) break
          add(data)
          if (data.length < pageSize) break
        }
      } while (again.current)
    } finally {
      running.current = false
    }
  }, [readPage, pageSize, add])

  // At first, and each time the interactions have been read again.
  useEffect(() => {
    void sync()
  }, [sync, changes])

  const retryLoad = useCallback(() => {
    setHistory({ status: 'loading' })
    void sync()
  }, [sync])

  const loadEarlier = useCallback(async (): Promise<boolean> => {
    const oldest = known.current?.[0]
    if (!oldest) return false
    setEarlier({ status: 'loading' })
    const { data, failure } = await readPage({ before: oldest.id })
    if (failure) {
      setEarlier({ status: 'failed', message: failure.message })
      return true
    }
    const hasEarlier = data.length === pageSize
    add(data, hasEarlier)
    setEarlier({ status: 'idle' })
    return hasEarlier
  }, [readPage, pageSize, add])

  /**
   * Sends a message. Sending one that failed again gives it the same id, so it's stored once. Says
   * why it wasn't sent, if it wasn't.
   */
  const send = useCallback(
    async (
      interactionId: string,
      messageId: PredefinedMessageId,
      clientId = newClientId(),
    ): Promise<Failure | null> => {
      setPending((list) => [
        ...list.filter((found) => found.clientId !== clientId),
        { clientId, messageId, state: 'sending', reason: null },
      ])
      const { data, failure } = await sendOne(interactionId, messageId, clientId)
      if (failure) {
        setPending((list) =>
          list.map((found) =>
            found.clientId === clientId
              ? { ...found, state: 'failed', reason: failure.message }
              : found,
          ),
        )
        // It may have ended meanwhile.
        void refresh()
        return failure
      }
      add([{ id: data.id, interactionId, isMine: true, messageId, createdAt: data.createdAt }])
      setPending((list) => list.filter((found) => found.clientId !== clientId))
      return null
    },
    [sendOne, add, refresh],
  )

  return { history, pending, earlier, retryLoad, loadEarlier, send }
}

/** Both lists' messages, once each, in the database's order: by time, then by id. */
function merge(known: TalkMessage[], more: TalkMessage[]): TalkMessage[] {
  const byId = new Map(known.map((message) => [message.id, message]))
  for (const message of more) byId.set(message.id, message)
  return [...byId.values()].sort(
    (one, other) =>
      toMicroseconds(one.createdAt) - toMicroseconds(other.createdAt) ||
      (one.id < other.id ? -1 : one.id > other.id ? 1 : 0),
  )
}

/** The database keeps microseconds, which Date.parse would lose. */
function toMicroseconds(iso: string): number {
  const fraction = /\.(\d+)/.exec(iso)?.[1] ?? ''
  const micros = Number(fraction.padEnd(6, '0').slice(0, 6))
  return Date.parse(iso.replace(/\.\d+/, '')) * 1000 + micros
}
