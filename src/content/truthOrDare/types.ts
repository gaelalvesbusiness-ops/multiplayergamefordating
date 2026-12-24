/**
 * The shape of Verdade ou Desafio's content: intensity levels, the wheel's segments and the
 * prompts. Only ids are sent and stored (supabase/migrations/20261224120000_add_truth_or_dare.sql);
 * each player reads them in their own language, from these files. Ids never change and are never
 * reused.
 *
 * Imported by the tests too, so imports here are relative, with their extension.
 */
import type { Language } from '../../i18n/languages.ts'

/** A text in every language the app has. */
export type Texts = Record<Language, string>

/**
 * How far the prompts go, agreed by both players: the game never goes past the lower of their
 * two choices, and only goes up when both say yes.
 *
 * 1. Leve: icebreakers anyone can answer.
 * 2. Divertido: silly and playful.
 * 3. Provocante: flirting, teasing and attraction, never explicit.
 * 4. Íntimo: closeness, desire and feelings, never explicit or graphic.
 *
 * Levels 3 and 4 need both players to be able to enter the 18+ area: a recent high-assurance age
 * check and its guidelines accepted (add_themed_experiences.sql).
 */
export const LEVELS = [1, 2, 3, 4] as const

export type Level = (typeof LEVELS)[number]

/** The highest level for any pair; above it, both players must be able to enter the 18+ area. */
export const OPEN_LEVEL: Level = 2

export function isLevel(value: unknown): value is Level {
  return typeof value === 'number' && (LEVELS as readonly number[]).includes(value)
}

/**
 * What a prompt asks.
 *
 * - `truth`: a question the player whose turn it is answers, out loud and honestly.
 * - `dare`: something the player whose turn it is does now, alone, in person or on a video call.
 * - `special`: a question both players answer, one after the other, the player whose turn it is
 *   first. Deeper than a truth: about the two of them, or what matters to each.
 * - `surprise`: something quick and playful both players do together, at the same moment.
 * - `photo`: an ordinary picture the player whose turn it is takes and sends, for the view-once
 *   photo segment. Only at levels 1 and 2.
 */
export const PROMPT_KINDS = ['truth', 'dare', 'special', 'surprise', 'photo'] as const

export type PromptKind = (typeof PROMPT_KINDS)[number]

export interface Prompt {
  /** `<kind>.<words_joined_by_underscores>`, at most 60 characters. Never changes. */
  id: string
  level: Level
  text: Texts
}
