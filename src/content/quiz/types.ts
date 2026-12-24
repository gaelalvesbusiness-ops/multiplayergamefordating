/**
 * The shape of Entre Nós's content: categories, questions and insights. Only ids are sent and
 * stored (supabase/migrations/20261223120000_add_quiz.sql); each player reads them in their own
 * language, from these files. Ids never change and are never reused.
 *
 * Imported by the tests too, so imports here are relative, with their extension.
 */
import type { Language } from '../../i18n/languages.ts'

/** A text in every language the app has. */
export type Texts = Record<Language, string>

export const QUIZ_CATEGORIES = [
  'attraction',
  'preferences',
  'expectations',
  'romance',
  'communication',
  'trust',
  'curiosities',
  'intimacy',
  'shared',
  'future',
] as const

export type QuizCategory = (typeof QUIZ_CATEGORIES)[number]

export function isQuizCategory(id: unknown): id is QuizCategory {
  return typeof id === 'string' && (QUIZ_CATEGORIES as readonly string[]).includes(id)
}

/**
 * Who a question suits. Every player is an adult; this says when it may come up.
 *
 * - `general`: anywhere, including a quiz that mixes every category.
 * - `mature`: about closeness and intimacy, never explicit. Only in a quiz of its own category,
 *   which both players chose: the one who invites picks it, the other sees it before accepting.
 */
export type QuizAudience = 'general' | 'mature'

export interface QuizOption {
  /** Lower case words joined by underscores, unique within the question. Never changes. */
  id: string
  text: Texts
}

export interface QuizQuestion {
  /** `<category>.<words_joined_by_underscores>`, at most 60 characters. Never changes. */
  id: string
  audience: QuizAudience
  /** The insight shown after answering it, if any: an id from insights.ts. */
  insight?: string
  text: Texts
  /** Three or four, in the order they're shown. */
  options: QuizOption[]
}

export const INSIGHT_TOPICS = [
  'communication',
  'trust',
  'respect',
  'consent',
  'emotional_connection',
  'boundaries',
  'expectations',
  'differences',
  'maintaining_connection',
] as const

export type InsightTopic = (typeof INSIGHT_TOPICS)[number]

/** The label over an insight: "Você sabia?", "Entre vocês", "Uma dica para o casal", "Para conversar depois". */
export type InsightLabel = 'did_you_know' | 'between_you' | 'couple_tip' | 'talk_later'

export interface QuizInsight {
  /** `<topic>.<words_joined_by_underscores>`. Never changes. */
  id: string
  topic: InsightTopic
  label: InsightLabel
  text: Texts
}
