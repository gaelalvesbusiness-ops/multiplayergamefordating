/**
 * Pictures for the couples activities' cards. **None is approved yet**, so every card of a pack
 * that isn't a draft shows its text only. This is what lets one be added:
 *
 * 1. The picture is original work (never copied from another app, book or site), non-explicit,
 *    and approved by the client for the app.
 * 2. Its file goes in `src/assets/couple-activities/<pack id>/<activity id>.webp`: 4:3, at least
 *    1200 × 900 px, under 200 KB.
 * 3. The activity gets `illustration: { alt, credit, approved: true }` in its pack.
 *
 * A picture that isn't approved, or an approved one whose file is missing, isn't shown: the card
 * never shows a stand-in in its place. Only open packs can have pictures today (the app looks in
 * their folders only, activityIllustrationFiles.ts); a restricted pack's pictures would need a
 * file of their own, left out of the Android and iOS builds like the pack's text (nativeBuild.ts).
 *
 * **Drafts.** A draft pack's activities (`ActivityPack.draft`) have draft pictures, never
 * approved, in `src/assets/couple-activities-drafts/<pack id>/<activity id>.webp`
 * (DRAFTS_FOLDER), drawn in code by scripts/couple-activity-drafts.ts. shownDraftIllustration
 * gives one, always marked as a draft where it's shown, and only the builds that show drafts have
 * the files (src/lib/nativeBuild.ts). Once the client approves a picture, it moves to
 * ILLUSTRATIONS_FOLDER with `approved: true` and its pack stops being a draft.
 *
 * Imported by the tests too, so imports here are relative, with their extension.
 */
import type { Language } from '../../i18n/languages.ts'
import type { Activity } from './types.ts'

/** Where the pictures are, from the project's root. */
export const ILLUSTRATIONS_FOLDER = 'src/assets/couple-activities'

/** The packs whose folders the app looks in. */
export const ILLUSTRATED_PACKS: readonly string[] = ['essentials']

/** An activity's pack, from its id. */
export function packOf(activity: Pick<Activity, 'id'>): string {
  return activity.id.split('.')[0] ?? ''
}

/** Where an activity's picture goes, from the project's root. */
export function illustrationPath(activity: Pick<Activity, 'id'>): string {
  return `${ILLUSTRATIONS_FOLDER}/${packOf(activity)}/${activity.id}.webp`
}

/**
 * The picture to show on an activity's card, or null. `files` is what the app found, keyed by
 * the path's end (`<pack id>/<activity id>.webp`), whatever comes before it.
 */
export function shownIllustration(
  activity: Activity,
  files: Readonly<Record<string, string>>,
  language: Language,
): { src: string; alt: string } | null {
  const illustration = activity.illustration
  if (!illustration?.approved) return null
  if (!ILLUSTRATED_PACKS.includes(packOf(activity))) return null
  const end = `/${packOf(activity)}/${activity.id}.webp`
  const found = Object.entries(files).find(([path]) => `/${path}`.endsWith(end))
  const alt = illustration.alt[language].trim()
  return found && alt ? { src: found[1], alt } : null
}

/** Where a draft pack's draft pictures are, from the project's root. */
export const DRAFTS_FOLDER = 'src/assets/couple-activities-drafts'

/** The draft packs whose folders the app looks in for draft pictures. */
export const DRAFT_ILLUSTRATED_PACKS: readonly string[] = ['kama_sutra']

/** Where a draft pack's activity's draft picture goes, from the project's root. */
export function draftIllustrationPath(activity: Pick<Activity, 'id'>): string {
  return `${DRAFTS_FOLDER}/${packOf(activity)}/${activity.id}.webp`
}

/**
 * A draft pack's activity's draft picture, to show marked as a draft, or null: never for an
 * activity of a pack that isn't a draft (`draftPack` false), nor one that's approved (that's
 * shownIllustration's), nor without its file and a description in `language`.
 */
export function shownDraftIllustration(
  activity: Activity,
  draftPack: boolean,
  files: Readonly<Record<string, string>>,
  language: Language,
): { src: string; alt: string } | null {
  const illustration = activity.illustration
  if (!draftPack || !illustration || illustration.approved) return null
  if (!DRAFT_ILLUSTRATED_PACKS.includes(packOf(activity))) return null
  const end = `/${packOf(activity)}/${activity.id}.webp`
  const found = Object.entries(files).find(([path]) => `/${path}`.endsWith(end))
  const alt = illustration.alt[language].trim()
  return found && alt ? { src: found[1], alt } : null
}
