import { Lock, MessageCircle, Zap, type LucideIcon } from 'lucide-react'
import { DeckSamples } from '@/components/DeckSamples'
import { HomeScene } from '@/components/HomeScene'
import { ButtonLink } from '@/components/ui/Button'
import { LinkCard } from '@/components/ui/LinkCard'
import { useAuth } from '@/hooks/useAuth'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useTranslation } from '@/hooks/useTranslation'
import { rich } from '@/i18n/rich'
import type { MessageKey } from '@/i18n/types'
import { cn } from '@/lib/cn'
import { navItems } from '@/routes/navigation'
import { paths } from '@/routes/paths'

const destinations = navItems.filter((item) => item.to !== paths.home)

const highlights: { label: MessageKey; icon: LucideIcon }[] = [
  { label: 'home.highlights.privateRooms', icon: Lock },
  { label: 'home.highlights.questionsAndChallenges', icon: MessageCircle },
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
      <section className="isolate grid items-center gap-8 pt-4 text-center sm:pt-8 lg:grid-cols-2 lg:gap-x-10 lg:gap-y-8 lg:py-14 lg:text-left">
        <div className="z-10 lg:self-end">
          <p className="inline-flex items-center gap-3 text-sm font-semibold tracking-[0.14em] text-champagne uppercase min-[25rem]:tracking-[0.2em]">
            <span
              aria-hidden
              className="hidden h-px w-8 shrink-0 bg-champagne/70 min-[25rem]:block"
            />
            {t('home.hero.tagline')}
          </p>
          <h1 className="mt-5 font-display text-[2.6rem] leading-[1.02] font-semibold tracking-tight text-balance text-white min-[400px]:text-5xl sm:text-6xl lg:text-7xl">
            {rich(t('home.hero.title'), {
              accent: (text) => (
                <span className="block font-romance font-normal text-champagne italic lg:inline">
                  {text}
                </span>
              ),
            })}
          </h1>
          <p className="mx-auto mt-5 max-w-md text-base text-velvet-200 sm:text-lg lg:mx-0">
            {t('home.hero.intro')}
          </p>
          {/* Hidden until we know who this is, so the buttons don't swap in front of the player. */}
          <div
            className={cn(
              'mt-7 grid gap-3 sm:flex sm:justify-center lg:justify-start',
              status === 'loading' && 'invisible',
            )}
          >
            {status === 'loggedIn' ? (
              <ButtonLink to={paths.play}>{t('home.hero.goToPlay')}</ButtonLink>
            ) : (
              <>
                <ButtonLink to={paths.register}>{t('home.hero.register')}</ButtonLink>
                <ButtonLink to={paths.login} variant="secondary">
                  {t('home.hero.logIn')}
                </ButtonLink>
              </>
            )}
          </div>
        </div>

        <HomeScene className="lg:col-start-2 lg:row-span-2 lg:row-start-1" />

        <ul className="z-10 flex flex-wrap justify-center gap-2 lg:justify-start lg:self-start lg:justify-self-start">
          {highlights.map(({ label, icon: Icon }) => (
            <li
              key={label}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1.5 text-sm text-velvet-200 ring-1 ring-white/10"
            >
              <Icon aria-hidden className="size-4 text-champagne" />
              {t(label)}
            </li>
          ))}
        </ul>
      </section>

      <DeckSamples className="mt-14 lg:mt-8" />

      <ul className="relative mx-auto mt-14 grid w-full max-w-xl gap-3 md:gap-4 lg:max-w-none lg:grid-cols-3">
        {destinations.map(({ to, label, description, icon, accent }) => (
          <li key={to}>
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
