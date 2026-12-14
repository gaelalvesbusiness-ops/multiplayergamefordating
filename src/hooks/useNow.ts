import { useEffect, useState } from 'react'

/** The time now, updated every `every` milliseconds, for texts such as "in 5 minutes". */
export function useNow(every = 30_000): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), every)
    return () => clearInterval(timer)
  }, [every])
  return now
}
