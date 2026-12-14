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

export interface Avatar {
  id: string
  src: string
  /** What the picture shows, for players who can't see it. */
  description: MessageKey
}

/**
 * The pictures players can choose from.
 *
 * A player's choice is saved as its id, so never rename one. To add an avatar,
 * also allow its id in the database with a new migration.
 */
export const avatars: Avatar[] = [
  { id: 'amber', src: amber, description: 'profile.avatars.amber' },
  { id: 'basil', src: basil, description: 'profile.avatars.basil' },
  { id: 'cleo', src: cleo, description: 'profile.avatars.cleo' },
  { id: 'dune', src: dune, description: 'profile.avatars.dune' },
  { id: 'ember', src: ember, description: 'profile.avatars.ember' },
  { id: 'frost', src: frost, description: 'profile.avatars.frost' },
  { id: 'grove', src: grove, description: 'profile.avatars.grove' },
  { id: 'haze', src: haze, description: 'profile.avatars.haze' },
  { id: 'indie', src: indie, description: 'profile.avatars.indie' },
  { id: 'jet', src: jet, description: 'profile.avatars.jet' },
  { id: 'koa', src: koa, description: 'profile.avatars.koa' },
  { id: 'luna', src: luna, description: 'profile.avatars.luna' },
]

export function findAvatar(id: string | null): Avatar | undefined {
  return avatars.find((avatar) => avatar.id === id)
}
