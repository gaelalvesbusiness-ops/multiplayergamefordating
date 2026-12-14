import { Check, Copy, Share2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { TextField } from '@/components/ui/TextField'
import { useTranslation } from '@/hooks/useTranslation'
import { APP_NAME } from '@/lib/app'
import { createInvitationLink } from '@/lib/invitationLink'

const COPIED_MESSAGE_MS = 2500

/** An invitation's link, with ways to send it to a friend. Use it inside a Card. */
export function ShareLink({ token }: { token: string }) {
  const { t } = useTranslation()
  const link = createInvitationLink(token)
  const field = useRef<HTMLInputElement>(null)
  const [copied, setCopied] = useState(false)
  const [copyFailed, setCopyFailed] = useState(false)

  // Mostly phones. It also needs a secure address, so check each time.
  const canShare = 'share' in navigator

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), COPIED_MESSAGE_MS)
    return () => clearTimeout(timer)
  }, [copied])

  async function copy() {
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
      setCopyFailed(false)
    } catch {
      // Some browsers don't allow it, so make copying by hand easy.
      field.current?.select()
      setCopyFailed(true)
    }
  }

  async function share() {
    try {
      await navigator.share({
        title: APP_NAME,
        text: t('games.share.message', { app: APP_NAME }),
        url: link,
      })
    } catch (error) {
      // Closing the share menu counts as an error, but the player meant to do that.
      const changedMind = error instanceof DOMException && error.name === 'AbortError'
      if (!changedMind) await copy()
    }
  }

  return (
    <div className="grid gap-4">
      <TextField
        ref={field}
        label={t('games.share.linkLabel')}
        readOnly
        value={link}
        onFocus={(event) => event.target.select()}
      />
      <div className="grid gap-3 sm:flex">
        {canShare && (
          <Button size="sm" onClick={() => void share()}>
            <Share2 aria-hidden className="size-5" />
            {t('games.share.shareLink')}
          </Button>
        )}
        <Button variant={canShare ? 'secondary' : 'primary'} size="sm" onClick={() => void copy()}>
          {copied ? (
            <Check aria-hidden className="size-5" />
          ) : (
            <Copy aria-hidden className="size-5" />
          )}
          {copied ? t('games.share.copied') : t('games.share.copyLink')}
        </Button>
      </div>
      <p role="status" className="sr-only">
        {copied && t('games.share.copiedStatus')}
      </p>
      {copyFailed && <Alert>{t('games.share.copyFailed')}</Alert>}
    </div>
  )
}
