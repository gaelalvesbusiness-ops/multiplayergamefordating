import { CircleCheck, EyeOff, Moon, Sparkles } from 'lucide-react'
import { useId, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { DiscoverySettingsSection } from '@/components/discovery/DiscoverySettingsSection'
import { LoadFailure } from '@/components/LoadFailure'
import { Card } from '@/components/ui/Card'
import { Checkbox } from '@/components/ui/Checkbox'
import { useGames } from '@/hooks/useGames'
import { useOnline } from '@/hooks/useOnline'
import { usePublicProfile } from '@/hooks/usePublicProfile'
import { useTranslation } from '@/hooks/useTranslation'
import { chooseLanguage } from '@/i18n/choice'
import { isLanguage, LANGUAGE_NAMES, LANGUAGES, type Language } from '@/i18n/languages'
import { deviceLanguage, readChoice, subscribeToChoice } from '@/i18n/preference'
import { cn } from '@/lib/cn'
import type { Failure } from '@/services/failures'
import { AVAILABILITIES, type Availability, type PublicProfile } from '@/services/preferences'
import { CountryPicker } from './CountryPicker'

type Setting = 'language' | 'country' | 'showCountry' | 'availability'

/** What happened to the last change to a setting. */
type SaveState = { status: 'saving' } | { status: 'saved' } | { status: 'failed'; message: string }

const availabilityIcons = { available: Sparkles, busy: Moon, hidden: EyeOff }

/**
 * The player's own settings: language, country and availability, each saved as soon as it
 * changes. Also shows whether they're connected, which isn't a setting. Discovery's settings
 * follow, in a section of their own.
 */
export function PlayerSettings({ userId }: { userId: string }) {
  const { t } = useTranslation()
  const headingId = useId()
  const { state, save, retry } = usePublicProfile(userId)
  const [saves, setSaves] = useState<Partial<Record<Setting, SaveState>>>({})
  const newestSave = useRef<Partial<Record<Setting, Promise<Failure | null>>>>({})

  async function track(setting: Setting, saving: Promise<Failure | null>) {
    newestSave.current[setting] = saving
    setSaves((current) => ({ ...current, [setting]: { status: 'saving' } }))
    const failure = await saving
    // If the setting has been changed again, that change will say how it went.
    if (newestSave.current[setting] !== saving) return
    setSaves((current) => ({
      ...current,
      [setting]: failure ? { status: 'failed', message: failure.message } : { status: 'saved' },
    }))
  }

  const notReady = state.status === 'failed' && state.failure.code === 'not_ready'
  const profile: PublicProfile | null = state.status === 'ready' ? state.profile : null

  return (
    <>
      <section aria-labelledby={headingId}>
        <h2 id={headingId} className="font-display text-2xl font-bold text-white">
          {t('settings.title')}
        </h2>
        <p className="mt-1 text-velvet-200">{t('settings.description')}</p>

        <Card className="mt-4 grid gap-7">
          <LanguageSetting
            saveState={saves.language}
            onChoose={(language) => void track('language', chooseLanguage(language, userId))}
          />

          {state.status === 'loading' && <p role="status">{t('common.loading')}</p>}
          {state.status === 'failed' && !notReady && (
            <LoadFailure
              message={t('settings.loadFailed', { reason: state.failure.message })}
              onRetry={retry}
            />
          )}
          {(profile || notReady) && (
            <>
              <div className="grid gap-3">
                <CountryPicker
                  value={profile?.countryCode ?? null}
                  disabled={!profile}
                  hint={notReady ? t('settings.notReady') : t('settings.country.hint')}
                  onChange={(countryCode) => void track('country', save({ countryCode }))}
                />
                <SaveStatus state={saves.country} />
                <div>
                  <Checkbox
                    label={t('settings.country.show')}
                    checked={profile?.showCountry ?? false}
                    disabled={!profile?.countryCode}
                    onChange={(event) =>
                      void track('showCountry', save({ showCountry: event.target.checked }))
                    }
                  />
                  <p className="text-sm text-ink-muted sm:pl-9">{t('settings.country.showHint')}</p>
                  <SaveStatus state={saves.showCountry} />
                </div>
              </div>

              <AvailabilitySetting
                value={profile?.availability ?? 'available'}
                disabled={!profile}
                saveState={saves.availability}
                onChange={(availability) => void track('availability', save({ availability }))}
              />
            </>
          )}

          <ConnectionStatus />
        </Card>
      </section>
      <DiscoverySettingsSection availability={profile?.availability ?? null} />
    </>
  )
}

function LanguageSetting({
  saveState,
  onChoose,
}: {
  saveState?: SaveState
  onChoose: (language: Language | null) => void
}) {
  const { t } = useTranslation()
  const id = useId()
  // "Automatic" when the player hasn't picked one, or went back to the device's.
  const choice = useSyncExternalStore(subscribeToChoice, () => readChoice().language ?? 'auto')

  return (
    <div>
      <label htmlFor={id} className="block font-semibold text-ink">
        {t('settings.language.label')}
      </label>
      <select
        id={id}
        value={choice}
        aria-describedby={`${id}-hint`}
        onChange={(event) => {
          const value = event.target.value
          onChoose(isLanguage(value) ? value : null)
        }}
        className="mt-1.5 h-13 w-full min-w-0 cursor-pointer rounded-control border-2 border-field bg-ivory px-4 text-base text-ink transition hover:border-crimson/70 focus:border-crimson focus:bg-ivory-tint"
      >
        <option value="auto">
          {t('settings.language.automatic', { language: LANGUAGE_NAMES[deviceLanguage()] })}
        </option>
        {LANGUAGES.map((language) => (
          <option key={language} value={language} lang={language}>
            {LANGUAGE_NAMES[language]}
          </option>
        ))}
      </select>
      <p id={`${id}-hint`} className="mt-1.5 text-sm text-ink-muted">
        {t('settings.language.hint')}
      </p>
      <SaveStatus state={saveState} />
    </div>
  )
}

function AvailabilitySetting({
  value,
  disabled,
  saveState,
  onChange,
}: {
  value: Availability
  disabled: boolean
  saveState?: SaveState
  onChange: (availability: Availability) => void
}) {
  const { t } = useTranslation()
  const name = useId()

  return (
    <fieldset disabled={disabled} aria-describedby={`${name}-hint`}>
      <legend className="font-semibold text-ink">{t('settings.availability.label')}</legend>
      <p id={`${name}-hint`} className="mt-1 text-sm text-ink-muted">
        {t('settings.availability.hint')}
      </p>
      <div className="mt-3 grid gap-2 lg:grid-cols-3">
        {AVAILABILITIES.map((availability) => {
          const Icon = availabilityIcons[availability]
          return (
            <label
              key={availability}
              className={cn(
                'relative flex cursor-pointer gap-3 rounded-control border-2 border-field p-3 transition',
                'hover:border-crimson/70 has-checked:border-crimson has-checked:bg-crimson/6',
                'has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-crimson',
                'has-disabled:cursor-not-allowed has-disabled:opacity-60',
              )}
            >
              <input
                type="radio"
                name={name}
                value={availability}
                checked={value === availability}
                onChange={() => onChange(availability)}
                className="peer sr-only"
              />
              <Icon
                aria-hidden
                className="mt-0.5 size-5 shrink-0 text-ink-muted peer-checked:text-crimson"
              />
              <span className="min-w-0">
                <span className="block font-semibold">
                  {t(`settings.availability.${availability}.label`)}
                </span>
                <span className="block text-sm text-ink-muted">
                  {t(`settings.availability.${availability}.description`)}
                </span>
              </span>
            </label>
          )
        })}
      </div>
      <SaveStatus state={saveState} />
    </fieldset>
  )
}

/** Online or not, from the same live connection that keeps invitations and rooms up to date. */
function ConnectionStatus() {
  const { t } = useTranslation()
  const { connected } = useGames()
  const isOnline = useOnline() && connected

  return (
    <div>
      <h3 className="font-semibold text-ink">{t('settings.connection.label')}</h3>
      <p className="mt-1 flex items-center gap-2 font-semibold">
        <span aria-hidden className="relative flex size-3 shrink-0">
          {isOnline && (
            <span className="absolute inset-0 rounded-full bg-online opacity-75 motion-safe:animate-ping" />
          )}
          <span
            className={cn(
              'relative size-3 rounded-full border-2',
              isOnline ? 'border-online bg-online' : 'border-ink-muted',
            )}
          />
        </span>
        {t(isOnline ? 'settings.connection.online' : 'settings.connection.offline')}
      </p>
      <p className="mt-1 text-sm text-ink-muted">{t('settings.connection.hint')}</p>
    </div>
  )
}

/** Says when a change has been saved, or why it couldn't be. Screen readers read it out. */
function SaveStatus({ state }: { state?: SaveState }) {
  const { t } = useTranslation()
  let content: ReactNode = null
  if (state?.status === 'saving') content = t('common.saving')
  if (state?.status === 'saved') {
    content = (
      <span className="inline-flex items-center gap-1.5 font-semibold text-club">
        <CircleCheck aria-hidden className="size-4" />
        {t('settings.saved')}
      </span>
    )
  }
  if (state?.status === 'failed') {
    content = <span className="font-semibold text-heart">{state.message}</span>
  }

  return (
    <p role="status" className="mt-1.5 text-sm text-ink-muted">
      {content}
    </p>
  )
}
