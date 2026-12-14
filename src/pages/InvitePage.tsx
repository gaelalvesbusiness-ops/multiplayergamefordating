import { useEffect, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { InvitationOffer } from '@/components/games/InvitationOffer'
import { LoadingScreen } from '@/components/LoadingScreen'
import { MessageScreen } from '@/components/MessageScreen'
import { PageHeader } from '@/components/PageHeader'
import { ProfileGate } from '@/components/profile/ProfileGate'
import { ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useAuth } from '@/hooks/useAuth'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useTranslation } from '@/hooks/useTranslation'
import {
  getReceivedInvitation,
  readInvitationToken,
  rememberReceivedInvitation,
} from '@/lib/invitationLink'
import { paths } from '@/routes/paths'

/** Where invitation links lead. Visitors can log in or register, then answer. */
export function InvitePage() {
  const { t } = useTranslation()
  useDocumentTitle(t('games.received.title'))
  const { hash } = useLocation()
  const navigate = useNavigate()

  // Take the secret out of the address bar straight away, so it isn't left in
  // the browser's history or seen over someone's shoulder.
  const token = readInvitationToken(hash)
  useEffect(() => {
    if (!token) return
    rememberReceivedInvitation(token)
    void navigate(paths.invite, { replace: true })
  }, [token, navigate])

  if (token) return <LoadingScreen />
  return <ReceivedInvitation />
}

function ReceivedInvitation() {
  const { status } = useAuth()
  // Kept here because the saved copy is thrown away once it's been answered.
  const [token] = useState(getReceivedInvitation)

  if (!token) return <IncompleteLink />
  if (status === 'loading') return <LoadingScreen />
  if (status === 'recovering') return <Navigate to={paths.resetPassword} replace />
  if (status === 'loggedOut') return <Welcome />
  return <ProfileGate>{() => <InvitationOffer token={token} />}</ProfileGate>
}

function Welcome() {
  const { t } = useTranslation()

  return (
    <div className="mx-auto max-w-md">
      <PageHeader title={t('games.received.title')} description={t('games.received.description')} />
      <Card className="mt-6 grid gap-5">
        <p>{t('games.invite.welcome')}</p>
        <div className="grid gap-4">
          <ButtonLink to={paths.register} fullWidth>
            {t('games.invite.createAccount')}
          </ButtonLink>
          <ButtonLink to={paths.login} variant="secondary" fullWidth>
            {t('games.invite.logIn')}
          </ButtonLink>
        </div>
      </Card>
    </div>
  )
}

function IncompleteLink() {
  const { t } = useTranslation()

  return (
    <MessageScreen
      title={t('games.invite.incompleteTitle')}
      description={t('games.invite.incompleteDescription')}
      actions={<ButtonLink to={paths.home}>{t('games.invite.backHome')}</ButtonLink>}
    />
  )
}
