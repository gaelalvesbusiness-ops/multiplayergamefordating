import { CircleCheck } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { Card } from './Card'

/** Confirms that something worked. Takes focus so screen readers read it out. */
export function SuccessNotice({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    ref.current?.focus()
    window.scrollTo(0, 0)
  }, [])

  return (
    <Card ref={ref} tabIndex={-1} className="flex items-center gap-3 outline-none">
      <CircleCheck aria-hidden className="size-6 shrink-0 text-club" />
      <p className="font-semibold">{children}</p>
    </Card>
  )
}
