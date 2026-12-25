/**
 * Modo Casal's couples challenges, in every language: the packs this build has, their activities,
 * and the levels and focuses. The database keeps the same ids (its catalogue is generated from
 * these files, and tests/coupleActivitiesContent.test.ts checks the two agree).
 *
 * To add a pack: a file in packs/, a line in PACKS below, its rows in a new migration (off until
 * it has been reviewed), and, if it's restricted, its path in nativeBuild.ts. A pack still
 * awaiting the client's review is a draft (`draft: true`), with its path in nativeBuild.ts's
 * DRAFT_PACK_FILES, and stays off in the database.
 *
 * Imported by the tests too, so imports here are relative, with their extension.
 */
import type { Language } from '../../i18n/languages.ts'
import {
  ACTIVITY_LEVEL_CONTENT,
  DIFFICULTY_CONTENT,
  FOCUS_CONTENT,
  NEED_CONTENT,
  TOGETHER,
  VERIFIED_ADULTS,
} from './levels.ts'
import essentials from './packs/essentials.ts'
// Replaced by packs/leftOut.ts in the Android and iOS builds (nativeBuild.ts).
import intimate from './packs/intimate.ts'
// A draft: replaced by packs/leftOut.ts in every build that doesn't show drafts (nativeBuild.ts).
import kamaSutra from './packs/kamaSutra.ts'
import type { Activity, ActivityLevel, ActivityPack, Texts } from './types.ts'

export * from './illustrations.ts'
export * from './types.ts'
export {
  ACTIVITY_LEVEL_CONTENT,
  DIFFICULTY_CONTENT,
  FOCUS_CONTENT,
  NEED_CONTENT,
  TOGETHER,
  VERIFIED_ADULTS,
}

/**
 * The packs this build can show, in order. A pack left out of this build has no activities, so
 * it isn't here.
 */
export const PACKS: ActivityPack[] = [essentials, intimate, kamaSutra].filter(
  (pack: ActivityPack) => pack.activities.length > 0,
)

export const ALL_ACTIVITIES: Activity[] = PACKS.flatMap((pack) => pack.activities)

/** The ids of the packs this build can show: what the app tells the database. */
export const PACK_IDS: string[] = PACKS.map((pack) => pack.id)

const byId = new Map(ALL_ACTIVITIES.map((activity) => [activity.id, activity]))

export function findActivity(id: string | null | undefined): Activity | undefined {
  return id ? byId.get(id) : undefined
}

const packById = new Map(PACKS.map((pack) => [pack.id, pack]))

/** The pack an activity is in, in this build. */
export function packOfActivity(activity: Pick<Activity, 'id'>): ActivityPack | undefined {
  return packById.get(activity.id.split('.')[0] ?? '')
}

/** The highest level this build has activities for: 3 only if it has a restricted pack. */
export const HIGHEST_ACTIVITY_LEVEL: ActivityLevel = ALL_ACTIVITIES.reduce<ActivityLevel>(
  (highest, activity) => (activity.level > highest ? activity.level : highest),
  1,
)

export function inLanguage(texts: Texts, language: Language): string {
  return texts[language]
}
