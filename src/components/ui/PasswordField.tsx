import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { TextField, type TextFieldProps } from './TextField'
import { useTranslation } from '@/hooks/useTranslation'

/** Password input with a button to show or hide what's typed. */
export function PasswordField({ label, ...props }: Omit<TextFieldProps, 'type' | 'trailing'>) {
  const { language, t } = useTranslation()
  const [visible, setVisible] = useState(false)
  const Icon = visible ? EyeOff : Eye

  return (
    <TextField
      {...props}
      label={label}
      type={visible ? 'text' : 'password'}
      autoCapitalize="none"
      autoCorrect="off"
      spellCheck={false}
      trailing={
        <button
          type="button"
          aria-label={t(visible ? 'common.hideField' : 'common.showField', {
            field: label.toLocaleLowerCase(language),
          })}
          onClick={() => setVisible(!visible)}
          className="grid size-11 cursor-pointer place-items-center rounded-control text-ink-muted hover:text-ink"
        >
          <Icon aria-hidden className="size-5" />
        </button>
      }
    />
  )
}
