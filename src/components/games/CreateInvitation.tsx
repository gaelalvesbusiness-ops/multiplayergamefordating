import { useState } from 'react'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useTranslation } from '@/hooks/useTranslation'
import { rememberSentInvitation } from '@/lib/invitationLink'
import { createInvitation } from '@/services/invitations'

/** Makes a new invitation. Its link then shows up in the list of pending ones. */
export function CreateInvitation({ onCreated }: { onCreated: () => Promise<void> }) {
  const { t } = useTranslation()
  const [creating, setCreating] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  async function create() {
    setCreating(true)
    setProblem(null)

    const { data, failure } = await createInvitation()
    if (failure) {
      setProblem(failure.message)
    } else {
      rememberSentInvitation(data.id, data.token)
      await onCreated()
    }
    setCreating(false)
  }

  return (
    <Card className="grid gap-5">
      <div>
        <h2 className="font-display text-2xl leading-tight font-semibold">
          {t('games.inviteSomeone')}
        </h2>
        <p className="mt-1 text-ink-muted">{t('games.create.description')}</p>
      </div>
      {problem && <Alert>{problem}</Alert>}
      <Button loading={creating} onClick={() => void create()}>
        {creating ? t('games.create.creating') : t('games.create.create')}
      </Button>
    </Card>
  )
}
