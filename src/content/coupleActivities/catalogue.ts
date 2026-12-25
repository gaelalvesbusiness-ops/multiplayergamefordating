/**
 * Modo Casal's activity catalogue: every activity of the open packs this build has, to read before
 * a session, filtered by pack, focus (the theme), level (the intensity) and difficulty, in a
 * lasting order, with the previous and next activity of the same list.
 *
 * Restricted packs are never in it: their activities appear only in a session, to two verified
 * adults, as before. A draft pack is in it only in the builds that have it (nativeBuild.ts), always
 * marked as a draft. Nothing here is sent anywhere: the catalogue is the app's own text, and what
 * the two have done comes from the database (get_couple_activity_progress).
 *
 * Imported by the tests too, so imports here are relative, with their extension.
 */
import { PACKS } from './index.ts'
import {
  ACTIVITY_FOCUSES,
  isActivityDifficulty,
  isActivityFocus,
  isActivityLevel,
  type Activity,
  type ActivityDifficulty,
  type ActivityFocus,
  type ActivityLevel,
  type ActivityPack,
} from './types.ts'

/** The packs in the catalogue, in order: the open ones this build has. */
export const CATALOGUE_PACKS: readonly ActivityPack[] = PACKS.filter((pack) => !pack.restricted)

export interface CatalogueEntry {
  activity: Activity
  pack: ActivityPack
}

/** Every activity in the catalogue, in its lasting order: pack, focus, level, then difficulty. */
export const CATALOGUE: readonly CatalogueEntry[] = CATALOGUE_PACKS.flatMap((pack, packIndex) =>
  pack.activities.map((activity, index) => ({ activity, pack, packIndex, index })),
)
  .sort(
    (a, b) =>
      a.packIndex - b.packIndex ||
      ACTIVITY_FOCUSES.indexOf(a.activity.focus) - ACTIVITY_FOCUSES.indexOf(b.activity.focus) ||
      a.activity.level - b.activity.level ||
      a.activity.difficulty - b.activity.difficulty ||
      a.index - b.index,
  )
  .map(({ activity, pack }) => ({ activity, pack }))

/** What the two have done with an activity, as far as the catalogue shows it. */
export type CatalogueProgress = 'done' | 'not_done'

export interface CatalogueFilters {
  pack: string | null
  focus: ActivityFocus | null
  level: ActivityLevel | null
  difficulty: ActivityDifficulty | null
  /** Only what the two have done, or only what they haven't. */
  progress: CatalogueProgress | null
}

export const NO_FILTERS: CatalogueFilters = {
  pack: null,
  focus: null,
  level: null,
  difficulty: null,
  progress: null,
}

/** The filters in a catalogue address's query. Anything unknown counts as no filter. */
export function readFilters(query: URLSearchParams): CatalogueFilters {
  const pack = query.get('pack')
  const focus = query.get('focus')
  const level = Number(query.get('level'))
  const difficulty = Number(query.get('difficulty'))
  const progress = query.get('progress')
  return {
    pack: CATALOGUE_PACKS.some(({ id }) => id === pack) ? pack : null,
    focus: isActivityFocus(focus) ? focus : null,
    level: isActivityLevel(level) ? level : null,
    difficulty: isActivityDifficulty(difficulty) ? difficulty : null,
    progress: progress === 'done' || progress === 'not_done' ? progress : null,
  }
}

/** The query for some filters: only those set, always in the same order. */
export function writeFilters(filters: CatalogueFilters): string {
  const query = new URLSearchParams()
  if (filters.pack) query.set('pack', filters.pack)
  if (filters.focus) query.set('focus', filters.focus)
  if (filters.level) query.set('level', String(filters.level))
  if (filters.difficulty) query.set('difficulty', String(filters.difficulty))
  if (filters.progress) query.set('progress', filters.progress)
  const text = query.toString()
  return text ? `?${text}` : ''
}

export function hasFilters(filters: CatalogueFilters): boolean {
  return Object.values(filters).some((value) => value !== null)
}

/**
 * The catalogue's activities that pass the filters, in order. `done` is the ids of the activities
 * the two have done; without it (not known), the progress filter is ignored.
 */
export function filterCatalogue(
  filters: CatalogueFilters,
  done?: ReadonlySet<string>,
): CatalogueEntry[] {
  return CATALOGUE.filter(({ activity, pack }) => {
    if (filters.pack && pack.id !== filters.pack) return false
    if (filters.focus && activity.focus !== filters.focus) return false
    if (filters.level && activity.level !== filters.level) return false
    if (filters.difficulty && activity.difficulty !== filters.difficulty) return false
    if (filters.progress && done) {
      if (done.has(activity.id) !== (filters.progress === 'done')) return false
    }
    return true
  })
}

/** An activity's place in a list, with the ones before and after it, or null if it isn't there. */
export function placeInList(
  list: readonly CatalogueEntry[],
  activityId: string,
): {
  position: number
  total: number
  previous: CatalogueEntry | null
  next: CatalogueEntry | null
} | null {
  const index = list.findIndex(({ activity }) => activity.id === activityId)
  if (index < 0) return null
  return {
    position: index + 1,
    total: list.length,
    previous: list[index - 1] ?? null,
    next: list[index + 1] ?? null,
  }
}

/** A catalogue activity, found by its id, or null: never one from a restricted pack. */
export function findInCatalogue(activityId: string | undefined): CatalogueEntry | null {
  return CATALOGUE.find(({ activity }) => activity.id === activityId) ?? null
}
