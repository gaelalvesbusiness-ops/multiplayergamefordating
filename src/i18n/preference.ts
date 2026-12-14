import { isLanguage, matchLanguage, type Language } from './languages.ts'

/**
 * The language a player picked on this device, if any, and whether their profile has it yet. A
 * choice made while logged out, or that couldn't be saved, waits here until it can be.
 */
export interface LanguageChoice {
  /** Null means "follow the device". */
  language: Language | null
  saved: boolean
}

const STORAGE_KEY = 'language-choice'

const listeners = new Set<() => void>()

export function readChoice(): LanguageChoice {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
    if (typeof stored === 'object' && stored !== null) {
      const { language, saved } = stored as Record<string, unknown>
      if ((language === null || isLanguage(language)) && typeof saved === 'boolean') {
        return { language, saved }
      }
    }
  } catch {
    // Storage that can't be read counts as no choice.
  }
  return fallback ?? { language: null, saved: true }
}

export function storeChoice(choice: LanguageChoice): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(choice))
  } catch {
    // Private browsing can refuse storage. Then the choice lasts only until the page closes.
    fallback = choice
  }
  for (const listener of listeners) listener()
}

let fallback: LanguageChoice | null = null

/** Calls `listener` whenever the choice changes. Returns a function that stops it. */
export function subscribeToChoice(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** The device's language, if the app has it, or else English. */
export function deviceLanguage(): Language {
  if (typeof navigator === 'undefined') return matchLanguage([])
  return matchLanguage(navigator.languages.length > 0 ? navigator.languages : [navigator.language])
}

/** A language picked on this device beats the device's own. */
export function startingLanguage(): Language {
  return readChoice().language ?? deviceLanguage()
}
