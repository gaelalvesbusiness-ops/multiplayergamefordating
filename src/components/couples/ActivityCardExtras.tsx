import {
  ACTIVITY_DIFFICULTIES,
  ACTIVITY_LEVEL_CONTENT,
  ACTIVITY_LEVELS,
  DIFFICULTY_CONTENT,
  packOfActivity,
  shownDraftIllustration,
  shownIllustration,
  type Activity,
} from '@/content/coupleActivities'
import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'
import { ACTIVITY_ILLUSTRATION_FILES } from './activityIllustrationFiles'
import { DRAFT_ILLUSTRATION_FILES } from './draftIllustrationFiles'

const PICTURE =
  'aspect-4/3 w-full rounded-[calc(var(--radius-card)-6px)] bg-velvet-900 object-cover'

/**
 * An activity's picture, once one is approved and in the build (illustrations.ts). In a build that
 * shows drafts, a draft pack's activity shows its draft picture instead, always marked as a draft.
 * Nothing otherwise: never a stand-in.
 */
export function ActivityIllustration({ activity }: { activity: Activity }) {
  const { t, language } = useTranslation()
  const picture = shownIllustration(activity, ACTIVITY_ILLUSTRATION_FILES, language)
  if (picture) {
    return (
      <img
        src={picture.src}
        alt={picture.alt}
        loading="lazy"
        decoding="async"
        className={PICTURE}
      />
    )
  }
  const draft = shownDraftIllustration(
    activity,
    packOfActivity(activity)?.draft === true,
    DRAFT_ILLUSTRATION_FILES,
    language,
  )
  if (!draft) return null
  return (
    <figure className="relative">
      <img src={draft.src} alt={draft.alt} loading="lazy" decoding="async" className={PICTURE} />
      <figcaption className="absolute top-3 left-3 rounded-full bg-velvet-950/85 px-3 py-1 text-xs font-semibold tracking-wide text-champagne ring-1 ring-champagne/40">
        {t('couples.catalogue.draftPicture')}
      </figcaption>
    </figure>
  )
}

/** The mark on everything of a draft pack, awaiting the client's review. */
export function DraftBadge({ className }: { className?: string }) {
  const { t } = useTranslation()
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full bg-champagne/25 px-2.5 py-0.5 text-xs font-bold tracking-wide text-ink uppercase ring-1 ring-champagne/70',
        className,
      )}
    >
      {t('couples.catalogue.draft')}
    </span>
  )
}

/** How intimate an activity is (its level) and how much it asks (its difficulty). */
export function ActivityMarks({ activity, className }: { activity: Activity; className?: string }) {
  const { t, language } = useTranslation()
  return (
    <ul className={cn('flex flex-wrap gap-2 text-sm', className)}>
      <Mark
        label={t('couples.session.intensity', {
          name: ACTIVITY_LEVEL_CONTENT[activity.level].name[language],
        })}
        filled={activity.level}
        of={ACTIVITY_LEVELS.length}
        title={ACTIVITY_LEVEL_CONTENT[activity.level].description[language]}
      />
      <Mark
        label={t('couples.session.difficulty', {
          name: DIFFICULTY_CONTENT[activity.difficulty].name[language],
        })}
        filled={activity.difficulty}
        of={ACTIVITY_DIFFICULTIES.length}
        title={DIFFICULTY_CONTENT[activity.difficulty].description[language]}
      />
    </ul>
  )
}

function Mark({
  label,
  filled,
  of,
  title,
}: {
  label: string
  filled: number
  of: number
  title: string
}) {
  return (
    <li
      title={title}
      className="inline-flex min-h-8 items-center gap-2 rounded-full bg-velvet-100 px-3 font-semibold text-ink ring-1 ring-crimson/20"
    >
      <span aria-hidden className="inline-flex gap-0.5">
        {Array.from({ length: of }, (_, index) => (
          <span
            key={index}
            className={cn(
              'size-1.5 rounded-full',
              index < filled ? 'bg-crimson' : 'bg-crimson/20 ring-1 ring-crimson/25',
            )}
          />
        ))}
      </span>
      {label}
    </li>
  )
}
