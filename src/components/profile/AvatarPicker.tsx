import { Check } from 'lucide-react'
import { useId, type ChangeEventHandler } from 'react'
import { avatars } from '@/lib/avatars'
import { cn } from '@/lib/cn'
import { portraitShape } from './portraitStyles'
import { useTranslation } from '@/hooks/useTranslation'

interface AvatarPickerProps {
  name: string
  /** The id of the selected avatar, or an empty string. */
  value: string
  error?: string
  onChange: ChangeEventHandler<HTMLInputElement>
}

/** Grid of avatars to choose one from. Use it inside a Card. */
export function AvatarPicker({ name, value, error, onChange }: AvatarPickerProps) {
  const { t } = useTranslation()
  const errorId = useId()

  return (
    <fieldset aria-describedby={error ? errorId : undefined}>
      <legend className="font-semibold text-ink">{t('profile.form.avatarLabel')}</legend>
      {error && (
        <p id={errorId} className="mt-1 text-sm font-semibold text-heart">
          {error}
        </p>
      )}
      <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4 sm:gap-4 lg:grid-cols-6">
        {avatars.map((avatar) => (
          // "relative" keeps the hidden radio button next to its picture, so focusing it doesn't move the page.
          <label key={avatar.id} className="relative cursor-pointer">
            <input
              type="radio"
              name={name}
              value={avatar.id}
              checked={avatar.id === value}
              onChange={onChange}
              className="peer sr-only"
            />
            <img
              src={avatar.src}
              alt={t(avatar.description)}
              className={cn(
                portraitShape,
                'block bg-velvet-900 ring-1 ring-ivory-edge outline-offset-4 outline-crimson transition duration-200 peer-checked:shadow-glow-lg peer-checked:ring-3 peer-checked:ring-crimson peer-focus-visible:outline-3 hover:-translate-y-0.5 hover:ring-crimson/50',
              )}
            />
            <span
              aria-hidden
              className="absolute -right-2 -bottom-2 hidden size-8 place-items-center rounded-full border-3 border-ivory bg-crimson text-white shadow-card peer-checked:grid motion-safe:peer-checked:animate-pop"
            >
              <Check className="size-4 stroke-3" />
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
