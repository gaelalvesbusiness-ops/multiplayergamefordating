import { ArrowLeft, ArrowRight, Check, Clock, Info, ListChecks, Users } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import {
  ActivityIllustration,
  ActivityMarks,
  DraftBadge,
} from '@/components/couples/ActivityCardExtras'
import { CoupleUnavailable } from '@/components/couples/CoupleBits'
import { LoadFailure } from '@/components/LoadFailure'
import { LoadingScreen } from '@/components/LoadingScreen'
import { PageHeader } from '@/components/PageHeader'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { TextLink } from '@/components/ui/TextLink'
import {
  ACTIVITY_DIFFICULTIES,
  ACTIVITY_FOCUSES,
  ACTIVITY_LEVEL_CONTENT,
  DIFFICULTY_CONTENT,
  FOCUS_CONTENT,
  NEED_CONTENT,
  TOGETHER,
  type ActivityPack,
} from '@/content/coupleActivities'
import {
  CATALOGUE,
  CATALOGUE_PACKS,
  filterCatalogue,
  findInCatalogue,
  hasFilters,
  NO_FILTERS,
  placeInList,
  readFilters,
  writeFilters,
  type CatalogueEntry,
  type CatalogueFilters,
} from '@/content/coupleActivities/catalogue'
import { partnerOf, useCouple } from '@/hooks/useCouple'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useFeatures } from '@/hooks/useFeatures'
import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'
import { formatDate } from '@/lib/dates'
import { coupleActivityPath, paths } from '@/routes/paths'
import {
  areActivitiesOpen,
  getCoupleActivityProgress,
  type Couple,
  type CoupleActivityProgress,
} from '@/services/couples'

/**
 * Modo Casal's activity catalogue: every activity of the open packs, to read before a session,
 * filtered by collection, theme, intensity, difficulty and what the two have done. Opening one
 * shows its details, with the previous and next of the same list. Restricted packs aren't here
 * (catalogue.ts), and a draft pack, in the builds that have one, is always marked as a draft.
 */
export function CoupleCataloguePage() {
  const { t } = useTranslation()
  useDocumentTitle(t('couples.catalogue.name'))
  return (
    <CatalogueFrame back={{ to: paths.couple, label: t('couples.catalogue.back') }}>
      <PageHeader
        title={t('couples.catalogue.name')}
        description={t('couples.catalogue.description')}
      />
      <Gate>{(couple) => <Catalogue key={couple?.id ?? 'none'} couple={couple} />}</Gate>
    </CatalogueFrame>
  )
}

/** One activity of the catalogue: what to do, how, what it needs, and what the two have done. */
export function CoupleActivityPage() {
  const { t, language } = useTranslation()
  const { activityId } = useParams()
  const [query] = useSearchParams()
  const entry = findInCatalogue(activityId)
  useDocumentTitle(entry ? entry.activity.title[language] : t('couples.catalogue.name'))
  const back = {
    to: paths.coupleCatalogue + writeFilters(readFilters(query)),
    label: t('couples.catalogue.backToList'),
  }

  return (
    <CatalogueFrame back={back}>
      <Gate>
        {(couple) =>
          entry ? (
            <ActivityDetails
              key={`${couple?.id ?? 'none'} ${entry.activity.id}`}
              entry={entry}
              couple={couple}
            />
          ) : (
            <Card className="grid max-w-xl gap-2">
              <h1 className="font-display text-2xl font-semibold">
                {t('couples.catalogue.notFound.title')}
              </h1>
              <p className="text-ink-muted">{t('couples.catalogue.notFound.text')}</p>
            </Card>
          )
        }
      </Gate>
    </CatalogueFrame>
  )
}

function CatalogueFrame({
  back,
  children,
}: {
  back: { to: string; label: string }
  children: ReactNode
}) {
  return (
    <div className="mx-auto grid max-w-4xl gap-6">
      <div>
        <TextLink to={back.to} className="gap-1.5 text-velvet-100">
          <ArrowLeft aria-hidden className="size-4" />
          {back.label}
        </TextLink>
      </div>
      {children}
    </div>
  )
}

