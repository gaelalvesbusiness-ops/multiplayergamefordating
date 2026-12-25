import { useEffect } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { useFeatures } from '@/hooks/useFeatures'
import { applyCardDesign } from '@/lib/cardDesign'
import { getMyCardDesign } from '@/services/shop'

/**
 * Puts the logged-in player's card design on their cards, while the shop is on and they still
 * own it; otherwise the usual back, which is also what anyone logged out sees. Draws nothing.
 */
export function CardDesignSync() {
  const { user } = useAuth()
  const { features } = useFeatures()
  const userId = user?.id
  const shop = features?.shop ?? false

  useEffect(() => {
    if (!userId || !shop) {
      applyCardDesign(null)
      return
    }
    let current = true
    void getMyCardDesign().then(({ data }) => {
      if (current) applyCardDesign(data)
    })
    return () => {
      current = false
    }
  }, [userId, shop])

  return null
}
