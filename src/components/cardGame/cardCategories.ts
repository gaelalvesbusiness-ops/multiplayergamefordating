import { MessageCircleHeart, Zap } from 'lucide-react'
import type { MessageKey } from '@/i18n/types'

/** How each kind of card looks: its label (shown with t()), icon, colour, frame and label chip. */
export const cardCategories = {
  question: {
    label: 'cardGame.categories.question' satisfies MessageKey,
    icon: MessageCircleHeart,
    color: 'text-diamond',
    frame: 'from-diamond via-flame to-champagne',
    chip: 'bg-diamond',
  },
  challenge: {
    label: 'cardGame.categories.challenge' satisfies MessageKey,
    icon: Zap,
    color: 'text-heart',
    frame: 'from-crimson via-flame to-champagne',
    chip: 'bg-heart',
  },
} as const
