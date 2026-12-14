import { useEffect } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { syncLanguage } from '@/i18n/choice'

/** Keeps the app's language and the logged-in player's profile in step. Draws nothing. */
export function LanguageSync() {
  const { user } = useAuth()
  const userId = user?.id

  useEffect(() => {
    if (userId) void syncLanguage(userId)
  }, [userId])

  return null
}
