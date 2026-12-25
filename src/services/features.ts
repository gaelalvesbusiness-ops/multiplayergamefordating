import { getSupabase } from '@/lib/supabase'
import { isMissingFromDatabase, toFailure, type Result } from './failures'

/**
 * Which of the newer features this player can use now. Each has its own switch in the database,
 * off until the project's owner turns it on, and its own rules about who may use it: the database
 * decides, and refuses anything else whatever the app shows.
 *
 * - `ticTacToe`: playing Tic-tac-toe with a match. Playing against the computer needs nothing.
 * - `aiCompanion`: talking with the AI companion.
 * - `adultArea`: the 18+ area is switched on, and the player can use discovery. Entering it
 *   needs more: see getAreaInfo in experiences.ts.
 * - `quiz`: Entre Nós, the quiz two players answer each in their own time, is switched on and
 *   the player isn't suspended. Whom they can play with is getQuizPartners's to say (quiz.ts).
 * - `truthOrDare`: Verdade ou Desafio, the wheel game for two, is switched on and the player
 *   isn't suspended. Whom they can play with, and how far, is the database's to say
 *   (truthOrDare.ts).
 * - `couplesMode`: Modo Casal, the private mode for two partners linked by invitation, is switched
 *   on and the player isn't suspended. Whom they can be partners with is the database's to say
 *   (couples.ts).
 * - `coupleActivities`: Modo Casal's couples challenges are switched on too. Both partners still
 *   have to agree to them, and the most intimate need both to be verified adults.
 * - `viewOncePhotos`: view-once photos on Verdade ou Desafio's wheel are switched on, with the
 *   game. Each game still needs both players' agreement and age checks (photos.ts).
 * - `privateCamera`: the app may offer its own camera for those photos. On only while
 *   `viewOncePhotos` is. Off, the player can still choose a picture: the database can't tell the
 *   two apart, and only `viewOncePhotos` decides whether a photo can be sent at all.
 * - `seductionCards`: Cartas da Sedução, the card game's deck with two options on every card, is
 *   switched on and the player isn't suspended. The classic deck needs no switch.
 * - `seductionCardPhotos`: the optional view-once photo some of its cards offer. Each game still
 *   needs both players' agreement and age checks, as on Verdade ou Desafio's wheel.
 * - `seductionCardCamera`: the private camera for those photos, on only while
 *   `seductionCardPhotos` is.
 * - `gameResponses`: answers written in the game, round by round, for two players who aren't in
 *   the same place (Verdade ou Desafio and Cartas da Sedução). Off, both are played aloud.
 * - `personalizedQuizQuestions`: Minha curiosidade, questions players write for Entre Nós, and
 *   skipping any question of a quiz. Both players need this app or a later one (quizQuestions.ts).
 * - `shop`: the shop, with Premium, card designs, avatar packs and theme packs, is switched on and
 *   the player isn't suspended. What they own stays theirs either way (shop.ts).
 * - `avatarCreator`: the avatar creator is switched on and the player isn't suspended. Off, every
 *   player shows their portrait, and saved looks wait (avatarLooks.ts).
 * - `pushNotifications`: notifications on the phone for new matches, invitations and messages are
 *   switched on and the player isn't suspended. The phone app still needs a build that can
 *   receive them, and the player's permission (push.ts).
 */
export interface Features {
  ticTacToe: boolean
  aiCompanion: boolean
  adultArea: boolean
  quiz: boolean
  truthOrDare: boolean
  couplesMode: boolean
  coupleActivities: boolean
  viewOncePhotos: boolean
  privateCamera: boolean
  seductionCards: boolean
  seductionCardPhotos: boolean
  seductionCardCamera: boolean
  gameResponses: boolean
  personalizedQuizQuestions: boolean
  shop: boolean
  avatarCreator: boolean
  pushNotifications: boolean
}

export const NO_FEATURES: Features = {
  ticTacToe: false,
  aiCompanion: false,
  adultArea: false,
  quiz: false,
  truthOrDare: false,
  couplesMode: false,
  coupleActivities: false,
  viewOncePhotos: false,
  privateCamera: false,
  seductionCards: false,
  seductionCardPhotos: false,
  seductionCardCamera: false,
  gameResponses: false,
  personalizedQuizQuestions: false,
  shop: false,
  avatarCreator: false,
  pushNotifications: false,
}

export async function getFeatures(): Promise<Result<Features>> {
  const { data, error, status } = await getSupabase().rpc('get_feature_availability')
  // A database without them yet has none of them.
  if (error && isMissingFromDatabase(error)) return { data: NO_FEATURES, failure: null }
  if (error) return { data: null, failure: toFailure(error, status) }
  const isOn = (name: string) => data.some((row) => row.feature === name && row.available)
  return {
    data: {
      ticTacToe: isOn('tic_tac_toe'),
      aiCompanion: isOn('ai_companion'),
      adultArea: isOn('adult_area'),
      quiz: isOn('quiz'),
      truthOrDare: isOn('truth_or_dare'),
      couplesMode: isOn('couples_mode'),
      coupleActivities: isOn('couple_activities'),
      viewOncePhotos: isOn('view_once_photos'),
      privateCamera: isOn('private_camera'),
      seductionCards: isOn('seduction_cards'),
      seductionCardPhotos: isOn('seduction_card_photos'),
      seductionCardCamera: isOn('seduction_card_camera'),
      gameResponses: isOn('game_responses'),
      personalizedQuizQuestions: isOn('personalized_quiz_questions'),
      shop: isOn('shop'),
      avatarCreator: isOn('avatar_creator'),
      pushNotifications: isOn('push_notifications'),
    },
    failure: null,
  }
}
