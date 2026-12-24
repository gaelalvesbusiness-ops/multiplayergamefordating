import { getSupabase } from '@/lib/supabase'
import type { Json } from '@/types/database'
import { isMissingFromDatabase, toFailure, type Failure, type Result } from './failures'
import { RESPONSE_LIMIT, toGameResponses, type GameResponse } from './gameResponses'
import type { GamePhoto, PhotoStatus } from './photos'

export interface GameCard {
  id: string
  category: 'question' | 'challenge'
  /** In Brazilian Portuguese, the language the cards were written in. */
  text: string
  /** The same text in other languages, by language code. Show it with cardText(). */
  translations?: Partial<Record<string, string>>
}

export { cardText } from '@/lib/cardText'

/**
 * The card game's decks: `classic`, the game as it always was, with a card the player completes;
 * `seduction`, Cartas da Sedução, with two options on every card, points, levels both players
 * agree to, and special cards (supabase/migrations/20261229120000_add_seduction_cards.sql).
 */
export type Deck = 'classic' | 'seduction'
export type CardLevel = 1 | 2 | 3
export type OptionId = 'a' | 'b'
/** Who does the card: the player whose turn it is, the other player, or both. */
export type TurnActor = 'current' | 'partner' | 'both'

/** The turn on screen in Cartas da Sedução, once its card is drawn. Card ids are the app's. */
export interface SeductionTurn {
  cardId: string
  /** The special card drawn before it, if any. */
  specialId: string | null
  /** Who chooses option A or B. */
  chooserId: string
  actor: TurnActor
  /** 2 after Carta coringa. */
  multiplier: number
  /** Null until chosen. */
  option: OptionId | null
  /** Answers to the card, as this player sees them (add_game_responses.sql). */
  responses: GameResponse[]
}

/** The last turn played: what was chosen, how it ended and its points. */
export interface FinishedTurn {
  turnNumber: number
  playerId: string
  cardId: string
  specialId: string | null
  chooserId: string
  actor: TurnActor
  multiplier: number
  option: OptionId | null
  /** removed: the level went below the card while it was on screen. */
  outcome: 'done' | 'skipped' | 'removed'
  playerOnePoints: number
  playerTwoPoints: number
  responses: GameResponse[]
}

/** A Cartas da Sedução game's view-once photos, read with the game. */
export interface CardGamePhotos {
  /** Photos could be offered: the game is being set up or played, and its room is open. */
  available: boolean
  ageChecked: boolean
  meAgreed: boolean
  partnerAgreed: boolean
  noticeVersion: string
  /** Both are verified adults, both agreed, and the two can still play together. */
  allowed: boolean
  photos: GamePhoto[]
}

/** One game of cards between the two players in a room. */
export interface CardGame {
  id: string
  /** Abandoned means it was restarted partway through, or the room closed. */
  status: 'waiting' | 'active' | 'completed' | 'abandoned'
  deck: Deck
  /** Null from a database without Cartas da Sedução: player one is the room's. */
  playerOneId: string | null
  playerTwoId: string | null
  /** Player one is the one who sent the invitation. */
  playerOneReady: boolean
  playerTwoReady: boolean
  /** Whose turn it is. Null unless the game is active. */
  currentPlayerId: string | null
  /** The classic deck's card they've drawn, until they complete it. */
  card: GameCard | null
  completedTurns: number
  /** Null until the game starts. */
  deckSize: number | null
  startedAt: string | null
  finishedAt: string | null
  /** Cartas da Sedução: the level the game is dealt at, once it has started. */
  level: CardLevel | null
  /** This player's own choice of the highest level. The other player's is never shown. */
  myLevel: CardLevel | null
  partnerChoseLevel: boolean
  /** The highest level this player may choose now: 3 needs the 18+ area. */
  maxLevel: CardLevel
  /** Whether the deck has couples cards: the two are in Modo Casal together. */
  couplesCards: boolean
  scores: { playerOne: number; playerTwo: number }
  /** Cartas da Sedução: how many cards are still to come. */
  cardsLeft: number | null
  turn: SeductionTurn | null
  lastTurn: FinishedTurn | null
  /** Null unless the database offers photos in this game at all. */
  photos: CardGamePhotos | null
  /** Whether answers can be sent in this game: their switch is on, and it's Cartas da Sedução. */
  responsesOn: boolean
  /** The most characters in an answer. */
  responseLimit: number
}

