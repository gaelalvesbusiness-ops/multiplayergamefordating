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
      {/* A single card, face down: the deck's own back. */}
      <div aria-hidden className="rounded-card gold-frame p-px shadow-card">
        <div className="grid aspect-5/7 w-28 place-items-center rounded-[calc(var(--radius-card)-1px)] card-back">
          <span className="size-9 rotate-45 rounded-sm border border-champagne/60" />
        </div>
      </div>
      <h1 className="mt-8 font-display text-4xl leading-tight font-semibold text-white">{title}</h1>
      <p className="mt-3 text-lg text-balance text-velvet-200">{description}</p>
      {actions && <div className="mt-8 flex flex-wrap justify-center gap-4">{actions}</div>}
    </div>
  )
}
