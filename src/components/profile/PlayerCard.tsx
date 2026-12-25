import { findAvatar } from '@/lib/avatars'
import { cn } from '@/lib/cn'
import { AvatarPicture } from './AvatarPicture'
import { portraitCaption, portraitFrame } from './portraitStyles'
import { useTranslation } from '@/hooks/useTranslation'

interface PlayerCardProps {
  username: string | null
  avatarId: string | null
  /** Shows the player's custom avatar instead, where they have one and it may be seen. */
  playerId?: string | null
  className?: string
}

/** A player's avatar with their username across it, like a dating profile card. */
export function PlayerCard({ username, avatarId, playerId, className }: PlayerCardProps) {
  const { t } = useTranslation()

  return (
    <figure className={cn(portraitFrame, className)}>
      <AvatarPicture avatar={findAvatar(avatarId)} playerId={playerId} />
      <figcaption className={cn(portraitCaption, !username && 'font-semibold text-velvet-200')}>
        {username || t('profile.usernamePlaceholder')}
      </figcaption>
    </figure>
  )
}
