// The app's pictures for the `premium-3d` look: the 12 characters the client agreed with on
// 25 December 2026 (reported by the owner; docs/milestone-3/avatar-concept-design/).
//
// Each comes from its approved preview's portrait panel
// (docs/milestone-3/avatar-concept-design/previews/mfg-av_<character>_portrait_preview_v01.png):
// a 4:5 cut, the panel's full width, from 130 px below its top (the eyes then sit a little under half-way down), scaled to 640 × 800 and saved as
// WebP under 150 KB in src/assets/avatars/styles/premium-3d/<avatar id>.webp. Nothing else in the
// picture changes. The previews are about 512 px wide, so the pictures are scaled up by about a
// quarter; full-size renders can replace them later with no change to the code.
//
//   node scripts/premium-avatars.ts            writes the 12 pictures and an inventory
//   node scripts/premium-avatars.ts --check    only checks the pictures already there
//
// Needs Chrome (tests/browser/chrome.ts finds it; CHROME_PATH overrides). Nothing leaves this
// computer.
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { Chrome, findChrome } from '../tests/browser/chrome.ts'
import { AVATAR_IDS, AVATAR_STYLES_FOLDER, type AvatarId } from '../src/lib/avatarStyles.ts'

const ROOT = join(import.meta.dirname, '..')
const LOOK = 'premium-3d'
const DESIGN = 'docs/milestone-3/avatar-concept-design'

/** Which character each avatar id shows (CHARACTER-SPECIFICATIONS.md, section 1). */
const PREMIUM_CAST: Readonly<Record<AvatarId, string>> = {
  amber: 'f02-helena',
  basil: 'm01-rafael',
  cleo: 'f01-isabela',
  dune: 'f04-yasmin',
  ember: 'm02-marcos',
  frost: 'm03-eduardo',
  grove: 'f05-akemi',
  haze: 'm06-daniel',
  indie: 'm04-lucas',
  jet: 'm05-icaro',
  koa: 'f03-camila',
  luna: 'f06-vera',
}

const WIDTH = 640
const HEIGHT = 800
const TOP = 130
const MAX_BYTES = 150 * 1024

function pngSize(file: Buffer) {
  return { width: file.readUInt32BE(16), height: file.readUInt32BE(20) }
}

const check = process.argv.includes('--check')
const folder = join(ROOT, AVATAR_STYLES_FOLDER, LOOK)
const sha = (data: Buffer) => createHash('sha256').update(data).digest('hex')

if (check) {
  for (const id of AVATAR_IDS) {
    const file = join(folder, `${id}.webp`)
    if (!existsSync(file)) throw new Error(`missing ${id}.webp`)
    const data = readFileSync(file)
    if (data.toString('ascii', 0, 4) !== 'RIFF' || data.toString('ascii', 8, 12) !== 'WEBP')
      throw new Error(`${id}.webp is not WebP`)
    if (data.length >= MAX_BYTES) throw new Error(`${id}.webp is ${data.length} bytes`)
    console.log(`${id}: ${(data.length / 1024).toFixed(1)} KB, ${sha(data).slice(0, 12)}`)
  }
  process.exit(0)
}

const chromePath = findChrome()
if (!chromePath) throw new Error('Chrome is needed: set CHROME_PATH')
mkdirSync(folder, { recursive: true })

const inventory: Record<string, unknown>[] = []
const chrome = await Chrome.launch(chromePath)
try {
  const page = await chrome.newPage()
  for (const id of AVATAR_IDS) {
    const character = PREMIUM_CAST[id]
    const sourcePath = `${DESIGN}/previews/mfg-av_${character}_portrait_preview_v01.png`
    const source = readFileSync(join(ROOT, sourcePath))
    const { width, height } = pngSize(source)
    const cutHeight = Math.round((width * 5) / 4)
    if (TOP + cutHeight > height) throw new Error(`${sourcePath} is too short`)
    const encode = async (quality: number) => {
      const url = await page.evaluate<string>(`(async () => {
        const image = new Image()
        image.src = 'data:image/png;base64,${source.toString('base64')}'
        await image.decode()
        const canvas = document.createElement('canvas')
        canvas.width = ${WIDTH}
        canvas.height = ${HEIGHT}
        const context = canvas.getContext('2d')
        context.imageSmoothingEnabled = true
        context.imageSmoothingQuality = 'high'
        context.drawImage(image, 0, ${TOP}, ${width}, ${cutHeight}, 0, 0, ${WIDTH}, ${HEIGHT})
        return canvas.toDataURL('image/webp', ${quality})
      })()`)
      if (!url.startsWith('data:image/webp;base64,')) throw new Error('Chrome made no WebP')
      return Buffer.from(url.slice(url.indexOf(',') + 1), 'base64')
    }
    let quality = 0.9
    let webp = await encode(quality)
    while (webp.length > MAX_BYTES - 10 * 1024 && quality > 0.5) {
      quality = Math.round((quality - 0.04) * 100) / 100
      webp = await encode(quality)
    }
    if (webp.length >= MAX_BYTES) throw new Error(`${id}.webp is ${webp.length} bytes`)
    writeFileSync(join(folder, `${id}.webp`), webp)
    inventory.push({
      file: `${AVATAR_STYLES_FOLDER}/${LOOK}/${id}.webp`,
      avatar_id: id,
      character,
      source: sourcePath,
      source_sha256: sha(source),
      cut: { x: 0, y: TOP, width, height: cutHeight },
      size_px: `${WIDTH}x${HEIGHT}`,
      webp_quality: quality,
      bytes: webp.length,
      sha256: sha(webp),
    })
    console.log(
      `${id} <- ${character}: ${(webp.length / 1024).toFixed(1)} KB at quality ${quality}`,
    )
  }
} finally {
  await chrome.close()
}
writeFileSync(
  join(ROOT, DESIGN, 'app-pictures-premium-3d.json'),
  JSON.stringify(
    {
      about:
        'The 12 pictures of the premium-3d look in the app, made by scripts/premium-avatars.ts from the approved previews.',
      look: LOOK,
      pictures: inventory,
    },
    null,
    2,
  ) + '\n',
)
