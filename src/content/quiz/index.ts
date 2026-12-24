/**
 * Entre Nós's content, in every language: ten categories of ten questions, and the insights
 * shown after questions and quizzes. The database keeps the same ids (its catalogue is generated
 * from these files, and tests/quizContent.test.ts checks the two agree).
 *
 * Imported by the tests too, so imports here are relative, with their extension.
 */
import type { Language } from '../../i18n/languages.ts'
import { categoryContent, CATEGORY_CONTENT, MIXED_CONTENT } from './categories.ts'
import insights from './insights.ts'
import attraction from './questions/attraction.ts'
import communication from './questions/communication.ts'
import curiosities from './questions/curiosities.ts'
import expectations from './questions/expectations.ts'
import future from './questions/future.ts'
import intimacy from './questions/intimacy.ts'
import preferences from './questions/preferences.ts'
import romance from './questions/romance.ts'
import shared from './questions/shared.ts'
import trust from './questions/trust.ts'
import {
  isQuizCategory,
  QUIZ_CATEGORIES,
  type InsightTopic,
  type QuizCategory,
  type QuizInsight,
  type QuizQuestion,
  type Texts,
} from './types.ts'

export * from './types.ts'
export { categoryContent, CATEGORY_CONTENT, MIXED_CONTENT }

/** Each category's questions, in their order. */
export const QUESTIONS_BY_CATEGORY: Record<QuizCategory, QuizQuestion[]> = {
  attraction,
  preferences,
  expectations,
  romance,
  communication,
  trust,
  curiosities,
  intimacy,
  shared,
  future,
}

/** Every question, category by category. */
export const QUIZ_QUESTIONS: QuizQuestion[] = QUIZ_CATEGORIES.flatMap(
  (category) => QUESTIONS_BY_CATEGORY[category],
)

export const QUIZ_INSIGHTS: QuizInsight[] = insights

const questionsById = new Map(QUIZ_QUESTIONS.map((question) => [question.id, question]))
const insightsById = new Map(QUIZ_INSIGHTS.map((insight) => [insight.id, insight]))

export function findQuestion(id: string): QuizQuestion | undefined {
  return questionsById.get(id)
}

/**
 * Whether a question of a quiz was written by a player (Minha curiosidade): its text comes from
 * the database, not from these files. Shown exactly like the others.
 */
export function isWrittenQuestion(id: string): boolean {
  return id.startsWith('custom.')
}

/** The ids of a written question's options, in order. */
export const WRITTEN_OPTION_IDS = ['a', 'b', 'c', 'd'] as const

/**
 * A question a player wrote, as the quiz shows it: in its author's words, never translated, the
 * same in every language, with no insight.
 */
export function writtenQuestion(id: string, body: string, options: string[]): QuizQuestion {
  const same = (text: string): Texts => ({ 'pt-BR': text, en: text, es: text })
  return {
    id,
    audience: 'general',
    text: same(body),
    options: options.slice(0, WRITTEN_OPTION_IDS.length).map((text, index) => ({
      id: WRITTEN_OPTION_IDS[index] ?? 'a',
      text: same(text),
    })),
  }
}

export function findInsight(id: string | undefined): QuizInsight | undefined {
  return id ? insightsById.get(id) : undefined
}

/** The category a question belongs to: the start of its id. */
export function categoryOf(questionId: string): QuizCategory | undefined {
  const category = questionId.split('.')[0]
  return isQuizCategory(category) ? category : undefined
}

/** A text in the player's language. */
export function inLanguage(texts: Texts, language: Language): string {
  return texts[language]
}

/** A number from a text that's always the same for the same text. */
function hash(text: string): number {
  let value = 0
  for (const character of text) value = (Math.imul(value, 31) + character.charCodeAt(0)) | 0
  return Math.abs(value)
}

/**
 * The insight shown at the end of a quiz: one about a topic of its category, the same for both
 * players and every time they open it, and not one shown after any of its questions.
 */
export function insightForQuiz(
  sessionId: string,
  category: QuizCategory | null,
  questionIds: string[],
): QuizInsight | undefined {
  const topics: InsightTopic[] = categoryContent(category).topics
  const shown = new Set(questionIds.map((id) => findQuestion(id)?.insight))
  const fitting = QUIZ_INSIGHTS.filter((insight) => topics.includes(insight.topic))
  const fresh = fitting.filter((insight) => !shown.has(insight.id))
  const choices = fresh.length > 0 ? fresh : fitting
  return choices.length > 0 ? choices[hash(sessionId) % choices.length] : undefined
}
