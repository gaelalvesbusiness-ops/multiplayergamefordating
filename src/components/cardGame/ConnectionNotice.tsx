import { WifiOff } from 'lucide-react'
import { useTranslation } from '@/hooks/useTranslation'

/** Warns a player that what they're seeing might be out of date. */
export function ConnectionNotice({ isConnected }: { isConnected: boolean }) {
  const { t } = useTranslation()

  return (
    // Always on the page, so screen readers notice when something appears in it.
    <div role="status">
      {!isConnected && (
        <p className="mt-4 flex items-center gap-3 rounded-control bg-white/10 px-4 py-3 ring-1 ring-white/15 backdrop-blur-md">
          <WifiOff aria-hidden className="size-5 shrink-0 text-flame" />
          {t('cardGame.connectionProblem')}
        </p>
      )}
    </div>
  )
}
