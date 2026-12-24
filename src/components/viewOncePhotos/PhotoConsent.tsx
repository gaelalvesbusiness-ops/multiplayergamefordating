import { useEffect, useState } from 'react'
import { useTranslation } from '@/hooks/useTranslation'
import { useTruthOrDare } from '@/hooks/useTruthOrDare'
import { getPhotoConsent, setPhotoConsent, type PhotoConsent as Consent } from '@/services/photos'
import type { TruthOrDareGame } from '@/services/truthOrDare'
import { ConsentCard } from './ConsentCard'

/**
 * View-once photos on Verdade ou Desafio's wheel: each player's agreement for this game. Once
 * both have agreed, and both are verified adults, the photo can come up. Shown only when the
 * server says photos could be offered at all.
 */
export function PhotoConsent({
  game,
  onChange,
}: {
  game: TruthOrDareGame
  onChange: () => Promise<void>
}) {
  const { t, language } = useTranslation()
  const { changes } = useTruthOrDare()
  const [loaded, setLoaded] = useState<{ gameId: string; consent: Consent | null } | null>(null)
  // Goes up after each change made here, so it's read again.
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let outdated = false
    void getPhotoConsent(game.id).then(({ data, failure }) => {
      // On a failure, what's already showing stays; with nothing showing, nothing is offered.
      if (!outdated && !failure) setLoaded({ gameId: game.id, consent: data })
    })
    return () => {
      outdated = true
    }
  }, [game.id, changes, version])

  const consent = loaded?.gameId === game.id ? loaded.consent : null
  if (!consent?.available) return null

  return (
    <ConsentCard
      consent={consent}
      username={game.partner.username}
      intro={t('photos.consent.intro')}
      onText={t('photos.consent.on')}
      ageCheckText={t('photos.consent.ageCheck')}
      change={async (agree) => {
        const { failure } = await setPhotoConsent(game.id, agree, language)
        setVersion((count) => count + 1)
        await onChange()
        return failure?.message ?? null
      }}
    />
  )
}
