import { useAuth } from '@/hooks/useAuth'
import { useProfile } from '@/hooks/useProfile'
import { useTranslation } from '@/hooks/useTranslation'
import type { ResponsePlayer } from './ResponseList'

/** The player, as their answers show them: their picture and name. */
export function useMe(): ResponsePlayer {
  const { t } = useTranslation()
  const { user } = useAuth()
  const { state } = useProfile(user?.id ?? '')
  const profile = state.status === 'ready' ? state.profile : null
  return {
    id: user?.id ?? '',
    username: profile?.username ?? t('responses.you'),
    avatarId: profile?.avatarId ?? null,
  }
}
