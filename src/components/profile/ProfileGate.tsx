import type { ReactNode } from 'react'
import { LoadFailure } from '@/components/LoadFailure'
import { LoadingScreen } from '@/components/LoadingScreen'
import { PageHeader } from '@/components/PageHeader'
import { useAuth } from '@/hooks/useAuth'
import { isFinished, useProfile } from '@/hooks/useProfile'
import type { Profile } from '@/services/profiles'
import { ProfileForm } from './ProfileForm'
import { useTranslation } from '@/hooks/useTranslation'

interface ProfileGateProps {
  /** What to show once the player has a username and avatar. */
  children: (profile: Profile) => ReactNode
}

/** Asks players to finish their profile before they go any further. Use it when they're logged in. */
export function ProfileGate({ children }: ProfileGateProps) {
  const { user } = useAuth()
  if (!user) return null

  // The key starts afresh if another player logs in.
  return (
    <Gate key={user.id} userId={user.id}>
      {children}
    </Gate>
  )
}

function Gate({ userId, children }: ProfileGateProps & { userId: string }) {
  const { t } = useTranslation()
  const { state, retry, setProfile } = useProfile(userId)

  if (state.status === 'loading') return <LoadingScreen />
  if (state.status === 'ready' && isFinished(state.profile)) return children(state.profile)

  return (
    <>
      <PageHeader title={t('profile.gate.title')} description={t('profile.gate.description')} />
      <div className="mt-6">
        {state.status === 'failed' ? (
          <LoadFailure
            message={t('profile.loadFailed', { reason: state.message })}
            onRetry={retry}
          />
        ) : (
          <ProfileForm
            mode="setup"
            userId={userId}
            profile={state.profile}
            onSaved={setProfile}
            // Setup can't be cancelled.
            onCancel={() => undefined}
          />
        )}
      </div>
    </>
  )
}
