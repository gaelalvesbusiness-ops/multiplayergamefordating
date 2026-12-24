import { useState } from 'react'
import type { Language } from '@/i18n/languages'
import { pageIsTranslated } from '@/lib/translators'

/**
 * A number that changes when the app's language changes while a browser translator is at work:
 * a key for everything on screen, so all of it is drawn afresh in the new language.
 *
 * A translator puts its own copy in place of each piece of the page's text. When the language
 * changes, React writes the new text into its own pieces, which are no longer on the page, so the
 * translator's copies of the old text stay. Drawing everything afresh replaces them. Without a
 * translator, nothing is redrawn: every text already changes in place.
 */
export function useRedrawWhenTranslated(language: Language): number {
  const [drawn, setDrawn] = useState({ language, redraws: 0 })
  if (drawn.language !== language) {
    setDrawn({ language, redraws: drawn.redraws + (pageIsTranslated() ? 1 : 0) })
  }
  return drawn.redraws
}
