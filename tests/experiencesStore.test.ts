// The copy of the player's experiences behind the 18+ area's screens. When the data is loaded
// twice in quick succession, the answers can come back in any order: a late, older answer must
// neither break the screens nor replace a newer one.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createExperiencesStore, type ExperiencesAnswer } from '../src/hooks/experiencesStore.ts'

interface Item {
  id: string
}

const ready = (...ids: string[]): ExperiencesAnswer<Item> => ({
  data: ids.map((id) => ({ id })),
  failure: null,
})

const failed = (code: string): ExperiencesAnswer<Item> => ({
  data: null,
  failure: { code, message: `failed: ${code}` },
})

/** A store whose reads wait until the test answers them, in whatever order it chooses. */
function setUp() {
  const reads: ((answer: ExperiencesAnswer<Item>) => void)[] = []
  const areaReads: string[] = []
  const store = createExperiencesStore<Item>(
    () => new Promise((resolve) => reads.push(resolve)),
    (userId) => {
      areaReads.push(userId)
      return Promise.resolve()
    },
  )
  let shown = 0
  store.subscribe(() => {
    shown++
  })
  /** Answers the read started `index`-th, counting from 0. */
  const answer = (index: number, value: ExperiencesAnswer<Item>) => {
    const resolve = reads[index]
    assert.ok(resolve, `read ${index} was started`)
    resolve(value)
  }
  return { store, reads, areaReads, answer, shown: () => shown }
}

test('an older read that finishes after a newer one is set aside without failing', async () => {
  const { store, reads, answer, shown } = setUp()
  const older = store.load('ana', 1)
  const newer = store.load('ana', 2)
  assert.equal(reads.length, 2)

  answer(1, ready('newer'))
  await newer
  answer(0, ready('older'))
  // Before the fix, this threw "Cannot read properties of null (reading 'userId')", an uncaught
  // error in the browser.
  await assert.doesNotReject(older)

  assert.deepEqual(store.current(), {
    userId: 'ana',
    changes: 2,
    state: { status: 'ready', experiences: [{ id: 'newer' }] },
  })
  assert.equal(shown(), 1)
  assert.equal(store.isReading('ana', 1), false)
  assert.equal(store.isReading('ana', 2), false)
})

test('the same change loaded twice shows one answer and sets the other aside', async () => {
  const { store, reads, answer, shown } = setUp()
  const first = store.load('ana', 1)
  const second = store.load('ana', 1)
  assert.equal(reads.length, 2)

  answer(1, ready('second'))
  answer(0, ready('first'))
  await assert.doesNotReject(Promise.all([first, second]))

  assert.equal(shown(), 1)
  assert.deepEqual(store.current()?.state, { status: 'ready', experiences: [{ id: 'second' }] })
})

test('an older read that finishes first is set aside, and the newer one is shown', async () => {
  const { store, answer, shown } = setUp()
  const older = store.load('ana', 1)
  const newer = store.load('ana', 2)

  answer(0, ready('older'))
  await older
  assert.equal(store.current(), null)
  assert.equal(shown(), 0)
  assert.equal(store.isReading('ana', 2), true)

  answer(1, ready('newer'))
  await newer
  assert.equal(store.current()?.changes, 2)
  assert.deepEqual(store.current()?.state, { status: 'ready', experiences: [{ id: 'newer' }] })
  assert.equal(shown(), 1)
})

test('a late, older answer that the area is closed neither replaces the newer one nor reads the area again', async () => {
  const { store, areaReads, answer } = setUp()
  const older = store.load('ana', 1)
  const newer = store.load('ana', 2)

  answer(1, ready('newer'))
  await newer
  answer(0, failed('area_unavailable'))
  await assert.doesNotReject(older)

  assert.deepEqual(store.current()?.state, { status: 'ready', experiences: [{ id: 'newer' }] })
  assert.deepEqual(areaReads, [])
})

test("a late answer for the previous player is set aside for the new one's", async () => {
  const { store, answer } = setUp()
  const previous = store.load('ana', 1)
  const next = store.load('bia', 1)

  answer(1, ready('bia'))
  await next
  answer(0, ready('ana'))
  await assert.doesNotReject(previous)

  assert.equal(store.current()?.userId, 'bia')
  assert.deepEqual(store.current()?.state, { status: 'ready', experiences: [{ id: 'bia' }] })
})

test('when the player can no longer be in the area, the screens say so and the area is read again', async () => {
  const { store, areaReads, answer } = setUp()
  const loading = store.load('ana', 1)
  answer(0, failed('area_unavailable'))
  await loading

  assert.deepEqual(store.current()?.state, {
    status: 'failed',
    message: 'failed: area_unavailable',
    code: 'area_unavailable',
  })
  assert.deepEqual(areaReads, ['ana'])
})

test('any other failure keeps what is already showing, or is shown when nothing is', async () => {
  const { store, answer } = setUp()
  const first = store.load('ana', 1)
  answer(0, failed('unknown'))
  await first
  assert.deepEqual(store.current()?.state, {
    status: 'failed',
    message: 'failed: unknown',
    code: 'unknown',
  })

  const second = store.load('ana', 2)
  answer(1, ready('one'))
  await second
  const third = store.load('ana', 3)
  answer(2, failed('unknown'))
  await third
  assert.equal(store.current()?.changes, 3)
  assert.deepEqual(store.current()?.state, { status: 'ready', experiences: [{ id: 'one' }] })
})