/**
 * Whether the database has get_card_game() (add_seduction_cards.sql). Until it's known, it's
 * tried; once it's missing, the app reads games as it always did, without asking again.
 */
let hasGameFunction = true

/** Whether this database has Cartas da Sedução at all, as far as the app has seen. */
export function databaseHasSeductionCards(): boolean {
  return hasGameFunction
}

/** The latest game in a room. Resolves to null if there hasn't been one yet. One request. */
export async function getCardGame(roomId: string): Promise<Result<CardGame | null>> {
  if (hasGameFunction) {
    const { data, error, status } = await getSupabase().rpc('get_card_game', { room_id: roomId })
    if (!error) return { data: readGame(data), failure: null }
    if (!isMissingFromDatabase(error)) return { data: null, failure: toFailure(error, status) }
    hasGameFunction = false
  }
  return getClassicGame(roomId)
}

/** For a database without get_card_game(): the game read as before, with the classic deck. */
async function getClassicGame(roomId: string): Promise<Result<CardGame | null>> {
  const latest = () => getSupabase().from('game_sessions')
  const withTranslations = await latest()
    .select(`${GAME}, card:game_cards(id, category, text:body, translations)`)
    .eq('room_id', roomId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()
  // A database that hasn't had the translations added yet still has the Portuguese.
  const { data, error, status } =
    withTranslations.error && isMissingFromDatabase(withTranslations.error)
      ? await latest()
          .select(`${GAME}, card:game_cards(id, category, text:body)`)
          .eq('room_id', roomId)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle()
      : withTranslations

  if (error) return { data: null, failure: toFailure(error, status) }
  return {
    data: data && {
      ...CLASSIC_DEFAULTS,
      ...data,
      status: data.status as CardGame['status'],
      card: data.card && {
        id: data.card.id,
        category: data.card.category as GameCard['category'],
        text: data.card.text,
        translations: readTranslations('translations' in data.card ? data.card.translations : null),
      },
    },
    failure: null,
  }
}

const GAME =
  'id, status, playerOneReady:player_one_ready, playerTwoReady:player_two_ready, currentPlayerId:current_player_id, completedTurns:completed_turns, deckSize:deck_size, startedAt:started_at' as const

/** What a database without Cartas da Sedução can't say. */
const CLASSIC_DEFAULTS = {
  deck: 'classic',
  playerOneId: null,
  playerTwoId: null,
  finishedAt: null,
  level: null,
  myLevel: null,
  partnerChoseLevel: false,
  maxLevel: 2,
  couplesCards: false,
  scores: { playerOne: 0, playerTwo: 0 },
  cardsLeft: null,
  turn: null,
  lastTurn: null,
  photos: null,
  responsesOn: false,
  responseLimit: RESPONSE_LIMIT,
} as const satisfies Partial<CardGame>

// --- Reading get_card_game()'s answer, which is JSON: nothing in it is trusted to have a shape. ---

type JsonObject = { [key: string]: Json | undefined }

const isObject = (value: Json | undefined): value is JsonObject =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
const text = (value: Json | undefined): string | null => (typeof value === 'string' ? value : null)
const count = (value: Json | undefined): number =>
  typeof value === 'number' && Number.isFinite(value) ? value : 0
const flag = (value: Json | undefined): boolean => value === true
const level = (value: Json | undefined): CardLevel | null =>
  value === 1 || value === 2 || value === 3 ? value : null
const option = (value: Json | undefined): OptionId | null =>
  value === 'a' || value === 'b' ? value : null
const actor = (value: Json | undefined): TurnActor =>
  value === 'partner' || value === 'both' ? value : 'current'
const STATUSES = ['waiting', 'active', 'completed', 'abandoned'] as const
const PHOTO_STATUSES: PhotoStatus[] = ['waiting', 'opened', 'declined', 'expired', 'removed']

function readGame(data: Json): CardGame | null {
  if (!isObject(data)) return null
  const id = text(data.id)
  if (!id) return null
  const status = STATUSES.find((each) => each === data.status) ?? 'abandoned'
  return {
    id,
    status,
    deck: data.deck === 'seduction' ? 'seduction' : 'classic',
    playerOneId: text(data.playerOneId),
    playerTwoId: text(data.playerTwoId),
    playerOneReady: flag(data.playerOneReady),
    playerTwoReady: flag(data.playerTwoReady),
    currentPlayerId: text(data.currentPlayerId),
    card: readClassicCard(data.card),
    completedTurns: count(data.completedTurns),
    deckSize: typeof data.deckSize === 'number' ? data.deckSize : null,
    startedAt: text(data.startedAt),
    finishedAt: text(data.finishedAt),
    level: level(data.level),
    myLevel: level(data.myLevel),
    partnerChoseLevel: flag(data.partnerChoseLevel),
    maxLevel: level(data.maxLevel) ?? 2,
    couplesCards: flag(data.couplesCards),
    scores: { playerOne: count(data.playerOneScore), playerTwo: count(data.playerTwoScore) },
    cardsLeft: typeof data.cardsLeft === 'number' ? data.cardsLeft : null,
    turn: readTurn(data.turn),
    lastTurn: readFinishedTurn(data.lastTurn),
    photos: readPhotos(data.photos),
    responsesOn: flag(data.responsesOn),
    responseLimit: count(data.responseLimit) || RESPONSE_LIMIT,
  }
}

function readClassicCard(value: Json | undefined): GameCard | null {
  if (!isObject(value)) return null
  const id = text(value.id)
  const body = text(value.text)
  if (!id || body === null) return null
  return {
    id,
    category: value.category === 'challenge' ? 'challenge' : 'question',
    text: body,
    translations: readTranslations(value.translations),
  }
}

function readTurn(value: Json | undefined): SeductionTurn | null {
  if (!isObject(value)) return null
  const cardId = text(value.cardId)
  const chooserId = text(value.chooserId)
  if (!cardId || !chooserId) return null
  return {
    cardId,
    specialId: text(value.specialId),
    chooserId,
    actor: actor(value.actor),
    multiplier: count(value.multiplier) || 1,
    option: option(value.option),
    responses: toGameResponses(value.responses),
  }
}

function readFinishedTurn(value: Json | undefined): FinishedTurn | null {
  if (!isObject(value)) return null
  const cardId = text(value.cardId)
  const playerId = text(value.playerId)
  if (!cardId || !playerId) return null
  return {
    turnNumber: count(value.turnNumber),
    playerId,
    cardId,
    specialId: text(value.specialId),
    chooserId: text(value.chooserId) ?? playerId,
    actor: actor(value.actor),
    multiplier: count(value.multiplier) || 1,
    option: option(value.option),
    outcome: value.outcome === 'done' || value.outcome === 'removed' ? value.outcome : 'skipped',
    playerOnePoints: count(value.playerOnePoints),
    playerTwoPoints: count(value.playerTwoPoints),
    responses: toGameResponses(value.responses),
  }
}

function readPhotos(value: Json | undefined): CardGamePhotos | null {
  if (!isObject(value)) return null
  const list = Array.isArray(value.list) ? value.list : []
  return {
    available: flag(value.available),
    ageChecked: flag(value.ageChecked),
    meAgreed: flag(value.myAgreed),
    partnerAgreed: flag(value.partnerAgreed),
    noticeVersion: text(value.noticeVersion) ?? '',
    allowed: flag(value.allowed),
    photos: list.flatMap((row): GamePhoto[] => {
      if (!isObject(row)) return []
      const id = text(row.photoId)
      if (!id) return []
      return [
        {
          id,
          turnNumber: count(row.turnNumber),
          sentByMe: flag(row.sentByMe),
          promptId: null,
          cardId: text(row.cardId),
          status: PHOTO_STATUSES.find((each) => each === row.status) ?? 'removed',
          width: count(row.width),
          height: count(row.height),
          createdAt: text(row.createdAt) ?? '',
          expiresAt: text(row.expiresAt) ?? '',
          openedAt: text(row.openedAt),
          closedAt: text(row.closedAt),
          reportedByMe: flag(row.reportedByMe),
        },
      ]
    }),
  }
}

function readTranslations(value: unknown): Partial<Record<string, string>> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return {}
  return Object.fromEntries(
    Object.entries(value).filter(
      (entry): entry is [string, string] => typeof entry[1] === 'string',
    ),
  )
}

