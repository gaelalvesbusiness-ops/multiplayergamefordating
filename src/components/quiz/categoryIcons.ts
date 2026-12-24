import {
  Compass,
  Eye,
  House,
  Lightbulb,
  MessagesSquare,
  Moon,
  ShieldCheck,
  Shuffle,
  SlidersHorizontal,
  Telescope,
  Wine,
  type LucideIcon,
} from 'lucide-react'
import type { QuizCategory } from '@/content/quiz/types'

/** The mix's sign. */
export const MIX_ICON: LucideIcon = Shuffle

/** Each category's sign. */
export const CATEGORY_ICONS: Record<QuizCategory, LucideIcon> = {
  attraction: Eye,
  preferences: SlidersHorizontal,
  expectations: Compass,
  romance: Wine,
  communication: MessagesSquare,
  trust: ShieldCheck,
  curiosities: Lightbulb,
  intimacy: Moon,
  shared: House,
  future: Telescope,
}
