/**
 * When a list the app keeps up to date (Entre Nós quizzes, Verdade ou Desafio games, Modo Casal) is
 * read again: after live updates, and after the player's own change.
 *
 * A live update says only that something changed, never what: for each row a change touches, the
 * database sends an empty message on the player's channel. So:
 *
 * - **A change comes as a burst.** A spin adds a turn and changes its game: two messages, a few
 *   milliseconds apart. The list is read once for the burst, `gather` milliseconds after its first
 *   message, rather than at once and again for the second.
 * - **A read covers every message that came before it started.** Whatever starts it (a regular
 *   check, coming back to the app, a retry), a read takes the place of one still waiting for
 *   messages that are already in.
 * - **The player's own change comes back to them as a live update too.** After it, the list is
 *   read once for both: as soon as that update is in, or `echoWait` milliseconds after the change
 *   at the latest. Without live updates, at once.
 * - **Live updates that keep coming are read at most once every `gap` milliseconds.**
 *
 * The other player's screen waits `gather` milliseconds more than it would without this; the
 * player's own, until their change's live update is in. Measured in docs/milestone-3/request-
 * optimization.md. Imported by the tests, so it has no imports.
 */
export const LIVE_READ_TIMING = { gather: 40, echoWait: 200 } as const

export interface LiveRead {
  /** A live update came in. */
  live: () => void
  /** Whether live updates are working now. */
  connection: (connected: boolean) => void
  /** The player has just changed something. Resolves once the list has been read since. */
  afterChange: () => Promise<void>
  /** A read of the list has just started, for whatever reason. */
  started: (reading: Promise<unknown>) => void
  /** Stops for good: nothing waiting is read, and anyone waiting is let go. */
  stop: () => void
}

export interface LiveReadClock {
  now: () => number
  setTimeout: (run: () => void, milliseconds: number) => unknown
  clearTimeout: (handle: unknown) => void
}

const realClock: LiveReadClock = {
  now: () => Date.now(),
  setTimeout: (run, milliseconds) => setTimeout(run, milliseconds),
  clearTimeout: (handle) => clearTimeout(handle as ReturnType<typeof setTimeout>),
}

/**
 * `read` reads the list; it should call `started` with its promise each time, so that reads made
 * elsewhere count too.
 */
export function createLiveRead(
  read: () => Promise<unknown>,
  {
    gap,
    gather = LIVE_READ_TIMING.gather,
    echoWait = LIVE_READ_TIMING.echoWait,
    clock = realClock,
  }: { gap: number; gather?: number; echoWait?: number; clock?: LiveReadClock },
): LiveRead {
  let timer: unknown = null
  let due = 0
  // Whether the read waiting is for live updates, which count towards `gap`.
  let forLive = false
  let lastLiveRead = Number.NEGATIVE_INFINITY
  let connected = false
  let stopped = false
  let waiting: (() => void)[] = []

  function schedule(at: number, live: boolean) {
    if (timer !== null) {
      forLive ||= live
      if (at >= due) return
      clock.clearTimeout(timer)
    } else {
      forLive = live
    }
    due = at
    timer = clock.setTimeout(run, Math.max(0, at - clock.now()))
  }

  /** A read is starting: it stands for the one waiting, and lets go whoever waits for one. */
  function absorb(reading: Promise<unknown>) {
    if (timer !== null) {
      clock.clearTimeout(timer)
      timer = null
      if (forLive) lastLiveRead = clock.now()
      forLive = false
    }
    const released = waiting
    waiting = []
    if (released.length === 0) return
    const release = () => {
      for (const resolve of released) resolve()
    }
    reading.then(release, release)
  }

  function run() {
    timer = null
    if (forLive) lastLiveRead = clock.now()
    forLive = false
    // `read` reports itself through `started`; this also covers a read that doesn't.
    absorb(read())
  }

  return {
    live() {
      if (stopped) return
      const now = clock.now()
      schedule(Math.max(now + gather, lastLiveRead + gap), true)
    },
    connection(isConnected) {
      connected = isConnected
    },
    afterChange() {
      if (stopped) return Promise.resolve()
      return new Promise<void>((resolve) => {
        waiting.push(resolve)
        if (connected) schedule(clock.now() + echoWait, false)
        else absorb(read())
      })
    },
    started(reading) {
      if (!stopped) absorb(reading)
    },
    stop() {
      stopped = true
      if (timer !== null) clock.clearTimeout(timer)
      timer = null
      const released = waiting
      waiting = []
      for (const resolve of released) resolve()
    },
  }
}
