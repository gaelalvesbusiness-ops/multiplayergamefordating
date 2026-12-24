interface PageHeaderProps {
  title: string
  description: string
}

export function PageHeader({ title, description }: PageHeaderProps) {
  return (
    <header className="pt-4 md:pt-8">
      <h1 className="font-display text-4xl leading-[1.05] font-semibold tracking-tight text-white md:text-5xl">
        {title}
      </h1>
      <span aria-hidden className="mt-4 block h-px w-14 bg-champagne/70" />
      <p className="mt-4 max-w-2xl text-lg text-velvet-200">{description}</p>
    </header>
  )
}
