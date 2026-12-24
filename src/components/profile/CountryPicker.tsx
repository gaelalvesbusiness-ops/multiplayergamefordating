import { ChevronDown, X } from 'lucide-react'
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { useKeepFocus } from '@/hooks/useKeepFocus'
import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'
import {
  countryFlag,
  countryName,
  listCountries,
  searchCountries,
  type Country,
  type CountryCode,
} from '@/lib/countries'

interface CountryPickerProps {
  value: CountryCode | null
  onChange: (code: CountryCode | null) => void
  disabled?: boolean
  hint: string
  /** What it's called. The player's own country if not given. */
  label?: string
  /** What it says with no country chosen. "None" if not given. */
  emptyText?: string
}

/**
 * A text box that lists the countries matching what's typed, in the player's language. Accents
 * and capitals don't matter, and English names and codes match too, so "brasil", "Brazil" and
 * "BR" all find Brazil. Use it inside a Card.
 */
export function CountryPicker({
  value,
  onChange,
  disabled,
  hint,
  label,
  emptyText,
}: CountryPickerProps) {
  const { language, t } = useTranslation()
  const countries = useMemo(() => listCountries(language), [language])
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const results = useMemo(() => searchCountries(countries, query), [countries, query])
  // Choosing a country can disable this while it saves. Focus comes back after.
  const inputRef = useRef<HTMLInputElement>(null)
  useKeepFocus(inputRef, !!disabled)

  const id = useId()
  const inputId = `${id}-input`
  const listId = `${id}-list`
  const hintId = `${id}-hint`
  const optionId = (code: CountryCode) => `${id}-${code}`

  const activeCountry = open ? results[active] : undefined

  // Keep the highlighted country in view as the arrow keys move through the list.
  const activeId = activeCountry && `${id}-${activeCountry.code}`
  useEffect(() => {
    if (activeId) document.getElementById(activeId)?.scrollIntoView({ block: 'nearest' })
  }, [activeId])

  function openList() {
    setQuery('')
    setActive(Math.max(0, value ? countries.findIndex(({ code }) => code === value) : 0))
    setOpen(true)
  }

  function choose(country: Country) {
    onChange(country.code)
    setOpen(false)
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!open) return openList()
      const step = event.key === 'ArrowDown' ? 1 : -1
      setActive((index) => Math.min(Math.max(index + step, 0), Math.max(results.length - 1, 0)))
    } else if (event.key === 'Enter' && open) {
      event.preventDefault()
      if (activeCountry) choose(activeCountry)
    } else if (event.key === 'Escape' && open) {
      event.preventDefault()
      setOpen(false)
    }
  }

  const name = countryName(value, language)

  return (
    <div>
      <label htmlFor={inputId} className="block font-semibold text-ink">
        {label ?? t('settings.country.label')}
      </label>
      <div className="relative mt-1.5">
        {!open && value && (
          <span aria-hidden className="absolute inset-y-0 left-4 flex items-center text-xl">
            {countryFlag(value)}
          </span>
        )}
        <input
          ref={inputRef}
          id={inputId}
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={activeCountry ? optionId(activeCountry.code) : undefined}
          aria-describedby={hintId}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          disabled={disabled}
          placeholder={
            open ? t('settings.country.search') : (emptyText ?? t('settings.country.none'))
          }
          value={open ? query : (name ?? '')}
          onClick={() => !open && openList()}
          onChange={(event) => {
            setQuery(event.target.value)
            setActive(0)
            setOpen(true)
          }}
          onKeyDown={onKeyDown}
          onBlur={() => setOpen(false)}
          className={cn(
            'h-13 w-full min-w-0 appearance-none rounded-control border-[1.5px] border-field bg-ivory pr-24 text-base text-ink transition placeholder:text-ink-muted hover:border-crimson/70 focus:border-crimson focus:bg-ivory-tint',
            'disabled:cursor-not-allowed disabled:bg-ivory-tint disabled:opacity-60',
            !open && value ? 'pl-13' : 'pl-4',
          )}
        />
        <div className="absolute inset-y-0 right-1 flex items-center">
          {value && !disabled && (
            <button
              type="button"
              aria-label={t('settings.country.clear')}
              onClick={() => {
                // This button goes once there's no country, so focus moves to the field.
                inputRef.current?.focus()
                onChange(null)
              }}
              className="grid size-11 cursor-pointer place-items-center rounded-control text-ink-muted hover:text-ink"
            >
              <X aria-hidden className="size-5" />
            </button>
          )}
          <ChevronDown aria-hidden className="mr-3 size-5 text-ink-muted" />
        </div>

        {open && (
          <ul
            id={listId}
            role="listbox"
            aria-label={label ?? t('settings.country.label')}
            className="absolute inset-x-0 top-full z-20 mt-1 max-h-72 overflow-y-auto rounded-control bg-ivory p-1 shadow-card ring-1 ring-field"
          >
            {results.map((country, index) => (
              <li
                key={country.code}
                id={optionId(country.code)}
                role="option"
                aria-selected={country.code === value}
                // Keep focus in the text box, so the list doesn't close before the click lands.
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => choose(country)}
                onMouseMove={() => setActive(index)}
                className={cn(
                  'flex min-h-11 cursor-pointer items-center gap-3 rounded-[0.6rem] px-3 py-2',
                  index === active && 'bg-crimson/10',
                  country.code === value && 'font-semibold text-crimson',
                )}
              >
                <span aria-hidden className="text-xl">
                  {countryFlag(country.code)}
                </span>
                <span className="min-w-0 flex-1 wrap-anywhere">{country.name}</span>
              </li>
            ))}
            {results.length === 0 && (
              <li role="presentation" className="px-3 py-2 text-ink-muted">
                {t('settings.country.noResults')}
              </li>
            )}
          </ul>
        )}
      </div>
      <p id={hintId} className="mt-1.5 text-sm text-ink-muted">
        {hint}
      </p>
      {/* Says how many countries match, for screen readers. */}
      <p role="status" className="sr-only">
        {open && query ? t('settings.country.results', { count: results.length }) : ''}
      </p>
    </div>
  )
}
