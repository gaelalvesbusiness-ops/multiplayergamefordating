import { useCallback, useState } from 'react'
import { useArea } from '@/hooks/useArea'
import { useDiscovery } from '@/hooks/useDiscovery'
import { useExperiences } from '@/hooks/useExperiences'
import type { Translation } from '@/hooks/useTranslation'
import type { Experience } from '@/services/experiences'
import type { Failure } from '@/services/failures'

/** Codes that mean the player's standing with the area has changed: it's read again. */
const AREA_CHANGED = new Set([
  'area_unavailable',
  'guidelines_outdated',
  'consent_outdated',
  'discovery_unavailable',
])

/**
 * Runs what the player chose, then reads everything it may have changed again: their
 * experiences, their standing with the area, and their matches if the match has gone.
 */
export function useExperienceAction() {
  const { refresh } = useExperiences(true)
  const area = useArea()
  const discovery = useDiscovery()
  const [busy, setBusy] = useState<string | null>(null)
  const [problem, setProblem] = useState<string | null>(null)

  const run = useCallback(
    async (action: string, work: () => Promise<Failure | null>): Promise<boolean> => {
      setBusy(action)
      setProblem(null)
      const failure = await work()
      setBusy(null)
      if (failure) {
        setProblem(failure.message)
        if (AREA_CHANGED.has(failure.code)) void area.refresh()
        if (failure.code === 'match_not_found' || failure.code === 'discovery_unavailable') {
          void discovery.refresh()
        }
      }
      await refresh()
      return !failure
    },
    [area, discovery, refresh],
  )

  return { busy, problem, setProblem, run }
}

/** How an experience that's over ended, as for other interactions. */
export function closedText(
  t: Translation['t'],
  last: Experience,
  isExpired: boolean,
  username: string,
): string {
  if (isExpired || last.status === 'expired') return t('interactions.status.expired')
  switch (last.status) {
    case 'declined':
      return last.isMine
        ? t('interactions.status.declinedByThem', { username })
        : t('interactions.status.declinedByMe')
    case 'cancelled':
      if (last.closedByMe) return t('interactions.status.cancelledByMe')
      // Closed by the database, as when either player can't be in the area any more: no reason.
      return last.isMine || last.closedByPartner === false
        ? t('interactions.status.ended')
        : t('interactions.status.cancelledByThem', { username })
    default:
      // Whether the other player left, or the game ended it, isn't said: no reason is given.
      return last.closedByMe ? t('interactions.status.endedByMe') : t('interactions.status.ended')
  }
}
