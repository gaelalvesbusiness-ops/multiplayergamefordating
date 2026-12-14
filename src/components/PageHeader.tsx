interface PageHeaderProps {
  title: string
  description: string
}

export function PageHeader({ title, description }: PageHeaderProps) {
  return (
    <header className="pt-4 md:pt-8">
      <h1 className="font-display text-4xl leading-none font-extrabold tracking-tight text-white md:text-5xl">
        {title}
      </h1>
      <span
        aria-hidden
        className="mt-4 block h-1.5 w-16 rounded-full bg-linear-to-r from-champagne via-flame to-crimson shadow-glow"
      />
      <p className="mt-4 text-lg text-velvet-200">{description}</p>
    </header>
  )
}
