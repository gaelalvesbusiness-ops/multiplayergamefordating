import type { LucideIcon } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'

interface SuccessPanelProps {
  icon: LucideIcon
  children: ReactNode
}

/** Replaces a form once it has worked. Takes focus so screen readers read it out. */
export function SuccessPanel({ icon: Icon, children }: SuccessPanelProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    ref.current?.focus()
    window.scrollTo(0, 0)
  }, [])

  return (
    <div ref={ref} tabIndex={-1} className="grid justify-items-start gap-4 outline-none">
      <Icon aria-hidden className="size-10 text-club" />
      {children}
    </div>
  )
}
