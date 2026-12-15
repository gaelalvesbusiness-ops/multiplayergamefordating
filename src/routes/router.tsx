import { createBrowserRouter } from 'react-router'
import { LoadingScreen } from '@/components/LoadingScreen'
import { AppLayout } from '@/layouts/AppLayout'
import { ErrorPage } from '@/pages/ErrorPage'
import { HomePage } from '@/pages/HomePage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { paths } from './paths'
import { RequireLoggedOut } from './RequireLoggedOut'
import { RequireLogin } from './RequireLogin'
import { screens } from './screens'

const developmentRoutes = import.meta.env.DEV
  ? [
      {
        path: paths.styleGuide,
        lazy: async () => ({ Component: (await import('@/pages/StyleGuidePage')).StyleGuidePage }),
      },
    ]
  : []

export const router = createBrowserRouter([
  {
    Component: AppLayout,
    ErrorBoundary: ErrorPage,
    children: [
      {
        // A second boundary inside the layout, so a page that crashes keeps its navigation.
        ErrorBoundary: ErrorPage,
        // Shown while the first screen downloads.
        HydrateFallback: LoadingScreen,
        children: [
          { path: paths.home, Component: HomePage },
          { path: paths.invite, lazy: screens.invite },
          { path: paths.forgotPassword, lazy: screens.forgotPassword },
          { path: paths.resetPassword, lazy: screens.resetPassword },
          {
            Component: RequireLoggedOut,
            children: [
              { path: paths.login, lazy: screens.login },
              { path: paths.register, lazy: screens.register },
            ],
          },
          {
            Component: RequireLogin,
            children: [
              { path: paths.start, lazy: screens.start },
              { path: paths.discover, lazy: screens.discover },
              { path: paths.matches, lazy: screens.matches },
              { path: paths.match, lazy: screens.match },
              { path: paths.conversation, lazy: screens.conversation },
              { path: paths.gestures, lazy: screens.gestures },
              { path: paths.play, lazy: screens.play },
              { path: paths.friends, lazy: screens.friends },
              { path: paths.profile, lazy: screens.profile },
              {
                lazy: screens.requireProfile,
                children: [
                  { path: paths.invitations, lazy: screens.invitations },
                  { path: paths.room, lazy: screens.room },
                  { path: paths.ticTacToe, lazy: screens.ticTacToe },
                  { path: paths.companion, lazy: screens.companion },
                  { path: paths.area, lazy: screens.area },
                  { path: paths.experience, lazy: screens.experience },
                ],
              },
            ],
          },
          ...developmentRoutes,
          { path: '*', Component: NotFoundPage },
        ],
      },
    ],
  },
])
