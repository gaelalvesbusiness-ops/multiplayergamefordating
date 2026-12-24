import { Flag, X } from 'lucide-react'
import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useOnLeave } from '@/hooks/useOnLeave'
import { useTranslation } from '@/hooks/useTranslation'

/**
 * A view-once photo, on its own above everything, the one time it can be seen. The picture is a
 * data: URL held only in this screen's memory: there's no link to it, nothing to save, no menu
 * to copy it, and it can't be dragged out. Closing it, pressing Escape, or leaving the tab or the
 * app (the Android and iOS apps going into the background too) closes it for good. None of this can stop a screenshot, and the screen says so.
 */
export function PhotoViewer({
  image,
  username,
  onClose,
  onReport,
}: {
  image: string
  username: string
  onClose: () => void
  onReport: () => void
}) {
  const { t } = useTranslation()
  const titleId = useId()
  const closeRef = useRef<HTMLButtonElement>(null)

  useOnLeave(onClose)

  useEffect(() => {
    closeRef.current?.focus()
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', escape)
    // The page behind doesn't scroll while the photo is open.
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', escape)
      document.body.style.overflow = overflow
    }
  }, [onClose])

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-50 grid grid-rows-[auto_1fr_auto] gap-3 bg-black p-4 text-white select-none sm:p-6"
      onContextMenu={(event) => event.preventDefault()}
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id={titleId} className="min-w-0 font-display text-xl font-semibold wrap-anywhere">
          {t('photos.viewer.title', { username })}
        </h2>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="grid size-12 shrink-0 cursor-pointer place-items-center rounded-full bg-white/15 ring-1 ring-white/40 hover:bg-white/25"
        >
          <X aria-hidden className="size-6" />
          <span className="sr-only">{t('photos.viewer.close')}</span>
        </button>
      </div>
      <div className="grid min-h-0 place-items-center">
        <img
          src={image}
          alt={t('photos.viewer.alt', { username })}
          draggable={false}
          onDragStart={(event) => event.preventDefault()}
          className="pointer-events-none max-h-full max-w-full rounded-card object-contain [-webkit-touch-callout:none]"
        />
      </div>
      <div className="mx-auto grid w-full max-w-xl gap-3 text-center">
        <p className="font-semibold">{t('photos.viewer.once')}</p>
        <p className="text-sm text-white/75">{t('photos.viewer.screenshots')}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 cursor-pointer rounded-full bg-white px-6 font-semibold text-wine hover:bg-ivory"
          >
            {t('photos.viewer.close')}
          </button>
          <button
            type="button"
            onClick={onReport}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-5 font-semibold text-white ring-1 ring-white/50 hover:bg-white/10"
          >
            <Flag aria-hidden className="size-4.5" />
            {t('photos.viewer.report')}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