// --- Getting ready -------------------------------------------------------------------------------

/** Says whether this player is ready, for the classic deck. The game starts once both are. */
export async function setReady(roomId: string, ready: boolean): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('set_ready', { room_id: roomId, ready })
  return error && toFailure(error, status)
}

/**
 * Says whether this player is ready, and for which deck: for Cartas da Sedução, with the highest
 * level they choose. Choosing another deck than the other player's asks them again. A database
 * without Cartas da Sedução has only the classic deck.
 */
export async function setCardGameReady(
  roomId: string,
  choice: { deck: Deck; ready: boolean; level: CardLevel | null; webContent: boolean },
): Promise<Failure | null> {
  if (!hasGameFunction && choice.deck === 'classic') return setReady(roomId, choice.ready)
  const { error, status } = await getSupabase().rpc('set_card_game_ready', {
    room_id: roomId,
    deck: choice.deck,
    ready: choice.ready,
    ...(choice.level === null ? {} : { level: choice.level }),
    web_content: choice.webContent,
  })
  if (error && isMissingFromDatabase(error) && choice.deck === 'classic') {
    hasGameFunction = false
    return setReady(roomId, choice.ready)
  }
  return error && toFailure(error, status)
}

// These say which turn the player is looking at, so that a repeated or delayed
// request can't act on a later one.

