import { Camera, SwitchCamera, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useOnLeave } from '@/hooks/useOnLeave'
import { useTranslation } from '@/hooks/useTranslation'
import { cn } from '@/lib/cn'
import { PhotoProblem, photoFromVideo, type PreparedPhoto } from '@/lib/photoImage'
import { Alert } from '../ui/Alert'

export type Facing = 'user' | 'environment'

/** What the camera is doing, for the camera check screen. */
export interface CameraState {
  live: boolean
  facing: Facing
  /** How many cameras the device has, once the camera is on. */
  cameras: number
}

/** Why the camera can't be used: refused, missing or busy, or it stopped while in use. */
export type CameraTrouble = 'denied' | 'unavailable' | 'lost'

function stop(stream: MediaStream | null) {
  for (const track of stream?.getTracks() ?? []) {
    // Stopping it ourselves isn't losing it.
    track.onended = null
    track.stop()
  }
}

/**
 * The private camera: the device's camera inside the app, for a view-once photo, in a browser and
 * in the Android and iOS apps alike (their web view asks the phone for the camera). What it sees
 * stays on the screen; taking the photo keeps one frame in memory, and the camera turns off at
 * once. No file is written and nothing goes to the gallery, and the device's own camera light and
 * this screen's "Camera on" both show when it's on. Leaving the app or the tab turns it off.
 */
export function PrivateCamera({
  onPhoto,
  onClose,
  onUnavailable,
  onChange,
}: {
  onPhoto: (photo: PreparedPhoto) => void
  onClose: () => void
  /**
   * The camera couldn't start (`denied` when the player or the browser refused, `unavailable`
   * when there's none or it's busy), or stopped while in use (`lost`).
   */
  onUnavailable: (reason: CameraTrouble) => void
  onChange?: (state: CameraState) => void
}) {
  const { t } = useTranslation()
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [facing, setFacing] = useState<Facing>('environment')
  const [live, setLive] = useState(false)
  const [cameras, setCameras] = useState(0)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    const video = videoRef.current
    navigator.mediaDevices
      .getUserMedia({
        video: { facingMode: { ideal: facing }, width: { ideal: 1920 }, height: { ideal: 1920 } },
        audio: false,
      })
      .then(async (stream) => {
        if (cancelled || !video) return stop(stream)
        streamRef.current = stream
        // Another app took the camera, or it was unplugged.
        for (const track of stream.getVideoTracks()) {
          track.onended = () => {
            if (!cancelled) onUnavailable('lost')
          }
        }
        video.srcObject = stream
        await video.play().catch(() => undefined)
        if (cancelled) return
        // Counted before it shows as on, so the switch button is there from the start.
        const devices = await navigator.mediaDevices.enumerateDevices().catch(() => [])
        if (cancelled) return
        setCameras(devices.filter(({ kind }) => kind === 'videoinput').length)
        setLive(true)
      })
      .catch((error: unknown) => {
        if (cancelled) return
        const name = error instanceof DOMException ? error.name : ''
        onUnavailable(
          name === 'NotAllowedError' || name === 'SecurityError' ? 'denied' : 'unavailable',
        )
      })
    return () => {
      cancelled = true
      stop(streamRef.current)
      streamRef.current = null
      if (video) video.srcObject = null
    }
  }, [facing, onUnavailable])

  // Leaving the app, or this tab, turns the camera off.
  useOnLeave(onClose)

  useEffect(() => {
    onChange?.({ live, facing, cameras })
  }, [onChange, live, facing, cameras])

  async function take() {
    const video = videoRef.current
    if (!video || !live) return
    setBusy(true)
    setProblem(null)
    try {
      const photo = await photoFromVideo(video, facing === 'user')
      stop(streamRef.current)
      streamRef.current = null
      onPhoto(photo)
    } catch (error) {
      setProblem(
        error instanceof PhotoProblem && error.reason === 'too_large'
          ? t('photos.turn.tooLarge')
          : t('photos.turn.unreadable'),
      )
      setBusy(false)
    }
  }

  function switchCamera() {
    setLive(false)
    setFacing((current) => (current === 'user' ? 'environment' : 'user'))
  }

  return (
    <section aria-label={t('photos.camera.label')} className="grid gap-3">
      <div className="relative mx-auto aspect-[3/4] w-full max-w-sm overflow-hidden rounded-card bg-black ring-1 ring-champagne/30">
        <video
          ref={videoRef}
          playsInline
          muted
          disablePictureInPicture
          className={cn('size-full object-cover', facing === 'user' && '-scale-x-100')}
        />
        <p
          role="status"
          className="absolute top-3 left-3 flex items-center gap-2 rounded-full bg-black/65 px-3 py-1 text-sm font-semibold text-white"
        >
          <span
            aria-hidden
            className={cn('size-2.5 rounded-full', live ? 'bg-heart' : 'bg-white/50')}
          />
          {live ? t('photos.camera.on') : t('photos.camera.starting')}
        </p>
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 bg-linear-to-t from-black/75 to-transparent p-4">
          <button
            type="button"
            onClick={onClose}
            className="grid size-12 cursor-pointer place-items-center rounded-full bg-white/15 text-white ring-1 ring-white/40 hover:bg-white/25"
          >
            <X aria-hidden className="size-6" />
            <span className="sr-only">{t('photos.camera.close')}</span>
          </button>
          <button
            type="button"
            onClick={() => void take()}
            disabled={!live || busy}
            className="grid size-18 cursor-pointer place-items-center rounded-full bg-white text-wine ring-4 ring-white/40 disabled:cursor-default disabled:opacity-50"
          >
            <Camera aria-hidden className="size-8" />
            <span className="sr-only">{t('photos.camera.take')}</span>
          </button>
          {cameras > 1 ? (
            <button
              type="button"
              onClick={switchCamera}
              disabled={busy}
              className="grid size-12 cursor-pointer place-items-center rounded-full bg-white/15 text-white ring-1 ring-white/40 hover:bg-white/25"
            >
              <SwitchCamera aria-hidden className="size-6" />
              <span className="sr-only">{t('photos.camera.switch')}</span>
            </button>
          ) : (
            <span aria-hidden className="size-12" />
          )}
        </div>
      </div>
      {problem && <Alert>{problem}</Alert>}
    </section>
  )
}
