import {
  Clover,
  createLucideIcon,
  Eye,
  Gem,
  Gift,
  Grid3x3,
  Hand,
  HandFist,
  Heart,
  Laugh,
  LockKeyholeOpen,
  MessageCircle,
  MessageCircleMore,
  PartyPopper,
  Rose,
  Smile,
  Spade,
  Sparkles,
  ThumbsUp,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import {
  GESTURES,
  RETIRED_GESTURES,
  type Gesture,
  type PredefinedMessageId,
} from '@/lib/messageCatalog'
import type { InteractionKind } from '@/services/interactions'

// Three faces the icon set doesn't have, drawn on its grid in its style: a wink, a blown kiss and
// a teasing half smile.
const Wink = createLucideIcon('wink', [
  ['circle', { cx: '12', cy: '12', r: '10', key: 'face' }],
  ['path', { d: 'M9 10V9', key: 'eye' }],
  ['path', { d: 'M14 10a1.5 1.5 0 0 1 3 0', key: 'wink' }],
  ['path', { d: 'M16.472 15a6 6 0 0 1-8.943 0', key: 'smile' }],
])

const Kiss = createLucideIcon('kiss', [
  ['circle', { cx: '12', cy: '12', r: '10', key: 'face' }],
  ['path', { d: 'M7.5 9.5a1.5 1.5 0 0 0 3 0', key: 'left-eye' }],
  ['path', { d: 'M13.5 9.5a1.5 1.5 0 0 0 3 0', key: 'right-eye' }],
  [
    'path',
    { d: 'M11 13.5c1.2 0 1.8.4 1.8 1s-.6 1-1.8 1c1.2 0 1.8.4 1.8 1s-.6 1-1.8 1', key: 'lips' },
  ],
])

const TeasingSmile = createLucideIcon('teasing-smile', [
  ['circle', { cx: '12', cy: '12', r: '10', key: 'face' }],
  ['path', { d: 'M9 10.5v-1', key: 'left-eye' }],
  ['path', { d: 'M15 10.5v-1', key: 'right-eye' }],
  ['path', { d: 'M13.5 7.5l2.5-.75', key: 'brow' }],
  ['path', { d: 'M8.5 15.25c2.5 1 5 .5 7-1.75', key: 'smirk' }],
])

export const kindIcons: Record<InteractionKind, LucideIcon> = {
  conversation: MessageCircle,
  social: Rose,
  game: Spade,
  tic_tac_toe: Grid3x3,
}

export const gestureIcons: Record<Gesture, LucideIcon> = {
  glances: Eye,
  wink: Wink,
  kiss: Kiss,
  teasing_smile: TeasingSmile,
  compliment: Gem,
  interest: Heart,
  hint: MessageCircleMore,
  dare: Zap,
  curiosity: LockKeyholeOpen,
  surprise: Gift,
  // Retired: only in older histories.
  wave: Hand,
  fist_bump: HandFist,
  thumbs_up: ThumbsUp,
  smile: Smile,
  laugh: Laugh,
  celebrate: PartyPopper,
  good_luck: Clover,
  cheer: Sparkles,
}

/** Each gesture's picture, by its message id. Other messages have none. */
export const messageIcons: Partial<Record<PredefinedMessageId, LucideIcon>> = Object.fromEntries(
  [...GESTURES, ...RETIRED_GESTURES].map((gesture) => [
    `gestures.${gesture}`,
    gestureIcons[gesture],
  ]),
)
