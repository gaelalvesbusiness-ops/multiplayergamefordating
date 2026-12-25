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
      // The avatar style preview for the client (docs/avatars/avatar-preview.md). Its path is
      // written here, not in paths.ts, so that not even its address is in a production build.
      {
        path: '/dev/avatar-preview',
        lazy: async () => ({
          Component: (await import('@/dev/avatarPreview/AvatarPreviewPage')).AvatarPreviewPage,
        }),
      },
    ]
  : []

// The moderators' console (docs/milestone-3/moderation-console.md): in the development server
// only, until the project's owner decides who moderates. Its path is written here, not in
// paths.ts, so no build has even its address. The database refuses anyone not a moderator.
const moderationRoutes = import.meta.env.DEV
  ? [
      {
        path: '/dev/moderation',
        lazy: async () => ({
          Component: (await import('@/dev/moderation/ModerationPage')).ModerationPage,
        }),
      },
    ]
  : []

// The camera check, which tests the camera without sending anything: the development server and
// the camera test build only. Every other build is compiled without it (vite.config.ts).
const cameraCheckRoutes = __CAMERA_CHECK__
  ? [
      {
        path: paths.cameraCheck,
        lazy: async () => ({
          Component: (await import('@/pages/CameraCheckPage')).CameraCheckPage,
        }),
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
          { path: paths.coupleInvite, lazy: screens.coupleInvite },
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
              { path: paths.shop, lazy: screens.shop },
              { path: paths.avatarCreator, lazy: screens.avatarCreator },
              {
                lazy: screens.requireProfile,
                children: [
                  { path: paths.invitations, lazy: screens.invitations },
                  { path: paths.room, lazy: screens.room },
                  { path: paths.ticTacToe, lazy: screens.ticTacToe },
                  { path: paths.companion, lazy: screens.companion },
                  { path: paths.area, lazy: screens.area },
                  { path: paths.experience, lazy: screens.experience },
                  { path: paths.quiz, lazy: screens.quiz },
                  { path: paths.newQuiz, lazy: screens.newQuiz },
                  { path: paths.quizQuestions, lazy: screens.quizQuestions },
                  { path: paths.quizSession, lazy: screens.quizSession },
                  { path: paths.truthOrDare, lazy: screens.truthOrDare },
                  { path: paths.newTruthOrDare, lazy: screens.newTruthOrDare },
                  { path: paths.truthOrDareGame, lazy: screens.truthOrDareGame },
                  { path: paths.couple, lazy: screens.couple },
                  { path: paths.coupleChallenges, lazy: screens.coupleChallenges },
                  { path: paths.coupleCatalogue, lazy: screens.coupleCatalogue },
                  { path: paths.coupleActivity, lazy: screens.coupleActivity },
                ],
              },
              ...moderationRoutes,
            ],
          },
          ...developmentRoutes,
          ...cameraCheckRoutes,
          { path: '*', Component: NotFoundPage },
        ],
      },
    ],
  },
])
