import { Mail } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { CoupleMedallion, CoupleUnavailable } from '@/components/couples/CoupleBits'
import { LoadFailure } from '@/components/LoadFailure'
import { LoadingScreen } from '@/components/LoadingScreen'
import { MessageScreen } from '@/components/MessageScreen'
import { PageHeader } from '@/components/PageHeader'
import { AvatarPicture } from '@/components/profile/AvatarPicture'
import { portraitFrame } from '@/components/profile/portraitStyles'
import { ProfileGate } from '@/components/profile/ProfileGate'
import { Alert } from '@/components/ui/Alert'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useAuth } from '@/hooks/useAuth'
import { useCouple } from '@/hooks/useCouple'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useTranslation } from '@/hooks/useTranslation'
import type { MessageKey } from '@/i18n/types'
import { findAvatar } from '@/lib/avatars'
import { formatDeadline } from '@/lib/dates'
import {
  forgetReceivedCoupleLink,
  getReceivedCoupleLink,
  readInvitationToken,
  rememberReceivedCoupleLink,
} from '@/lib/invitationLink'
import { paths } from '@/routes/paths'
import { answerCoupleLink, checkCoupleLink, type CoupleLinkInfo } from '@/services/couples'

/** Where partner links lead. Visitors can log in or register, then answer. */
export function CoupleInvitePage() {
  const { t } = useTranslation()
  useDocumentTitle(t('couples.link.title'))
  const { hash } = useLocation()
  const navigate = useNavigate()

  // Take the secret out of the address bar straight away, so it isn't left in the browser's
  // history or seen over someone's shoulder.
  const token = readInvitationToken(hash)
  useEffect(() => {
    if (!token) return
    rememberReceivedCoupleLink(token)
    void navigate(paths.coupleInvite, { replace: true })
  }, [token, navigate])

  if (token) return <LoadingScreen />
  return <ReceivedLink />
}

function ReceivedLink() {
  const { status } = useAuth()
  // Kept here because the saved copy is thrown away once it's been answered.
  const [token] = useState(getReceivedCoupleLink)

  if (!token) return <Ending ending="notFound" />
  if (status === 'loading') return <LoadingScreen />
  if (status === 'recovering') return <Navigate to={paths.resetPassword} replace />
  if (status === 'loggedOut') return <Welcome />
  return <ProfileGate>{() => <LinkOffer token={token} />}</ProfileGate>
}

function Welcome() {
  const { t } = useTranslation()
  return (
    <div className="mx-auto max-w-md">
      <PageHeader title={t('couples.link.title')} description={t('couples.link.description')} />
      <Card className="mt-6 grid gap-5">
        <p>{t('couples.link.welcome')}</p>
        <div className="grid gap-4">
          <ButtonLink to={paths.register} fullWidth>
            {t('couples.link.createAccount')}
          </ButtonLink>
          <ButtonLink to={paths.login} variant="secondary" fullWidth>
            {t('couples.link.logIn')}
          </ButtonLink>
        </div>
      </Card>
    </div>
  )
}

type EndingKind =
  'own' | 'linked' | 'used' | 'declined' | 'cancelled' | 'expired' | 'ended' | 'notFound'

const ENDINGS: Record<EndingKind, { title: MessageKey; text: MessageKey }> = {
  own: { title: 'couples.link.own.title', text: 'couples.link.own.text' },
  linked: { title: 'couples.link.linked.title', text: 'couples.link.linked.text' },
  used: { title: 'couples.link.used.title', text: 'couples.link.used.text' },
  declined: { title: 'couples.link.declined.title', text: 'couples.link.declined.text' },
  cancelled: { title: 'couples.link.cancelled.title', text: 'couples.link.cancelled.text' },
  expired: { title: 'couples.link.expired.title', text: 'couples.link.expired.text' },
  ended: { title: 'couples.link.ended.title', text: 'couples.link.ended.text' },
  notFound: { title: 'couples.link.notFound.title', text: 'couples.link.notFound.text' },
}

function Ending({ ending }: { ending: EndingKind }) {
  const { t } = useTranslation()
  const toCouple = ending === 'own' || ending === 'linked'
  return (
    <MessageScreen
      title={t(ENDINGS[ending].title)}
      description={t(ENDINGS[ending].text)}
      actions={
        <ButtonLink to={toCouple ? paths.couple : paths.home}>
          {toCouple ? t('couples.link.open') : t('couples.link.home')}
        </ButtonLink>
      }
    />
  )
}

