import { use, useEffect, useRef } from 'react'
import { AccountCard } from '@/components/auth/AccountCard'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { TextField } from '@/components/ui/TextField'
import { DiscoveryContext } from '@/hooks/useDiscovery'
import { useFeatures } from '@/hooks/useFeatures'
import { useForm } from '@/hooks/useForm'
import { useTranslation, type Translation } from '@/hooks/useTranslation'
import type { MessageKey } from '@/i18n/types'
import { findAvatar } from '@/lib/avatars'
import { checkUsername, describeUsernameRule, MIN_USERNAME_LENGTH } from '@/lib/validation'
import { updateProfile, type Profile } from '@/services/profiles'
import { AvatarPicker } from './AvatarPicker'
import { ProfileLayout } from './ProfileLayout'

/** "setup" is for a profile that isn't finished yet. It can't be cancelled. */
export type ProfileFormMode = 'setup' | 'profile' | 'avatar'

interface ProfileFormProps {
  mode: ProfileFormMode
  userId: string
  profile: Profile
  onSaved: (profile: Profile) => void
  onCancel: () => void
}

const headings: Record<ProfileFormMode, { title: MessageKey; description: MessageKey }> = {
  setup: { title: 'profile.form.setup.title', description: 'profile.form.setup.description' },
  profile: { title: 'profile.form.profile.title', description: 'profile.form.profile.description' },
  avatar: { title: 'profile.form.avatar.title', description: 'profile.form.avatar.description' },
}

/** Form for choosing a username and avatar, with a live preview. */
export function ProfileForm({ mode, userId, profile, onSaved, onCancel }: ProfileFormProps) {
  const { t } = useTranslation()
  const editsUsername = mode !== 'avatar'
  // Discovery and matches wait for a finished profile, and so do the features that need a player
  // in good standing, such as Tic-tac-toe with a match. Without this, they'd only find out at their
  // next regular check, up to a minute later, and say "Finish your profile first" until then.
  const discovery = use(DiscoveryContext)
  const { refresh: refreshFeatures } = useFeatures()

  const form = useForm({
    initialValues: {
      username: profile.username ?? '',
      avatarId: findAvatar(profile.avatarId)?.id ?? '',
    },
    validate: ({ username, avatarId }) => ({
      username: editsUsername ? checkUsername(username) : undefined,
      avatarId: avatarId ? undefined : t('validation.avatarMissing'),
    }),
    onSubmit: async ({ username, avatarId }) => {
      const changes = editsUsername ? { username, avatarId } : { avatarId }
      const { profile: saved, failure } = await updateProfile(userId, changes)
      if (failure) return failure.field ? { [failure.field]: failure.message } : failure.message

      onSaved(saved)
      void discovery?.refresh()
      void refreshFeatures()
      return null
    },
  })

  // The form replaces the button that opened it, so move there for keyboards and screen readers.
  const headingRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (mode !== 'setup') headingRef.current?.focus()
  }, [mode])

  const { username, avatarId } = form.values
  const usernameField = form.textField('username')
  // Wait for enough letters before showing problems, so the form doesn't complain on the first key.
  const usernameProblem =
    username.length < MIN_USERNAME_LENGTH ? undefined : checkUsername(username)

  return (
    <ProfileLayout username={username} avatarId={avatarId} compact>
      <Card>
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="font-display text-2xl leading-tight font-semibold outline-none"
        >
          {t(headings[mode].title)}
        </h2>
        <p className="mt-1 text-ink-muted">{t(headings[mode].description)}</p>

        <form {...form.formProps} className="mt-5 grid gap-6">
          {editsUsername && (
            <TextField
              label={t('profile.form.username')}
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              hint={getUsernameHint(username, profile.username, t)}
              {...usernameField}
              error={usernameField.error ?? usernameProblem}
            />
          )}
          <AvatarPicker {...form.textField('avatarId')} />
          {form.formError && <Alert>{form.formError}</Alert>}
          <div className="grid gap-3 sm:flex">
            <Button type="submit" loading={form.submitting}>
              {form.submitting
                ? t('common.saving')
                : mode === 'setup'
                  ? t('profile.form.saveProfile')
                  : t('profile.form.saveChanges')}
            </Button>
            {mode !== 'setup' && (
              <Button variant="quiet" disabled={form.submitting} onClick={onCancel}>
                {t('common.cancel')}
              </Button>
            )}
          </div>
        </form>
      </Card>
      {/* Players can log out without finishing their profile. */}
      {mode === 'setup' && <AccountCard />}
    </ProfileLayout>
  )
}

/**
 * We can't say up front whether a username is free: players can't look each
 * other up, so only the database knows.
 */
function getUsernameHint(
  username: string,
  savedUsername: string | null,
  t: Translation['t'],
): string {
  if (username && username === savedUsername) return t('profile.form.currentUsername')
  if (checkUsername(username)) return describeUsernameRule()
  return t('profile.form.usernameLooksGood')
}
