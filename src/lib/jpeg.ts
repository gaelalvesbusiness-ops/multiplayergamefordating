/**
 * JPEG pictures for view-once photos, as the database accepts them (private.inspect_photo,
 * supabase/migrations/20261227120000_add_view_once_photos.sql): a baseline JPEG with nothing in
 * it but the picture. No Exif or XMP (where a camera writes the place, the time and itself), no
 * IPTC, no comments, no thumbnail, and nothing after the picture's end.
 *
 * Browsers make baseline JPEGs from a canvas, but some add a segment of their own (an Exif one
 * with the picture's size, for example). stripJpeg() takes out everything the database would
 * refuse, before sending; inspectJpeg() checks the result by the same rules as the database.
 *
 * Imported by the tests too, so it imports nothing.
 */

const SOI = 0xd8
const EOI = 0xd9
const SOS = 0xda
const SOF0 = 0xc0
/** Huffman tables, quantization tables, a restart interval: always kept. */
const TABLES = new Set([0xc4, 0xdb, 0xdd])

const JFIF = [0x4a, 0x46, 0x49, 0x46, 0x00]
const ICC_PROFILE = [0x49, 0x43, 0x43, 0x5f, 0x50, 0x52, 0x4f, 0x46, 0x49, 0x4c, 0x45, 0x00]
const ADOBE = [0x41, 0x64, 0x6f, 0x62, 0x65]

export interface JpegSize {
  width: number
  height: number
}

interface Segment {
  marker: number
  /** Where it starts (its 0xFF) and where the next one does. */
  start: number
  end: number
}

/** The byte at `at`, or -1 past the end. */
function byteAt(bytes: Uint8Array, at: number): number {
  return bytes[at] ?? -1
}

function startsWith(bytes: Uint8Array, at: number, expected: readonly number[]): boolean {
  return expected.every((value, index) => byteAt(bytes, at + index) === value)
}

/**
 * The segments before the picture's data, the scan's header last, or null if `bytes` isn't laid
 * out as a JPEG.
 */
function headerSegments(bytes: Uint8Array): Segment[] | null {
  if (bytes.length < 4 || byteAt(bytes, 0) !== 0xff || byteAt(bytes, 1) !== SOI) return null
  const segments: Segment[] = []
  let at = 2
  for (;;) {
    if (at + 4 > bytes.length || byteAt(bytes, at) !== 0xff) return null
    const marker = byteAt(bytes, at + 1)
    const length = (byteAt(bytes, at + 2) << 8) | byteAt(bytes, at + 3)
    if (length < 2 || at + 2 + length > bytes.length) return null
    segments.push({ marker, start: at, end: at + 2 + length })
    if (marker === SOS) return segments
    at += 2 + length
  }
}

/** Whether the database keeps a segment before the picture's data, the frame aside. */
function allowed(bytes: Uint8Array, { marker, start, end }: Segment): boolean {
  const length = end - start - 2
  const payload = start + 4
  if (marker === 0xe0) {
    // A JFIF header, with no thumbnail.
    return (
      length === 16 &&
      startsWith(bytes, payload, JFIF) &&
      byteAt(bytes, payload + 12) === 0 &&
      byteAt(bytes, payload + 13) === 0
    )
  }
  if (marker === 0xe2) return length >= 16 && startsWith(bytes, payload, ICC_PROFILE)
  if (marker === 0xee) return length === 14 && startsWith(bytes, payload, ADOBE)
  return TABLES.has(marker) || marker === SOS
}

/** Whether the picture's data, from `from`, ends the file properly with nothing hidden in it. */
function dataIsClean(bytes: Uint8Array, from: number): boolean {
  const last = bytes.length - 2
  if (last < from || byteAt(bytes, last) !== 0xff || byteAt(bytes, last + 1) !== EOI) return false
  for (let at = from; at < last; at++) {
    if (byteAt(bytes, at) !== 0xff) continue
    const next = at + 1 < last ? byteAt(bytes, at + 1) : -1
    // A byte of data (0xFF 0x00) or a restart marker: nothing else can be in the data.
    if (next !== 0x00 && !(next >= 0xd0 && next <= 0xd7)) return false
    at++
  }
  return true
}

/**
 * The picture's size, if the database would accept `bytes` as it is (the size limits aside), or
 * null.
 */
export function inspectJpeg(bytes: Uint8Array): JpegSize | null {
  const segments = headerSegments(bytes)
  if (!segments) return null
  let size: JpegSize | null = null
  for (const segment of segments) {
    if (segment.marker === SOF0) {
      const at = segment.start + 4
      if (size || segment.end - segment.start < 13 || byteAt(bytes, at) !== 8) return null
      size = {
        height: (byteAt(bytes, at + 1) << 8) | byteAt(bytes, at + 2),
        width: (byteAt(bytes, at + 3) << 8) | byteAt(bytes, at + 4),
      }
      if (size.width === 0 || size.height === 0) return null
    } else if (!allowed(bytes, segment)) {
      return null
    }
  }
  const scan = segments.at(-1)
  if (!size || !scan || !dataIsClean(bytes, scan.end)) return null
  return size
}

/**
 * `bytes` without the segments the database refuses before the picture's data, and without
 * anything after its end: what a browser's encoder may add, or what was there before. Null if it
 * isn't a baseline JPEG at all (a progressive one, for example).
 */
export function stripJpeg(bytes: Uint8Array): Uint8Array | null {
  const segments = headerSegments(bytes)
  if (!segments) return null
  const kept: Uint8Array[] = [bytes.subarray(0, 2)]
  for (const segment of segments) {
    if (segment.marker === SOF0 || allowed(bytes, segment)) {
      kept.push(bytes.subarray(segment.start, segment.end))
    } else if (segment.marker >= 0xc1 && segment.marker <= 0xcf && !TABLES.has(segment.marker)) {
      // Another kind of frame (progressive, lossless...): not one the database accepts.
      return null
    }
  }
  const scan = segments.at(-1)
  if (!scan) return null
  // The data runs to the first marker that isn't a byte of data or a restart: the picture's end.
  let end = -1
  for (let at = scan.end; at + 1 < bytes.length; at++) {
    if (byteAt(bytes, at) !== 0xff) continue
    const next = byteAt(bytes, at + 1)
    if (next === 0x00 || (next >= 0xd0 && next <= 0xd7)) {
      at++
      continue
    }
    end = next === EOI ? at + 2 : -1
    break
  }
  if (end < 0) return null
  kept.push(bytes.subarray(scan.end, end))

  const result = new Uint8Array(kept.reduce((total, part) => total + part.length, 0))
  let at = 0
  for (const part of kept) {
    result.set(part, at)
    at += part.length
  }
  return result
}

/** Base64, as the database decodes it, without a data URL's prefix. */
export function toBase64(bytes: Uint8Array): string {
  let binary = ''
  // In pieces: String.fromCharCode takes only so many arguments.
  for (let at = 0; at < bytes.length; at += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(at, at + 0x8000))
  }
  return btoa(binary)
}
