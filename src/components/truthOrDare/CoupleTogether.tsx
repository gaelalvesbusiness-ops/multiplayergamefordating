import { Check, HeartHandshake } from 'lucide-react'
import { useEffect, useState } from 'react'
import { PACK_IDS } from '@/content/coupleActivities'
import { useCouple } from '@/hooks/useCouple'
import { useTranslation } from '@/hooks/useTranslation'
import { gameVersion } from '@/hooks/useTruthOrDare'
import {
  getTruthOrDareTogether,
  setTruthOrDareTogether,
  type GameTogether,
  type TruthOrDareGame,
} from '@/services/truthOrDare'
import { Alert } from '../ui/Alert'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'

/**
 * Modo Casal on the wheel: for partners who both agreed to couples challenges, each says whether
 * they're together, in the same place. Once both have, the couples challenge can come up. Shown
 * only when the two could have it: the server decides, and says no to anyone else.
 */
export function CoupleTogether({
  game,
  onChange,
}: {
  game: TruthOrDareGame
  onChange: () => Promise<void>
}) {
  const { t } = useTranslation()
  const { changes: coupleChanges } = useCouple()
  const [loaded, setLoaded] = useState<{ gameId: string; together: GameTogether | null } | null>(
    null,
  )
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  // Goes up after each change made here, so it's read again.
  const [version, setVersion] = useState(0)
  const username = game.partner.username
  const together = loaded?.gameId === game.id ? loaded.together : null

  // Whether the two could have it depends on Modo Casal alone (truth_or_dare_couple_available):
  // read again on its changes. Who has said they're together is kept on the game, so for two who
  // could have it, read again whenever the game changes too (and once more on learning they could,
  // in case it changed meanwhile).
  const watched = together?.available === true ? gameVersion(game) : game.id
  useEffect(() => {
    let outdated = false
    void getTruthOrDareTogether(game.id).then(({ data, failure }) => {
      // On a failure, what's already showing stays; with nothing showing, nothing is offered.
      if (!outdated && !failure) setLoaded({ gameId: game.id, together: data })
    })
    return () => {
      outdated = true
    }
  }, [game.id, watched, coupleChanges, version])

  if (!together?.available) return null

  async function change(value: boolean) {
    setBusy(true)
    setProblem(null)
    const { failure } = await setTruthOrDareTogether(game.id, value, PACK_IDS)
    if (failure) setProblem(failure.message)
    setVersion((count) => count + 1)
    await onChange()
    setBusy(false)
  }

  const both = together.meTogether && together.partnerTogether
  return (
    <Card className="grid gap-4 p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className="grid size-10 shrink-0 place-items-center rounded-full bg-wine text-champagne ring-1 ring-champagne/40"
        >
          <HeartHandshake className="size-5" />
        </span>
        <div className="grid min-w-0 gap-1">
          <h2 className="font-display text-xl font-semibold">{t('couples.wheel.title')}</h2>
          <p className="text-ink-muted">{t('couples.wheel.text')}</p>
        </div>
      </div>
      <div role="status" className="grid gap-1 text-sm font-semibold">
        {both ? (
          <p className="flex items-center gap-1.5 text-club">
            <Check aria-hidden className="size-4" />
            {t('couples.wheel.on')}
          </p>
        ) : (
          <>
            {together.meTogether && <p className="text-ink">{t('couples.wheel.youSaid')}</p>}
            {together.partnerTogether ? (
              <p className="text-crimson">{t('couples.wheel.partnerSaid', { username })}</p>
            ) : (
              together.meTogether && (
                <p className="text-crimson">{t('couples.wheel.waitingPartner', { username })}</p>
              )
            )}
          </>
        )}
      </div>
      {problem && <Alert>{problem}</Alert>}
      <div>
        {together.meTogether ? (
          <Button variant="secondary" size="sm" loading={busy} onClick={() => void change(false)}>
            {t('couples.wheel.notTogether')}
          </Button>
        ) : (
          <Button size="sm" loading={busy} onClick={() => void change(true)}>
            <HeartHandshake aria-hidden className="size-4.5" />
            {t('couples.wheel.together')}
          </Button>
        )}
      </div>
    </Card>
  )
}
