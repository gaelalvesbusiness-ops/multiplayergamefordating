/**
 * Pictures for the couples activities' cards. **None exists yet**: no illustration has been made
 * or approved, so every card shows its text only. This is what lets one be added:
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
