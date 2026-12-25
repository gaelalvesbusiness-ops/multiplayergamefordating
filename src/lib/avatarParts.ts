/**
 * The avatar creator's parts, as the app draws them (components/profile/CustomAvatar.tsx). The
 * database has the same list (private.avatar_parts, add_avatar_creator.sql), and decides which
 * a player may use: tests/avatarCreator.test.ts checks the two agree. The first part of each
 * slot is its usual one.
 *
 * Placeholder art: flat shapes and colours, head and shoulders, always clothed. Replace the
 * drawings, not these ids, when the client's illustrations exist. Imported by the tests too, so
 * imports here are relative, with their extension.
 */

export const AVATAR_SLOTS = [
  'background',
  'skin',
  'face',
  'eyes',
  'eye_color',
  'brows',
  'mouth',
  'hair',
  'hair_color',
  'facial_hair',
  'outfit',
  'outfit_color',
  'accessory',
] as const

export type AvatarSlot = (typeof AVATAR_SLOTS)[number]

/** One part for every slot. */
export type AvatarLook = Record<AvatarSlot, string>

export interface AvatarPart {
  id: string
  /** The shop's avatar pack it comes with, or null for a part everyone has. */
  item: string | null
  /** For colours: what the creator shows on its button. */
  swatch?: string
}

const free = (id: string, swatch?: string): AvatarPart => ({ id, item: null, swatch })
const EVENING = 'avatar_pack_noite'
const JEWELLERY = 'avatar_pack_joias'

/** Gradients behind the avatar: from the top, to the bottom. */
export const BACKGROUNDS: Record<string, [string, string]> = {
  ruby: ['#a3172f', '#4a0a17'],
  wine: ['#6f1024', '#2a0616'],
  night: ['#2a2342', '#0b0a14'],
  gold: ['#d6b77c', '#7a5a2c'],
  rose: ['#d98a8f', '#7c3242'],
  plum: ['#5a2147', '#1e0718'],
}

export const SKIN_TONES: Record<string, string> = {
  s4: '#c98d63',
  s1: '#f6dcc8',
  s2: '#eec4a4',
  s3: '#e0a982',
  s5: '#ad7148',
  s6: '#8d5634',
  s7: '#6c3f25',
  s8: '#4a2a18',
}

export const EYE_COLORS: Record<string, string> = {
  brown: '#6b3f22',
  dark: '#2a1a12',
  hazel: '#8a6a2e',
  green: '#4f7a4a',
  blue: '#4c78a8',
  grey: '#7d8790',
}

export const HAIR_COLORS: Record<string, string> = {
  dark_brown: '#3b2417',
  black: '#1b1414',
  brown: '#5e3a22',
  auburn: '#8a3b1f',
  blonde: '#d9b06a',
  red: '#b2452a',
  burgundy: '#6e1a2e',
  silver: '#c9c6c4',
}

export const OUTFIT_COLORS: Record<string, string> = {
  ruby: '#a3172f',
  black: '#1a1412',
  ivory: '#f3ece2',
  navy: '#1f2b4a',
  emerald: '#1f5e4a',
  champagne: '#d6b77c',
  plum: '#5a2147',
  grey: '#6d6a6c',
}

const colours = (palette: Record<string, string>) =>
  Object.entries(palette).map(([id, swatch]) => free(id, swatch))

export const AVATAR_PARTS: Record<AvatarSlot, AvatarPart[]> = {
  background: Object.entries(BACKGROUNDS).map(([id, [top]]) => free(id, top)),
  skin: colours(SKIN_TONES),
  face: ['oval', 'round', 'square', 'heart'].map((id) => free(id)),
  eyes: ['almond', 'round', 'hooded', 'monolid'].map((id) => free(id)),
  eye_color: colours(EYE_COLORS),
  brows: ['soft', 'straight', 'arched', 'bold'].map((id) => free(id)),
  mouth: ['smile', 'soft', 'grin', 'calm'].map((id) => free(id)),
  hair: ['short', 'crop', 'curly', 'bun', 'long', 'bob', 'waves', 'braids', 'afro', 'shaved'].map(
    (id) => free(id),
  ),
  hair_color: colours(HAIR_COLORS),
  facial_hair: ['none', 'stubble', 'beard', 'moustache'].map((id) => free(id)),
  outfit: [
    ...['tee', 'shirt', 'sweater', 'blazer', 'jacket', 'dress'].map((id) => free(id)),
    ...['gown', 'tuxedo', 'velvet'].map((id) => ({ id, item: EVENING })),
  ],
  outfit_color: colours(OUTFIT_COLORS),
  accessory: [
    free('none'),
    free('studs'),
    ...['pearls', 'chain', 'hoops', 'round_glasses', 'cateye_glasses'].map((id) => ({
      id,
      item: JEWELLERY,
    })),
  ],
}

/** The usual look: the first part of every slot. */
export const USUAL_LOOK: AvatarLook = Object.fromEntries(
  AVATAR_SLOTS.map((slot) => [slot, AVATAR_PARTS[slot][0]?.id ?? '']),
) as AvatarLook

/**
 * A look from the database, or null if it isn't one this app can draw. A part this app doesn't
 * know (a newer app added it) is drawn as the slot's usual one.
 */
export function toAvatarLook(value: unknown): AvatarLook | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const record = value as Record<string, unknown>
  const look = { ...USUAL_LOOK }
  for (const slot of AVATAR_SLOTS) {
    const part = record[slot]
    if (typeof part === 'string' && AVATAR_PARTS[slot].some(({ id }) => id === part)) {
      look[slot] = part
    }
  }
  return look
}