/**
 * The catalogue is there while couples challenges are switched on for the player, partner or not:
 * what the two have done needs a partner and both to have agreed to the challenges.
 */
function Gate({ children }: { children: (couple: Couple | undefined) => ReactNode }) {
  const { t } = useTranslation()
  const hub = useCouple()
  const { features } = useFeatures()
  if (hub.state.status === 'loading' || features === null) return <LoadingScreen />
  if (hub.state.status === 'off' || features?.coupleActivities !== true)
    return <CoupleUnavailable />
  if (hub.state.status === 'failed') {
    return (
      <LoadFailure
        message={t('couples.loadFailed', { reason: hub.state.message })}
        onRetry={() => void hub.refresh()}
      />
    )
  }
  return children(partnerOf(hub.state))
}

type ProgressState =
  /** No partner, or the two haven't both agreed to couples challenges. */
  | { status: 'off' }
  | { status: 'loading' }
  /** The database doesn't have it yet. */
  | { status: 'missing' }
  | { status: 'failed' }
  | { status: 'ready'; byId: ReadonlyMap<string, CoupleActivityProgress> }

/** What the two have done, read again with every live update and regular check. */
function useProgress(couple: Couple | undefined): ProgressState {
  const { changes } = useCouple()
  const open = couple !== undefined && areActivitiesOpen(couple)
  const coupleId = couple?.id
  const [state, setState] = useState<ProgressState>({ status: 'loading' })
  const latestRequest = useRef(0)

  const reload = useCallback(async () => {
    if (!coupleId) return
    const request = ++latestRequest.current
    const { data, failure } = await getCoupleActivityProgress(coupleId)
    if (request !== latestRequest.current) return
    setState((current) => {
      if (failure) return current.status === 'ready' ? current : { status: 'failed' }
      if (data === 'missing') return { status: 'missing' }
      return { status: 'ready', byId: new Map(data.map((row) => [row.activityId, row])) }
    })
  }, [coupleId])

  useEffect(() => {
    if (open) void reload()
  }, [open, reload, changes])

  return open ? state : { status: 'off' }
}

function doneIds(progress: ProgressState): ReadonlySet<string> | undefined {
  if (progress.status !== 'ready') return undefined
  return new Set(
    [...progress.byId.values()].filter((row) => row.doneCount > 0).map((row) => row.activityId),
  )
}

