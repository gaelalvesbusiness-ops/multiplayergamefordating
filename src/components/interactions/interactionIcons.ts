import {
  Clover,
  Grid3x3,
  Hand,
  HandFist,
  HandHeart,
  Laugh,
  MessageCircleHeart,
  PartyPopper,
  Smile,
  Spade,
  Sparkles,
  ThumbsUp,
  type LucideIcon,
} from 'lucide-react'
import { GESTURES, type Gesture, type PredefinedMessageId } from '@/lib/messageCatalog'
import type { InteractionKind } from '@/services/interactions'

export const kindIcons: Record<InteractionKind, LucideIcon> = {
  conversation: MessageCircleHeart,
  social: HandHeart,
  game: Spade,
  tic_tac_toe: Grid3x3,
}

export const gestureIcons: Record<Gesture, LucideIcon> = {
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
  GESTURES.map((gesture) => [`gestures.${gesture}`, gestureIcons[gesture]]),
)
