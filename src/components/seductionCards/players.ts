import type { CardGame } from '@/services/cardGame'
import type { Profile } from '@/services/profiles'

/** The other player, for their photos and reports: their id is the game's. */
export function partnerOf(
  game: CardGame,
  userId: string,
  friend: Profile | null,
  fallbackName: string,
): { id: string; username: string } | null {
  const id = game.playerOneId === userId ? game.playerTwoId : game.playerOneId
  return id ? { id, username: friend?.username ?? fallbackName } : null
}

/** Who does the card on screen: null when both do it (Desafio em dupla). */
export function doerOf(game: CardGame): string | null {
  switch (game.turn?.actor) {
    case 'both':
      return null
    case 'partner':
      return game.currentPlayerId === game.playerOneId ? game.playerTwoId : game.playerOneId
    default:
      return game.currentPlayerId
  }
}
