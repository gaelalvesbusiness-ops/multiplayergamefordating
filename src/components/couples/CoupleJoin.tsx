import { Check, Hourglass } from 'lucide-react'
import { useState } from 'react'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useCouple } from '@/hooks/useCouple'
import { useTranslation } from '@/hooks/useTranslation'
import { joinCouplesMode, type Couple, type CouplePartner } from '@/services/couples'
import { CoupleSafety } from './CoupleSafety'
import { PartnerHero } from './PartnerHero'

const POINTS = ['private', 'account', 'leave', 'safety'] as const

/**
 * Linked, but not yet both confirmed: what Modo Casal is, and confirming. The dashboard opens once
 * both have; until then, leaving the link and safety are already here.
 */
export function CoupleJoin({
  couple,
  partner,
  onNotice,
}: {
  couple: Couple
  partner: CouplePartner
  onNotice: (text: string) => void
}) {
  const { t, language } = useTranslation()
  const hub = useCouple()
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const { username } = partner

  async function join() {
    setBusy(true)
    setProblem(null)
    const { failure } = await joinCouplesMode(couple.id, language)
    if (failure) setProblem(failure.message)
    await hub.refresh()
    setBusy(false)
  }

  return (
    <div className="grid gap-8">
      <PartnerHero couple={couple} partner={partner} />
      <Card className="grid gap-5 motion-safe:animate-rise">
        <div className="grid gap-1">
          <h2 className="font-display text-2xl font-semibold">{t('couples.join.title')}</h2>
          <p className="text-ink-muted">{t('couples.join.text', { username })}</p>
        </div>
        <div className="grid gap-3 rounded-control bg-ivory-tint p-4 ring-1 ring-ivory-edge">
          <h3 className="font-display text-lg font-semibold">{t('couples.join.noticeHeading')}</h3>
          <ul className="grid gap-2">
            {POINTS.map((point) => (
              <li key={point} className="flex items-start gap-2">
                <Check aria-hidden className="mt-0.5 size-4.5 shrink-0 text-crimson" />
                {t(`couples.join.points.${point}`)}
              </li>
            ))}
          </ul>
        </div>
        <div role="status" className="grid gap-1 text-sm font-semibold">
          {couple.myJoined && (
            <p className="flex items-center gap-2 text-crimson">
              <Hourglass aria-hidden className="size-4" />
              {t('couples.join.waiting', { username })}
            </p>
          )}
          {!couple.myJoined && couple.partnerJoined && (
            <p className="text-club">{t('couples.join.partnerReady', { username })}</p>
          )}
        </div>
        {problem && <Alert>{problem}</Alert>}
        {!couple.myJoined && (
          <Button className="justify-self-start" loading={busy} onClick={() => void join()}>
            {t('couples.join.confirm')}
          </Button>
        )}
      </Card>
      <CoupleSafety couple={couple} partner={partner} onNotice={onNotice} />
    </div>
  )
}
