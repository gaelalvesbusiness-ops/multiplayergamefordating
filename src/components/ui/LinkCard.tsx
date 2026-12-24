import { ChevronRight, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router'
import { cn } from '@/lib/cn'

interface LinkCardProps {
  to: string
  title: string
  description: string
  icon: LucideIcon
  accent?: string
}

/** A card that is a single large link to another screen. */
export function LinkCard({
  to,
  title,
  description,
  icon: Icon,
  accent = 'text-ink',
}: LinkCardProps) {
  return (
    <Link
      to={to}
      className="group relative flex h-full items-center gap-4 rounded-card bg-ivory p-4 text-ink shadow-card ring-1 ring-white/40 transition duration-200 hover:-translate-y-0.5 hover:ring-champagne/60 active:translate-y-0 active:bg-ivory-tint sm:p-5"
    >
      <span
        className={cn(
          'grid size-12 shrink-0 place-items-center rounded-control bg-current/8 ring-1 ring-current/15',
          accent,
        )}
      >
        <Icon aria-hidden className="size-6" />
      </span>
      <div className="min-w-0 flex-1">
        <h2 className="font-display text-xl leading-tight font-semibold">{title}</h2>
        <p className="mt-0.5 text-ink-muted">{description}</p>
      </div>
      <ChevronRight
        aria-hidden
        className="size-5 shrink-0 text-ink-muted transition duration-200 group-hover:translate-x-0.5 group-hover:text-crimson"
      />
    </Link>
  )
}
