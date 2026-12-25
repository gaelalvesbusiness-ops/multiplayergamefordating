import { CircleUserRound } from 'lucide-react'
import type { Avatar } from '@/lib/avatars'
import { cn } from '@/lib/cn'
import { CustomAvatar } from './CustomAvatar'
import { portraitShape } from './portraitStyles'
import { useAvatarLook } from '@/hooks/useAvatarLook'
import { useTranslation } from '@/hooks/useTranslation'

/**
 * A large avatar's picture, or an empty silhouette. Put it in an element with `portraitFrame`.
 * Given the player's id, it shows the avatar they made in the avatar creator instead, wherever
 * the database lets whoever is logged in see it; otherwise their portrait.
 */
export function AvatarPicture({ avatar, playerId }: { avatar?: Avatar; playerId?: string | null }) {
  const { t } = useTranslation()
  const look = useAvatarLook(playerId)

  if (look) return <CustomAvatar look={look} label={t('avatarCreator.customAvatar')} />

  return avatar ? (
    <img
      src={avatar.src}
      alt={t(avatar.description)}
      key={avatar.id}
      className={cn(portraitShape, 'block bg-velvet-900')}
    />
  ) : (
    <div className={cn(portraitShape, 'grid place-items-center bg-velvet-800')}>
      <CircleUserRound aria-hidden className="size-1/3 text-velvet-600" />
    </div>
  )
}
