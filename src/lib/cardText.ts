import { FALLBACK_LANGUAGE, type Language } from '../i18n/languages.ts'

/** What cardText() needs from a card. */
interface TranslatedCard {
  /** In Brazilian Portuguese, the language the cards were written in. */
  text: string
  /** The same text in other languages, by language code. */
  translations?: Partial<Record<string, string>>
}

/**
 * The card's text in `language`. Without that, it's in English, and without that, in Portuguese.
 * Both players see the same card, each in their own language.
 */
export function cardText(card: TranslatedCard, language: Language): string {
  if (language === 'pt-BR') return card.text
  return card.translations?.[language] ?? card.translations?.[FALLBACK_LANGUAGE] ?? card.text
}
