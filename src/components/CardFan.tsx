import { Heart, MessageCircleHeart, Sparkle, Zap, type LucideIcon } from 'lucide-react'
import { useRef, type CSSProperties, type ReactNode } from 'react'
import { usePointerLook } from '@/hooks/usePointerLook'
import { useTranslation } from '@/hooks/useTranslation'
import type { MessageKey } from '@/i18n/types'
import { findAvatar } from '@/lib/avatars'
import { cn } from '@/lib/cn'

/** Two players' profile cards, one either side of the ace. Their names sit away from it. */
const players = [
  { id: 'cleo', name: 'Cleo', position: 'left-[26%]', angle: -10, side: 'left', floatDelay: 0 },
  { id: 'basil', name: 'Basil', position: 'left-[74%]', angle: 10, side: 'right', floatDelay: 1.4 },
] as const

/** What a turn can bring, floating above the cards. */
const chips: { label: MessageKey; icon: LucideIcon; className: string; floatDelay: number }[] = [
  {
    label: 'home.fan.question',
    icon: MessageCircleHeart,
    className: 'top-1 left-0',
    floatDelay: 0.6,
  },
  { label: 'home.fan.challenge', icon: Zap, className: 'top-7 right-0 lg:top-12', floatDelay: 2.2 },
]

/** Gold sparkles around the cards: where, how big, and when each one twinkles. */
const sparkles = [
  { className: 'top-[44%] left-[2%] size-4 lg:size-6', delay: 0 },
  { className: 'top-[40%] right-[3%] size-3 lg:size-5', delay: 1.2 },
  { className: 'bottom-2 left-[14%] size-3 lg:size-4', delay: 2 },
  { className: 'right-[16%] bottom-0 size-4 lg:size-5', delay: 0.7 },
]

/** Little hearts that keep floating up from the ace, like a spark between the two players. */
const risingHearts = [
  { x: '-1.6rem', turn: '-18deg', delay: 0, className: 'size-4 text-flame lg:size-6' },
  { x: '1.3rem', turn: '16deg', delay: 1.2, className: 'size-3 text-blush lg:size-5' },
  { x: '-0.3rem', turn: '-6deg', delay: 2.4, className: 'size-3.5 text-champagne lg:size-5' },
]

/**
 * Decorative scene for the home page: two players' cards, and the ace of hearts between them. With
 * a mouse, the cards lean towards it, and the chips and sparkles drift as if nearer and further off.
 */
export function CardFan({ className }: { className?: string }) {
  const scene = useRef<HTMLDivElement>(null)
  usePointerLook(scene)
  const { t } = useTranslation()

  return (
    <div
      ref={scene}
      aria-hidden
      className={cn(
        'relative mx-auto h-68 w-full max-w-sm perspective-[70rem] sm:h-80 sm:max-w-md lg:h-[28rem] lg:max-w-none short:h-44',
        className,
      )}
    >
      <div className="absolute inset-0 look-far">
        <div className="absolute top-1/2 left-1/2 size-72 -translate-1/2 rounded-full bg-radial from-flame/55 via-crimson/20 to-transparent to-70% sm:size-96 lg:size-[36rem]" />
      </div>

      <div className="absolute inset-0 look-tilt">
        {players.map((player, index) => (
          <Slot
            key={player.id}
            position={player.position}
            angle={player.angle}
            dealDelay={index * 120}
            className="bottom-7 w-30 sm:bottom-9 sm:w-38 lg:bottom-12 lg:w-56 short:w-24"
          >
            <ProfileCard {...player} />
          </Slot>
        ))}
        <Slot
          position="left-1/2"
          angle={0}
          dealDelay={players.length * 120}
          className="bottom-1 w-22 sm:w-28 lg:bottom-2 lg:w-40 short:w-16"
        >
          <AceOfHearts />
        </Slot>

        {/* From the top edge of the ace: its bottom offset plus its height, 7/5 of its width. */}
        {risingHearts.map(({ x, turn, delay, className }) => (
          <Heart
            key={delay}
            style={
              {
                '--rise-x': x,
                '--rise-turn': turn,
                animationDelay: `${delay}s`,
              } as CSSProperties
            }
            className={cn(
              'absolute bottom-[7.95rem] left-1/2 hidden fill-current stroke-0 drop-shadow-[0_0_6px_currentColor] motion-safe:block motion-safe:animate-love-rise sm:bottom-[10.05rem] lg:bottom-[14.5rem] short:bottom-[5.85rem]',
              className,
            )}
          />
        ))}
      </div>

      <div className="absolute inset-0 look-far">
        {sparkles.map(({ className, delay }) => (
          <Sparkle
            key={className}
            style={{ animationDelay: `-${delay}s` }}
            className={cn(
              'absolute fill-current stroke-0 text-champagne drop-shadow-[0_0_8px_rgb(255_211_138/0.9)] motion-safe:animate-twinkle',
              className,
            )}
          />
        ))}
      </div>

      <div className="absolute inset-0 look-near">
        {chips.map(({ label, icon: Icon, className, floatDelay }) => (
          <span
            key={label}
            style={{ animationDelay: `-${floatDelay}s` }}
            className={cn(
              'absolute inline-flex items-center gap-1.5 rounded-full bg-white/15 py-1.5 pr-3 pl-2 font-display text-sm font-bold text-white shadow-card ring-1 ring-white/35 backdrop-blur-md motion-safe:animate-float lg:text-base short:hidden',
              className,
            )}
          >
            <span className="grid size-6 place-items-center rounded-full passion-gradient lg:size-7">
              <Icon className="size-3.5 lg:size-4" />
            </span>
            {t(label)}
          </span>
        ))}
      </div>
    </div>
  )
}

