import { useTranslation } from '@/hooks/useTranslation'

/** While a screen loads: a thin ring that turns, and the word for it. */
export function LoadingScreen() {
  const { t } = useTranslation()

  return (
    <div role="status" className="flex flex-col items-center gap-4 py-24 text-velvet-200">
      <span
        aria-hidden
        className="size-9 rounded-full border-2 border-velvet-200/20 border-t-champagne motion-safe:animate-spin"
      />
      <p className="text-sm font-semibold tracking-[0.18em] uppercase">{t('common.loading')}</p>
    </div>
  )
}
