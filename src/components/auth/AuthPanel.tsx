import type { ReactNode } from 'react'
import { PageHeader } from '@/components/PageHeader'
import { Card } from '@/components/ui/Card'

interface AuthPanelProps {
  title: string
  description: string
  children: ReactNode
  /** Links to other screens, shown below the card. */
  footer?: ReactNode
}

/** Shared frame for the login, registration and password screens. */
export function AuthPanel({ title, description, children, footer }: AuthPanelProps) {
  return (
    <div className="mx-auto max-w-md">
      <PageHeader title={title} description={description} />
      <Card className="mt-6">{children}</Card>
      {footer && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-2">{footer}</div>
      )}
    </div>
  )
}
