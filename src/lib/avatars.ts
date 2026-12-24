import amber from '@/assets/avatars/amber.svg'
import basil from '@/assets/avatars/basil.svg'
import cleo from '@/assets/avatars/cleo.svg'
import dune from '@/assets/avatars/dune.svg'
import ember from '@/assets/avatars/ember.svg'
import frost from '@/assets/avatars/frost.svg'
import grove from '@/assets/avatars/grove.svg'
import haze from '@/assets/avatars/haze.svg'
import indie from '@/assets/avatars/indie.svg'
import jet from '@/assets/avatars/jet.svg'
import koa from '@/assets/avatars/koa.svg'
import luna from '@/assets/avatars/luna.svg'
import type { MessageKey } from '@/i18n/types'
import { avatarPictures, SELECTED_AVATAR_STYLE, type AvatarId } from './avatarStyles'

export interface Avatar {
  id: string
  src: string
  /** What the picture shows, for players who can't see it. */
  description: MessageKey
}

/** The classic look's pictures, the only look so far (avatarStyles.ts). */
const CLASSIC: Record<AvatarId, string> = {
  amber,
  basil,
  cleo,
  dune,
  ember,
  frost,
  grove,
  haze,
  indie,
  jet,
  koa,
  luna,
}

// Other looks' pictures, src/assets/avatars/styles/<look>/<id>.webp. None yet.
const STYLE_FILES = import.meta.glob<string>('../assets/avatars/styles/*/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})

/** The look every screen shows, and its pictures: see avatarStyles.ts. */
export const avatarLook = avatarPictures(SELECTED_AVATAR_STYLE, CLASSIC, STYLE_FILES)

const picture = (id: AvatarId) => avatarLook.pictures[id]

/**
 * The pictures players can choose from, in the look every screen shows.
 *
 * A player's choice is saved as its id, so never rename one. To add an avatar,
 * also allow its id in the database with a new migration, and add it to AVATAR_IDS.
 */
export const avatars: Avatar[] = [
  { id: 'amber', src: picture('amber'), description: 'profile.avatars.amber' },
  { id: 'basil', src: picture('basil'), description: 'profile.avatars.basil' },
  { id: 'cleo', src: picture('cleo'), description: 'profile.avatars.cleo' },
  { id: 'dune', src: picture('dune'), description: 'profile.avatars.dune' },
  { id: 'ember', src: picture('ember'), description: 'profile.avatars.ember' },
  { id: 'frost', src: picture('frost'), description: 'profile.avatars.frost' },
  { id: 'grove', src: picture('grove'), description: 'profile.avatars.grove' },
  { id: 'haze', src: picture('haze'), description: 'profile.avatars.haze' },
  { id: 'indie', src: picture('indie'), description: 'profile.avatars.indie' },
  { id: 'jet', src: picture('jet'), description: 'profile.avatars.jet' },
  { id: 'koa', src: picture('koa'), description: 'profile.avatars.koa' },
  { id: 'luna', src: picture('luna'), description: 'profile.avatars.luna' },
]

export function findAvatar(id: string | null): Avatar | undefined {
  return avatars.find((avatar) => avatar.id === id)
}
