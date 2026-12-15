export const paths = {
  home: '/',
  /** Where players go after logging in: discovery if they can use it, otherwise Play. */
  start: '/start',
  discover: '/discover',
  matches: '/matches',
  match: '/matches/:matchId',
  /** A match's predefined conversation. */
  conversation: '/matches/:matchId/conversation',
  /** A match's friendly gestures. */
  gestures: '/matches/:matchId/gestures',
  play: '/play',
  /** Tic-tac-toe against the computer, on the device. */
  ticTacToe: '/play/tic-tac-toe',
  /** The AI companion. */
  companion: '/companion',
  /** The 18+ area: who can enter, its guidelines, and the player's experiences. */
  area: '/area',
  /** A themed experience in the 18+ area. */
  experience: '/area/experiences/:experienceId',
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

export function experiencePath(experienceId: string): string {
  return paths.experience.replace(':experienceId', experienceId)
}

export function matchPath(matchId: string): string {
  return paths.match.replace(':matchId', matchId)
}

/** Where a match's conversation or gestures are. */
export function talkPath(matchId: string, kind: 'conversation' | 'social'): string {
  return (kind === 'conversation' ? paths.conversation : paths.gestures).replace(
    ':matchId',
    matchId,
  )
}
