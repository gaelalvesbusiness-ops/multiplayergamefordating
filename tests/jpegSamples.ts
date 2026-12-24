// JPEG files for the tests of view-once photos, built byte by byte: laid out exactly as a real
// one (segments, a frame, a scan, the picture's data, its end), with made-up picture data. The
// server and the app never decode the picture, only check how it's laid out, so these are enough.

function segment(marker: number, payload: number[]): number[] {
  const length = payload.length + 2
  return [0xff, marker, length >> 8, length & 255, ...payload]
}

const ascii = (text: string) => [...text].map((letter) => letter.charCodeAt(0))

/** A JFIF header, with no thumbnail unless asked. */
export function jfif(thumbnail = false): number[] {
  const header = [...ascii('JFIF'), 0, 1, 1, 0, 0, 1, 0, 1]
  return segment(0xe0, thumbnail ? [...header, 1, 1, 255, 0, 0] : [...header, 0, 0])
}

/** What a phone's camera writes: Exif, with the camera's make and a GPS position. */
export const EXIF = segment(0xe1, [
  ...ascii('Exif'),
  0,
  0,
  ...ascii('MM'),
  0,
  42,
  ...ascii('PhoneMaker X1'),
  0,
  ...ascii('GPS -23.5505 -46.6333'),
  0,
])
export const XMP = segment(0xe1, [...ascii('http://ns.adobe.com/xap/1.0/'), 0, ...ascii('<x/>')])
export const IPTC = segment(0xed, [...ascii('Photoshop 3.0'), 0, ...ascii('8BIM')])
export const COMMENT = segment(0xfe, ascii('taken at home'))
export const ICC = segment(0xe2, [
  ...ascii('ICC_PROFILE'),
  0,
  1,
  1,
  ...new Array<number>(20).fill(7),
])
export const ADOBE = segment(0xee, [...ascii('Adobe'), 0, 100, 0, 0, 0, 0, 1])

interface Options {
  width?: number
  height?: number
  /** How many bytes of picture data. */
  size?: number
  /** Segments before the tables, after the JFIF header. */
  extra?: number[][]
  /** Leave out the JFIF header, or give it a thumbnail. */
  header?: 'jfif' | 'none' | 'thumbnail'
  /** The frame's marker: 0xC0 for baseline, 0xC2 for progressive. */
  frame?: number
  /** Bytes put inside the picture's data, as they are. */
  hidden?: number[]
  /** Bytes after the picture's end. */
  after?: number[]
}

/** A JPEG laid out as browsers make them from a canvas, unless the options say otherwise. */
export function sampleJpeg({
  width = 640,
  height = 480,
  size = 2000,
  extra = [],
  header = 'jfif',
  frame = 0xc0,
  hidden = [],
  after = [],
}: Options = {}): Buffer {
  const tables = segment(0xdb, [0, ...new Array<number>(64).fill(3)])
  const huffman = segment(0xc4, [0, ...new Array<number>(16).fill(0)])
  const sof = segment(frame, [8, height >> 8, height & 255, width >> 8, width & 255, 1, 1, 0x11, 0])
  const scan = segment(0xda, [1, 1, 0, 0, 63, 0])
  const data: number[] = []
  // Made up, but as the encoder writes it: every 0xFF is followed by 0x00.
  let seed = 7
  for (let index = 0; index < size; index++) {
    seed = (seed * 1103515245 + 12345) % 2147483648
    const byte = seed >> 23
    data.push(byte)
    if (byte === 0xff) data.push(0)
  }
  data.splice(Math.floor(data.length / 2), 0, ...hidden)
  return Buffer.from([
    0xff,
    0xd8,
    ...(header === 'none' ? [] : jfif(header === 'thumbnail')),
    ...extra.flat(),
    ...tables,
    ...huffman,
    ...sof,
    ...scan,
    ...data,
    0xff,
    0xd9,
    ...after,
  ])
}
