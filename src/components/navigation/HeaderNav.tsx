import { NavLink } from 'react-router'
import { useMainNavigation } from '@/hooks/useMainNavigation'
import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'
import { paths } from '@/routes/paths'
import { NewMatchesBadge } from './NewMatchesBadge'

/**
 * Header navigation for tablets and desktops. The names only fit beside the logo and the language
 * menu on wider screens: from tablets for four screens, and from laptops for the five there are
 * with discovery. Narrower ones show the icons, and screen readers still hear the names.
 */
export function HeaderNav() {
  const { t } = useTranslation()
  const { items, newMatches, matchUpdates, playUpdates } = useMainNavigation()
  const compact = items.length > 4

  return (
    <nav aria-label={t('nav.label')} className="hidden sm:block">
      <ul className="flex gap-1 rounded-full bg-velvet-950/35 p-1 ring-1 ring-white/12 backdrop-blur-md">
        {items.map(({ to, label, icon: Icon }) => (
          <li key={to}>
            <NavLink
              to={to}
              end
              className={({ isActive }) =>
                cn(
                  'relative flex min-h-11 items-center gap-2 rounded-full px-3 font-semibold transition duration-300',
                  compact ? 'lg:px-4' : 'md:px-4',
                  isActive
                    ? 'bg-ivory text-wine shadow-card'
                    : 'text-velvet-100 hover:bg-white/10 hover:text-white',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon aria-hidden className={cn('size-5', isActive && 'text-crimson')} />
                  <span className={compact ? 'sr-only lg:not-sr-only' : 'sr-only md:not-sr-only'}>
                    {t(label)}
                  </span>
                  {to === paths.matches && (
                    <NewMatchesBadge
                      count={newMatches}
                      updates={matchUpdates}
                      className={compact ? 'absolute -top-1 -right-1 lg:static' : undefined}
                    />
                  )}
                  {to === paths.play && (
                    <NewMatchesBadge
                      count={0}
                      updates={playUpdates}
                      label={t('nav.playUpdates', { count: playUpdates })}
                      className={compact ? 'absolute -top-1 -right-1 lg:static' : undefined}
                    />
                  )}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
