import { Camera, ImageUp, RotateCcw, Send, ShieldCheck, X } from 'lucide-react'
import { useCallback, useRef, useState, type ChangeEvent } from 'react'
import { useTranslation } from '@/hooks/useTranslation'
import { cameraAllowedHere } from '@/lib/camera'
import { PhotoProblem, photoFromFile, type PreparedPhoto } from '@/lib/photoImage'
import { Alert } from '../ui/Alert'
import { Button } from '../ui/Button'
import { PrivateCamera, type CameraState, type CameraTrouble } from './PrivateCamera'

type Stage =
  | { kind: 'choose' }
  | { kind: 'camera' }
  | { kind: 'preview'; photo: PreparedPhoto; from: 'camera' | 'file' }

/**
 * Taking or choosing a photo, then seeing it before deciding: send it, take or choose another, or
 * cancel. Nothing leaves the screen until Send is pressed, and the photo is only ever in this
 * screen's memory. Used by a photo turn, and by the camera check screen of test builds, so both
 * run the same code.
 */
export function PhotoCapture({
  cameraOffered,
  previewNote,
  sendLabel,
  onSend,
  onCameraChange,
}: {
  /** Whether the app may offer its own camera here. Choosing a picture is always offered. */
  cameraOffered: boolean
  /** Under the preview: who will see it, and how. */
  previewNote: string
  sendLabel: string
  /** Sends the photo. Returns what went wrong, or null once it's sent. */
  onSend: (photo: PreparedPhoto) => Promise<string | null>
  onCameraChange?: (state: CameraState) => void
}) {
  const { t } = useTranslation()
  const fileRef = useRef<HTMLInputElement>(null)
  const [stage, setStage] = useState<Stage>({ kind: 'choose' })
  const [canUseCamera, setCanUseCamera] = useState(() => cameraOffered && cameraAllowedHere())
  const [cameraNote, setCameraNote] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const camera = canUseCamera && cameraOffered

  const closeCamera = useCallback(() => setStage({ kind: 'choose' }), [])
  const cameraTrouble = useCallback(
    (trouble: CameraTrouble) => {
      setStage({ kind: 'choose' })
      if (trouble === 'lost') {
        setCameraNote(t('photos.turn.cameraLost'))
        return
      }
      setCanUseCamera(false)
      setCameraNote(
        trouble === 'denied' ? t('photos.turn.cameraDenied') : t('photos.turn.noCamera'),
      )
    },
    [t],
  )
  const openCamera = () => {
    setProblem(null)
    setCameraNote(null)
    setStage({ kind: 'camera' })
  }

  async function chosen(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    // So choosing the same file again still counts as a choice.
    event.target.value = ''
    if (!file) return
    setProblem(null)
    setBusy(true)
    try {
      setStage({ kind: 'preview', photo: await photoFromFile(file), from: 'file' })
    } catch (error) {
      setProblem(
        error instanceof PhotoProblem && error.reason === 'too_large'
          ? t('photos.turn.tooLarge')
          : t('photos.turn.unreadable'),
      )
    }
    setBusy(false)
  }

  async function send(photo: PreparedPhoto) {
    setBusy(true)
    setProblem(null)
    const failed = await onSend(photo)
    setBusy(false)
    if (failed) setProblem(failed)
    else setStage({ kind: 'choose' })
  }

  // No `capture` attribute: in the Android app that would have the phone's camera app write the
  // photo to a file. Without it, this only opens the picker, which writes nothing.
  const chooser = (
    <input
      ref={fileRef}
      type="file"
      accept="image/*"
      className="sr-only"
      tabIndex={-1}
      aria-hidden
      onChange={(event) => void chosen(event)}
    />
  )

  if (stage.kind === 'preview') {
    const { photo, from } = stage
    return (
      <div className="grid gap-3">
        {chooser}
        <img
          src={photo.preview}
          alt={t('photos.turn.previewAlt')}
          draggable={false}
          className="mx-auto max-h-[60vh] w-auto max-w-full rounded-card object-contain ring-1 ring-ivory-edge"
        />
        <p className="text-sm text-ink-muted">{previewNote}</p>
        {problem && <Alert>{problem}</Alert>}
        <div className="flex flex-wrap gap-3">
          <Button loading={busy} onClick={() => void send(photo)}>
            <Send aria-hidden className="size-5" />
            {sendLabel}
          </Button>
          <Button
            variant="secondary"
            disabled={busy}
            onClick={() => (from === 'camera' && camera ? openCamera() : fileRef.current?.click())}
          >
            <RotateCcw aria-hidden className="size-4.5" />
            {from === 'camera' && camera ? t('photos.turn.retake') : t('photos.turn.chooseAnother')}
          </Button>
          <Button
            variant="quiet"
            disabled={busy}
            onClick={() => {
              setProblem(null)
              setStage({ kind: 'choose' })
            }}
          >
            <X aria-hidden className="size-4.5" />
            {t('photos.turn.cancel')}
          </Button>
        </div>
      </div>
    )
  }

  if (stage.kind === 'camera') {
    return (
      <PrivateCamera
        onPhoto={(photo) => setStage({ kind: 'preview', photo, from: 'camera' })}
        onClose={closeCamera}
        onUnavailable={cameraTrouble}
        onChange={onCameraChange}
      />
    )
  }

  return (
    <div className="grid gap-3">
      {chooser}
      {cameraNote && <p className="text-sm text-ink-muted">{cameraNote}</p>}
      {problem && <Alert>{problem}</Alert>}
      <div className="flex flex-wrap gap-3">
        {camera && (
          <Button disabled={busy} onClick={openCamera}>
            <Camera aria-hidden className="size-5" />
            {t('photos.turn.openCamera')}
          </Button>
        )}
        <Button
          variant={camera ? 'secondary' : 'primary'}
          loading={busy}
          onClick={() => fileRef.current?.click()}
        >
          <ImageUp aria-hidden className="size-4.5" />
          {t('photos.turn.choose')}
        </Button>
      </div>
      <p className="flex items-start gap-2 text-sm text-ink-muted">
        <ShieldCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-club" />
        <span>
          {t('photos.turn.private')} {t('photos.turn.metadata')}
        </span>
      </p>
    </div>
  )
}