function Catalogue({ couple }: { couple: Couple | undefined }) {
  const { t } = useTranslation()
  const [query, setQuery] = useSearchParams()
  const filters = readFilters(query)
  const progress = useProgress(couple)
  const done = doneIds(progress)
  const list = filterCatalogue(filters, done)
  const queryText = writeFilters(filters)

  function change(next: Partial<CatalogueFilters>) {
    setQuery(new URLSearchParams(writeFilters({ ...filters, ...next })), { replace: true })
  }

  return (
    <div className="grid gap-6">
      <Filters filters={filters} onChange={change} withProgress={done !== undefined} />
      <ProgressNote progress={progress} />
      <div className="grid gap-3">
        <p role="status" className="font-semibold text-velvet-100">
          {t('couples.catalogue.count', { count: list.length })}
        </p>
        {list.length === 0 ? (
          <Card className="grid justify-items-start gap-3">
            <p>{t('couples.catalogue.none')}</p>
            <Button variant="secondary" size="sm" onClick={() => change(NO_FILTERS)}>
              {t('couples.catalogue.clear')}
            </Button>
          </Card>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {list.map((entry) => (
              <li key={entry.activity.id}>
                <CatalogueCard
                  entry={entry}
                  query={queryText}
                  progress={
                    progress.status === 'ready' ? progress.byId.get(entry.activity.id) : undefined
                  }
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

function packName(pack: ActivityPack, language: keyof ActivityPack['name']): string {
  return pack.name[language]
}

function Filters({
  filters,
  onChange,
  withProgress,
}: {
  filters: CatalogueFilters
  onChange: (next: Partial<CatalogueFilters>) => void
  withProgress: boolean
}) {
  const { t, language } = useTranslation()
  const levels = [...new Set(CATALOGUE.map(({ activity }) => activity.level))].sort()
  return (
    <Card className="grid gap-4">
      <h2 className="font-display text-lg font-semibold">
        {t('couples.catalogue.filtersHeading')}
      </h2>
      {CATALOGUE_PACKS.length > 1 && (
        <ChipGroup
          name="pack"
          legend={t('couples.catalogue.pack')}
          value={filters.pack}
          options={CATALOGUE_PACKS.map((pack) => ({
            value: pack.id,
            label: pack.draft
              ? t('couples.catalogue.draftPack', { name: packName(pack, language) })
              : packName(pack, language),
          }))}
          onChange={(pack) => onChange({ pack })}
        />
      )}
      <ChipGroup
        name="focus"
        legend={t('couples.catalogue.focus')}
        value={filters.focus}
        options={ACTIVITY_FOCUSES.map((focus) => ({
          value: focus,
          label: FOCUS_CONTENT[focus].name[language],
        }))}
        onChange={(focus) => onChange({ focus })}
      />
      <ChipGroup
        name="level"
        legend={t('couples.catalogue.level')}
        value={filters.level}
        options={levels.map((level) => ({
          value: level,
          label: ACTIVITY_LEVEL_CONTENT[level].name[language],
        }))}
        onChange={(level) => onChange({ level })}
      />
      <ChipGroup
        name="difficulty"
        legend={t('couples.catalogue.difficulty')}
        value={filters.difficulty}
        options={ACTIVITY_DIFFICULTIES.map((difficulty) => ({
          value: difficulty,
          label: DIFFICULTY_CONTENT[difficulty].name[language],
        }))}
        onChange={(difficulty) => onChange({ difficulty })}
      />
      {withProgress && (
        <ChipGroup
          name="progress"
          legend={t('couples.catalogue.progress')}
          value={filters.progress}
          options={[
            { value: 'done' as const, label: t('couples.catalogue.progressDone') },
            { value: 'not_done' as const, label: t('couples.catalogue.progressNotDone') },
          ]}
          onChange={(progress) => onChange({ progress })}
        />
      )}
      {hasFilters(filters) && (
        <Button
          variant="secondary"
          size="sm"
          className="justify-self-start"
          onClick={() => onChange(NO_FILTERS)}
        >
          {t('couples.catalogue.clear')}
        </Button>
      )}
    </Card>
  )
}

/** One choice among a few, or none ("Todas"), as a row of chips. */
function ChipGroup<T extends string | number>({
  name,
  legend,
  value,
  options,
  onChange,
}: {
  name: string
  legend: string
  value: T | null
  options: { value: T; label: string }[]
  onChange: (value: T | null) => void
}) {
  const { t } = useTranslation()
  const all = [{ value: null, label: t('couples.catalogue.all') }, ...options]
  return (
    <fieldset className="grid gap-2">
      <legend className="mb-2 text-sm font-semibold text-ink-muted">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {all.map((option) => {
          const on = option.value === value
          return (
            <label
              key={String(option.value)}
              className={cn(
                'inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-4 text-sm font-semibold ring-1 transition has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-crimson',
                on
                  ? 'bg-wine text-white ring-wine'
                  : 'bg-ivory-tint text-ink ring-ivory-edge hover:ring-crimson/40',
              )}
            >
              <input
                type="radio"
                className="sr-only"
                name={`catalogue-${name}`}
                checked={on}
                onChange={() => onChange(option.value)}
              />
              {on && <Check aria-hidden className="size-4" />}
              {option.label}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

function ProgressNote({ progress }: { progress: ProgressState }) {
  const { t } = useTranslation()
  const text =
    progress.status === 'off'
      ? t('couples.catalogue.progressOff')
      : progress.status === 'missing'
        ? t('couples.catalogue.progressMissing')
        : progress.status === 'failed'
          ? t('couples.catalogue.progressFailed')
          : null
  if (!text) return null
  return (
    <p className="flex items-start gap-2 rounded-card bg-velvet-950/60 px-4 py-3 text-velvet-100 ring-1 ring-champagne/25">
      <Info aria-hidden className="mt-0.5 size-5 shrink-0 text-champagne" />
      <span>{text}</span>
    </p>
  )
}

function CatalogueCard({
  entry: { activity, pack },
  query,
  progress,
}: {
  entry: CatalogueEntry
  query: string
  progress: CoupleActivityProgress | undefined
}) {
  const { t, language } = useTranslation()
  return (
    <Link
      to={coupleActivityPath(activity.id, query)}
      data-surface="ivory"
      className="grid h-full content-start gap-3 rounded-card bg-ivory p-5 text-ink shadow-card ring-1 ring-white/40 transition hover:ring-crimson/45 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-champagne"
    >
      <span className="flex flex-wrap items-center gap-2 text-sm">
        <span className="font-semibold text-crimson">
          {FOCUS_CONTENT[activity.focus].name[language]}
        </span>
        <span aria-hidden className="text-ink-muted">
          ·
        </span>
        <span className="text-ink-muted">{packName(pack, language)}</span>
        {pack.draft && <DraftBadge />}
      </span>
      <span className="font-display text-xl leading-tight font-semibold">
        {activity.title[language]}
      </span>
      <span className="line-clamp-3 text-ink-muted">{activity.text[language]}</span>
      <ActivityMarks activity={activity} />
      <span className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-muted">
        <span className="inline-flex items-center gap-1.5">
          <Clock aria-hidden className="size-4" />
          {t('couples.catalogue.minutes', { count: activity.minutes })}
        </span>
        {progress && progress.doneCount > 0 && (
          <span className="inline-flex items-center gap-1.5 font-semibold text-club">
            <Check aria-hidden className="size-4" />
            {t('couples.catalogue.done', { count: progress.doneCount })}
          </span>
        )}
      </span>
    </Link>
  )
}

function ActivityDetails({ entry, couple }: { entry: CatalogueEntry; couple: Couple | undefined }) {
  const { t, language } = useTranslation()
  const [query] = useSearchParams()
  const filters = readFilters(query)
  const queryText = writeFilters(filters)
  const progress = useProgress(couple)
  const { activity, pack } = entry
  const list = filterCatalogue(filters, doneIds(progress))
  // Opened from a list it's no longer in (a filter on what's done, say): the whole catalogue.
  const place = placeInList(list, activity.id) ?? placeInList(CATALOGUE, activity.id)
  const mine = progress.status === 'ready' ? progress.byId.get(activity.id) : undefined

  return (
    <article className="grid gap-5">
      <Card className="grid gap-5">
        {pack.draft && (
          <p className="flex items-start gap-2 rounded-lg bg-champagne/20 px-4 py-3 text-sm text-ink ring-1 ring-champagne/60">
            <Info aria-hidden className="mt-0.5 size-4.5 shrink-0 text-crimson" />
            <span>{t('couples.catalogue.draftNotice')}</span>
          </p>
        )}
        <ActivityIllustration activity={activity} />
        <div className="grid gap-3">
          <p className="flex flex-wrap items-center gap-2 text-sm">
            <span className="font-semibold text-crimson">
              {FOCUS_CONTENT[activity.focus].name[language]}
            </span>
            <span aria-hidden className="text-ink-muted">
              ·
            </span>
            <span className="text-ink-muted">{packName(pack, language)}</span>
            {pack.draft && <DraftBadge />}
          </p>
          <h1 className="font-display text-3xl leading-tight font-semibold">
            {activity.title[language]}
          </h1>
          <p className="font-romance text-xl leading-snug text-balance">
            {activity.text[language]}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <ActivityMarks activity={activity} />
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-muted">
              <Clock aria-hidden className="size-4" />
              {t('couples.catalogue.minutes', { count: activity.minutes })}
            </span>
          </div>
        </div>

        {activity.steps && activity.steps.length > 0 && (
          <section aria-labelledby="activity-steps" className="grid gap-2">
            <h2 id="activity-steps" className="font-display text-lg font-semibold">
              {t('couples.catalogue.stepsHeading')}
            </h2>
            <ol className="grid list-decimal gap-1.5 pl-6">
              {activity.steps.map((step) => (
                <li key={step.en}>{step[language]}</li>
              ))}
            </ol>
          </section>
        )}

        <section aria-labelledby="activity-needs" className="grid gap-2">
          <h2 id="activity-needs" className="font-display text-lg font-semibold">
            {t('couples.catalogue.needsHeading')}
          </h2>
          <ul className="grid gap-1.5">
            <li className="flex items-start gap-2">
              <Users aria-hidden className="mt-0.5 size-4.5 shrink-0 text-crimson" />
              {TOGETHER[language]}
            </li>
            {activity.needs.map((need) => (
              <li key={need} className="flex items-start gap-2">
                <ListChecks aria-hidden className="mt-0.5 size-4.5 shrink-0 text-crimson" />
                {NEED_CONTENT[need].name[language]}
              </li>
            ))}
          </ul>
        </section>

        {activity.inspiration && (
          <section aria-labelledby="activity-inspiration" className="grid gap-1">
            <h2 id="activity-inspiration" className="font-display text-lg font-semibold">
              {t('couples.catalogue.inspirationHeading')}
            </h2>
            <p className="text-ink-muted">{activity.inspiration[language]}</p>
          </section>
        )}

        <ProgressLine progress={progress} mine={mine} />
      </Card>

      {place && (
        <nav
          aria-label={t('couples.catalogue.position', {
            position: place.position,
            total: place.total,
          })}
          className="flex flex-wrap items-center justify-between gap-3"
        >
          {place.previous ? (
            <ButtonLink
              variant="secondary"
              size="sm"
              to={coupleActivityPath(place.previous.activity.id, queryText)}
            >
              <ArrowLeft aria-hidden className="size-4" />
              {t('couples.catalogue.previous')}
            </ButtonLink>
          ) : (
            <span />
          )}
          <span className="text-sm font-semibold text-velvet-100">
            {t('couples.catalogue.position', { position: place.position, total: place.total })}
          </span>
          {place.next ? (
            <ButtonLink
              variant="secondary"
              size="sm"
              to={coupleActivityPath(place.next.activity.id, queryText)}
            >
              {t('couples.catalogue.next')}
              <ArrowRight aria-hidden className="size-4" />
            </ButtonLink>
          ) : (
            <span />
          )}
        </nav>
      )}
    </article>
  )
}

function ProgressLine({
  progress,
  mine,
}: {
  progress: ProgressState
  mine: CoupleActivityProgress | undefined
}) {
  const { t } = useTranslation()
  if (progress.status !== 'ready') return <ProgressNote progress={progress} />
  return (
    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-ivory-edge pt-4 text-sm font-semibold">
      {mine && mine.doneCount > 0 ? (
        <span className="inline-flex items-center gap-1.5 text-club">
          <Check aria-hidden className="size-4" />
          {t('couples.catalogue.done', { count: mine.doneCount })}
          {mine.lastDoneAt &&
            ` · ${t('couples.catalogue.lastDone', { date: formatDate(mine.lastDoneAt) })}`}
        </span>
      ) : (
        <span className="text-ink-muted">{t('couples.catalogue.notYet')}</span>
      )}
      {mine && mine.skippedCount > 0 && (
        <span className="text-ink-muted">
          {t('couples.catalogue.skipped', { count: mine.skippedCount })}
        </span>
      )}
    </p>
  )
}
