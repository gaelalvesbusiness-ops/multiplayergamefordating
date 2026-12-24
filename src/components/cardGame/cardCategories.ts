import { MessageCircleQuestionMark, Zap } from 'lucide-react'
import type { MessageKey } from '@/i18n/types'

/** How each kind of card looks: its label (shown with t()), icon, colour and label chip. */
export const cardCategories = {
  question: {
    label: 'cardGame.categories.question' satisfies MessageKey,
    icon: MessageCircleQuestionMark,
    color: 'text-diamond',
    chip: 'bg-diamond',
  },
  challenge: {
    label: 'cardGame.categories.challenge' satisfies MessageKey,
    icon: Zap,
    color: 'text-heart',
    chip: 'bg-heart',
  },
} as const
