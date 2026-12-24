// When the app reads a list again after live updates and after the player's own changes. Found in
// the test project's journeys of 23 December 2026: each change made the other player's app read
// its Verdade ou Desafio games twice (a change's two messages, read at once and again 300 ms
// later), and the player's own app read them a third time.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { createLiveRead, LIVE_READ_TIMING, type LiveReadClock } from '../src/lib/liveRefresh.ts'

const ROOT = join(import.meta.dirname, '..')

/** A clock that moves only when told to, running the timers that come due. */
function fakeClock() {
  let now = 1_000_000
  let next = 1
  const timers = new Map<number, { at: number; run: () => void }>()
  const clock: LiveReadClock = {
    now: () => now,
    setTimeout(run, milliseconds) {
      const id = next++
      timers.set(id, { at: now + milliseconds, run })
      return id
    },
    clearTimeout(handle) {
      timers.delete(handle as number)
    },
  }
  return {
    clock,
    /** Moves the clock on, running each timer at its time. */
    async advance(milliseconds: number) {
      const until = now + milliseconds
      for (;;) {
        const due = [...timers.entries()]
          .filter(([, timer]) => timer.at <= until)
          .sort((a, b) => a[1].at - b[1].at)[0]
        if (!due) break
        timers.delete(due[0])
        now = due[1].at
        due[1].run()
        await Promise.resolve()
      }
      now = until
      await Promise.resolve()
    },
    pending: () => timers.size,
  }
}

/** A list that counts its reads, reporting each one to the scheduler, as the providers do. */
function setUp(options: { gap?: number } = {}) {
  const time = fakeClock()
  const reads: number[] = []
  let finish: (() => void)[] = []
  const live = createLiveRead(
    () => {
      reads.push(time.clock.now())
      const reading = new Promise<void>((resolve) => finish.push(resolve))
      live.started(reading)
      return reading
    },
    { gap: options.gap ?? 300, clock: time.clock },
  )
  const finishReads = async () => {
    const waiting = finish
    finish = []
    for (const resolve of waiting) resolve()
    await new Promise((resolve) => setImmediate(resolve))
  }
  return { time, reads, live, finishReads }
}

test('a burst of live updates is read once, a moment after its first', async () => {
  const { time, reads, live } = setUp()
  const start = time.clock.now()
  live.live()
  await time.advance(3)
  live.live()
  await time.advance(5)
  live.live()
  await time.advance(1_000)
  assert.deepEqual(reads, [start + LIVE_READ_TIMING.gather])
})

test('the other player waits no more than the gathering moment', () => {
  assert.ok(LIVE_READ_TIMING.gather <= 50, 'the other screen must not wait noticeably')
  assert.ok(LIVE_READ_TIMING.echoWait <= 250, 'the player’s own screen must not wait noticeably')
})

test('live updates that keep coming are read at most once per gap', async () => {
  const { time, reads, live } = setUp({ gap: 300 })
  const start = time.clock.now()
  live.live()
  await time.advance(100)
  live.live()
  await time.advance(1_000)
  assert.deepEqual(reads, [start + LIVE_READ_TIMING.gather, start + LIVE_READ_TIMING.gather + 300])
})

test('a read that starts for another reason covers the live updates already in', async () => {
  const { time, reads, live } = setUp()
  live.live()
  await time.advance(10)
  // A regular check, or coming back to the app, reads at once.
  const now = time.clock.now()
  reads.push(now)
  live.started(Promise.resolve())
  await time.advance(1_000)
  assert.deepEqual(reads, [now], 'the waiting read was dropped')
  assert.equal(time.pending(), 0)
})

test('a live update after a read has started is read again: it may be a newer change', async () => {
  const { time, reads, live } = setUp()
  live.started(Promise.resolve())
  await time.advance(50)
  live.live()
  await time.advance(1_000)
  assert.equal(reads.length, 1, 'read once more, for the update that came after')
})

test('after the player’s own change, one read covers it and its own live update', async () => {
  const { time, reads, live, finishReads } = setUp()
  live.connection(true)
  let done = false
  const changed = live.afterChange().then(() => {
    done = true
  })
  // The change's own live update comes back a little later.
  await time.advance(60)
  live.live()
  await time.advance(LIVE_READ_TIMING.gather)
  assert.equal(reads.length, 1)
  assert.equal(done, false, 'not until the read is done')
  await finishReads()
  await changed
  assert.equal(done, true)
  await time.advance(1_000)
  assert.equal(reads.length, 1, 'and no second read for the same change')
})

test('after the player’s own change, the list is read anyway if its live update is late', async () => {
  const { time, reads, live, finishReads } = setUp()
  live.connection(true)
  const start = time.clock.now()
  const changed = live.afterChange()
  await time.advance(LIVE_READ_TIMING.echoWait)
  assert.deepEqual(reads, [start + LIVE_READ_TIMING.echoWait])
  await finishReads()
  await changed
})

test('without live updates, the player’s own change is read at once', async () => {
  const { time, reads, live, finishReads } = setUp()
  live.connection(false)
  const start = time.clock.now()
  const changed = live.afterChange()
  assert.deepEqual(reads, [start])
  await finishReads()
  await changed
})

test('a change waits for a live read already due, rather than adding one', async () => {
  const { time, reads, live, finishReads } = setUp()
  live.connection(true)
  live.live()
  const changed = live.afterChange()
  await time.advance(LIVE_READ_TIMING.echoWait)
  assert.equal(reads.length, 1)
  await finishReads()
  await changed
})

test('stopping lets anyone waiting go, and reads nothing more', async () => {
  const { time, reads, live } = setUp()
  live.connection(true)
  const changed = live.afterChange()
  live.live()
  live.stop()
  await changed
  await time.advance(1_000)
  assert.deepEqual(reads, [])
})

test('a read that never reports itself still lets the change go', async () => {
  const time = fakeClock()
  const live = createLiveRead(() => Promise.resolve(), { gap: 300, clock: time.clock })
  live.connection(false)
  await live.afterChange()
  live.connection(true)
  const changed = live.afterChange()
  await time.advance(LIVE_READ_TIMING.echoWait)
  await changed
})

test('the quiz, Verdade ou Desafio and Modo Casal lists all read through it', () => {
  for (const file of [
    'src/components/quiz/QuizProvider.tsx',
    'src/components/truthOrDare/TruthOrDareProvider.tsx',
    'src/components/couples/CoupleProvider.tsx',
  ]) {
    const source = readFileSync(join(ROOT, file), 'utf8')
    assert.match(source, /createLiveRead\(refresh/, `${file} schedules its reads`)
    assert.match(source, /liveRead\.current\?\.started\(reading\)/, `${file} reports its reads`)
    assert.doesNotMatch(source, /refreshSoon/, `${file} has no reads of its own after live updates`)
  }
})

test('a game’s turns and couples challenge are read when the game changes, not on every reading', () => {
  const turns = readFileSync(join(ROOT, 'src/hooks/useTruthOrDareGame.ts'), 'utf8')
  assert.match(turns, /\[started, reload, version, retry\]/)
  const together = readFileSync(join(ROOT, 'src/components/truthOrDare/CoupleTogether.tsx'), 'utf8')
  assert.doesNotMatch(together, /useTruthOrDare\(\)/)
  const answers = readFileSync(join(ROOT, 'src/hooks/useQuizSession.ts'), 'utf8')
  assert.match(answers, /\[known, reload, answersGiven, retry\]/)
})
