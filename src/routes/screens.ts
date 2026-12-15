/*
 * Most screens are only downloaded when they're needed, in two groups. The
 * home screen isn't here, because it comes with the app.
 */
const account = () => import('./accountScreens')
const player = () => import('./playerScreens')

export const screens = {
  forgotPassword: async () => ({ Component: (await account()).ForgotPasswordPage }),
  login: async () => ({ Component: (await account()).LoginPage }),
  register: async () => ({ Component: (await account()).RegisterPage }),
  resetPassword: async () => ({ Component: (await account()).ResetPasswordPage }),

  area: async () => ({ Component: (await player()).AreaPage }),
  companion: async () => ({ Component: (await player()).CompanionPage }),
  conversation: async () => ({ Component: (await player()).ConversationPage }),
  discover: async () => ({ Component: (await player()).DiscoverPage }),
  experience: async () => ({ Component: (await player()).ExperiencePage }),
  gestures: async () => ({ Component: (await player()).GesturesPage }),
  friends: async () => ({ Component: (await player()).FriendsPage }),
  invitations: async () => ({ Component: (await player()).InvitationsPage }),
  invite: async () => ({ Component: (await player()).InvitePage }),
  match: async () => ({ Component: (await player()).MatchPage }),
  matches: async () => ({ Component: (await player()).MatchesPage }),
  play: async () => ({ Component: (await player()).PlayPage }),
  profile: async () => ({ Component: (await player()).ProfilePage }),
  requireProfile: async () => ({ Component: (await player()).RequireProfile }),
  room: async () => ({ Component: (await player()).RoomPage }),
  start: async () => ({ Component: (await player()).StartPage }),
  ticTacToe: async () => ({ Component: (await player()).TicTacToePage }),
}

/**
 * Downloads every screen ahead of time. They then open straight away, and keep
 * working if the connection drops or a new version of the app comes out.
 */
export async function downloadScreens() {
  // If this doesn't work, they'll be downloaded when they're opened instead.
  await Promise.allSettled([account(), player()])
}
