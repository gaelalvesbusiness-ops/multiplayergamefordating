import { NavLink } from 'react-router'
import { useMainNavigation } from '@/hooks/useMainNavigation'
import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'
import { paths } from '@/routes/paths'
import { NewMatchesBadge } from './NewMatchesBadge'

/** Bottom navigation for phones: a floating bar, with the current screen in ivory. */
export function TabBar() {
  const { t } = useTranslation()
  const { items, newMatches, matchUpdates, playUpdates } = useMainNavigation()

  return (
    <nav
      aria-label={t('nav.label')}
      // The bar floats, so the gap around it lets taps through to the page.
      className="pointer-events-none fixed inset-x-0 bottom-0 z-20 pr-[calc(0.75rem+env(safe-area-inset-right))] pb-[calc(0.75rem+env(safe-area-inset-bottom))] pl-[calc(0.75rem+env(safe-area-inset-left))] sm:hidden keyboard-open:hidden"
    >
      <ul className="pointer-events-auto mx-auto flex max-w-lg gap-1 rounded-full bg-velvet-950/92 p-1.5 shadow-card ring-1 ring-champagne/15 backdrop-blur-xl">
        {items.map(({ to, label, icon: Icon }) => (
          <li key={to} className="flex-1">
            <NavLink
              to={to}
              end
              className={({ isActive }) =>
                cn(
                  'flex h-14 flex-col items-center justify-center gap-0.5 rounded-full transition duration-300',
                  isActive
                    ? 'bg-ivory text-wine shadow-card'
                    : 'text-velvet-200 hover:bg-white/10 hover:text-white',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span className="relative">
                    <Icon aria-hidden className={cn('size-5.5', isActive && 'text-crimson')} />
                    {to === paths.matches && (
                      <NewMatchesBadge
                        count={newMatches}
                        updates={matchUpdates}
                        className="absolute -top-1.5 left-3.5"
                      />
                    )}
                    {to === paths.play && (
                      <NewMatchesBadge
                        count={0}
                        updates={playUpdates}
                        label={t('nav.playUpdates', { count: playUpdates })}
                        className="absolute -top-1.5 left-3.5"
                      />
                    )}
                  </span>
                  <span className="text-xs font-semibold">{t(label)}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
