import { useState } from 'react'
import { isOutOfDate } from '@/services/cardGame'
import type { Failure } from '@/services/failures'

/**
 * For buttons that change a game: whether one is working, and what went wrong.
 *
 * @param catchUp Reads the game again afterwards.
 * @param moment Identifies where the game has got to. A problem is forgotten once it moves on.
 */
export function useGameAction(catchUp: (failure: Failure | null) => Promise<unknown>, moment = '') {
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<{ message: string; moment: string } | null>(null)

  async function run(request: Promise<Failure | null>) {
    setBusy(true)
    setProblem(null)

    const failure = await request
    if (failure && !isOutOfDate(failure)) setProblem({ message: failure.message, moment })
    await catchUp(failure)

    setBusy(false)
  }

  return { busy, problem: problem?.moment === moment ? problem.message : null, run }
}
