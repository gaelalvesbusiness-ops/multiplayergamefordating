import { useEffect, useSyncExternalStore } from 'react'
import type { AvatarLook } from '@/lib/avatarParts'
import { getAvatarLooks } from '@/services/avatarLooks'
import { useAuth } from './useAuth'
import { useFeatures } from './useFeatures'

/** Asked again after this long, the next time a screen shows the player. */
const FRESH_FOR = 5 * 60_000

interface Known {
  look: AvatarLook | null
  at: number
}

// One copy for every screen, for whoever is logged in now. The players a screen shows in the
// same moment are asked about together.
let owner: string | null = null
let known = new Map<string, Known>()
const wanted = new Set<string>()
let asking: ReturnType<typeof setTimeout> | null = null
const listeners = new Set<() => void>()

function publish() {
  known = new Map(known)
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function want(viewer: string, playerId: string) {
  if (owner !== viewer) {
    owner = viewer
    known = new Map()
    wanted.clear()
  }
  const seen = known.get(playerId)
  if (seen && Date.now() - seen.at < FRESH_FOR) return
  wanted.add(playerId)
  asking ??= setTimeout(() => void ask(viewer), 0)
}

async function ask(viewer: string) {
  asking = null
  const players = [...wanted].slice(0, 100)
  for (const player of players) wanted.delete(player)
  if (wanted.size > 0) asking = setTimeout(() => void ask(viewer), 0)
  const { data } = await getAvatarLooks(players)
  // Someone else logged in meanwhile, or it couldn't be read: the portraits stay.
  if (owner !== viewer || !data) return
  const at = Date.now()
  for (const player of players) known.set(player, { look: data.get(player) ?? null, at })
  publish()
}

/** After the player saves their look, or goes back to their portrait. */
export function rememberMyAvatarLook(playerId: string, look: AvatarLook | null) {
  if (owner !== playerId) return
  known.set(playerId, { look, at: Date.now() })
  publish()
}

/**
 * The custom avatar `playerId` shows to whoever is logged in, or null for their portrait: always
 * null while the avatar creator is off, and for anyone the database doesn't let them see it for.
 */
export function useAvatarLook(playerId: string | null | undefined): AvatarLook | null {
  const { user } = useAuth()
  const { features } = useFeatures()
  const viewer = user?.id ?? null
  const on = features?.avatarCreator ?? false
  const current = useSyncExternalStore(subscribe, () => known)

  useEffect(() => {
    if (on && viewer && playerId) want(viewer, playerId)
  }, [on, viewer, playerId])

  if (!on || !viewer || !playerId || owner !== viewer) return null
  return current.get(playerId)?.look ?? null
}
