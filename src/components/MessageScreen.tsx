import { HeartCrack } from 'lucide-react'
import type { ReactNode } from 'react'

interface MessageScreenProps {
  title: string
  description: string
  actions?: ReactNode
}

/** Full-screen message for dead ends such as missing pages and errors. */
export function MessageScreen({ title, description, actions }: MessageScreenProps) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-5 py-10 text-center md:py-16">
      <div aria-hidden className="motion-safe:animate-float">
        <div className="grid aspect-5/7 w-32 -rotate-6 place-items-center rounded-card border-6 border-ivory shadow-glow-lg card-back">
          <HeartCrack className="size-12 fill-white/25 text-white" />
        </div>
      </div>
      <h1 className="mt-8 font-display text-4xl leading-none font-extrabold text-balance text-white">
        {title}
      </h1>
      <p className="mt-3 text-lg text-balance text-velvet-200">{description}</p>
      {actions && <div className="mt-8 flex flex-wrap justify-center gap-4">{actions}</div>}
    </div>
  )
}
