import type { LucideIcon } from 'lucide-react'
import type { MessageKey } from '@/i18n/types'

export interface NavItem {
  to: string
  label: MessageKey
  description: MessageKey
  icon: LucideIcon
  /** Text colour class for the icon when it sits on a white card. */
  accent: string
}