function Slot({
  position,
  angle,
  dealDelay,
  className,
  children,
}: {
  position: string
  angle: number
  dealDelay: number
  className: string
  children: ReactNode
}) {
  const style: CSSProperties = { rotate: `${angle}deg`, animationDelay: `${dealDelay}ms` }

  return (
    <div
      style={style}
      className={cn(
        'absolute origin-[50%_130%] -translate-x-1/2 motion-safe:animate-deal',
        position,
        className,
      )}
    >
      {children}
    </div>
  )
}

/** A player's card, like a dating profile: their avatar, name, and that they want to play. */
function ProfileCard({ id, name, side, floatDelay }: (typeof players)[number]) {
  const { t } = useTranslation()
  const avatar = findAvatar(id)

  return (
    <div
      style={{ animationDelay: `-${floatDelay}s` }}
      className="shine-pass relative rounded-card bg-linear-to-br from-champagne via-flame to-crimson p-[3px] shadow-glow-lg motion-safe:animate-float"
    >
      {avatar && (
        <img
          src={avatar.src}
          alt=""
          className="block aspect-4/5 w-full rounded-[calc(var(--radius-card)-3px)] object-cover"
        />
      )}
      <div
        className={cn(
          'absolute inset-x-[3px] bottom-[3px] rounded-b-[calc(var(--radius-card)-3px)] bg-linear-to-t from-velvet-950/90 via-velvet-950/50 to-transparent px-3 pt-8 pb-2.5 lg:px-4 lg:pb-4',
          side === 'right' && 'text-right',
        )}
      >
        <p className="font-display text-lg leading-none font-extrabold text-white sm:text-2xl lg:text-3xl">
          {name}
        </p>
        <p
          className={cn(
            'mt-1 flex items-center gap-1.5 text-xs font-semibold text-velvet-100 lg:text-sm short:hidden',
            side === 'right' && 'justify-end',
          )}
        >
          <span className="size-2 rounded-full bg-online shadow-[0_0_6px_rgb(52_211_153/0.9)]" />
          {t('home.fan.wantsToPlay')}
        </p>
      </div>
    </div>
  )
}

function AceOfHearts() {
  const corner = (
    <>
      <span className="font-display text-lg leading-none font-extrabold sm:text-xl lg:text-3xl">
        A
      </span>
      <Heart className="size-3 fill-current lg:size-5" />
    </>
  )

  return (
    <div
      style={{ animationDelay: '-0.6s' }}
      className="shine-pass gloss relative aspect-5/7 rounded-card bg-ivory text-crimson shadow-glow-lg ring-2 ring-champagne motion-safe:animate-float"
    >
      <div className="absolute top-2 left-2 flex flex-col items-center gap-0.5 lg:top-3 lg:left-3">
        {corner}
      </div>
      <div className="absolute inset-0 m-auto grid size-1/2 place-items-center">
        <Heart className="size-full fill-current drop-shadow-[0_8px_16px_rgb(224_0_74/0.5)] motion-safe:animate-heartbeat" />
      </div>
      <div className="absolute right-2 bottom-2 flex rotate-180 flex-col items-center gap-0.5 lg:right-3 lg:bottom-3">
        {corner}
      </div>
    </div>
  )
}
