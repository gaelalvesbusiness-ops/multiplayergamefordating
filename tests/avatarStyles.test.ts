// The avatars' look (src/lib/avatarStyles.ts): one look for every screen, the premium cast since
// the client agreed with it, and never a look with a picture missing.
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import {
  AVATAR_IDS,
  AVATAR_STYLE_NAME,
  AVATAR_STYLES_FOLDER,
  avatarPictures,
  CLASSIC_AVATAR_STYLE,
  PREMIUM_AVATAR_STYLE,
  SELECTED_AVATAR_STYLE,
} from '../src/lib/avatarStyles.ts'

const ROOT = join(import.meta.dirname, '..')
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8')
const CLASSIC = Object.fromEntries(AVATAR_IDS.map((id) => [id, `/classic/${id}.svg`])) as Record<
  (typeof AVATAR_IDS)[number],
  string
>
const filesFor = (style: string, ids: readonly string[] = AVATAR_IDS) =>
  Object.fromEntries(
    ids.map((id) => [`../assets/avatars/styles/${style}/${id}.webp`, `/${style}/${id}.webp`]),
  )

test('the avatar ids are the database’s, the classic pictures’ and the app list’s', () => {
  const migration = read(
    'supabase/migrations/20261210150000_add_avatars_and_reserved_usernames.sql',
  )
  const allowed = migration.match(/avatar_id in \(([^)]+)\)/)?.[1] ?? ''
  assert.deepEqual(
    [...allowed.matchAll(/'([a-z]+)'/g)].map(([, id]) => id),
    [...AVATAR_IDS],
  )
  const classic = readdirSync(join(ROOT, 'src/assets/avatars'))
    .filter((name) => name.endsWith('.svg'))
    .map((name) => name.replace(/\.svg$/, ''))
  assert.deepEqual(classic.sort(), [...AVATAR_IDS])
  const list = read('src/lib/avatars.ts')
  assert.deepEqual(
    [...list.matchAll(/\{ id: '([a-z]+)', src: picture\('([a-z]+)'\)/g)].map(([, id, again]) => {
      assert.equal(id, again)
      return id
    }),
    [...AVATAR_IDS],
  )
})

test('every screen takes the picture from the one list, in the selected look', () => {
  // No file outside avatars.ts imports an avatar picture itself.
  const sources = (folder: string): string[] =>
    readdirSync(join(ROOT, folder)).flatMap((name) => {
      const path = `${folder}/${name}`
      if (statSync(join(ROOT, path)).isDirectory()) return sources(path)
      return /\.tsx?$/.test(name) ? [path] : []
    })
  for (const file of sources('src')) {
    if (file === 'src/lib/avatars.ts' || file.startsWith('src/dev/')) continue
    assert.doesNotMatch(
      read(file),
      /(from|import\.meta\.glob[^(]*\()\s*['"][^'"]*assets\/avatars\//,
      file,
    )
  }
})

/** A WebP file's size in pixels, from its first chunk (VP8, VP8L or VP8X). */
function webpSize(file: Buffer) {
  assert.equal(file.toString('ascii', 0, 4), 'RIFF')
  assert.equal(file.toString('ascii', 8, 12), 'WEBP')
  const chunk = file.toString('ascii', 12, 16)
  if (chunk === 'VP8 ')
    return { width: file.readUInt16LE(26) & 0x3fff, height: file.readUInt16LE(28) & 0x3fff }
  if (chunk === 'VP8L') {
    const bits = file.readUInt32LE(21)
    return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 }
  }
  assert.equal(chunk, 'VP8X')
  return { width: file.readUIntLE(24, 3) + 1, height: file.readUIntLE(27, 3) + 1 }
}

test('the premium look is selected, since the client agreed with its cast, and it is complete', () => {
  // Classic until 25 December 2026; the client's agreement was reported by the owner that day.
  assert.equal(SELECTED_AVATAR_STYLE, PREMIUM_AVATAR_STYLE)
  assert.notEqual(SELECTED_AVATAR_STYLE, CLASSIC_AVATAR_STYLE)
  const folder = join(ROOT, AVATAR_STYLES_FOLDER, PREMIUM_AVATAR_STYLE)
  const files = Object.fromEntries(
    readdirSync(folder).map((name) => [
      `../assets/avatars/styles/${PREMIUM_AVATAR_STYLE}/${name}`,
      `/${PREMIUM_AVATAR_STYLE}/${name}`,
    ]),
  )
  const look = avatarPictures(SELECTED_AVATAR_STYLE, CLASSIC, files)
  assert.equal(look.style, PREMIUM_AVATAR_STYLE)
  assert.deepEqual(look.missing, [])
  assert.equal(look.pictures.haze, `/${PREMIUM_AVATAR_STYLE}/haze.webp`)
})

test('every picture of the premium look is a 4:5 WebP of 640 × 800 px, under 150 KB', () => {
  for (const id of AVATAR_IDS) {
    const file = readFileSync(join(ROOT, AVATAR_STYLES_FOLDER, PREMIUM_AVATAR_STYLE, `${id}.webp`))
    assert.ok(file.length < 150 * 1024, `${id}.webp is ${file.length} bytes`)
    assert.deepEqual(webpSize(file), { width: 640, height: 800 }, id)
  }
})

test('the classic look is still complete, to go back to', () => {
  const look = avatarPictures(CLASSIC_AVATAR_STYLE, CLASSIC, {})
  assert.deepEqual(look, { style: 'classic', pictures: CLASSIC, missing: [] })
})

test('a look is shown only with all 12 pictures; otherwise every screen keeps classic', () => {
  const complete = avatarPictures('modelo-1', CLASSIC, filesFor('modelo-1'))
  assert.equal(complete.style, 'modelo-1')
  assert.equal(complete.pictures.luna, '/modelo-1/luna.webp')
  assert.deepEqual(complete.missing, [])

  const partial = avatarPictures('modelo-1', CLASSIC, filesFor('modelo-1', AVATAR_IDS.slice(1)))
  assert.equal(partial.style, 'classic')
  assert.equal(partial.pictures, CLASSIC)
  assert.deepEqual(partial.missing, ['amber'])

  // Another look's files don't count, nor do files of a similar name.
  assert.equal(avatarPictures('modelo-1', CLASSIC, filesFor('modelo-2')).style, 'classic')
  assert.equal(avatarPictures('modelo', CLASSIC, filesFor('modelo-1')).style, 'classic')
  assert.ok(!AVATAR_STYLE_NAME.test('Modelo 1'))
})

test('the folder for other looks holds only complete looks', () => {
  const folder = join(ROOT, AVATAR_STYLES_FOLDER)
  if (!existsSync(folder)) return
  for (const style of readdirSync(folder)) {
    if (!statSync(join(folder, style)).isDirectory()) continue
    assert.match(style, AVATAR_STYLE_NAME)
    const files = readdirSync(join(folder, style)).sort()
    assert.deepEqual(files, AVATAR_IDS.map((id) => `${id}.webp`).sort(), style)
  }
})