export async function drawCard(game: CardGame): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('draw_card', {
    session_id: game.id,
    turn: getTurn(game),
  })
  return error && toFailure(error, status)
}

/** Completes the card, and passes the turn to the other player. */
export async function completeTurn(game: CardGame): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('complete_turn', {
    session_id: game.id,
    turn: getTurn(game),
  })
  return error && toFailure(error, status)
}

/** Cartas da Sedução: draws the next card, and the special card before it, if any. */
export async function drawSeductionCard(game: CardGame): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('draw_seduction_card', {
    session_id: game.id,
    turn: getTurn(game),
  })
  return error && toFailure(error, status)
}

/** Chooses option A or B of the card on screen. Only the player the card says can. */
export async function chooseCardOption(game: CardGame, choice: OptionId): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('choose_card_option', {
    session_id: game.id,
    turn: getTurn(game),
    option: choice,
  })
  return error && toFailure(error, status)
}

/**
 * Ends the turn: `done`, once an option is chosen, by the player who does it, which gives its
 * points; or `skipped`, by either player, which gives none and counts against nobody.
 */
export async function resolveCardTurn(
  game: CardGame,
  outcome: 'done' | 'skipped',
): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('resolve_card_turn', {
    session_id: game.id,
    turn: getTurn(game),
    outcome,
  })
  return error && toFailure(error, status)
}

/** Lowers the game's level, at once: cards above it leave the deck, with no penalty. */
export async function lowerCardGameLevel(
  game: CardGame,
  newLevel: CardLevel,
): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('lower_card_game_level', {
    session_id: game.id,
    level: newLevel,
  })
  return error && toFailure(error, status)
}

/** A turn of a finished Cartas da Sedução game, for its results. */
export interface PlayedTurn {
  turnNumber: number
  playerId: string
  cardId: string
  specialId: string | null
  option: OptionId | null
  outcome: FinishedTurn['outcome']
  playerOnePoints: number
  playerTwoPoints: number
  /** The answers written to it, as this player sees them (add_game_responses.sql). */
  responses: GameResponse[]
}

/** Every turn of a Cartas da Sedução game, in order. Read once, when the game is over. */
export async function getCardGameTurns(sessionId: string): Promise<Result<PlayedTurn[]>> {
  const { data, error, status } = await getSupabase().rpc('get_card_game_turns', {
    session_id: sessionId,
  })
  if (error) return { data: null, failure: toFailure(error, status) }
  return {
    data: data.map((row) => ({
      turnNumber: row.turn_number,
      playerId: row.player_id,
      cardId: row.card_id,
      specialId: row.special_id ?? null,
      option: option(row.option ?? null),
      outcome: row.outcome === 'done' || row.outcome === 'removed' ? row.outcome : 'skipped',
      playerOnePoints: row.player_one_points,
      playerTwoPoints: row.player_two_points,
      responses: toGameResponses(row.responses),
    })),
    failure: null,
  }
}

export async function finishGame(game: CardGame): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('finish_game', { session_id: game.id })
  return error && toFailure(error, status)
}

/** Ends this game and gets ready for a new one, which starts once the other player is ready too. */
export async function restartGame(game: CardGame): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('restart_game', { session_id: game.id })
  return error && toFailure(error, status)
}

/** Which turn the game is on, counting from 1. */
export function getTurn({ completedTurns }: CardGame): number {
  return completedTurns + 1
}

const outOfDate = new Set([
  'turn_over',
  'not_your_turn',
  'card_already_drawn',
  'no_card_drawn',
  'game_not_active',
  'room_closed',
  'option_already_chosen',
  'deck_finished',
])

/** Whether the game had moved on before the request arrived. Reading it again is enough to fix it. */
export function isOutOfDate(failure: Failure): boolean {
  return outOfDate.has(failure.code)
}
