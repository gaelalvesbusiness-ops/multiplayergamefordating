import { useEffect, useRef } from 'react'
import { Navigate, Outlet, ScrollRestoration, useLocation, useNavigation } from 'react-router'
import { Backdrop } from '@/components/Backdrop'
import { DiscoveryProvider } from '@/components/discovery/DiscoveryProvider'
import { MatchCelebration } from '@/components/discovery/MatchCelebration'
import { GamesProvider } from '@/components/games/GamesProvider'
import { RoomNotice } from '@/components/games/RoomNotice'
import { InteractionNotice } from '@/components/interactions/InteractionNotice'
import { InteractionsProvider } from '@/components/interactions/InteractionsProvider'
import { LoadingScreen } from '@/components/LoadingScreen'
import { Brand } from '@/components/navigation/Brand'
import { HeaderNav } from '@/components/navigation/HeaderNav'
import { LanguageSwitcher } from '@/components/navigation/LanguageSwitcher'
import { TabBar } from '@/components/navigation/TabBar'
import { useAuth } from '@/hooks/useAuth'
import { useTranslation } from '@/hooks/useTranslation'
import { prefersLessMotion } from '@/lib/effects'
import { paths } from '@/routes/paths'

/** Shared frame for every screen: header, page content, and the phone tab bar. */
export function AppLayout() {
  const { t } = useTranslation()
  const { status } = useAuth()
  const { pathname } = useLocation()
  const isDownloading = useNavigation().state === 'loading'

  const page = useRef<HTMLDivElement>(null)

  // Someone who followed a reset link has to choose a new password before doing anything else.
  const mustChoosePassword = status === 'recovering' && pathname !== paths.resetPassword

  // Each screen's parts slide in one after another as it opens. Animating in place, rather than
  // remounting, keeps the login and profile checks from running again.
  useEffect(() => {
    const root = page.current
    if (!root || prefersLessMotion()) return
    // A screen drawn inside a single wrapper gets its wrapper's parts.
    const parts = root.childElementCount === 1 ? root.firstElementChild?.children : root.children
    Array.from(parts ?? []).forEach((part, index) => {
      part.animate(
        [
          { opacity: 0, transform: 'translateY(1.25rem)' },
          { opacity: 1, transform: 'none' },
        ],
        {
          duration: 600,
          delay: Math.min(index, 6) * 80,
          easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
          fill: 'backwards',
        },
      )
    })
  }, [pathname])

  return (
    // Around everything, so the navigation can show new matches, and what's waiting in them.
    <DiscoveryProvider>
      <InteractionsProvider>
        <div className="isolate flex min-h-dvh flex-col overflow-x-clip pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)]">
          <Backdrop />
          <a
            href="#main"
            className="sr-only z-30 rounded-control bg-ivory px-4 py-3 font-semibold text-ink focus:not-sr-only focus:absolute focus:top-2 focus:left-2"
          >
            {t('common.skipToContent')}
          </a>

          <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-2 md:px-8 md:py-4">
            <Brand />
            <div className="flex items-center gap-2 md:gap-3">
              <HeaderNav />
              <LanguageSwitcher />
            </div>
          </header>

          <main
            id="main"
            tabIndex={-1}
            className="mx-auto w-full max-w-6xl flex-1 px-5 pb-[calc(6.5rem+env(safe-area-inset-bottom))] outline-none sm:pb-16 md:px-8 keyboard-open:pb-6"
          >
            <GamesProvider>
              <RoomNotice />
              <InteractionNotice />
              <div ref={page}>
                {isDownloading ? (
                  <LoadingScreen />
                ) : mustChoosePassword ? (
                  <Navigate to={paths.resetPassword} replace />
                ) : (
                  <Outlet />
                )}
              </div>
            </GamesProvider>
          </main>

          <TabBar />
          <MatchCelebration />
          <ScrollRestoration />
        </div>
      </InteractionsProvider>
    </DiscoveryProvider>
  )
}
