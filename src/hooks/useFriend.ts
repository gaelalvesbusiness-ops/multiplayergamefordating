import { useEffect, useState } from 'react'
import type { Profile } from '@/services/profiles'
import { getFriend } from '@/services/rooms'

/**
 * The other player in a room. Null until they've loaded. Reads them again when
 * they arrive, in case they've changed something or it didn't work the first time.
 */
export function useFriend(roomId: string, isHere: boolean): Profile | null {
  const [friend, setFriend] = useState<Profile | null>(null)

  useEffect(() => {
    let outdated = false

    void getFriend(roomId).then(({ data }) => {
      if (!outdated && data) setFriend(data)
    })

    return () => {
      outdated = true
    }
  }, [roomId, isHere])

  return friend
}
