import { Heart } from 'lucide-react'
import { useTranslation } from '@/hooks/useTranslation'

export function LoadingScreen() {
  const { t } = useTranslation()

  return (
    <div role="status" className="flex flex-col items-center gap-3 py-24 text-lg">
      <span aria-hidden className="relative grid size-16 place-items-center">
        {/* Two soft rings that spread out from the heart, one after the other. */}
        <span className="absolute inset-2 rounded-full bg-flame/30 motion-safe:animate-ping" />
        <span className="absolute inset-2 rounded-full bg-champagne/20 motion-safe:animate-ping motion-safe:[animation-delay:500ms]" />
        <Heart className="relative size-10 fill-current text-flame drop-shadow-[0_6px_18px_rgb(255_90_110/0.6)] motion-safe:animate-heartbeat" />
      </span>
      <p>{t('common.loading')}</p>
    </div>
  )
}
