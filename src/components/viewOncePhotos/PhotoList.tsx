import { Camera, Eye, Flag, Hourglass, Trash2, X } from 'lucide-react'
import { useCallback, useState } from 'react'
import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'
import { formatDeadline } from '@/lib/dates'
import type { GamePhoto, PhotoActions, PhotoStatus } from '@/services/photos'
import { PHOTO_REPORT_REASONS } from '@/services/safety'
import { ReportForm } from '../safety/ReportForm'
import { Alert } from '../ui/Alert'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { PhotoViewer } from './PhotoViewer'

const STATUS_LOOK: Record<PhotoStatus, string> = {
  waiting: 'bg-crimson/10 text-crimson',
  opened: 'bg-club/10 text-club',
  declined: 'bg-ivory-tint text-ink-muted ring-1 ring-ivory-edge',
  expired: 'bg-ivory-tint text-ink-muted ring-1 ring-ivory-edge',
  removed: 'bg-ivory-tint text-ink-muted ring-1 ring-ivory-edge',
}

/**
 * A game's view-once photos: for the player each was sent to, open it (once) or decline it, and
 * report it; for the player who sent it, whether it was opened, and taking it back while it
 * waits. Never a preview: the picture comes only when it's opened. Nothing shows until there's a
 * photo. Verdade ou Desafio and Cartas da Sedução each give their own functions (`actions`).
 */
export function PhotoList({
  photos,
  partner,
  describe,
  actions,
  onChange,
}: {
  photos: GamePhoto[]
  partner: { id: string; username: string }
  /** What the photo was for, under its heading. */
  describe: (photo: GamePhoto) => string | null
  actions: PhotoActions
  /** Something changed: read the photos again. */
  onChange: () => void
}) {
  const { t } = useTranslation()
  const [viewing, setViewing] = useState<{ photoId: string; image: string } | null>(null)
  const [reporting, setReporting] = useState<string | null>(null)
  // The picture goes with the viewer: nothing keeps it once it's closed.
  const closeViewer = useCallback(() => setViewing(null), [])

  if (photos.length === 0) return null

  const reported = photos.find(({ id }) => id === reporting)
  return (
    <section className="grid gap-3">
      <h2 className="font-display text-xl font-semibold text-white">{t('photos.list.heading')}</h2>
      {photos.map((photo) =>
        photo.id === reported?.id ? (
          <ReportForm
            key={photo.id}
            player={partner}
            context="photo"
            reasons={PHOTO_REPORT_REASONS}
            send={(report) => actions.report(photo.id, report)}
            onCancel={() => setReporting(null)}
            onDone={() => {
              setReporting(null)
              onChange()
            }}
          />
        ) : (
          <PhotoRow
            key={photo.id}
            photo={photo}
            username={partner.username}
            description={describe(photo)}
            actions={actions}
            onOpened={(image) => setViewing({ photoId: photo.id, image })}
            onReport={() => setReporting(photo.id)}
            onChange={onChange}
          />
        ),
      )}
      {viewing && (
        <PhotoViewer
          image={viewing.image}
          username={partner.username}
          onClose={closeViewer}
          onReport={() => {
            setReporting(viewing.photoId)
            setViewing(null)
          }}
        />
      )}
    </section>
  )
}

function PhotoRow({
  photo,
  username,
  description,
  actions,
  onOpened,
  onReport,
  onChange,
}: {
  photo: GamePhoto
  username: string
  description: string | null
  actions: PhotoActions
  onOpened: (image: string) => void
  onReport: () => void
  onChange: () => void
}) {
  const { t } = useTranslation()
  const [busy, setBusy] = useState<'open' | 'close' | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const toMe = !photo.sentByMe
  const waiting = photo.status === 'waiting'

  async function open() {
    setBusy('open')
    setProblem(null)
    const { data, failure } = await actions.open(photo.id)
    setBusy(null)
    if (failure) setProblem(failure.message)
    else if (data.image) onOpened(data.image)
    else if (data.status === 'opened') setProblem(t('photos.list.alreadyOpened'))
    onChange()
  }

  async function close() {
    setBusy('close')
    setProblem(null)
    const { failure } = await actions.close(photo.id)
    setBusy(null)
    if (failure) setProblem(failure.message)
    onChange()
  }

  return (
    <Card className="grid gap-3 p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className="grid size-10 shrink-0 place-items-center rounded-full bg-wine text-champagne ring-1 ring-champagne/40"
        >
          <Camera className="size-5" />
        </span>
        <div className="grid min-w-0 flex-1 gap-1">
          <h3 className="font-display text-lg leading-tight font-semibold wrap-anywhere">
            {toMe
              ? t('photos.list.fromThem', { username })
              : t('photos.list.fromYou', { username })}
          </h3>
          {description && <p className="text-sm text-ink-muted">{description}</p>}
          <p className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                'rounded-full px-3 py-0.5 text-sm font-semibold',
                STATUS_LOOK[photo.status],
              )}
            >
              {t(`photos.list.statuses.${photo.status}`)}
            </span>
            {waiting && (
              <span className="flex items-center gap-1 text-sm text-ink-muted">
                <Hourglass aria-hidden className="size-3.5" />
                {t('photos.list.until', { date: formatDeadline(photo.expiresAt) })}
              </span>
            )}
          </p>
        </div>
      </div>

      {problem && <Alert>{problem}</Alert>}

      {toMe && waiting && (
        <>
          <p className="text-sm text-ink-muted">{t('photos.list.openHint')}</p>
          <div className="flex flex-wrap gap-3">
            <Button
              size="sm"
              loading={busy === 'open'}
              disabled={busy !== null}
              onClick={() => void open()}
            >
              <Eye aria-hidden className="size-4.5" />
              {t('photos.list.open')}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              loading={busy === 'close'}
              disabled={busy !== null}
              onClick={() => void close()}
            >
              <X aria-hidden className="size-4.5" />
              {t('photos.list.decline')}
            </Button>
          </div>
        </>
      )}

      {!toMe && waiting && (
        <div>
          <Button
            variant="secondary"
            size="sm"
            loading={busy === 'close'}
            onClick={() => void close()}
          >
            <Trash2 aria-hidden className="size-4.5" />
            {t('photos.list.unsend')}
          </Button>
        </div>
      )}

      {toMe &&
        (photo.reportedByMe ? (
          <p className="text-sm font-semibold text-ink">{t('photos.list.reported')}</p>
        ) : (
          photo.status !== 'expired' &&
          photo.status !== 'removed' && (
            <div>
              <Button variant="quiet" size="sm" className="px-0 text-crimson" onClick={onReport}>
                <Flag aria-hidden className="size-4" />
                {t('photos.list.report')}
              </Button>
            </div>
          )
        ))}
    </Card>
  )
}
