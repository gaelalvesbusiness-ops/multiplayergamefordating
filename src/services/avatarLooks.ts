import { toAvatarLook, type AvatarLook, type AvatarSlot, AVATAR_SLOTS } from '@/lib/avatarParts'
import { getSupabase } from '@/lib/supabase'
import { isMissingFromDatabase, toFailure, type Failure, type Result } from './failures'

/**
 * The avatar creator: players build their own avatar from parts, in place of a portrait. The
 * database keeps each look, decides which parts a player may use (some come with the shop's
 * avatar packs), and who may see a custom avatar: the player, their matches, friends, partner,
 * and players discovery would show them to. Everyone else sees their portrait. Off while its
 * switch is (features.ts).
 */

export interface CreatorPart {
  slot: AvatarSlot
  id: string
  /** The shop's avatar pack it comes with, or null. */
  item: string | null
  /** Whether this player may use it now. */
  unlocked: boolean
}

export async function getCreatorParts(): Promise<Result<CreatorPart[]>> {
  const { data, error, status } = await getSupabase().rpc('get_avatar_creator')
  if (error) return { data: null, failure: toFailure(error, status) }
  return {
    data: data.flatMap((row) => {
      const slot = AVATAR_SLOTS.find((known) => known === row.slot)
      return slot
        ? [{ slot, id: row.part_id, item: row.item_id ?? null, unlocked: row.unlocked }]
        : []
    }),
    failure: null,
  }
}

/** The player's own look, or null if they use a portrait. */
export async function getMyAvatarLook(): Promise<Result<AvatarLook | null>> {
  const { data, error, status } = await getSupabase().rpc('get_my_avatar_look')
  if (error && isMissingFromDatabase(error)) return { data: null, failure: null }
  if (error) return { data: null, failure: toFailure(error, status) }
  return { data: toAvatarLook(data), failure: null }
}

/** Saves the player's look, or with null goes back to their portrait. */
export async function saveAvatarLook(look: AvatarLook | null): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('save_avatar_look', look ? { look } : {})
  return error ? toFailure(error, status) : null
}

/**
 * The custom avatars of `players` this player may see. Anyone missing has none, or isn't someone
 * they may see it for: the app shows their portrait.
 */
export async function getAvatarLooks(players: string[]): Promise<Result<Map<string, AvatarLook>>> {
  const looks = new Map<string, AvatarLook>()
  if (players.length === 0) return { data: looks, failure: null }
  const { data, error, status } = await getSupabase().rpc('get_avatar_looks', { players })
  if (error && isMissingFromDatabase(error)) return { data: looks, failure: null }
  if (error) return { data: null, failure: toFailure(error, status) }
  for (const row of data) {
    const look = toAvatarLook(row.look)
    if (look) looks.set(row.player_id, look)
  }
  return { data: looks, failure: null }
}
