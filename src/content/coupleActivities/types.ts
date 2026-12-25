/**
 * The shape of Modo Casal's couples challenges: activities two partners do together, in the same
 * place, drawn one at a time. Only ids are sent and stored
 * (supabase/migrations/20261225120000_add_couples_mode.sql); each partner reads them in their own
 * language, from these files. Ids never change and are never reused.
 *
 * The activities come in packs, so reviewed packs can be added later without changing anything
 * else: a new file in packs/, its line in index.ts, and the same ids in a new migration.
 *
 * Imported by the tests and the build too, so imports here are relative, with their extension.
 */
import type { Language } from '../../i18n/languages.ts'

/** A text in every language the app has. */
export type Texts = Record<Language, string>

/**
 * How close an activity brings the two, chosen privately by each partner: a session never goes
 * past the lower of their two choices.
 *
 * 1. Suave: talking, laughing and small gestures.
 * 2. Próximo: affection and gentle touch, such as a hug, a dance or a hand massage.
 * 3. Íntimo: sensual closeness, never explicit or graphic. Only in restricted packs, which need
 *    both partners to be verified adults (the 18+ area's checks).
 */
export const ACTIVITY_LEVELS = [1, 2, 3] as const

export type ActivityLevel = (typeof ACTIVITY_LEVELS)[number]

/** The highest level of the packs that aren't restricted. */
export const OPEN_ACTIVITY_LEVEL: ActivityLevel = 2

export function isActivityLevel(value: unknown): value is ActivityLevel {
  return typeof value === 'number' && (ACTIVITY_LEVELS as readonly number[]).includes(value)
}

/** What an activity is about. Each partner chooses, privately, which they're open to. */
export const ACTIVITY_FOCUSES = [
  'connection',
  'affection',
  'communication',
  'trust',
  'comfort',
  'romance',
] as const

export type ActivityFocus = (typeof ACTIVITY_FOCUSES)[number]

export function isActivityFocus(value: unknown): value is ActivityFocus {
  return typeof value === 'string' && (ACTIVITY_FOCUSES as readonly string[]).includes(value)
}

/**
 * How much an activity asks of the two, shown on its card next to its level (how intimate it is):
 *
 * 1. Fácil: a few minutes, nothing to prepare.
 * 2. Médio: a little more time, preparation or openness.
 * 3. Desafiador: more time or courage, or something planned for the days ahead.
 *
 * Only shown, never used to draw: the level and the focuses decide what can come up. The values
 * given today are a proposal awaiting the client's review.
 */
export const ACTIVITY_DIFFICULTIES = [1, 2, 3] as const

export type ActivityDifficulty = (typeof ACTIVITY_DIFFICULTIES)[number]

export function isActivityDifficulty(value: unknown): value is ActivityDifficulty {
  return typeof value === 'number' && (ACTIVITY_DIFFICULTIES as readonly number[]).includes(value)
}

/**
 * What an activity needs besides the two partners, together in the same place (which every
 * activity needs). Shown in the catalogue, never used to draw. The values given today are a
 * proposal awaiting the client's review, like the difficulties.
 */
export const ACTIVITY_NEEDS = [
  'privacy',
  'space',
  'music',
  'paper',
  'cushions',
  'candle',
  'drinks',
  'lotion',
  'scarf',
  'bath',
  'comb',
  'scents',
  'sky',
  'small_things',
  'photo',
  'planning',
] as const

export type ActivityNeed = (typeof ACTIVITY_NEEDS)[number]

export function isActivityNeed(value: unknown): value is ActivityNeed {
  return typeof value === 'string' && (ACTIVITY_NEEDS as readonly string[]).includes(value)
}

/** The longest an activity may say it takes, in minutes: anything longer is planned for later. */
export const LONGEST_ACTIVITY_MINUTES = 60

/**
 * A picture for an activity's card (illustrations.ts). The file is
 * `src/assets/couple-activities/<pack>/<activity id>.webp`. The app shows it only once it's
 * approved and the file is there; until then the card has no picture, never a stand-in. A draft
 * pack's pictures are drafts too: see `ActivityPack.draft`.
 */
export interface ActivityIllustration {
  /** What it shows, for players who can't see it. */
  alt: Texts
  /** Who made it, and on what terms the project may use it: original work only. */
  credit: string
  /** The client approved this picture for the app. */
  approved: boolean
}

export interface Activity {
  /** `<pack>.<words_joined_by_underscores>`, at most 60 characters. Never changes. */
  id: string
  focus: ActivityFocus
  level: ActivityLevel
  difficulty: ActivityDifficulty
  /** A few words, on the card. */
  title: Texts
  /** What to do: for both partners, in the same place. */
  text: Texts
  /** About how long it takes, in minutes, from 1 to LONGEST_ACTIVITY_MINUTES. */
  minutes: number
  /** What it needs besides the two of you, in the same place: often nothing. */
  needs: ActivityNeed[]
  /** How to do it, step by step, for the catalogue. Without them, the text says it all. */
  steps?: Texts[]
  /** Where the idea comes from, when it adapts a source: a draft pack's always say. */
  inspiration?: Texts
  /** None approved yet: only a draft pack's activities have pictures, drafts like the pack. */
  illustration?: ActivityIllustration
}

export interface ActivityPack {
  /** Lower case words joined by underscores. Never changes. */
  id: string
  /**
   * Restricted packs hold the most intimate activities. They need both partners to be verified
   * adults, start switched off in the database until they've been reviewed, and are left out of
   * the Android and iOS builds (nativeBuild.ts).
   */
  restricted: boolean
  /**
   * Newly drafted and awaiting the client's review: shown only in the builds that show drafts
   * (src/lib/nativeBuild.ts: the development server, the TEST apps and previews), always marked
   * as a draft, and never in the store build or the website's own. Its row in the database is
   * off, so it's never drawn, until the client has approved it and it stops being a draft.
   */
  draft?: true
  name: Texts
  description: Texts
  /** Empty in a build the pack was left out of. */
  activities: Activity[]
}
