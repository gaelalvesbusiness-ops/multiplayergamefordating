import { useState } from 'react'
import { AccountCard } from '@/components/auth/AccountCard'
import { LoadFailure } from '@/components/LoadFailure'
import { LoadingScreen } from '@/components/LoadingScreen'
import { PageHeader } from '@/components/PageHeader'
import { ProfileForm } from '@/components/profile/ProfileForm'
import { PlayerSettings } from '@/components/profile/PlayerSettings'
import { ProfileLayout } from '@/components/profile/ProfileLayout'
import { SafetySettings } from '@/components/safety/SafetySettings'
import { Button } from '@/components/ui/Button'
import { SuccessNotice } from '@/components/ui/SuccessNotice'
import { TextLink } from '@/components/ui/TextLink'
import { useAuth } from '@/hooks/useAuth'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { isFinished, useProfile } from '@/hooks/useProfile'
import { useTranslation } from '@/hooks/useTranslation'
import { paths } from '@/routes/paths'

export function ProfilePage() {
  const { t } = useTranslation()
  useDocumentTitle(t('profile.title'))
  const { user } = useAuth()

  // RequireLogin only shows this page to players who are logged in.
  if (!user) return null

  return (
    <>
      <PageHeader title={t('profile.title')} description={t('profile.description')} />
      <div className="mt-6">
        {/* The key starts afresh if another player logs in. */}
        <PlayerProfile key={user.id} userId={user.id} />
      </div>
    </>
  )
}

function PlayerProfile({ userId }: { userId: string }) {
  const { t } = useTranslation()
  const { state, retry, setProfile } = useProfile(userId)
  const [editing, setEditing] = useState<'profile' | 'avatar' | null>(null)
  const [lastEdited, setLastEdited] = useState<'profile' | 'avatar' | null>(null)
  const [justSaved, setJustSaved] = useState(false)

  if (state.status === 'loading') return <LoadingScreen />

  if (state.status === 'failed') {
    return (
      <div className="grid max-w-md gap-8">
        <LoadFailure message={t('profile.loadFailed', { reason: state.message })} onRetry={retry} />
        <AccountCard />
      </div>
    )
  }

  const { profile } = state

  if (!isFinished(profile) || editing) {
    return (
      <ProfileForm
        mode={isFinished(profile) && editing ? editing : 'setup'}
        userId={userId}
        profile={profile}
        onSaved={(saved) => {
          setProfile(saved)
          setEditing(null)
          setJustSaved(true)
        }}
        onCancel={() => setEditing(null)}
      />
    )
  }

  function startEditing(mode: 'profile' | 'avatar') {
    setEditing(mode)
    setLastEdited(mode)
    setJustSaved(false)
  }

  return (
    <div className="grid gap-6">
      {justSaved && <SuccessNotice>{t('profile.saved')}</SuccessNotice>}
      <ProfileLayout username={profile.username} avatarId={profile.avatarId}>
        <div className="grid gap-4 sm:flex">
          {/* The form replaces these buttons, so bring focus back to the one that opened it. */}
          <Button autoFocus={lastEdited === 'profile'} onClick={() => startEditing('profile')}>
            {t('profile.edit')}
          </Button>
          <Button
            variant="secondary"
            autoFocus={lastEdited === 'avatar'}
            onClick={() => startEditing('avatar')}
          >
            {t('profile.changeAvatar')}
          </Button>
        </div>
        <AccountCard />
        <PlayerSettings userId={userId} />
        <SafetySettings />
        {/* Test builds only: compiled out of every other build. */}
        {__CAMERA_CHECK__ && (
          <TextLink to={paths.cameraCheck} className="justify-self-start text-velvet-100">
            {t('photos.check.link')}
          </TextLink>
        )}
      </ProfileLayout>
    </div>
  )
}
