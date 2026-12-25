export const paths = {
  home: '/',
  /** Where players go after logging in: discovery if they can use it, otherwise Play. */
  start: '/start',
  discover: '/discover',
  matches: '/matches',
  match: '/matches/:matchId',
  /** A match's predefined conversation. */
  conversation: '/matches/:matchId/conversation',
  /** A match's flirting. */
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
  /** Entre Nós: the player's quizzes. */
  quiz: '/quiz',
  /** Starting a quiz: with whom, and about what. */
  newQuiz: '/quiz/new',
  /** Minha curiosidade: the questions the player writes for the quiz. */
  quizQuestions: '/quiz/questions',
  /** One quiz: its invitation, its questions, or its result. */
  quizSession: '/quiz/:sessionId',
  /** Verdade ou Desafio: the player's games. */
  truthOrDare: '/truth-or-dare',
  /** Starting a game: with whom, and for how long. */
  newTruthOrDare: '/truth-or-dare/new',
  /** One game: its invitation, the levels, the wheel, or its summary. */
  truthOrDareGame: '/truth-or-dare/:gameId',
  /** Modo Casal: the couple's private dashboard, or inviting a partner. */
  couple: '/couple',
  /** Where partner links lead. */
  coupleInvite: '/couple/invite',
  /** A session of couples challenges. */
  coupleChallenges: '/couple/challenges',
  /** Every couples activity, to read before a session, with what the two have done. */
  coupleCatalogue: '/couple/activities',
  /** One activity of the catalogue, with the filters it was opened with in its query. */
  coupleActivity: '/couple/activities/:activityId',
  friends: '/friends',
  profile: '/profile',
  /** The shop: Premium, card designs, avatar packs and theme packs. */
  shop: '/profile/shop',
  /** The avatar creator. */
  avatarCreator: '/profile/avatar',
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
  /** The development server and the camera test build only (__CAMERA_CHECK__). */
  cameraCheck: '/camera-check',
} as const

export function roomPath(roomId: string): string {
  return paths.room.replace(':roomId', roomId)
}

export function experiencePath(experienceId: string): string {
  return paths.experience.replace(':experienceId', experienceId)
}

/** An activity of Modo Casal's catalogue, keeping the catalogue's filters (`query`). */
export function coupleActivityPath(activityId: string, query = ''): string {
  return paths.coupleActivity.replace(':activityId', encodeURIComponent(activityId)) + query
}

export function quizPath(sessionId: string): string {
  return paths.quizSession.replace(':sessionId', sessionId)
}

/** Starting a quiz, with `partnerId` already chosen if it's given. */
export function newQuizPath(partnerId?: string): string {
  return partnerId ? `${paths.newQuiz}?partner=${encodeURIComponent(partnerId)}` : paths.newQuiz
}

/** Starting a quiz with the other player in a room. */
export function newQuizFromRoomPath(roomId: string): string {
  return `${paths.newQuiz}?room=${encodeURIComponent(roomId)}`
}

export function truthOrDarePath(gameId: string): string {
  return paths.truthOrDareGame.replace(':gameId', gameId)
}

/** Starting a game of Verdade ou Desafio, with `partnerId` already chosen if it's given. */
export function newTruthOrDarePath(partnerId?: string): string {
  return partnerId
    ? `${paths.newTruthOrDare}?partner=${encodeURIComponent(partnerId)}`
    : paths.newTruthOrDare
}

/** Starting a game of Verdade ou Desafio with the other player in a room. */
export function newTruthOrDareFromRoomPath(roomId: string): string {
  return `${paths.newTruthOrDare}?room=${encodeURIComponent(roomId)}`
}

export function matchPath(matchId: string): string {
  return paths.match.replace(':matchId', matchId)
}

/** The id of the themed experience card on a match's page. */
export const EXPERIENCE_ANCHOR = 'experience'

/** A match's page, at the card for inviting them to a themed experience. */
export function inviteToExperiencePath(matchId: string): string {
  return `${matchPath(matchId)}#${EXPERIENCE_ANCHOR}`
}

/** Where a match's conversation or gestures are. */
export function talkPath(matchId: string, kind: 'conversation' | 'social'): string {
  return (kind === 'conversation' ? paths.conversation : paths.gestures).replace(
    ':matchId',
    matchId,
  )
}
