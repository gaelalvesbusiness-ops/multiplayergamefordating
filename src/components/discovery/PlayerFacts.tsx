import { HeartHandshake, Languages, Moon, Sparkles } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'
import { countryFlag, countryName } from '@/lib/countries'
import { TALK_LANGUAGE_NAMES, type TalkLanguage } from '@/lib/talkLanguages'
import type { OtherPlayer } from '@/services/discovery'

interface PlayerFactsProps {
  player: OtherPlayer
  /** The languages they talk in, when known. */
  languages?: TalkLanguage[]
  sharesLanguage?: boolean
  /** `dark` across a picture, `light` on a Card. */
  tone: 'dark' | 'light'
  className?: string
}

/**
 * What another player has chosen to show: whether they're online, their availability, country
 * and languages. Anything they keep private is never sent, so it isn't here.
 */
export function PlayerFacts({
  player,
  languages,
  sharesLanguage,
  tone,
  className,
}: PlayerFactsProps) {
  const { t, language } = useTranslation()
  const country = player.countryCode && countryName(player.countryCode, language)

  return (
    <ul className={cn('flex flex-wrap gap-1.5', className)}>
      {player.online && (
        <Fact tone={tone}>
          <span aria-hidden className="relative flex size-2.5">
            <span className="absolute inset-0 rounded-full bg-online opacity-75 motion-safe:animate-ping" />
            <span className="relative size-2.5 rounded-full bg-online" />
          </span>
          {t('discover.player.online')}
        </Fact>
      )}
      {player.availability === 'available' && (
        <Fact tone={tone}>
          <Sparkles aria-hidden className="size-3.5" />
          {t('discover.player.available')}
        </Fact>
      )}
      {player.availability === 'busy' && (
        <Fact tone={tone}>
          <Moon aria-hidden className="size-3.5" />
          {t('discover.player.busy')}
        </Fact>
      )}
      {player.countryCode && country && (
        <Fact tone={tone}>
          <span aria-hidden>{countryFlag(player.countryCode)}</span>
          {country}
        </Fact>
      )}
      {languages && languages.length > 0 && (
        <Fact tone={tone}>
          <Languages aria-hidden className="size-3.5" />
          <span>
            {t('discover.player.talksIn', {
              languages: languages.map((code) => TALK_LANGUAGE_NAMES[code]).join(', '),
            })}
          </span>
        </Fact>
      )}
      {sharesLanguage && (
        <Fact tone={tone}>
          <HeartHandshake aria-hidden className="size-3.5" />
          {t('discover.player.sharesLanguage')}
        </Fact>
      )}
    </ul>
  )
}

function Fact({ tone, children }: { tone: 'dark' | 'light'; children: ReactNode }) {
  return (
    <li
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-sm font-semibold',
        tone === 'dark'
          ? 'bg-white/15 text-white ring-1 ring-white/20 backdrop-blur-sm'
          : 'bg-ivory-tint text-ink ring-1 ring-ivory-edge',
      )}
    >
      {children}
    </li>
  )
}
