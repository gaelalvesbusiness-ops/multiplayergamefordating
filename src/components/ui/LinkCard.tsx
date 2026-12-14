import { ChevronRight, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router'
import { useTilt } from '@/hooks/useTilt'
import { cn } from '@/lib/cn'

interface LinkCardProps {
  to: string
  title: string
  description: string
  icon: LucideIcon
  accent?: string
}

/** A card that is a single large link to another screen. It leans towards the mouse. */
export function LinkCard({
  to,
  title,
  description,
  icon: Icon,
  accent = 'text-ink',
}: LinkCardProps) {
  const ref = useTilt<HTMLAnchorElement>()

  return (
    <Link
      ref={ref}
      to={to}
      className="group relative flex h-full tilt items-center gap-4 rounded-card bg-ivory p-4 text-ink shadow-card ring-1 ring-white/70 transition duration-300 hover:-translate-y-1 hover:shadow-glow-lg active:translate-y-0 active:bg-ivory-tint sm:p-5"
    >
      <span
        aria-hidden
        className="tilt-glare -z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />
      <span
        className={cn(
          'grid size-13 shrink-0 place-items-center rounded-2xl bg-current/10 transition duration-300 group-hover:scale-110 group-hover:-rotate-6',
          accent,
        )}
      >
        <Icon aria-hidden className="size-6.5" />
      </span>
      <div className="min-w-0 flex-1">
        <h2 className="font-display text-xl leading-tight font-bold">{title}</h2>
        <p className="mt-0.5 text-ink-muted">{description}</p>
      </div>
      <ChevronRight
        aria-hidden
        className="size-5 shrink-0 text-ink-muted transition duration-300 group-hover:translate-x-1 group-hover:text-crimson"
      />
    </Link>
  )
}
