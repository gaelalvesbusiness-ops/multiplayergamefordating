import { useId } from 'react'
import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'
import { TALK_LANGUAGE_NAMES, TALK_LANGUAGES, type TalkLanguage } from '@/lib/talkLanguages'

interface TalkLanguagesFieldProps {
  value: TalkLanguage[]
  onChange: (languages: TalkLanguage[]) => void
  disabled?: boolean
  error?: string
}

/**
 * The languages a player talks in, chosen by them. These aren't worked out from the app's
 * language: someone may use the app in English and talk in Portuguese too. Use it inside a Card.
 */
export function TalkLanguagesField({ value, onChange, disabled, error }: TalkLanguagesFieldProps) {
  const { t } = useTranslation()
  const id = useId()

  function toggle(language: TalkLanguage, chosen: boolean) {
    const next = chosen ? [...value, language] : value.filter((code) => code !== language)
    // In the same order every time.
    onChange(TALK_LANGUAGES.filter((code) => next.includes(code)))
  }

  return (
    <fieldset
      disabled={disabled}
      aria-describedby={`${id}-hint${error ? ` ${id}-error` : ''}`}
      aria-invalid={error ? true : undefined}
    >
      <legend className="font-semibold text-ink">{t('discover.languages.label')}</legend>
      <p id={`${id}-hint`} className="mt-1 text-sm text-ink-muted">
        {t('discover.languages.hint')}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {TALK_LANGUAGES.map((language) => (
          <label
            key={language}
            className={cn(
              'flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full border-[1.5px] border-field py-1.5 pr-4 pl-3 font-semibold transition',
              'hover:border-crimson/70 has-checked:border-crimson has-checked:bg-crimson/6',
              'has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-crimson',
              'has-disabled:cursor-not-allowed has-disabled:opacity-60',
            )}
          >
            <input
              type="checkbox"
              checked={value.includes(language)}
              onChange={(event) => toggle(language, event.target.checked)}
              className="size-5 shrink-0 cursor-pointer accent-crimson"
            />
            <span lang={language}>{TALK_LANGUAGE_NAMES[language]}</span>
          </label>
        ))}
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-2 text-sm font-semibold text-heart">
          {error}
        </p>
      )}
    </fieldset>
  )
}
