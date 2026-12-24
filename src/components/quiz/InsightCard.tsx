import {
  BookOpen,
  Lightbulb,
  MessageCircleQuestionMark,
  UsersRound,
  type LucideIcon,
} from 'lucide-react'
import type { InsightLabel, QuizInsight } from '@/content/quiz/types'
import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'

const ICONS: Record<InsightLabel, LucideIcon> = {
  did_you_know: BookOpen,
  between_you: UsersRound,
  couple_tip: Lightbulb,
  talk_later: MessageCircleQuestionMark,
}

/** A short insight about relationships, after a question or at the end of a quiz. */
export function InsightCard({ insight, className }: { insight: QuizInsight; className?: string }) {
  const { t, language } = useTranslation()
  const Icon = ICONS[insight.label]
  const label = t(`quiz.insightLabels.${insight.label}`)

  return (
    <aside
      aria-label={label}
      className={cn(
        'rounded-card bg-velvet-950/70 p-5 text-velvet-100 ring-1 ring-champagne/30 sm:p-6',
        className,
      )}
    >
      <p className="flex items-center gap-2 text-sm font-bold tracking-wide text-champagne uppercase">
        <Icon aria-hidden className="size-4.5 shrink-0" />
        {label}
      </p>
      <p className="mt-2 font-display text-lg leading-snug text-white sm:text-xl">
        {insight.text[language]}
      </p>
    </aside>
  )
}
