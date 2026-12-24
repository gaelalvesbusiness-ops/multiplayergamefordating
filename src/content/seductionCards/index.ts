/**
 * Cartas da Sedução's content, in every language: 55 standard cards with two options each, the
 * five special cards, and the levels and categories. The database keeps the same ids (its
 * catalogue, in supabase/migrations/20261229120000_add_seduction_cards.sql, is generated from
 * these files, and tests/seductionCardsContent.test.ts checks the two agree).
 *
 * To add a card: its texts in cards/ (or packs/webOnly.ts, for the website only), then its row in
 * a new migration. Ids never change and are never reused; a card taken out is switched off in
 * the database, not deleted.
 *
 * Imported by the tests too, so imports here are relative, with their extension.
 */
import type { Language } from '../../i18n/languages.ts'
import couples from './cards/couples.ts'
import flirt from './cards/flirt.ts'
import provocative from './cards/provocative.ts'
import romance from './cards/romance.ts'
import specials from './cards/specials.ts'
import { CATEGORY_CONTENT, LEVEL_CONTENT } from './levels.ts'
// Replaced by packs/leftOut.ts in the Android and iOS builds (src/lib/nativeBuild.ts).
import webOnly from './packs/webOnly.ts'
import {
  cardLevel,
  type Category,
  type Classification,
  type SpecialCard,
  type StandardCard,
  type Texts,
} from './types.ts'

export * from './types.ts'
export { CATEGORY_CONTENT, LEVEL_CONTENT }

/** The standard cards every build has, by category. */
export const CARDS_BY_CATEGORY: Record<Category, StandardCard[]> = {
  romance,
  flirt,
  provocative,
  couples,
}

/** Cards for the website only. Empty in every build today, and always in native builds. */
export const WEB_ONLY_CARDS: StandardCard[] = webOnly

export const ALL_STANDARD_CARDS: StandardCard[] = [
  ...romance,
  ...flirt,
  ...provocative,
  ...couples,
  ...webOnly,
]

export const SPECIAL_CARDS: SpecialCard[] = specials

/**
 * Whether this build can show web-only cards: what the app tells the database. False in native
 * builds, whose web-only pack is empty, and, for now, everywhere.
 */
export const SHOWS_WEB_ONLY_CARDS: boolean = webOnly.length > 0

const standardById = new Map(ALL_STANDARD_CARDS.map((card) => [card.id, card]))
const specialById = new Map(SPECIAL_CARDS.map((card) => [card.id, card]))
const webOnlyIds = new Set(webOnly.map((card) => card.id))

export function findStandardCard(id: string | null | undefined): StandardCard | undefined {
  return id ? standardById.get(id) : undefined
}

export function findSpecialCard(id: string | null | undefined): SpecialCard | undefined {
  return id ? specialById.get(id) : undefined
}

/** A card's classification: web-only cards are in their own pack, whatever their levels. */
export function classifyCard(card: StandardCard): Classification {
  if (webOnlyIds.has(card.id)) return 'web_only'
  return cardLevel(card) === 3 ? 'restricted' : 'general'
}

export function inLanguage(texts: Texts, language: Language): string {
  return texts[language]
}
