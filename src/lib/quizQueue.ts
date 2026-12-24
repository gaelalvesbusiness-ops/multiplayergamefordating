/**
 * Answers to Entre Nós that haven't reached the database yet. Each answer is kept on the device
 * before it's sent, with the id the database uses to keep it once, so an answer given without a
 * connection, or whose reply was lost, is sent again later: when the connection comes back, the
 * app comes back to the front, or the quiz is opened again. Sending it twice changes nothing.
 *
 * Only ids are kept, never text. Kept per player, so whoever logs in next doesn't send them.
 *
 * Imported by the tests too, so imports here are relative, with their extension.
 */
import type { Failure } from '../services/failures.ts'

export interface PendingAnswer {
  sessionId: string
  /** 1 is the first question. */
  questionNumber: number
  optionId: string
  clientId: string
  savedAt: string
}

/** Where they're kept: localStorage in the app. */
export interface AnswerStorage {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

const keyFor = (userId: string) => `entre-nos:pending-answers:${userId}`

/** If the device won't keep them (a private window, storage full), they're kept in memory. */
const inMemory = new Map<string, string>()

function read(storage: AnswerStorage | null, key: string): string | null {
  if (storage) {
    try {
      return storage.getItem(key)
    } catch {
      // Read from memory instead.
    }
  }
  return inMemory.get(key) ?? null
}

function write(storage: AnswerStorage | null, key: string, value: string) {
  if (storage) {
    try {
      storage.setItem(key, value)
      inMemory.delete(key)
      return
    } catch {
      // Kept in memory instead, until the app closes.
    }
  }
  inMemory.set(key, value)
}

function isPending(value: unknown): value is PendingAnswer {
  if (!value || typeof value !== 'object') return false
  const answer = value as Record<string, unknown>
  return (
    typeof answer.sessionId === 'string' &&
    typeof answer.questionNumber === 'number' &&
    Number.isInteger(answer.questionNumber) &&
    answer.questionNumber >= 1 &&
    typeof answer.optionId === 'string' &&
    typeof answer.clientId === 'string' &&
    typeof answer.savedAt === 'string'
  )
}

/** The player's answers waiting to be sent, quiz by quiz, in question order. */
export function readPending(storage: AnswerStorage | null, userId: string): PendingAnswer[] {
  const saved = read(storage, keyFor(userId))
  if (!saved) return []
  try {
    const parsed: unknown = JSON.parse(saved)
    return Array.isArray(parsed) ? sortAnswers(parsed.filter(isPending)) : []
  } catch {
    return []
  }
}

function sortAnswers(answers: PendingAnswer[]): PendingAnswer[] {
  return [...answers].sort((a, b) =>
    a.sessionId === b.sessionId
      ? a.questionNumber - b.questionNumber
      : a.sessionId < b.sessionId
        ? -1
        : 1,
  )
}

function writePending(storage: AnswerStorage | null, userId: string, answers: PendingAnswer[]) {
  write(storage, keyFor(userId), JSON.stringify(sortAnswers(answers)))
}

/**
 * Keeps an answer until it's sent. One per question: the first one kept stays, as the database
 * keeps the first. Returns the one that's kept.
 */
export function savePending(
  storage: AnswerStorage | null,
  userId: string,
  answer: PendingAnswer,
): PendingAnswer {
  const pending = readPending(storage, userId)
  const existing = pending.find(
    (saved) =>
      saved.sessionId === answer.sessionId && saved.questionNumber === answer.questionNumber,
  )
  if (existing) return existing
  writePending(storage, userId, [...pending, answer])
  return answer
}

export function dropPending(storage: AnswerStorage | null, userId: string, clientIds: string[]) {
  const pending = readPending(storage, userId)
  const left = pending.filter((answer) => !clientIds.includes(answer.clientId))
  if (left.length !== pending.length) writePending(storage, userId, left)
}

/**
 * Whether an answer that wasn't kept should be sent again later: there was no connection, or the
 * quiz is switched off for now. Anything else means it never will be (the question was already
 * answered on another device, or the quiz is over), so it's dropped.
 */
export function shouldRetry(failure: Failure): boolean {
  return ['unknown', 'too_many_requests', 'quiz_unavailable', 'not_logged_in'].includes(
    failure.code,
  )
}

export interface FlushOutcome {
  sent: PendingAnswer[]
  dropped: { answer: PendingAnswer; failure: Failure }[]
  /** Still waiting: sending stopped at the first that should be tried again. */
  waiting: PendingAnswer[]
}

/**
 * Sends the player's waiting answers, in order, one at a time, and keeps those that should be
 * sent again later. `only` sends just those of one quiz.
 */
export async function flushPending(
  storage: AnswerStorage | null,
  userId: string,
  send: (answer: PendingAnswer) => Promise<Failure | null>,
  only?: string,
): Promise<FlushOutcome> {
  const outcome: FlushOutcome = { sent: [], dropped: [], waiting: [] }
  const pending = readPending(storage, userId).filter(
    (answer) => !only || answer.sessionId === only,
  )

  for (const [index, answer] of pending.entries()) {
    const failure = await send(answer)
    if (!failure) {
      outcome.sent.push(answer)
    } else if (shouldRetry(failure)) {
      outcome.waiting = pending.slice(index)
      break
    } else {
      outcome.dropped.push({ answer, failure })
    }
    dropPending(storage, userId, [answer.clientId])
  }
  return outcome
}
