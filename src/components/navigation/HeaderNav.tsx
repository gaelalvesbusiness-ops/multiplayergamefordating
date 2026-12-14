import { NavLink } from 'react-router'
import { useMainNavigation } from '@/hooks/useMainNavigation'
import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'
import { paths } from '@/routes/paths'
import { NewMatchesBadge } from './NewMatchesBadge'

/**
 * Header navigation for tablets and desktops. With discovery there are five screens, which only
 * fit with their names on wider screens: narrower ones show the icons, and screen readers still
 * hear the names.
 */
export function HeaderNav() {
  const { t } = useTranslation()
  const { items, newMatches, matchUpdates } = useMainNavigation()
  const compact = items.length > 4

  return (
    <nav aria-label={t('nav.label')} className="hidden sm:block">
      <ul className="flex gap-1 rounded-full bg-white/8 p-1 ring-1 ring-white/15 backdrop-blur-md">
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
                    ? 'gloss passion-gradient text-white shadow-glow'
                    : 'text-velvet-100 hover:bg-white/10 hover:text-white',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    aria-hidden
                    className={cn('size-5', isActive && 'fill-white/20 motion-safe:animate-pop')}
                  />
                  <span className={compact ? 'sr-only lg:not-sr-only' : undefined}>{t(label)}</span>
                  {to === paths.matches && (
                    <NewMatchesBadge
                      count={newMatches}
                      updates={matchUpdates}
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
