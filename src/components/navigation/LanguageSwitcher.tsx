import { ChevronDown, Globe } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useTranslation } from '@/hooks/useTranslation'
import { chooseLanguage } from '@/i18n/choice'
import { isLanguage, LANGUAGE_NAMES, LANGUAGES, type Language } from '@/i18n/languages'

const SHORT_NAMES: Record<Language, string> = { 'pt-BR': 'PT', en: 'EN', es: 'ES' }

/**
 * The language menu in the header, on every screen. It's the device's own menu, so it's easy to
 * use with a finger, a keyboard or a screen reader; it only looks like a small badge.
 */
export function LanguageSwitcher() {
  const { language, t } = useTranslation()
  const { user } = useAuth()

  return (
    // The names stay as they are, whatever language a browser translator turns the page into.
    <label
      translate="no"
      className="relative inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-white/8 px-3 text-sm font-semibold text-velvet-100 ring-1 ring-white/15 backdrop-blur-md transition hover:bg-white/14 hover:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-white"
    >
      <Globe aria-hidden className="size-4.5" />
      <span aria-hidden>{SHORT_NAMES[language]}</span>
      <ChevronDown aria-hidden className="size-3.5 opacity-70" />
      <select
        aria-label={t('nav.language')}
        value={language}
        onChange={(event) => {
          const chosen = event.target.value
          if (isLanguage(chosen)) void chooseLanguage(chosen, user?.id ?? null)
        }}
        className="absolute inset-0 cursor-pointer appearance-none opacity-0"
      >
        {LANGUAGES.map((option) => (
          <option key={option} value={option} lang={option}>
            {LANGUAGE_NAMES[option]}
          </option>
        ))}
      </select>
    </label>
  )
}
