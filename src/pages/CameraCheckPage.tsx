import { Capacitor } from '@capacitor/core'
import { useCallback, useRef, useState } from 'react'
import { PageHeader } from '@/components/PageHeader'
import { Card } from '@/components/ui/Card'
import { PhotoCapture } from '@/components/viewOncePhotos/PhotoCapture'
import type { CameraState } from '@/components/viewOncePhotos/PrivateCamera'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useTranslation } from '@/hooks/useTranslation'
import { cameraAllowedHere } from '@/lib/camera'
import { inspectJpeg } from '@/lib/jpeg'

/**
 * The camera check, in the development server and the camera test build only (__CAMERA_CHECK__):
 * the private camera and the photo picker exactly as a photo turn uses them, with what happened
 * listed, so they can be tested on a phone without a database. "Sending" only checks the photo
 * the way the server would. Nothing is sent or saved, and the camera is offered whatever the
 * database's switches say.
 */
export function CameraCheckPage() {
  const { t } = useTranslation()
  useDocumentTitle(t('photos.check.title'))
  const [log, setLog] = useState<string[]>([])
  const [result, setResult] = useState<string | null>(null)
  const last = useRef<CameraState | null>(null)
  const platform = Capacitor.getPlatform()

  const cameraChanged = useCallback(
    (state: CameraState) => {
      const before = last.current
      last.current = state
      if (state.live && (!before?.live || before.facing !== state.facing)) {
        const facing = t(`photos.check.facings.${state.facing}`)
        setLog((lines) => [
          ...lines,
          t('photos.check.on', { facing, count: String(state.cameras) }),
        ])
      } else if (!state.live && before?.live) {
        setLog((lines) => [...lines, t('photos.check.off')])
      }
    },
    [t],
  )

  return (
    <div className="grid max-w-2xl gap-6">
      <PageHeader title={t('photos.check.title')} description={t('photos.check.intro')} />
      <Card className="grid gap-4">
        <ul className="grid gap-1 text-sm text-ink-muted">
          <li>
            {t('photos.check.where', {
              platform: t(
                `photos.check.platforms.${platform === 'android' || platform === 'ios' ? platform : 'web'}`,
              ),
            })}
          </li>
          <li>
            {t('photos.check.allowed', {
              answer: cameraAllowedHere() ? t('photos.check.yes') : t('photos.check.no'),
            })}
          </li>
        </ul>
        <PhotoCapture
          cameraOffered
          previewNote={t('photos.check.previewNote')}
          sendLabel={t('photos.check.send')}
          onCameraChange={cameraChanged}
          onSend={(photo) => {
            const bytes = Uint8Array.from(atob(photo.base64), (character) =>
              character.charCodeAt(0),
            )
            const size = inspectJpeg(bytes)
            if (!size) return Promise.resolve(t('photos.check.failed'))
            setResult(
              t('photos.check.result', {
                width: String(size.width),
                height: String(size.height),
                size: String(Math.ceil(bytes.length / 1024)),
              }),
            )
            return Promise.resolve(null)
          }}
        />
        {result && (
          <p role="status" className="text-sm font-semibold text-club">
            {result}
          </p>
        )}
        {log.length > 0 && (
          <section className="grid gap-1">
            <h2 className="font-semibold">{t('photos.check.log')}</h2>
            <ol className="grid gap-0.5 text-sm text-ink-muted">
              {log.map((line, index) => (
                <li key={index}>{line}</li>
              ))}
            </ol>
          </section>
        )}
      </Card>
    </div>
  )
}
