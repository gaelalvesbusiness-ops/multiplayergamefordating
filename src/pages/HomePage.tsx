import { Lock, MessageCircleHeart, Zap, type LucideIcon } from 'lucide-react'
import { Fragment, type ReactNode } from 'react'
import { CardFan } from '@/components/CardFan'
import { CardRibbon } from '@/components/CardRibbon'
import { ButtonLink } from '@/components/ui/Button'
import { LinkCard } from '@/components/ui/LinkCard'
import { useAuth } from '@/hooks/useAuth'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useTranslation } from '@/hooks/useTranslation'
import { rich } from '@/i18n/rich'
import type { MessageKey } from '@/i18n/types'
import { avatars } from '@/lib/avatars'
import { cn } from '@/lib/cn'
import { navItems } from '@/routes/navigation'
import { paths } from '@/routes/paths'

const destinations = navItems.filter((item) => item.to !== paths.home)

/** Two faces beside the tagline: the people the game is for. */
const pair = avatars.filter((avatar) => avatar.id === 'cleo' || avatar.id === 'basil')

const highlights: { label: MessageKey; icon: LucideIcon }[] = [
  { label: 'home.highlights.privateRooms', icon: Lock },
  { label: 'home.highlights.questionsAndChallenges', icon: MessageCircleHeart },
  { label: 'home.highlights.live', icon: Zap },
]

export function HomePage() {
  useDocumentTitle()
  const { status } = useAuth()
  const { t } = useTranslation()

  return (
    <>
      {/*
        Phones and tablets: one centred column, words and buttons first, so the main button is on
        the first screen, then the cards, then the highlights. Laptops and wider: words and
        highlights on the left, the cards on the right.
      */}
      <section className="isolate grid items-center gap-8 pt-3 text-center sm:pt-8 lg:grid-cols-2 lg:gap-x-8 lg:gap-y-7 lg:py-16 lg:text-left">
        {/* Keeps the glow behind the cards from drawing over the buttons. */}
        <div className="z-10 lg:self-end">
          <p className="inline-flex items-center gap-2.5 rounded-full bg-white/10 py-1 pr-3.5 pl-1 text-sm font-semibold text-velvet-100 ring-1 ring-champagne/30 backdrop-blur-md">
            <span aria-hidden className="flex -space-x-2.5">
              {pair.map(({ id, src }) => (
                <img
                  key={id}
                  src={src}
                  alt=""
                  className="size-8 rounded-full bg-velvet-900 ring-2 ring-champagne/70"
                />
              ))}
            </span>
            {t('home.hero.tagline')}
          </p>
          <h1 className="mt-4 font-display text-[2.5rem] leading-[0.95] font-extrabold tracking-tight text-balance text-white min-[400px]:text-5xl sm:mt-5 sm:text-6xl lg:text-7xl">
            {rich(t('home.hero.title'), {
              words: (text) => <WordByWord text={text} />,
              glow: (text) => (
                <span className="block glow-arrive glow-text pe-1 font-romance font-semibold tracking-normal italic lg:inline">
                  {text}
                </span>
              ),
            })}
          </h1>
          <p
            style={{ animationDelay: '550ms' }}
            className="mx-auto mt-4 max-w-md text-base text-velvet-200 motion-safe:animate-rise sm:mt-5 sm:text-lg lg:mx-0"
          >
            {t('home.hero.intro')}
          </p>
          {/* Hidden until we know who this is, so the buttons don't swap in front of the player. */}
          <div
            style={{ animationDelay: '700ms' }}
            className={cn(
              'mt-6 grid gap-3 motion-safe:animate-rise sm:mt-7 sm:flex sm:justify-center lg:justify-start',
              status === 'loading' && 'invisible',
            )}
          >
            <Beckoning>
              {status === 'loggedIn' ? (
                <ButtonLink to={paths.play} className="w-full glint-loop">
                  {t('home.hero.goToPlay')}
                </ButtonLink>
              ) : (
                <ButtonLink to={paths.register} className="w-full glint-loop">
                  {t('home.hero.register')}
                </ButtonLink>
              )}
            </Beckoning>
            {status !== 'loggedIn' && (
              <ButtonLink to={paths.login} variant="secondary">
                {t('home.hero.logIn')}
              </ButtonLink>
            )}
          </div>
        </div>

        <CardFan className="lg:col-start-2 lg:row-span-2 lg:row-start-1" />

        <ul className="z-10 flex flex-wrap justify-center gap-2 lg:justify-start lg:self-start lg:justify-self-start">
          {highlights.map(({ label, icon: Icon }, index) => (
            <li
              key={label}
              style={{ animationDelay: `${850 + index * 110}ms` }}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1.5 text-sm text-velvet-200 ring-1 ring-white/10 motion-safe:animate-rise"
            >
              <Icon aria-hidden className="size-4 text-champagne" />
              {t(label)}
            </li>
          ))}
        </ul>
      </section>

      <CardRibbon className="mt-12 lg:mt-6" />

      <ul className="relative mx-auto mt-18 grid w-full max-w-xl gap-3 md:mt-12 md:gap-4 lg:mt-14 lg:max-w-none lg:grid-cols-3">
        {destinations.map(({ to, label, description, icon, accent }, index) => (
          <li
            key={to}
            style={{ animationDelay: `${300 + index * 90}ms` }}
            className="motion-safe:animate-rise"
          >
            <LinkCard
              to={to}
              title={t(label)}
              description={t(description)}
              icon={icon}
              accent={accent}
            />
          </li>
        ))}
      </ul>
    </>
  )
}

/** A headline's words, arriving one after another. */
function WordByWord({ text }: { text: string }) {
  return text.split(' ').map((word, index) => (
    <Fragment key={index}>
      {index > 0 && ' '}
      <span
        style={{ animationDelay: `${120 + index * 130}ms` }}
        className="inline-block motion-safe:animate-word"
      >
        {word}
      </span>
    </Fragment>
  ))
}

/** The main button, with rings that keep spreading out from it to draw the eye. */
function Beckoning({ children }: { children: ReactNode }) {
  return (
    <span className="relative grid">
      {[0, 1.3].map((delay) => (
        <span
          key={delay}
          aria-hidden
          style={{ animationDelay: `${delay}s` }}
          className="pointer-events-none absolute inset-0 rounded-full bg-flame/45 opacity-0 motion-safe:animate-ring"
        />
      ))}
      {children}
    </span>
  )
}
