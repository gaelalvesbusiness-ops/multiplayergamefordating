import { UserRound } from 'lucide-react'
import { portraitCaption, portraitFrame, portraitShape } from '@/components/profile/portraitStyles'
import { cn } from '@/lib/cn'

interface HiddenPlayerCardProps {
  label: string
  className?: string
}

/** Stands in for the other player, face down, until their profile loads. */
export function HiddenPlayerCard({ label, className }: HiddenPlayerCardProps) {
  return (
    <figure className={cn(portraitFrame, className)}>
      <div aria-hidden className={cn(portraitShape, 'grid place-items-center card-back')}>
        <UserRound className="size-1/4 text-champagne/60" strokeWidth={1.5} />
      </div>
      <figcaption className={portraitCaption}>{label}</figcaption>
    </figure>
  )
}
