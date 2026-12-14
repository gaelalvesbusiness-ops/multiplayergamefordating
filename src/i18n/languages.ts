/** The languages the app is fully translated into. The database has the same list. */
export const LANGUAGES = ['pt-BR', 'en', 'es'] as const

export type Language = (typeof LANGUAGES)[number]

/** Used when the device's languages aren't ones the app has, and for any text that's missing. */
export const FALLBACK_LANGUAGE: Language = 'en'

/**
 * Languages planned but not translated yet. Card translations already allow their codes. Until
 * one moves to LANGUAGES, with every text translated, a device set to it gets English.
 */
export const PLANNED_LANGUAGES = ['ja', 'fr', 'de', 'it'] as const

/** Each language's name in that language, so players can find their own. */
export const LANGUAGE_NAMES: Record<Language, string> = {
  'pt-BR': 'Português (Brasil)',
  en: 'English',
  es: 'Español',
}

export function isLanguage(value: unknown): value is Language {
  return (LANGUAGES as readonly unknown[]).includes(value)
}

/**
 * The first of the device's languages that the app has, in the order the player put them. A
 * language matches exactly first, then by its main part, so "es-MX" gets Spanish and "pt-PT"
 * gets Brazilian Portuguese. Anything else gets English.
 */
export function matchLanguage(preferred: readonly string[]): Language {
  for (const tag of preferred) {
    const exact = LANGUAGES.find((language) => language.toLowerCase() === tag.toLowerCase())
    if (exact) return exact
    const base = (tag.split(/[-_]/)[0] ?? '').toLowerCase()
    const related = LANGUAGES.find((language) => language.split('-')[0] === base)
    if (related) return related
  }
  return FALLBACK_LANGUAGE
}
