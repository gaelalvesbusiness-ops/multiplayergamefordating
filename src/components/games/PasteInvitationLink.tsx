import { ClipboardPaste } from 'lucide-react'
import { useId, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { TextField } from '@/components/ui/TextField'
import { useTranslation } from '@/hooks/useTranslation'
import { readPastedInvitation, type InvitationKind } from '@/lib/pastedInvitation'

/**
 * Where a player pastes an invitation link someone sent them. In the Android and iOS apps a link
 * can't open the app from a chat or a browser, so this is how it's opened there; on the web it
 * also helps when the link was copied to another device. Opens the invitation's own page, which
 * takes the token out of the address at once, as when a link is opened.
 */
export function PasteInvitationLink({ kind }: { kind: InvitationKind }) {
  const { t } = useTranslation()
  const id = useId()
  const navigate = useNavigate()
  const [text, setText] = useState('')
  const [problem, setProblem] = useState<string | null>(null)
  const texts = kind === 'couple' ? 'couples.invite.paste' : 'games.paste'

  function open(event: FormEvent) {
    event.preventDefault()
    const page = readPastedInvitation(text, kind)
    if (!page) return setProblem(t('games.paste.notALink'))
    setText('')
    void navigate(page)
  }

  return (
    <Card className="grid content-start gap-4">
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className="grid size-10 shrink-0 place-items-center rounded-full bg-crimson/10 text-crimson ring-1 ring-crimson/20"
        >
          <ClipboardPaste className="size-5" />
        </span>
        <div className="grid min-w-0 gap-1">
          <h3 id={id} className="font-display text-xl font-semibold">
            {t(`${texts}.title`)}
          </h3>
          <p className="text-ink-muted">{t(`${texts}.text`)}</p>
        </div>
      </div>
      <form aria-labelledby={id} className="grid gap-3" noValidate onSubmit={open}>
        <TextField
          label={t('games.paste.label')}
          value={text}
          error={problem ?? undefined}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="go"
          onChange={(event) => {
            setText(event.target.value)
            setProblem(null)
          }}
        />
        <Button type="submit" className="justify-self-start" disabled={text.trim() === ''}>
          {t('games.paste.open')}
        </Button>
      </form>
    </Card>
  )
}
