/**
 * The avatars' look. Every screen that shows a player's avatar takes its picture from avatars.ts,
 * which takes it from the look chosen here: registration and the profile (the picker, the player
 * card), Discover, matches, flirting, friends, the card games, Entre Nós, Verdade ou Desafio and
 * Modo Casal. So the look changes everywhere at once, and two looks are never mixed.
 *
 * Today there is one look, `classic`: the 12 illustrated characters players have chosen from
 * since the first milestone. The client is choosing a new one (the developer's page
 * /dev/avatar-preview; docs/milestone-3/avatar-style-integration.md). Once it's chosen and its
 * pictures are approved:
 *
 * 1. its 12 pictures go in `src/assets/avatars/styles/<look>/<avatar id>.webp`, one for each id in
 *    AVATAR_IDS, 4:5, at least 640 × 800 px;
 * 2. SELECTED_AVATAR_STYLE names the look;
 * 3. the descriptions in profile.avatars (every language) are checked against the new pictures.
 *
 * A look missing any picture isn't used: every screen keeps the classic look, and the tests fail.
 * A player's choice is saved as the avatar's id, so it carries over to every look.
 *
 * Imported by the tests too, so imports here are relative, with their extension.
 */

/** The avatars players can choose, by id. The database allows exactly these. */
export const AVATAR_IDS = [
  'amber',
  'basil',
  'cleo',
  'dune',
  'ember',
  'frost',
  'grove',
  'haze',
  'indie',
  'jet',
  'koa',
  'luna',
] as const

export type AvatarId = (typeof AVATAR_IDS)[number]

/** The look every player has had so far: the pictures in src/assets/avatars/. */
export const CLASSIC_AVATAR_STYLE = 'classic'

/**
 * The look every screen shows. Classic until the client approves the final direction and its
 * pictures are in.
 */
export const SELECTED_AVATAR_STYLE: string = CLASSIC_AVATAR_STYLE

/** Where other looks' pictures go, from the project's root: `<folder>/<look>/<id>.webp`. */
export const AVATAR_STYLES_FOLDER = 'src/assets/avatars/styles'

/** A look's name: lower case words joined by hyphens, such as `modelo-1`. */
export const AVATAR_STYLE_NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/

export interface AvatarPictures {
  /** The look shown: the one asked for, or classic if it isn't complete. */
  style: string
  pictures: Readonly<Record<AvatarId, string>>
  /** The pictures the look asked for is missing: empty when it's shown. */
  missing: AvatarId[]
}

/**
 * The pictures to show for `style`. `files` is what the build found in the styles folder, keyed
 * by the path's end (`<look>/<id>.webp`), whatever comes before it.
 */
export function avatarPictures(
  style: string,
  classic: Readonly<Record<AvatarId, string>>,
  files: Readonly<Record<string, string>>,
): AvatarPictures {
  if (style === CLASSIC_AVATAR_STYLE) return { style, pictures: classic, missing: [] }
  const found: Partial<Record<AvatarId, string>> = {}
  for (const id of AVATAR_IDS) {
    const end = `/${style}/${id}.webp`
    const file = Object.entries(files).find(([path]) => `/${path}`.endsWith(end))
    if (file) found[id] = file[1]
  }
  const missing = AVATAR_IDS.filter((id) => !found[id])
  if (missing.length > 0 || !AVATAR_STYLE_NAME.test(style)) {
    return { style: CLASSIC_AVATAR_STYLE, pictures: classic, missing }
  }
  return { style, pictures: found as Record<AvatarId, string>, missing: [] }
}
