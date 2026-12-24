import { Check, ChevronDown, Globe } from 'lucide-react'
import { useEffect, useId, useRef, useState, type FocusEvent, type KeyboardEvent } from 'react'
import { useLocation } from 'react-router'
import { useAuth } from '@/hooks/useAuth'
import { useTranslation } from '@/hooks/useTranslation'
import { chooseLanguage } from '@/i18n/choice'
import { LANGUAGE_NAMES, LANGUAGES, type Language } from '@/i18n/languages'
import { cn } from '@/lib/cn'

const SHORT_NAMES: Record<Language, string> = { 'pt-BR': 'PT', en: 'EN', es: 'ES' }

/**
 * The language menu in the header, on every screen: a small badge that opens the three languages,
 * each named in itself. It works with a finger, the arrow keys and a screen reader, which hears a
 * menu with the language in use checked.
 */
export function LanguageSwitcher() {
  const { language, t } = useTranslation()
  const { user } = useAuth()
  const { pathname } = useLocation()
  // The page it was opened on. Going to another page, such as with the phone's Back button,
  // closes it, and it stays closed on coming back.
  const [openOn, setOpenOn] = useState<string | null>(null)
  if (openOn !== null && openOn !== pathname) setOpenOn(null)
  const open = openOn === pathname

  const menuId = `${useId()}-menu`
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([])

  // Opening starts on the language in use, so the arrow keys move on from there.
  useEffect(() => {
    if (open) itemRefs.current[LANGUAGES.indexOf(language)]?.focus()
  }, [open, language])

  // A tap or click anywhere else closes it.
  useEffect(() => {
    if (!open) return
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpenOn(null)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  function closeToButton() {
    setOpenOn(null)
    buttonRef.current?.focus()
  }

  function choose(chosen: Language) {
    closeToButton()
    if (chosen !== language) void chooseLanguage(chosen, user?.id ?? null)
  }

  function onMenuKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const last = LANGUAGES.length - 1
    const index = itemRefs.current.indexOf(document.activeElement as HTMLButtonElement)
    let next: number
    switch (event.key) {
      case 'ArrowDown':
        next = index >= last ? 0 : index + 1
        break
      case 'ArrowUp':
        next = index <= 0 ? last : index - 1
        break
      case 'Home':
        next = 0
        break
      case 'End':
        next = last
        break
      case 'Escape':
        event.preventDefault()
        closeToButton()
        return
      case 'Tab':
        setOpenOn(null)
        return
      default:
        return
    }
    event.preventDefault()
    itemRefs.current[next]?.focus()
  }

  // Focus leaving for somewhere else on the page closes it. Safari doesn't focus a button when
  // it's clicked, so there's nothing to go on there, and the tap above does it instead.
  function onBlur(event: FocusEvent<HTMLDivElement>) {
    const to = event.relatedTarget
    if (open && to && !event.currentTarget.contains(to)) setOpenOn(null)
  }

  return (
    // The names stay as they are, whatever language a browser translator turns the page into.
    <div ref={rootRef} translate="no" onBlur={onBlur} className="relative shrink-0">
      <button
        ref={buttonRef}
        type="button"
        // Starting with the letters it shows, so someone using voice control can say them.
        aria-label={`${SHORT_NAMES[language]}, ${t('nav.language')}: ${LANGUAGE_NAMES[language]}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpenOn(open ? null : pathname)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault()
            setOpenOn(pathname)
          }
        }}
        className={cn(
          'inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full px-3 text-sm font-semibold ring-1 backdrop-blur-md transition hover:bg-white/14 hover:text-white',
          open
            ? 'bg-white/14 text-white ring-white/30'
            : 'bg-white/8 text-velvet-100 ring-white/15',
        )}
      >
        <Globe aria-hidden className="size-4.5" />
        <span aria-hidden>{SHORT_NAMES[language]}</span>
        <ChevronDown
          aria-hidden
          className={cn('size-3.5 opacity-70 transition-transform', open && 'rotate-180')}
        />
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label={t('nav.language')}
          onKeyDown={onMenuKeyDown}
          className="absolute top-full right-0 z-40 mt-2 flex w-max min-w-56 origin-top-right flex-col gap-1 rounded-card bg-velvet-900/95 p-1.5 shadow-card ring-1 ring-white/15 backdrop-blur-xl motion-safe:animate-menu-in"
        >
          <p
            aria-hidden
            className="px-3 pt-1.5 pb-1 text-xs font-semibold tracking-widest text-velvet-200/80 uppercase"
          >
            {t('nav.language')}
          </p>
          {LANGUAGES.map((option, index) => {
            const checked = option === language
            return (
              <button
                key={option}
                ref={(item) => {
                  itemRefs.current[index] = item
                }}
                type="button"
                role="menuitemradio"
                aria-checked={checked}
                lang={option}
                tabIndex={-1}
                onClick={() => choose(option)}
                className={cn(
                  'relative flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-control py-1.5 pr-3 pl-1.5 text-left font-semibold transition',
                  checked
                    ? 'bg-ivory text-wine shadow-card'
                    : 'text-velvet-100 hover:bg-white/10 hover:text-white',
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    'grid size-8 shrink-0 place-items-center rounded-full text-xs font-bold tracking-wide',
                    checked ? 'bg-wine/10 text-wine' : 'bg-white/8 ring-1 ring-white/15',
                  )}
                >
                  {SHORT_NAMES[option]}
                </span>
                <span className="flex-1">{LANGUAGE_NAMES[option]}</span>
                <Check aria-hidden className={cn('size-4.5', !checked && 'invisible')} />
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
