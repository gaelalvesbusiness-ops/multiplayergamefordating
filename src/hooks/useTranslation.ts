import { useMemo, useSyncExternalStore } from 'react'
import type { Language } from '@/i18n/languages'
import { getLanguage, subscribe, translate } from '@/i18n/translate'
import type { MessageKey, MessageValues } from '@/i18n/types'

export interface Translation {
  language: Language
  /** The text called `key`, in the current language. */
  t: (key: MessageKey, values?: MessageValues) => string
}

/** The current language's texts. The component draws again when the language changes. */
export function useTranslation(): Translation {
  const language = useSyncExternalStore(subscribe, getLanguage)
  return useMemo(
    () => ({ language, t: (key: MessageKey, values?: MessageValues) => translate(key, values) }),
    [language],
  )
}
