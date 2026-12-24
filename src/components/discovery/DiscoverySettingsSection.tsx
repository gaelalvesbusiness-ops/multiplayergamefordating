import { CircleCheck } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { LoadFailure } from '@/components/LoadFailure'
import { Card } from '@/components/ui/Card'
import { Checkbox } from '@/components/ui/Checkbox'
import { useDiscovery } from '@/hooks/useDiscovery'
import { useTranslation } from '@/hooks/useTranslation'
import type { TalkLanguage } from '@/lib/talkLanguages'
import type { DiscoveryChanges, DiscoverySettings } from '@/services/discovery'
import type { Availability } from '@/services/preferences'
import { TalkLanguagesField } from './TalkLanguagesField'

type SaveState = { status: 'saving' } | { status: 'saved' } | { status: 'failed'; message: string }

/**
 * Whether other players can find this one, and what they see. Each choice is saved as soon as
 * it's made, and the database enforces all of them: the app only asks.
 */
export function DiscoverySettingsSection({ availability }: { availability: Availability | null }) {
  const { t } = useTranslation()
  const headingId = useId()
  const { state, refresh } = useDiscovery()

  // Until the database has discovery, there's nothing to set.
  if (state.status === 'loading') return null
  if (state.status === 'failed' && state.failure.code === 'not_ready') return null

  return (
    <section aria-labelledby={headingId}>
      <h2 id={headingId} className="font-display text-2xl font-semibold text-white">
        {t('settings.discovery.title')}
      </h2>
      <p className="mt-1 text-velvet-200">{t('settings.discovery.description')}</p>
      <div className="mt-4">
        {state.status === 'failed' ? (
          <LoadFailure
            message={t('settings.loadFailed', { reason: state.failure.message })}
            onRetry={() => void refresh()}
          />
        ) : (
          <Choices settings={state.settings} availability={availability} />
        )}
      </div>
    </section>
  )
}

function Choices({
  settings,
  availability,
}: {
  settings: DiscoverySettings
  availability: Availability | null
}) {
  const { t } = useTranslation()
  const { save } = useDiscovery()
  // Shown straight away, until the database answers.
  const [draft, setDraft] = useState<Partial<DiscoverySettings>>({})
  const [saveState, setSaveState] = useState<SaveState | null>(null)
  const [languagesError, setLanguagesError] = useState<string | null>(null)

  const shown = { ...settings, ...draft }
  const locked = settings.status === 'profile_incomplete' || settings.status === 'restricted'

  async function change(local: Partial<DiscoverySettings>, changes: DiscoveryChanges) {
    setDraft((current) => ({ ...current, ...local }))
    setSaveState({ status: 'saving' })
    const failure = await save(changes)
    setDraft((current) => {
      const next = { ...current }
      for (const key of Object.keys(local)) delete next[key as keyof DiscoverySettings]
      return next
    })
    setSaveState(failure ? { status: 'failed', message: failure.message } : { status: 'saved' })
  }

  function changeLanguages(languages: TalkLanguage[]) {
    // Someone who shows up needs a language, or nobody could find a way to talk to them.
    if (shown.discoverable && languages.length === 0) {
      setLanguagesError(t('discover.languages.needed'))
      return
    }
    setLanguagesError(null)
    void change({ languages }, { languages })
  }

  function changeDiscoverable(discoverable: boolean) {
    if (discoverable && shown.languages.length === 0) {
      setLanguagesError(t('discover.languages.needed'))
      return
    }
    setLanguagesError(null)
    void change({ discoverable }, { discoverable })
  }

  const notListed =
    settings.status === 'ready' && availability && availability !== 'available'
      ? t('settings.discovery.notListed', {
          availability: t(`settings.availability.${availability}.label`),
        })
      : null

  return (
    <Card className="grid gap-6">
      <p
        role="status"
        className="rounded-control bg-ivory-tint px-4 py-3 font-semibold ring-1 ring-ivory-edge"
      >
        {t(`settings.discovery.status.${settings.status}`)}
        {notListed && <span className="mt-1 block font-normal text-ink-muted">{notListed}</span>}
      </p>

      <div>
        <Checkbox
          label={t('settings.discovery.appear')}
          checked={shown.discoverable}
          disabled={locked}
          onChange={(event) => changeDiscoverable(event.target.checked)}
        />
        <p className="text-sm text-ink-muted sm:pl-9">{t('settings.discovery.appearHint')}</p>
      </div>

      <TalkLanguagesField
        value={shown.languages}
        disabled={locked}
        error={languagesError ?? undefined}
        onChange={changeLanguages}
      />

      <div>
        <Checkbox
          label={t('settings.discovery.showOnline')}
          checked={shown.showOnline}
          disabled={locked}
          onChange={(event) =>
            void change({ showOnline: event.target.checked }, { show_online: event.target.checked })
          }
        />
        <p className="text-sm text-ink-muted sm:pl-9">{t('settings.discovery.showOnlineHint')}</p>
      </div>

      <SaveStatus state={saveState} />
    </Card>
  )
}

function SaveStatus({ state }: { state: SaveState | null }) {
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
    <p role="status" className="-mt-3 text-sm text-ink-muted empty:hidden">
      {content}
    </p>
  )
}
