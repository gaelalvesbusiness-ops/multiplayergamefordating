/**
 * Which Cartas da Sedução options can have a written answer (client feedback, 24 December 2026:
 * players far apart had nowhere to say what a card asks). Every question can, and so can every
 * challenge that asks the player to tell, describe, explain or reveal something, and the
 * challenges below that are done with words. The answer is optional: the card is played, and
 * scored, the same without it.
 *
 * The database keeps the same list (seduction_cards.option_a_answer, option_b_answer in
 * supabase/migrations/20261230120000_add_game_responses.sql, and the challenges done with words in
 * 20261231120000_revise_game_answers.sql), and a test checks the two agree.
 *
 * The four options left without one (final review, 24 December 2026) are done, not said: a wink
 * and a dance move (both cards offer an optional photo), holding a gaze (in person, or the card's
 * other option), and imitating a habit (the card's other option is a question).
 *
 * Imported by the tests too, so imports here are relative, with their extension.
 */
import type { OptionId, StandardCard } from './types.ts'

/** The verbs, in Portuguese, the options' own language, of a challenge that asks to say something. */
const SAYS_SOMETHING =
  /\b(explique|descreva|conte|diga|revele|responda|escreva|confesse|admita|fale)\b/i

/**
 * The challenges done with words, though none of those verbs is in them: a love letter, a
 * chat-up line, a compliment, an invitation, a promise, a plan. At a distance, they're written.
 */
export const WORDED_CHALLENGES: ReadonlySet<string> = new Set([
  'romance.love_letter:a',
  'flirt.pickup_line:b',
  'flirt.wink:b',
  'flirt.unforgettable_compliment:b',
  'flirt.first_move:b',
  'provocative.unshared_wish:a',
  'provocative.seduction_style:b',
  'provocative.double_meaning:a',
  'couples.how_we_met:b',
  'couples.thank_you:a',
  'couples.promises:a',
  'couples.promises:b',
  'couples.date_night:a',
])

/** Whether an option of a card can have a written answer. */
export function takesWrittenAnswer(
  card: Pick<StandardCard, 'id' | 'options'>,
  option: OptionId,
): boolean {
  const { kind, text } = card.options[option]
  return (
    kind === 'question' ||
    SAYS_SOMETHING.test(text['pt-BR']) ||
    WORDED_CHALLENGES.has(`${card.id}:${option}`)
  )
}
