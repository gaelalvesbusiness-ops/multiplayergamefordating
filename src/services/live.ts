import { REALTIME_SUBSCRIBE_STATES, type RealtimeChannel } from '@supabase/supabase-js'
import { getSupabase } from '@/lib/supabase'

/** "unavailable" means the connection is down, so there's no way to tell. */
export type FriendPresence = 'connecting' | 'unavailable' | 'away' | 'here'

/**
 * What the database tells a player about: `changed` for their invitations and rooms, `matches`
 * for their matches, `interactions` for their interactions and the messages in them, `friends`
 * for their friends, `quiz` for their quizzes and every answer given in them, and
 * `truth_or_dare` for their Verdade ou Desafio games and every spin and turn in them, and
 * `couple` for their Modo Casal partner, invitations, confirmations and couples challenges.
 */
export type PlayerEvent =
  'changed' | 'matches' | 'interactions' | 'friends' | 'quiz' | 'truth_or_dare' | 'couple'

const PLAYER_EVENTS: PlayerEvent[] = [
  'changed',
  'matches',
  'interactions',
  'friends',
  'quiz',
  'truth_or_dare',
  'couple',
]

interface PlayerListeners {
  /** Something the listener is watching has changed. */
  onChange: () => void
  /** Live updates have started, or stopped. They start again by themselves. */
  onConnection: (connected: boolean) => void
}

/** One channel per player, shared by everything watching them. */
interface PlayerChannel {
  listeners: Set<PlayerListeners & { event: PlayerEvent }>
  /** Null until the first answer. */
  connected: boolean | null
  leave: () => void
  /** Set while the channel is about to close, in case someone starts watching again. */
  closing: ReturnType<typeof setTimeout> | null
}

const playerChannels = new Map<string, PlayerChannel>()

/**
 * Listens for one kind of change to a player's things. Returns a function that stops.
 *
 * Supabase keeps one channel per name, so two watchers can't each open their own. They share one
 * here instead, and it closes when the last stops: when the player logs out, for example.
 */
export function watchPlayer(
  userId: string,
  listeners: PlayerListeners,
  event: PlayerEvent = 'changed',
): () => void {
  const shared = playerChannels.get(userId) ?? openPlayerChannel(userId)
  if (shared.closing) {
    clearTimeout(shared.closing)
    shared.closing = null
  }

  const listener = { ...listeners, event }
  shared.listeners.add(listener)
  // Someone joining later learns how things stand without waiting.
  if (shared.connected !== null) listener.onConnection(shared.connected)

  let stopped = false
  return () => {
    if (stopped) return
    stopped = true
    shared.listeners.delete(listener)
    if (shared.listeners.size > 0) return
    // Screens that stop and start again straight away keep the same channel.
    shared.closing = setTimeout(() => {
      shared.leave()
      playerChannels.delete(userId)
    }, 0)
  }
}

function openPlayerChannel(userId: string): PlayerChannel {
  const channel = getSupabase().channel(`player:${userId}`, { config: { private: true } })
  const shared: PlayerChannel = {
    listeners: new Set(),
    connected: null,
    leave: () => {},
    closing: null,
  }

  for (const event of PLAYER_EVENTS) {
    channel.on('broadcast', { event }, () => {
      for (const listener of [...shared.listeners]) {
        if (listener.event === event) listener.onChange()
      }
    })
  }

  shared.leave = join(channel, (connected) => {
    shared.connected = connected
    for (const listener of [...shared.listeners]) listener.onConnection(connected)
  })

  playerChannels.set(userId, shared)
  return shared
}

interface RoomListeners {
  onFriend: (presence: FriendPresence) => void
  /** The game in the room has changed, or may have while disconnected. */
  onGameChange: () => void
}

/**
 * Shows the other player that this one is in the room, and listens for whether
 * they are too. Returns a function that leaves.
 */
export function enterRoom(
  roomId: string,
  userId: string,
  { onFriend, onGameChange }: RoomListeners,
) {
  const channel = getSupabase().channel(`room:${roomId}`, {
    config: { private: true, presence: { key: userId } },
  })

  channel.on('broadcast', { event: 'changed' }, onGameChange)

  channel.on('presence', { event: 'sync' }, () => {
    const friendIsHere = Object.keys(channel.presenceState()).some((id) => id !== userId)
    onFriend(friendIsHere ? 'here' : 'away')
  })

  return join(channel, (connected) => {
    if (connected) {
      void channel.track({})
      onGameChange()
    } else {
      onFriend('unavailable')
    }
  })
}

/**
 * Shows the partner that this player is in Modo Casal now, and listens for whether they are too,
 * on the couple's private channel, which only its two partners can join, and only while they're
 * linked. Nothing else is sent on it. Returns a function that leaves.
 */
export function enterCouple(
  coupleId: string,
  userId: string,
  onPartner: (presence: FriendPresence) => void,
) {
  const channel = getSupabase().channel(`couple:${coupleId}`, {
    config: { private: true, presence: { key: userId } },
  })

  channel.on('presence', { event: 'sync' }, () => {
    const partnerIsHere = Object.keys(channel.presenceState()).some((id) => id !== userId)
    onPartner(partnerIsHere ? 'here' : 'away')
  })

  return join(channel, (connected) => {
    if (connected) void channel.track({})
    else onPartner('unavailable')
  })
}

/** Private channels: the database decides who can join. Reconnects until it's told to stop. */
function join(channel: RealtimeChannel, onConnection: (connected: boolean) => void): () => void {
  const supabase = getSupabase()
  let left = false

  // The channel has to know who's asking before it can join.
  void supabase.realtime.setAuth().then(() => {
    if (left) return
    channel.subscribe((status) => {
      if (!left) onConnection(status === REALTIME_SUBSCRIBE_STATES.SUBSCRIBED)
    })
  })

  return () => {
    left = true
    void supabase.removeChannel(channel)
  }
}
