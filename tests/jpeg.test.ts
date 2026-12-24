// What a view-once photo may be: the app's check (src/lib/jpeg.ts) and the database's
// (private.inspect_photo, add_view_once_photos.sql) agree on every sample, and what the app sends
// after stripping a picture is always something the database accepts.
import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { inspectJpeg, stripJpeg, toBase64 } from '../src/lib/jpeg.ts'
import { createDatabase } from './database.ts'
import { ADOBE, COMMENT, EXIF, ICC, IPTC, sampleJpeg, XMP } from './jpegSamples.ts'

const db = await createDatabase()
after(() => db.close())

async function serverSize(bytes: Uint8Array) {
  const [row] = await db.owner<{ width: number | null; height: number | null }>(
    'select * from private.inspect_photo($1)',
    [bytes],
  )
  return row?.width === null || row?.width === undefined ? null : row
}

const ACCEPTED = {
  'a baseline JPEG, as a canvas makes it': sampleJpeg(),
  'without a JFIF header': sampleJpeg({ header: 'none' }),
  'with a colour profile': sampleJpeg({ extra: [ICC] }),
  'with Adobe’s colour transform': sampleJpeg({ extra: [ADOBE] }),
  'with a restart marker in its data': sampleJpeg({ hidden: [0xff, 0xd3] }),
  'a large one': sampleJpeg({ width: 1280, height: 960, size: 400_000 }),
}

const REFUSED = {
  'with Exif, where a camera writes the place, the time and itself': sampleJpeg({ extra: [EXIF] }),
  'with XMP': sampleJpeg({ extra: [XMP] }),
  'with IPTC': sampleJpeg({ extra: [IPTC] }),
  'with a comment': sampleJpeg({ extra: [COMMENT] }),
  'with a thumbnail in its JFIF header': sampleJpeg({ header: 'thumbnail' }),
  'with something after its end': sampleJpeg({ after: [0x50, 0x4b, 0x03, 0x04] }),
  'with Exif hidden in its data': sampleJpeg({ hidden: EXIF }),
  'with a marker hidden in its data': sampleJpeg({ hidden: [0xff, 0xfe, 0, 4, 1, 2] }),
  progressive: sampleJpeg({ frame: 0xc2 }),
  'cut short': sampleJpeg().subarray(0, 900),
  'a PNG': Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13]),
  empty: Buffer.alloc(0),
}

test('the app and the database accept the same pictures, and read the same size', async () => {
  for (const [name, bytes] of Object.entries(ACCEPTED)) {
    const size = inspectJpeg(bytes)
    assert.ok(size, name)
    assert.deepEqual(await serverSize(bytes), size, name)
  }
  assert.deepEqual(inspectJpeg(ACCEPTED['a large one']), { width: 1280, height: 960 })
})

test('both refuse anything that could carry more than the picture', async () => {
  for (const [name, bytes] of Object.entries(REFUSED)) {
    assert.equal(inspectJpeg(bytes), null, name)
    assert.equal(await serverSize(bytes), null, name)
  }
})

test('stripping takes out the metadata and what follows the end, and the database accepts it', async () => {
  const camera = sampleJpeg({ extra: [EXIF, XMP, IPTC, COMMENT, ICC], after: [1, 2, 3] })
  const stripped = stripJpeg(camera)
  assert.ok(stripped)
  assert.ok(stripped.length < camera.length)
  // Nothing of the camera's, the place or the comment is left anywhere in it.
  const text = Buffer.from(stripped).toString('latin1')
  for (const left of ['Exif', 'GPS', 'PhoneMaker', 'xap', 'Photoshop', 'taken at home']) {
    assert.ok(!text.includes(left), left)
  }
  assert.ok(text.includes('ICC_PROFILE'))
  assert.deepEqual(inspectJpeg(stripped), { width: 640, height: 480 })
  assert.deepEqual(await serverSize(stripped), { width: 640, height: 480 })
  // The picture itself is untouched: the same as the clean one with the same colour profile.
  assert.deepEqual(Buffer.from(stripped), sampleJpeg({ extra: [ICC] }))

  // A clean one stays exactly as it was.
  assert.deepEqual(Buffer.from(stripJpeg(sampleJpeg()) ?? []), sampleJpeg())
  // What can't be made into one the database accepts isn't.
  assert.equal(stripJpeg(REFUSED.progressive), null)
  assert.equal(stripJpeg(REFUSED['a PNG']), null)
  assert.equal(stripJpeg(REFUSED['cut short']), null)
})

test('base64 is what the database decodes', async () => {
  const bytes = sampleJpeg({ size: 100_000 })
  const encoded = toBase64(bytes)
  assert.equal(encoded, bytes.toString('base64'))
  const [{ same }] = await db.owner<{ same: boolean }>(`select decode($1, 'base64') = $2 as same`, [
    encoded,
    bytes,
  ])
  assert.equal(same, true)
})
