import { useRef, useState, type ChangeEvent, type SubmitEvent } from 'react'
import { translate } from '@/i18n/translate'

type Values = Record<string, string | boolean>
type Errors<T> = Partial<Record<keyof T, string>>
type KeysOfType<T, V> = { [K in keyof T]: T[K] extends V ? K : never }[keyof T] & string

interface FormOptions<T> {
  initialValues: T
  validate: (values: T) => Errors<T>
  /**
   * Resolves to null if it worked. Otherwise, to a message about the whole form,
   * or to messages for the fields that need fixing.
   */
  onSubmit: (values: T) => Promise<string | Errors<T> | null>
}

/** State for a form: its values, validation messages, and whether it's being sent. */
export function useForm<T extends Values>({ initialValues, validate, onSubmit }: FormOptions<T>) {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState<Errors<T>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  // The state only changes on the next render, which a second press can beat.
  const isSubmitting = useRef(false)

  function change(name: keyof T, value: string | boolean) {
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  /** Shows messages next to their fields, and moves to the first one. Returns whether there were any. */
  function showErrors(form: HTMLFormElement, found: Errors<T>): boolean {
    setErrors(found)

    const firstInvalid = Object.keys(values).find((name) => found[name])
    if (!firstInvalid) return false

    const field = form.elements.namedItem(firstInvalid)
    // A group of radio buttons comes back as a list.
    const control = field instanceof RadioNodeList ? field[0] : field
    if (control instanceof HTMLElement) control.focus()
    return true
  }

  async function submit(form: HTMLFormElement) {
    if (isSubmitting.current) return
    setFormError(null)
    if (showErrors(form, validate(values))) return

    isSubmitting.current = true
    setSubmitting(true)
    try {
      const failure = await onSubmit(values)
      if (typeof failure === 'string') setFormError(failure)
      else if (failure) showErrors(form, failure)
    } catch {
      setFormError(translate('failures.unknown'))
    } finally {
      isSubmitting.current = false
      setSubmitting(false)
    }
  }

  return {
    values,
    formError,
    submitting,
    formProps: {
      noValidate: true,
      onSubmit: (event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault()
        void submit(event.currentTarget)
      },
    },
    textField: (name: KeysOfType<T, string>) => ({
      name,
      value: values[name] as string,
      error: errors[name],
      onChange: (event: ChangeEvent<HTMLInputElement>) => change(name, event.target.value),
    }),
    checkbox: (name: KeysOfType<T, boolean>) => ({
      name,
      checked: values[name] as boolean,
      error: errors[name],
      onChange: (event: ChangeEvent<HTMLInputElement>) => change(name, event.target.checked),
    }),
  }
}