type Offer =
  | { status: 'loading' }
  | { status: 'failed'; message: string }
  | { status: 'ready'; link: CoupleLinkInfo }
  | { status: 'over'; ending: EndingKind }

function endingOf(link: CoupleLinkInfo | null): EndingKind | null {
  if (!link) return 'notFound'
  if (link.isOwn) return 'own'
  if (link.status === 'invited') return null
  if (link.status === 'linked') return 'linked'
  return link.status
}

/** The partner link, once the player is logged in with a finished profile: accept or decline. */
function LinkOffer({ token }: { token: string }) {
  const { t } = useTranslation()
  const hub = useCouple()
  const navigate = useNavigate()
  const [offer, setOffer] = useState<Offer>({ status: 'loading' })
  const [attempt, setAttempt] = useState(1)
  const [busy, setBusy] = useState<'accept' | 'decline' | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const off = hub.state.status === 'off'

  useEffect(() => {
    if (off) return
    let outdated = false
    void checkCoupleLink(token).then(({ data, failure }) => {
      if (outdated) return
      if (failure) return setOffer({ status: 'failed', message: failure.message })
      const ending = endingOf(data)
      // Kept only while there's still something to answer.
      if (ending) {
        forgetReceivedCoupleLink()
        return setOffer({ status: 'over', ending })
      }
      if (data) setOffer({ status: 'ready', link: data })
    })
    return () => {
      outdated = true
    }
  }, [token, attempt, off])

  if (off) {
    return (
      <div className="mx-auto max-w-xl pt-6">
        <CoupleUnavailable />
      </div>
    )
  }
  if (offer.status === 'loading') return <LoadingScreen />
  if (offer.status === 'failed') {
    return (
      <div className="mx-auto max-w-md pt-6">
        <LoadFailure
          message={t('couples.loadFailed', { reason: offer.message })}
          onRetry={() => {
            setOffer({ status: 'loading' })
            setAttempt(attempt + 1)
          }}
        />
      </div>
    )
  }
  if (offer.status === 'over') return <Ending ending={offer.ending} />

  const { link } = offer
  const username = link.inviter?.username ?? ''

  async function answer(accept: boolean) {
    setBusy(accept ? 'accept' : 'decline')
    setProblem(null)
    const { failure } = await answerCoupleLink(token, accept)
    setBusy(null)
    if (failure) {
      setProblem(failure.message)
      // Something changed while they were deciding: look again.
      setAttempt((count) => count + 1)
      return
    }
    forgetReceivedCoupleLink()
    await hub.refresh()
    if (accept) void navigate(paths.couple, { replace: true })
    else setOffer({ status: 'over', ending: 'declined' })
  }

  return (
    <div className="mx-auto max-w-lg pt-4 md:pt-8">
      <Card className="grid gap-5 motion-safe:animate-rise">
        <div className="flex gap-4">
          {link.inviter ? (
            <div className={`${portraitFrame} w-20 shrink-0 self-start sm:w-24`}>
              <AvatarPicture avatar={findAvatar(link.inviter.avatarId)} />
            </div>
          ) : (
            <CoupleMedallion size="lg" />
          )}
          <div className="grid min-w-0 content-start gap-2">
            <p className="flex items-center gap-2 text-sm font-semibold text-crimson">
              <Mail aria-hidden className="size-4" />
              {t('couples.link.title')}
            </p>
            <h1 className="font-display text-2xl leading-tight font-semibold wrap-anywhere sm:text-3xl">
              {t('couples.link.from', { username })}
            </h1>
          </div>
        </div>
        <p>{t('couples.link.text')}</p>
        <p className="text-sm text-ink-muted">{t('couples.privacy')}</p>
        <p className="text-sm font-semibold text-crimson">
          {t('couples.link.answerBy', { date: formatDeadline(link.expiresAt) })}
        </p>
        {problem && <Alert>{problem}</Alert>}
        <div className="flex flex-wrap gap-3">
          <Button
            loading={busy === 'accept'}
            disabled={busy !== null}
            onClick={() => void answer(true)}
          >
            {t('couples.link.accept')}
          </Button>
          <Button
            variant="secondary"
            loading={busy === 'decline'}
            disabled={busy !== null}
            onClick={() => void answer(false)}
          >
            {t('couples.link.decline')}
          </Button>
        </div>
      </Card>
    </div>
  )
}
