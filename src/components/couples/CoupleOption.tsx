import { Check, HeartHandshake } from 'lucide-react'
import { useState } from 'react'
import { useCouple, type CoupleState } from '@/hooks/useCouple'
import { useTranslation } from '@/hooks/useTranslation'
import { paths } from '@/routes/paths'
import { inviteCouplePartner, type Couple } from '@/services/couples'
import { Alert } from '../ui/Alert'
import { Button, ButtonLink } from '../ui/Button'
import { Card } from '../ui/Card'

type Offer =
  /** They're partners, or one has invited the other: Modo Casal is where it's answered. */
  { kind: 'open' } | { kind: 'invited' } | { kind: 'invite' }

/**
 * What Modo Casal offers for a friend, the other player of a room or a match: inviting them, or
 * opening it if they're already partners or one has invited the other. Nothing while the player has
 * another partner (one at a time), or while Modo Casal is off. Being friends or a match never makes
 * a couple: only an invitation both answer. The database decides whether the two can be invited.
 */
function offerFor(state: CoupleState, partnerId: string): Offer | null {
  if (state.status !== 'ready') return null
  const withThem = (couple: Couple) => couple.partner?.id === partnerId
  const linked = state.couples.find((couple) => couple.status === 'linked')
  if (linked) return withThem(linked) ? { kind: 'open' } : null
  const invitation = state.couples.find((couple) => couple.status === 'invited' && withThem(couple))
  if (invitation) return invitation.invitedByMe ? { kind: 'invited' } : { kind: 'open' }
  return { kind: 'invite' }
}

/** For a friend's card: a small button among their other options. */
export function CoupleFriendButton({
  partnerId,
  username,
}: {
  partnerId: string
  username: string
}) {
  const { t } = useTranslation()
  const hub = useCouple()
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const offer = offerFor(hub.state, partnerId)
  if (!offer) return null

  async function invite() {
    setBusy(true)
    setProblem(null)
    const { failure } = await inviteCouplePartner(partnerId)
    if (failure) setProblem(failure.message)
    await hub.refresh()
    setBusy(false)
  }

  return (
    <>
      {offer.kind === 'invite' ? (
        <Button
          variant="secondary"
          size="sm"
          loading={busy}
          aria-label={t('couples.option.inviteName', { username })}
          onClick={() => void invite()}
        >
          <HeartHandshake aria-hidden className="size-4" />
          {t('couples.option.invite')}
        </Button>
      ) : (
        <ButtonLink to={paths.couple} variant="secondary" size="sm">
          {offer.kind === 'invited' ? (
            <Check aria-hidden className="size-4" />
          ) : (
            <HeartHandshake aria-hidden className="size-4" />
          )}
          {offer.kind === 'invited' ? t('couples.option.invited') : t('couples.option.open')}
        </ButtonLink>
      )}
      {problem && (
        <div className="basis-full">
          <Alert>{problem}</Alert>
        </div>
      )}
    </>
  )
}

/** In a room from an invitation link, or on a match: Modo Casal with the other player. */
export function CoupleOptionCard({ partnerId, username }: { partnerId: string; username: string }) {
  const { t } = useTranslation()
  const { state } = useCouple()
  if (!offerFor(state, partnerId)) return null

  return (
    <section aria-labelledby="couple-option-heading">
      <Card className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <span
          aria-hidden
          className="grid size-14 shrink-0 place-items-center rounded-full bg-wine text-champagne ring-1 ring-champagne/40"
        >
          <HeartHandshake className="size-7" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="couple-option-heading" className="font-display text-xl font-semibold">
            {t('couples.name')}
          </h2>
          <p className="mt-0.5 text-ink-muted">{t('couples.play.text')}</p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <CoupleFriendButton partnerId={partnerId} username={username} />
        </div>
      </Card>
    </section>
  )
}
