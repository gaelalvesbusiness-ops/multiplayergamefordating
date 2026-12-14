import type { Language } from '../i18n/languages.ts'

/**
 * Languages players can say they talk in, as ISO 639-1 codes. These aren't the app's languages:
 * someone may use the app in English and talk in Portuguese and Spanish too. The database also
 * accepts 'ja', 'fr', 'de' and 'it', so adding one here needs no migration.
 */
export const TALK_LANGUAGES = ['pt', 'en', 'es'] as const

export type TalkLanguage = (typeof TALK_LANGUAGES)[number]

/** Each language's name in that language, so players can find their own. */
export const TALK_LANGUAGE_NAMES: Record<TalkLanguage, string> = {
  pt: 'Português',
  en: 'English',
  es: 'Español',
}

export function isTalkLanguage(value: unknown): value is TalkLanguage {
  return (TALK_LANGUAGES as readonly unknown[]).includes(value)
}

/** The language someone using the app in `language` most likely talks in. Only a suggestion. */
export function talkLanguageFor(language: Language): TalkLanguage {
  return language === 'pt-BR' ? 'pt' : language
}
