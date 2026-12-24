import { inspectJpeg, stripJpeg, toBase64, type JpegSize } from './jpeg'

/**
 * Turns what the private camera saw, or a picture chosen on the device, into the photo the app
 * sends: a new JPEG, drawn on a canvas, at most PHOTO_MAX_SIDE pixels on its longer side. Drawing
 * it again leaves behind everything the original carried besides the picture (where and when it
 * was taken, the camera, a thumbnail), and stripJpeg() takes out anything the browser's own
 * encoder adds. The database checks the result again (private.inspect_photo).
 *
 * Nothing is written anywhere: the photo exists only in memory until it's sent, and then not at
 * all on this device.
 */

/** The longer side of a photo the app sends, at most, in pixels. */
export const PHOTO_MAX_SIDE = 1280

/** The database accepts up to 1 MiB; the app stays under this. */
const MAX_BYTES = 1_000_000

/** A picture chosen on the device larger than this isn't even read. */
const MAX_FILE_BYTES = 40_000_000

/** Tried in order until the photo is small enough. */
const QUALITIES = [0.82, 0.72, 0.6]

export interface PreparedPhoto extends JpegSize {
  /** For the database: base64, without a data URL's prefix. */
  base64: string
  /** To show it before it's sent: a data: URL, which the app's security policy allows. */
  preview: string
}

/** Why a photo couldn't be prepared. */
export class PhotoProblem extends Error {
  readonly reason: 'unreadable' | 'too_large'

  constructor(reason: 'unreadable' | 'too_large') {
    super(reason)
    this.reason = reason
  }
}

function toBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality))
}

async function encode(
  source: CanvasImageSource,
  width: number,
  height: number,
  mirror: boolean,
): Promise<PreparedPhoto> {
  if (!width || !height) throw new PhotoProblem('unreadable')
  const scale = Math.min(1, PHOTO_MAX_SIDE / Math.max(width, height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(width * scale))
  canvas.height = Math.max(1, Math.round(height * scale))
  try {
    const context = canvas.getContext('2d')
    if (!context) throw new PhotoProblem('unreadable')
    if (mirror) {
      // As the front camera's preview showed it.
      context.translate(canvas.width, 0)
      context.scale(-1, 1)
    }
    context.drawImage(source, 0, 0, canvas.width, canvas.height)

    for (const quality of QUALITIES) {
      const blob = await toBlob(canvas, quality)
      if (!blob) throw new PhotoProblem('unreadable')
      const bytes = stripJpeg(new Uint8Array(await blob.arrayBuffer()))
      const size = bytes && inspectJpeg(bytes)
      if (!bytes || !size) throw new PhotoProblem('unreadable')
      if (bytes.length <= MAX_BYTES) {
        const base64 = toBase64(bytes)
        return { ...size, base64, preview: `data:image/jpeg;base64,${base64}` }
      }
    }
    throw new PhotoProblem('too_large')
  } finally {
    // Lets the browser free the pixels at once.
    canvas.width = 0
    canvas.height = 0
  }
}

/** What the private camera's video shows now. */
export function photoFromVideo(video: HTMLVideoElement, mirror: boolean): Promise<PreparedPhoto> {
  return encode(video, video.videoWidth, video.videoHeight, mirror)
}

/** A picture chosen on the device, or taken with its own camera app, upright. */
export async function photoFromFile(file: File): Promise<PreparedPhoto> {
  if (file.size > MAX_FILE_BYTES) throw new PhotoProblem('too_large')
  // Some phones give HEIC pictures no type: the browser decides whether it can read them.
  if (file.type && !file.type.startsWith('image/')) throw new PhotoProblem('unreadable')
  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  } catch {
    throw new PhotoProblem('unreadable')
  }
  try {
    return await encode(bitmap, bitmap.width, bitmap.height, false)
  } finally {
    bitmap.close()
  }
}
