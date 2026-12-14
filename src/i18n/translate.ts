import { FALLBACK_LANGUAGE, type Language } from './languages.ts'
import type { MessageKey, Messages, MessageValues, Plural } from './types.ts'

/** Each language's texts are a separate download, fetched when they're needed. */
const loaders: Record<Language, () => Promise<{ default: Messages }>> = {
  'pt-BR': () => import('./locales/pt-BR/index.ts'),
  en: () => import('./locales/en/index.ts'),
  es: () => import('./locales/es/index.ts'),
}

const loaded = new Map<Language, Messages>()
const listeners = new Set<() => void>()
let current: Language = FALLBACK_LANGUAGE
let latestRequest = 0

/** The language the app is showing. */
export function getLanguage(): Language {
  return current
}

/** Fetches a language's texts, and English's, which fill any gap. */
export async function loadLanguage(language: Language): Promise<void> {
  await Promise.all(
    [language, FALLBACK_LANGUAGE]
      .filter((needed) => !loaded.has(needed))
      .map(async (needed) => loaded.set(needed, (await loaders[needed]()).default)),
  )
}

/** Shows the app in `language`, once its texts are here. If it's asked again meanwhile, the last one wins. */
export async function setLanguage(language: Language): Promise<void> {
  const request = ++latestRequest
  await loadLanguage(language)
  if (request !== latestRequest) return

  // Screen readers and browser translators go by this. Tests run without a page.
  const page = (globalThis as { document?: { documentElement: { lang: string } } }).document
  if (page) page.documentElement.lang = language
  if (language === current) return
  current = language
  for (const listener of listeners) listener()
}

/** Calls `listener` whenever the language changes. Returns a function that stops it. */
export function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/**
 * The text called `key` in the current language, with its {placeholders} filled in. A text that's
 * missing comes from English, and if that's missing too, the key stands in, so nothing breaks.
 */
export function translate(key: MessageKey, values?: MessageValues): string {
  const message = find(loaded.get(current), key) ?? find(loaded.get(FALLBACK_LANGUAGE), key)
  if (message === undefined) {
    console.error(`Missing text: ${key}`)
    return key
  }
  const text = typeof message === 'string' ? message : choosePlural(message, values?.count)
  return fill(text, values)
}

/** Whether there's a text called `key`, for names that come from elsewhere, like an error's code. */
export function hasMessage(key: string): key is MessageKey {
  return (find(loaded.get(current), key) ?? find(loaded.get(FALLBACK_LANGUAGE), key)) !== undefined
}

/**
 * The locale for dates and numbers. When the device is set to a variety of the app's language,
 * such as "en-GB" or "es-MX", it's that, so dates look the way the player is used to. Otherwise
 * it's the app's language.
 */
export function getFormattingLocale(): string {
  const device =
    (globalThis as { navigator?: { languages?: readonly string[] } }).navigator?.languages ?? []
  const base = current.split('-')[0]
  const variety = device.find((tag) => tag.split(/[-_]/)[0]?.toLowerCase() === base)
  if (!variety) return current
  try {
    return Intl.getCanonicalLocales(variety.replace('_', '-'))[0] ?? current
  } catch {
    return current
  }
}

/** A number written the player's way, such as "1.000" in Portuguese. */
export function formatNumber(value: number): string {
  return numberFormat(getFormattingLocale()).format(value)
}

function find(messages: Messages | undefined, key: string): string | Plural | undefined {
  let node: unknown = messages
  for (const name of key.split('.')) {
    if (typeof node !== 'object' || node === null) return undefined
    node = (node as Record<string, unknown>)[name]
  }
  if (typeof node === 'string') return node
  if (typeof node === 'object' && node !== null && 'other' in node) return node as Plural
  return undefined
}

const pluralRules = new Map<Language, Intl.PluralRules>()
const numberFormats = new Map<string, Intl.NumberFormat>()

function choosePlural(plural: Plural, count: string | number | undefined): string {
  if (typeof count !== 'number') return plural.other
  if (count === 0 && plural.zero) return plural.zero
  // The plural rules put 0 with 1 in Portuguese ("0 carta"), but the app has always said
  // "0 cartas", as most Brazilians would.
  if (count === 0 && current === 'pt-BR') return plural.other
  let rules = pluralRules.get(current)
  if (!rules) pluralRules.set(current, (rules = new Intl.PluralRules(current)))
  return plural[rules.select(count)] ?? plural.other
}

function numberFormat(locale: string): Intl.NumberFormat {
  let format = numberFormats.get(locale)
  if (!format) numberFormats.set(locale, (format = new Intl.NumberFormat(locale)))
  return format
}

function fill(text: string, values: MessageValues | undefined): string {
  if (!values) return text
  return text.replace(/\{(\w+)\}/g, (placeholder, name: string) => {
    const value = values[name]
    if (value === undefined) return placeholder
    return typeof value === 'number' ? formatNumber(value) : value
  })
}
