import { LoaderPinwheel } from 'lucide-react'
import type { Segment } from '@/content/truthOrDare'
import { cn } from '@/lib/cn'
import { SEGMENT_LOOK } from './segmentStyles'

/**
 * A medallion: the game's wheel on wine, or a segment's sign in the segment's colour, as on the
 * wheel.
 */
export function TruthOrDareMedallion({
  segment,
  size = 'md',
}: {
  segment?: Segment
  size?: 'sm' | 'md'
}) {
  const look = segment ? SEGMENT_LOOK[segment] : null
  const Icon = look ? look.icon : LoaderPinwheel
  return (
    <span
      aria-hidden
      className={cn(
        'grid shrink-0 place-items-center rounded-full ring-1 ring-champagne/40',
        !look && 'bg-wine text-champagne',
        size === 'sm' ? 'size-9' : 'size-12',
      )}
      style={look ? { backgroundColor: look.fill, color: look.text } : undefined}
    >
      <Icon className={size === 'sm' ? 'size-4.5' : 'size-6'} />
    </span>
  )
}
