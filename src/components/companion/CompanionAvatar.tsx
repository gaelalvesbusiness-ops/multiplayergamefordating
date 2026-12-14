import { BotMessageSquare } from 'lucide-react'
import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'

/**
 * The AI companion's picture: an icon, never a face, in the app's gold-to-red frame, with an
 * "AI" tag, so it can't be mistaken for a player.
 */
export function CompanionAvatar({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const { t } = useTranslation()

  return (
    <span
      role="img"
      aria-label={t('companion.avatar')}
      className={cn(
        'relative inline-grid shrink-0 rounded-2xl bg-linear-to-br from-champagne via-flame to-crimson p-[3px] shadow-glow',
        size === 'sm' && 'size-10 rounded-xl p-[2px]',
        size === 'md' && 'size-14',
        size === 'lg' && 'size-20',
      )}
    >
      <span
        className={cn(
          'grid place-items-center rounded-[calc(var(--radius-2xl)-3px)] bg-velvet-900 text-champagne',
          size === 'sm' && 'rounded-[calc(var(--radius-xl)-2px)]',
        )}
      >
        <BotMessageSquare
          aria-hidden
          className={cn(size === 'sm' ? 'size-5' : size === 'md' ? 'size-7' : 'size-10')}
        />
      </span>
      <span
        aria-hidden
        className={cn(
          'absolute -right-1.5 -bottom-1.5 rounded-full bg-ivory px-1.5 font-display font-extrabold text-crimson shadow-card ring-1 ring-crimson/20',
          size === 'sm' ? 'text-[0.6rem] leading-4' : 'text-xs leading-5',
        )}
      >
        {t('companion.aiBadge')}
      </span>
    </span>
  )
}
