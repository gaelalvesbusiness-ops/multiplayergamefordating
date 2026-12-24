import { Compass, Lock, ShieldCheck, SlidersHorizontal, UserRound } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { DiscoveryDeck } from '@/components/discovery/DiscoveryDeck'
import { TalkLanguagesField } from '@/components/discovery/TalkLanguagesField'
import { LoadFailure } from '@/components/LoadFailure'
import { LoadingScreen } from '@/components/LoadingScreen'
import { PageHeader } from '@/components/PageHeader'
import { CountryPicker } from '@/components/profile/CountryPicker'
import { Alert } from '@/components/ui/Alert'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useDiscovery } from '@/hooks/useDiscovery'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useKeepFocus } from '@/hooks/useKeepFocus'
import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'
import {
  isTalkLanguage,
  TALK_LANGUAGE_NAMES,
  TALK_LANGUAGES,
  talkLanguageFor,
  type TalkLanguage,
} from '@/lib/talkLanguages'
import { paths } from '@/routes/paths'
import type { DiscoverySettings, DiscoveryStatus } from '@/services/discovery'

export function DiscoverPage() {
  const { t } = useTranslation()
  useDocumentTitle(t('discover.title'))
  const { state, refresh } = useDiscovery()
  // Opting in replaces the form with the cards, so focus moves to the top of them.
  const [justJoined, setJustJoined] = useState(false)

  if (state.status === 'loading') return <LoadingScreen />

  if (state.status === 'failed') {
    return (
      <>
        <PageHeader title={t('discover.title')} description={t('discover.description')} />
        <div className="mt-6">
          <LoadFailure
            message={t('discover.loadFailed', { reason: state.failure.message })}
            onRetry={() => void refresh()}
          />
        </div>
      </>
    )
  }

  const { settings } = state

  if (settings.status === 'ready') return <Discovery settings={settings} takeFocus={justJoined} />

  return (
    <>
      <PageHeader title={t('discover.title')} description={t('discover.description')} />
      <div className="mt-6 max-w-xl">
        {settings.status === 'not_opted_in' ? (
          <OptIn settings={settings} onJoined={() => setJustJoined(true)} />
        ) : (
          <Locked status={settings.status} />
        )}
      </div>
    </>
  )
}

const lockedIcons = {
  profile_incomplete: UserRound,
  closed: Lock,
  restricted: Lock,
  unverified: ShieldCheck,
}

/** Why the player can't use discovery yet. None of these can be changed from the app. */
function Locked({ status }: { status: Exclude<DiscoveryStatus, 'ready' | 'not_opted_in'> }) {
  const { t } = useTranslation()
  const Icon = lockedIcons[status]

  return (
    <Card className="grid gap-5">
      <div className="flex gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-wine text-champagne ring-1 ring-champagne/30">
          <Icon aria-hidden className="size-6" />
        </span>
        <div>
          <h2 className="font-display text-2xl font-semibold">
            {t(`discover.locked.${status}.title`)}
          </h2>
          <p className="mt-1 text-ink-muted">{t(`discover.locked.${status}.text`)}</p>
        </div>
      </div>
      <ButtonLink
        to={status === 'profile_incomplete' ? paths.profile : paths.play}
        className="sm:justify-self-start"
      >
        {t(`discover.locked.${status}.action`)}
      </ButtonLink>
    </Card>
  )
}

/** An eligible player who hasn't chosen to appear yet. Nobody is shown until they do. */
function OptIn({ settings, onJoined }: { settings: DiscoverySettings; onJoined: () => void }) {
  const { t, language } = useTranslation()
  const { save } = useDiscovery()
  // A first guess from the app's language, which the player can change.
  const [languages, setLanguages] = useState<TalkLanguage[]>(
    settings.languages.length > 0 ? settings.languages : [talkLanguageFor(language)],
  )
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const [missing, setMissing] = useState(false)

  async function join() {
    if (languages.length === 0) return setMissing(true)
    setBusy(true)
    setProblem(null)
    const failure = await save({ discoverable: true, languages })
    setBusy(false)
    if (failure) return setProblem(failure.message)
    onJoined()
  }

  return (
    <Card className="grid gap-6">
      <div className="flex gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-wine text-champagne ring-1 ring-champagne/30">
          <Compass aria-hidden className="size-6" />
        </span>
        <div>
          <h2 className="font-display text-2xl font-semibold">{t('discover.optIn.title')}</h2>
          <p className="mt-1 text-ink-muted">{t('discover.optIn.text')}</p>
        </div>
      </div>
      <TalkLanguagesField
        value={languages}
        onChange={(next) => {
          setLanguages(next)
          setMissing(false)
        }}
        disabled={busy}
        error={missing ? t('discover.languages.needed') : undefined}
      />
      <p className="text-sm text-ink-muted">{t('discover.optIn.privacy')}</p>
      {problem && <Alert>{problem}</Alert>}
      <Button loading={busy} onClick={() => void join()} className="sm:justify-self-start">
        {t('discover.optIn.join')}
      </Button>
    </Card>
  )
}

