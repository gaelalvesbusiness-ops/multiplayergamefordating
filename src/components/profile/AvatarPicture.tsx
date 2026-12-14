import { CircleUserRound } from 'lucide-react'
import type { Avatar } from '@/lib/avatars'
import { cn } from '@/lib/cn'
import { portraitShape } from './portraitStyles'
import { useTranslation } from '@/hooks/useTranslation'

/** A large avatar's picture, or an empty silhouette. Put it in an element with `portraitFrame`. */
export function AvatarPicture({ avatar }: { avatar?: Avatar }) {
  const { t } = useTranslation()

  return avatar ? (
    <img
      src={avatar.src}
      alt={t(avatar.description)}
      // Changing avatar swaps the picture, so it pops in each time.
      key={avatar.id}
      className={cn(portraitShape, 'block bg-velvet-900 motion-safe:animate-pop')}
    />
  ) : (
    <div className={cn(portraitShape, 'grid place-items-center bg-velvet-800')}>
      <CircleUserRound aria-hidden className="size-1/3 text-velvet-600" />
    </div>
  )
}
