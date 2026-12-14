import { getSupabase } from '@/lib/supabase'
import { isMissingFromDatabase, toFailure, type Failure, type Result } from './failures'

export interface GameCard {
  id: string
  category: 'question' | 'challenge'
  /** In Brazilian Portuguese, the language the cards were written in. */
  text: string
  /** The same text in other languages, by language code. Show it with cardText(). */
  translations?: Partial<Record<string, string>>
}

export { cardText } from '@/lib/cardText'

/** One game of cards between the two players in a room. */
export interface CardGame {
  id: string
  /** Abandoned means it was restarted partway through, or the room closed. */
  status: 'waiting' | 'active' | 'completed' | 'abandoned'
  /** Player one is the one who sent the invitation. */
  playerOneReady: boolean
  playerTwoReady: boolean
  /** Whose turn it is. Null unless the game is active. */
  currentPlayerId: string | null
  /** The card they've drawn, until they complete it. */
  card: GameCard | null
  completedTurns: number
  /** Null until the game starts. */
  deckSize: number | null
  startedAt: string | null
}

/** The latest game in a room. Resolves to null if there hasn't been one yet. */
export async function getCardGame(roomId: string): Promise<Result<CardGame | null>> {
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

function readTranslations(value: unknown): Partial<Record<string, string>> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return {}
  return Object.fromEntries(
    Object.entries(value).filter(
      (entry): entry is [string, string] => typeof entry[1] === 'string',
    ),
  )
}

/** Says whether this player is ready. The game starts by itself once both are. */
export async function setReady(roomId: string, ready: boolean): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('set_ready', { room_id: roomId, ready })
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
])

/** Whether the game had moved on before the request arrived. Reading it again is enough to fix it. */
export function isOutOfDate(failure: Failure): boolean {
  return outOfDate.has(failure.code)
}
