import { Check } from 'lucide-react'
import { useId, type ChangeEventHandler } from 'react'
import { avatars } from '@/lib/avatars'
import { cn } from '@/lib/cn'
import { burstFrom } from '@/lib/effects'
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
              onChange={(event) => {
                burstFrom(event.currentTarget.closest('label'), {
                  fromEdge: true,
                  count: 9,
                  distance: 50,
                })
                onChange(event)
              }}
              className="peer sr-only"
            />
            <img
              src={avatar.src}
              alt={t(avatar.description)}
              className={cn(
                portraitShape,
                'block bg-velvet-900 ring-2 ring-ivory-edge outline-offset-4 outline-crimson transition duration-300 peer-checked:scale-[1.05] peer-checked:shadow-glow-lg peer-checked:ring-4 peer-checked:ring-crimson peer-focus-visible:outline-3 hover:-translate-y-1 hover:shadow-glow hover:brightness-110',
              )}
            />
            <span
              aria-hidden
              className="absolute -right-2 -bottom-2 hidden size-8 place-items-center rounded-full border-3 border-ivory passion-gradient text-white shadow-glow peer-checked:grid motion-safe:peer-checked:animate-pop"
            >
              <Check className="size-4 stroke-3" />
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
