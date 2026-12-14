import { useEffect, useState } from 'react'

/** Counts down from a number of seconds. Goes by the clock, so it's right even if the tab was asleep. */
export function useCountdown(seconds: number) {
  const [now, setNow] = useState(() => Date.now())
  const [endsAt, setEndsAt] = useState(() => now + seconds * 1000)
  const running = now < endsAt

  useEffect(() => {
    if (!running) return
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [running])

  function start(seconds: number) {
    const startedAt = Date.now()
    setNow(startedAt)
    setEndsAt(startedAt + seconds * 1000)
  }

  return { secondsLeft: Math.max(0, Math.ceil((endsAt - now) / 1000)), start }
}
