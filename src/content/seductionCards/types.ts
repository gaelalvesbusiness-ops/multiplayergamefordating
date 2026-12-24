/**
 * The shape of Cartas da Sedução's content: the card game's seductive deck, with two options on
 * every standard card. Only ids are sent and stored
 * (supabase/migrations/20261229120000_add_seduction_cards.sql); each player reads them in their
 * own language, from these files, so two players with different languages play the same card.
 * Ids never change and are never reused.
 *
 * Imported by the tests too, so imports here are relative, with their extension.
 */
import type { Language } from '../../i18n/languages.ts'

/** A text in every language the app has. */
export type Texts = Record<Language, string>

/**
 * How far an option goes, and what it's worth when it's done: its level is its points.
 *
 * 1. Leve (+1): romance and getting to know each other.
 * 2. Flertante (+2): flirting and charm.
 * 3. Provocante (+3): provocative and suggestive, never explicit or graphic.
 *
 * Each player chooses, privately, the highest level the game may reach; the game is dealt at the
 * lower of the two. Level 3 needs both players to be able to enter the 18+ area.
 */
export const LEVELS = [1, 2, 3] as const

export type Level = (typeof LEVELS)[number]

/** The highest level for any pair; above it, both players must be able to enter the 18+ area. */
export const OPEN_LEVEL: Level = 2

export function isLevel(value: unknown): value is Level {
  return typeof value === 'number' && (LEVELS as readonly number[]).includes(value)
}

/**
 * Where a standard card belongs. `couples` cards are dealt only to two players who are in Modo
 * Casal together.
 */
export const CATEGORIES = ['romance', 'flirt', 'provocative', 'couples'] as const

export type Category = (typeof CATEGORIES)[number]

/**
 * Who may be shown a card.
 *
 * - `general`: anyone who can play (levels 1 and 2).
 * - `restricted`: mature, suggestive and never explicit; dealt only in level 3 games, so only to
 *   two players who can both enter the 18+ area. In the Android and iOS apps.
 * - `web_only`: reserved for future content reviewed for the website only. There is none: its
 *   pack (packs/webOnly.ts) is empty, the native builds replace it with an empty stand-in, and the
 *   database deals it only to two players whose apps both say they can show it.
 */
export const CLASSIFICATIONS = ['general', 'restricted', 'web_only'] as const

export type Classification = (typeof CLASSIFICATIONS)[number]

/** `question`: the player answers out loud. `challenge`: the player does something now. */
export type OptionKind = 'question' | 'challenge'

export interface CardOption {
  level: Level
  kind: OptionKind
  text: Texts
}

/** The two options on a standard card. The player whose turn it is chooses one. */
export type OptionId = 'a' | 'b'

export interface StandardCard {
  /** `<category>.<words_joined_by_underscores>`, at most 60 characters. Never changes. */
  id: string
  category: Category
  options: Record<OptionId, CardOption>
  /**
   * An optional view-once photo the player may send while doing the card: an ordinary picture,
   * never of anyone else and never intimate. It earns no points, and the card is played the same
   * without it. Offered only when both players have agreed to photos in this game.
   */
  photo?: Texts
}

/**
 * What a special (black) card does. Each one changes how the next card is played, in the same
 * turn:
 *
 * - `swap_turn` (Troca de vez): the other player chooses an option, does it and gets the points.
 * - `partner_choice` (Escolha do parceiro): the other player chooses which option this player does.
 * - `surprise_question` (Pergunta surpresa): the server picks one of the two options at random.
 * - `wild_card` (Carta coringa): the option chosen is worth double.
 * - `pair_challenge` (Desafio em dupla): both players do the option chosen, and both get the points.
 */
export const SPECIAL_EFFECTS = [
  'swap_turn',
  'partner_choice',
  'surprise_question',
  'wild_card',
  'pair_challenge',
] as const

export type SpecialEffect = (typeof SPECIAL_EFFECTS)[number]

export interface SpecialCard {
  /** `special.<effect>`. Never changes. */
  id: string
  effect: SpecialEffect
  name: Texts
  text: Texts
}

/** The highest level of a standard card: it's dealt only in games at that level or above. */
export function cardLevel(card: StandardCard): Level {
  return Math.max(card.options.a.level, card.options.b.level) as Level
}

/** A standard card's classification, from its levels. */
export function classificationOf(card: StandardCard): Classification {
  return cardLevel(card) === 3 ? 'restricted' : 'general'
}
