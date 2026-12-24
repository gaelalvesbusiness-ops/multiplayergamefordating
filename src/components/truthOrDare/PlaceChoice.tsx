import { Check, MapPin, Wifi } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'
import { setTruthOrDareInPerson, type GameMode, type TruthOrDareGame } from '@/services/truthOrDare'
import { Alert } from '../ui/Alert'
import { Card } from '../ui/Card'

/**
 * Where the two are playing from: apart, with answers written in the game, or in the same place,
 * aloud, with the challenges done in person too. Both must say they're in the same place; either
 * saying they're apart makes it a game at a distance at once. Shown only while answers are on.
 */
export function PlaceChoice({
  game,
  mode,
  onChange,
}: {
  game: TruthOrDareGame
  mode: GameMode | null
  onChange: () => Promise<void>
}) {
  const { t } = useTranslation()
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  if (!mode?.responsesOn) return null
  const username = game.partner.username

  async function choose(inPerson: boolean) {
    if (busy || inPerson === mode?.meInPerson) return
    setBusy(true)
    setProblem(null)
    const { failure } = await setTruthOrDareInPerson(game.id, inPerson)
    if (failure) setProblem(failure.message)
    await onChange()
    setBusy(false)
  }

  let status: string
  if (mode.inPerson) status = t('responses.place.both')
  else if (mode.meInPerson) status = t('responses.place.waitingPartner', { username })
  else if (mode.partnerInPerson) status = t('responses.place.partnerSays', { username })
  else status = t('responses.place.apartNow')

  const options = [
    { inPerson: false, label: t('responses.place.apart'), Icon: Wifi },
    { inPerson: true, label: t('responses.place.together'), Icon: MapPin },
  ]

  return (
    <Card className="grid gap-3 p-4 sm:p-5">
      <div className="grid gap-1">
        <h2 className="font-display text-xl font-semibold">{t('responses.place.title')}</h2>
        <p className="text-sm text-ink-muted">{t('responses.place.text')}</p>
      </div>
      <div
        role="radiogroup"
        aria-label={t('responses.place.title')}
        aria-busy={busy || undefined}
        className="grid grid-cols-2 gap-2"
      >
        {options.map(({ inPerson, label, Icon }) => {
          const chosen = mode.meInPerson === inPerson
          return (
            <button
              key={label}
              type="button"
              role="radio"
              aria-checked={chosen}
              disabled={busy}
              onClick={() => void choose(inPerson)}
              className={cn(
                'flex min-h-12 items-center justify-center gap-2 rounded-control px-3 py-2 text-center font-semibold ring-1 transition outline-none focus-visible:ring-4 focus-visible:ring-champagne disabled:opacity-70',
                chosen
                  ? 'bg-wine text-white ring-wine'
                  : 'bg-ivory text-ink ring-ivory-edge hover:ring-crimson/60',
              )}
            >
              <Icon aria-hidden className="size-4.5 shrink-0" />
              {label}
            </button>
          )
        })}
      </div>
      <p
        role="status"
        className={cn(
          'flex items-center gap-1.5 text-sm font-semibold',
          mode.inPerson ? 'text-club' : 'text-crimson',
        )}
      >
        {mode.inPerson && <Check aria-hidden className="size-4" />}
        {status}
      </p>
      {problem && <Alert>{problem}</Alert>}
    </Card>
  )
}
