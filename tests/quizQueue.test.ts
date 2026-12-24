// Answers to Entre Nós waiting on the device until they reach the database (src/lib/quizQueue.ts).
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  dropPending,
  flushPending,
  readPending,
  savePending,
  shouldRetry,
  type AnswerStorage,
  type PendingAnswer,
} from '../src/lib/quizQueue.ts'
import type { Failure } from '../src/services/failures.ts'

function memoryStorage(): AnswerStorage & { values: Map<string, string> } {
  const values = new Map<string, string>()
  return {
    values,
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => void values.set(key, value),
  }
}

let ids = 0
const answer = (sessionId: string, questionNumber: number, optionId = 'a'): PendingAnswer => ({
  sessionId,
  questionNumber,
  optionId,
  clientId: `client-${++ids}`,
  savedAt: new Date().toISOString(),
})
const failure = (code: string): Failure => ({ code, message: code })
/** A reply from the database, as sending one answer gives. */
const reply = (result: Failure | null) => Promise.resolve(result)

test('answers are kept per player, in question order, one per question', () => {
  const storage = memoryStorage()
  const third = savePending(storage, 'me', answer('quiz', 3))
  const first = savePending(storage, 'me', answer('quiz', 1))
  savePending(storage, 'someone-else', answer('quiz', 2))

  assert.deepEqual(readPending(storage, 'me'), [first, third])
  // A second answer to the same question keeps the first, as the database does.
  const again = savePending(storage, 'me', answer('quiz', 1, 'b'))
  assert.deepEqual(again, first)
  assert.equal(readPending(storage, 'me').length, 2)
  assert.equal(readPending(storage, 'someone-else').length, 1)

  dropPending(storage, 'me', [first.clientId])
  assert.deepEqual(readPending(storage, 'me'), [third])
  // Only ids are kept.
  for (const value of storage.values.values()) assert.doesNotMatch(value, /text/)
})

test('what can’t be read is ignored', () => {
  const storage = memoryStorage()
  storage.setItem('entre-nos:pending-answers:me', 'not json')
  assert.deepEqual(readPending(storage, 'me'), [])
  storage.setItem(
    'entre-nos:pending-answers:me',
    JSON.stringify([{ sessionId: 'quiz' }, answer('quiz', 0), answer('quiz', 1)]),
  )
  assert.equal(readPending(storage, 'me').length, 1)
})

test('without a connection, answers wait, then go in order once it comes back', async () => {
  const storage = memoryStorage()
  const given = [answer('quiz', 1), answer('quiz', 2), answer('quiz', 3)]
  for (const pending of given) savePending(storage, 'me', pending)

  // Offline: nothing is sent, nothing is lost.
  const offline = await flushPending(storage, 'me', () => reply(failure('unknown')))
  assert.deepEqual(offline.sent, [])
  assert.deepEqual(offline.waiting, given)
  assert.equal(readPending(storage, 'me').length, 3)

  // Back online: each in turn, with the same id as before, so a second copy changes nothing.
  const sent: PendingAnswer[] = []
  const online = await flushPending(storage, 'me', (pending) => {
    sent.push(pending)
    return reply(null)
  })
  assert.deepEqual(sent, given)
  assert.deepEqual(online.sent, given)
  assert.deepEqual(readPending(storage, 'me'), [])
})

test('sending stops at the first answer to try again, and keeps the rest', async () => {
  const storage = memoryStorage()
  const given = [answer('quiz', 1), answer('quiz', 2), answer('quiz', 3)]
  for (const pending of given) savePending(storage, 'me', pending)

  let calls = 0
  const outcome = await flushPending(storage, 'me', () =>
    reply(++calls === 2 ? failure('too_many_requests') : null),
  )
  assert.deepEqual(outcome.sent, [given[0]])
  assert.deepEqual(outcome.waiting, given.slice(1))
  assert.deepEqual(readPending(storage, 'me'), given.slice(1))
})

test('an answer the database won’t ever keep is dropped, and the rest still go', async () => {
  const storage = memoryStorage()
  const given = [answer('quiz', 1), answer('quiz', 2)]
  for (const pending of given) savePending(storage, 'me', pending)

  const outcome = await flushPending(storage, 'me', (pending) =>
    reply(pending.questionNumber === 1 ? failure('already_answered') : null),
  )
  assert.deepEqual(outcome.dropped, [{ answer: given[0], failure: failure('already_answered') }])
  assert.deepEqual(outcome.sent, [given[1]])
  assert.deepEqual(readPending(storage, 'me'), [])
})

test('one quiz can be sent on its own', async () => {
  const storage = memoryStorage()
  const mine = answer('this-quiz', 1)
  const other = answer('other-quiz', 1)
  savePending(storage, 'me', mine)
  savePending(storage, 'me', other)
  const outcome = await flushPending(storage, 'me', () => reply(null), 'this-quiz')
  assert.deepEqual(outcome.sent, [mine])
  assert.deepEqual(readPending(storage, 'me'), [other])
})

test('a device that won’t keep them keeps them in memory', () => {
  const broken: AnswerStorage = {
    getItem: () => {
      throw new Error('blocked')
    },
    setItem: () => {
      throw new Error('full')
    },
  }
  const kept = savePending(broken, 'private-window', answer('quiz', 1))
  assert.deepEqual(readPending(broken, 'private-window'), [kept])
  assert.deepEqual(readPending(null, 'private-window'), [kept])
})

test('only failures that may pass are tried again', () => {
  for (const code of ['unknown', 'too_many_requests', 'quiz_unavailable', 'not_logged_in']) {
    assert.equal(shouldRetry(failure(code)), true, code)
  }
  for (const code of ['already_answered', 'quiz_completed', 'quiz_closed', 'quiz_not_found']) {
    assert.equal(shouldRetry(failure(code)), false, code)
  }
})
