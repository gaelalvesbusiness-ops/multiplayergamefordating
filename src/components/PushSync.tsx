import { useEffect } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { useFeatures } from '@/hooks/useFeatures'
import { pushSupported, refreshPush } from '@/lib/push'

/**
 * As the app starts, and when a player logs in: gives the database this phone's latest token, if
 * the player turned notifications on here (src/lib/push.ts). Never asks the player anything, and
 * does nothing in a browser or in a build without notifications. Draws nothing.
 */
export function PushSync() {
  const { user } = useAuth()
  const { features } = useFeatures()
  const userId = user?.id
  const on = pushSupported && (features?.pushNotifications ?? false)

  useEffect(() => {
    if (userId && on) void refreshPush(userId)
  }, [userId, on])

  return null
}
