import { cardCategories } from '@/components/cardGame/cardCategories'
import { portraitCaption, portraitFrame, portraitShape } from '@/components/profile/portraitStyles'
import { useTranslation } from '@/hooks/useTranslation'
import { findAvatar } from '@/lib/avatars'
import { cn } from '@/lib/cn'

/** Two players' profile cards, one either side of the card between them. */
const players = [
  { id: 'cleo', name: 'Cleo', className: 'left-[3%] -rotate-6 sm:left-[6%]', side: 'left' },
  { id: 'basil', name: 'Basil', className: 'right-[3%] rotate-6 sm:right-[6%]', side: 'right' },
] as const

/**
 * The home page's picture: two players' cards, and a question from the deck between them. It stays
 * still. Decorative: the words beside it say the same.
 */
export function HomeScene({ className }: { className?: string }) {
  const { t } = useTranslation()
  const { label, icon: Icon, chip } = cardCategories.question

  return (
    <div
      aria-hidden
      className={cn(
        'relative mx-auto h-72 w-full max-w-sm sm:h-80 sm:max-w-md lg:h-[30rem] lg:max-w-none short:h-52',
        className,
      )}
    >
      {/* A soft warm light behind the cards. */}
      <div className="absolute top-1/2 left-1/2 size-72 -translate-1/2 rounded-full bg-radial from-scarlet/30 to-transparent to-70% sm:size-96 lg:size-[34rem]" />

      {players.map(({ id, name, className: place, side }) => {
        const avatar = findAvatar(id)
        return (
          // Placed by its wrapper: the frame is `relative`, for its caption.
          <div
            key={id}
            className={cn(
              'absolute top-4 w-[36%] sm:top-6 lg:top-10 lg:w-[38%] short:w-[28%]',
              place,
            )}
          >
            <figure className={portraitFrame}>
              {avatar && <img src={avatar.src} alt="" className={cn(portraitShape, 'block')} />}
              <figcaption className={cn(portraitCaption, side === 'right' && 'text-right')}>
                <span className="block text-lg sm:text-xl lg:text-2xl">{name}</span>
                <span
                  className={cn(
                    'mt-1 flex items-center gap-1.5 font-sans text-xs font-semibold text-velvet-100 lg:text-sm short:hidden',
                    side === 'right' && 'justify-end',
                  )}
                >
                  <span className="size-2 rounded-full bg-online" />
                  {t('home.fan.wantsToPlay')}
                </span>
              </figcaption>
            </figure>
          </div>
        )
      })}

      {/* The card between them, face up and in front. */}
      <div className="absolute bottom-0 left-1/2 w-[38%] -translate-x-1/2 rounded-card gold-frame p-px shadow-glow-lg lg:w-[36%] short:w-[30%]">
        <div className="flex aspect-5/7 flex-col gap-2 rounded-[calc(var(--radius-card)-1px)] bg-ivory p-3 text-diamond lg:gap-3 lg:p-4">
          <span
            className={cn(
              'inline-flex items-center gap-1 self-start rounded-full px-2 py-1 text-[0.625rem] leading-none font-semibold tracking-[0.08em] text-white uppercase lg:text-xs',
              chip,
            )}
          >
            <Icon className="size-3 lg:size-3.5" />
            {t(label)}
          </span>
          <span className="my-auto font-display text-sm leading-snug font-medium text-balance text-ink sm:text-base lg:text-xl">
            {t('home.ribbon.cards.hiddenTalent')}
          </span>
        </div>
      </div>
    </div>
  )
}
