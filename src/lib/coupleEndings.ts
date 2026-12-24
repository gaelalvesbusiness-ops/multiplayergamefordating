/** What ending a connection with someone means here: removing the friend or the match, or a block. */
export type CoupleEnding = 'friendship' | 'match' | 'block'

interface CoupleLike {
  status: string
  invitedVia: string
  partner: { id: string } | null
}

/**
 * The player's couple with `partnerId` that `ending` would end too, so the confirmation can say so.
 * A couple depends on what it was made through (let_matches_join_couples_mode.sql): one made from a
 * match ends with the match, one made by a link, a friend or a room with the friendship. A block
 * ends any couple. Nothing for an invitation that's only waiting: it's simply cancelled.
 */
export function coupleEndedBy<T extends CoupleLike>(
  couples: readonly T[],
  partnerId: string,
  ending: CoupleEnding,
): T | undefined {
  const couple = couples.find(({ status }) => status === 'linked')
  if (couple?.partner?.id !== partnerId) return undefined
  if (ending === 'block') return couple
  return (couple.invitedVia === 'match') === (ending === 'match') ? couple : undefined
}
