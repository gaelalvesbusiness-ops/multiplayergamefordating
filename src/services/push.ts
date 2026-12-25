import { getSupabase } from '@/lib/supabase'
import { toFailure, type Failure, type Result } from './failures'

/**
 * Notifications on the phone: the database keeps each phone a player registered (at most five)
 * and which kinds they want, and queues one when they have a new match, invitation or message.
 * The push function sends them, with a generic sentence and nothing else: no name, no message.
 * Off while its switch is (features.ts). src/lib/push.ts asks the phone for its token.
 */

export type PushPlatform = 'android' | 'ios'

export interface PushPreferences {
  matches: boolean
  invitations: boolean
  messages: boolean
}

export interface PushSettings extends PushPreferences {
  /** How many phones the player has registered. */
  devices: number
}

/** Registers this phone's token for the logged-in player. A token another account had moves. */
export async function registerPushDevice(
  platform: PushPlatform,
  token: string,
): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('register_push_device', { platform, token })
  return error ? toFailure(error, status) : null
}

/** Stops sending to this phone. Nothing happens if it wasn't registered. */
export async function unregisterPushDevice(token: string): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('unregister_push_device', { token })
  return error ? toFailure(error, status) : null
}

export async function getPushSettings(): Promise<Result<PushSettings>> {
  const { data, error, status } = await getSupabase().rpc('get_push_settings')
  if (error) return { data: null, failure: toFailure(error, status) }
  const row = data[0]
  return {
    data: {
      matches: row?.matches ?? true,
      invitations: row?.invitations ?? true,
      messages: row?.messages ?? true,
      devices: row?.devices ?? 0,
    },
    failure: null,
  }
}

export async function setPushPreferences(preferences: PushPreferences): Promise<Failure | null> {
  const { error, status } = await getSupabase().rpc('set_push_preferences', { ...preferences })
  return error ? toFailure(error, status) : null
}
