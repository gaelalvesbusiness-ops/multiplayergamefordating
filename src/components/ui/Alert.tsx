import { CircleAlert } from 'lucide-react'
import type { ReactNode } from 'react'

/** A problem with a whole form or link. Screen readers announce it. Use it inside a Card. */
export function Alert({ children }: { children: ReactNode }) {
  return (
    <div
      role="alert"
      className="flex gap-3 rounded-control bg-heart/10 p-4 text-ink ring-1 ring-heart/20 motion-safe:animate-rise"
    >
      <CircleAlert aria-hidden className="mt-0.5 size-5 shrink-0 text-heart" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}
