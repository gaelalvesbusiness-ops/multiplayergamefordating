export const paths = {
  home: '/',
  /** Where players go after logging in: discovery if they can use it, otherwise Play. */
  start: '/start',
  discover: '/discover',
  matches: '/matches',
  match: '/matches/:matchId',
  play: '/play',
  friends: '/friends',
  profile: '/profile',
  login: '/login',
  register: '/register',
  forgotPassword: '/forgot-password',
  resetPassword: '/reset-password',
  invitations: '/invitations',
  /** Where invitation links lead. */
  invite: '/invite',
  room: '/rooms/:roomId',
  /** Development only. */
  styleGuide: '/style-guide',
} as const

export function roomPath(roomId: string): string {
  return paths.room.replace(':roomId', roomId)
}

export function matchPath(matchId: string): string {
  return paths.match.replace(':matchId', matchId)
}
