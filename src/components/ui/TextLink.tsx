import type { ComponentProps } from 'react'
import { Link } from 'react-router'
import { cn } from '@/lib/cn'

/** Underlined link, tall enough to tap. It takes the colour of the text around it. */
export function TextLink({ className, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(
        'inline-flex min-h-11 items-center font-semibold underline underline-offset-4',
        className,
      )}
      {...props}
    />
  )
}