/** The cards, with filters beside them on larger screens and below them on phones. */
function Discovery({ settings, takeFocus }: { settings: DiscoverySettings; takeFocus: boolean }) {
  const { t } = useTranslation()
  const filtered = settings.filterLanguage !== null || settings.filterCountry !== null
  const headingRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (takeFocus) headingRef.current?.focus()
  }, [takeFocus])

  return (
    <>
      <header className="pt-2 md:pt-6">
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="font-display text-3xl leading-none font-semibold tracking-tight text-white outline-none md:text-4xl"
        >
          {t('discover.title')}
        </h1>
        {/* On a short screen it gives its room to the card, so Skip and Like fit above the menu. */}
        <p className="mt-2 text-velvet-200 short:sr-only">{t('discover.description')}</p>
      </header>
      <div className="mt-5 grid gap-8 lg:grid-cols-[1fr_20rem] lg:items-start">
        {/* Starts afresh when the filters change, so no card from before is left showing. */}
        <DiscoveryDeck
          key={`${settings.filterLanguage ?? ''}-${settings.filterCountry ?? ''}`}
          filtered={filtered}
        />
        <Filters settings={settings} />
      </div>
    </>
  )
}

function Filters({ settings }: { settings: DiscoverySettings }) {
  const { t } = useTranslation()
  const { save } = useDiscovery()
  const id = useId()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const filtered = settings.filterLanguage !== null || settings.filterCountry !== null
  // Each filter waits while a change saves, then has focus again if it had it.
  const languageRef = useRef<HTMLSelectElement>(null)
  useKeepFocus(languageRef, busy)

  async function change(changes: Parameters<typeof save>[0]) {
    setBusy(true)
    setProblem(null)
    const failure = await save(changes)
    setBusy(false)
    if (failure) setProblem(failure.message)
  }

  return (
    <aside aria-labelledby={`${id}-title`} className="lg:sticky lg:top-8">
      <Card className="grid gap-5">
        <div className="flex items-center justify-between gap-3">
          <h2
            id={`${id}-title`}
            className="flex items-center gap-2 font-display text-xl font-semibold"
          >
            <SlidersHorizontal aria-hidden className="size-5 text-crimson" />
            {t('discover.filters.title')}
          </h2>
          <Button
            variant="quiet"
            size="sm"
            aria-expanded={open}
            aria-controls={`${id}-body`}
            onClick={() => setOpen(!open)}
            className="lg:hidden"
          >
            {t(open ? 'discover.filters.hide' : 'discover.filters.show')}
          </Button>
        </div>

        <div id={`${id}-body`} className={cn(open ? 'grid' : 'hidden', 'gap-5 lg:grid')}>
          <div>
            <label htmlFor={`${id}-language`} className="block font-semibold">
              {t('discover.filters.language')}
            </label>
            <select
              ref={languageRef}
              id={`${id}-language`}
              value={settings.filterLanguage ?? 'any'}
              disabled={busy}
              onChange={(event) => {
                const value = event.target.value
                void change({ filter_language: isTalkLanguage(value) ? value : null })
              }}
              className="mt-1.5 h-13 w-full min-w-0 cursor-pointer rounded-control border-[1.5px] border-field bg-ivory px-4 text-base text-ink transition hover:border-crimson/70 focus:border-crimson focus:bg-ivory-tint disabled:opacity-60"
            >
              <option value="any">{t('discover.filters.anyLanguage')}</option>
              {TALK_LANGUAGES.map((language) => (
                <option key={language} value={language} lang={language}>
                  {TALK_LANGUAGE_NAMES[language]}
                </option>
              ))}
            </select>
          </div>

          <CountryPicker
            label={t('discover.filters.country')}
            emptyText={t('discover.filters.anyCountry')}
            hint={t('discover.filters.countryHint')}
            value={settings.filterCountry}
            disabled={busy}
            onChange={(countryCode) => void change({ filter_country: countryCode })}
          />

          {problem && <Alert>{problem}</Alert>}

          {filtered && (
            <Button
              variant="secondary"
              size="sm"
              disabled={busy}
              onClick={() => {
                // Clearing takes this button away, so focus moves to the first filter.
                languageRef.current?.focus()
                void change({ filter_language: null, filter_country: null })
              }}
              className="justify-self-start"
            >
              {t('discover.filters.clear')}
            </Button>
          )}
        </div>
      </Card>
    </aside>
  )
}
