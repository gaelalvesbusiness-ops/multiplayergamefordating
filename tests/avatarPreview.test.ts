// The avatar style preview (development only): which artwork it expects, how it finds what was
// provided, and that it stays out of production builds.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import {
  CHARACTERS,
  MODELS,
  SCREENS,
  artworkName,
  expectedArtwork,
  findCharacter,
  findModel,
  indexArtwork,
  readModel,
  readScreen,
} from '../src/dev/avatarPreview/content.ts'

const ROOT = join(import.meta.dirname, '..')

test('the preview expects 12 images: 3 styles, 2 characters, portrait and full body', () => {
  const names = expectedArtwork()
  assert.equal(names.length, 12)
  assert.equal(new Set(names).size, 12)
  assert.ok(names.includes('modelo-1-feminino-retrato'))
  assert.ok(names.includes('modelo-3-masculino-corpo'))
  for (const name of names)
    assert.match(name, /^modelo-[123]-(feminino|masculino)-(retrato|corpo)$/)
})

test('the characters are adults, and the same two in every style', () => {
  assert.equal(CHARACTERS.length, 2)
  for (const character of CHARACTERS) {
    assert.ok(character.age >= 25 && character.age <= 35, character.name)
    assert.equal(findCharacter(character.id), character)
  }
})

test('exactly one style is recommended, and it is the 3D semi-realistic one', () => {
  const recommended = MODELS.filter((model) => model.recommended)
  assert.equal(recommended.length, 1)
  assert.equal(recommended[0]?.id, 1)
  for (const model of MODELS) assert.equal(findModel(model.id), model)
})

test('with no images, every image is missing and none is found', () => {
  const index = indexArtwork({})
  assert.equal(index.total, 12)
  assert.deepEqual(index.missing, expectedArtwork())
  assert.equal(index.find(1, 'feminino', 'retrato'), null)
})

test('images are found by name, in any case, from any folder', () => {
  const index = indexArtwork({
    './art/modelo-1-feminino-retrato.png': '/a.png',
    './art/MODELO-2-MASCULINO-CORPO.JPG': '/b.jpg',
    'C:\\art\\modelo-3-feminino-corpo.webp': '/c.webp',
  })
  assert.equal(index.find(1, 'feminino', 'retrato'), '/a.png')
  assert.equal(index.find(2, 'masculino', 'corpo'), '/b.jpg')
  assert.equal(index.find(3, 'feminino', 'corpo'), '/c.webp')
  assert.equal(index.missing.length, 9)
  assert.ok(!index.missing.includes(artworkName(1, 'feminino', 'retrato')))
})

test('when one image comes in several formats, PNG wins, then WebP, then JPEG', () => {
  const index = indexArtwork({
    './art/modelo-1-feminino-retrato.jpg': '/jpg',
    './art/modelo-1-feminino-retrato.png': '/png',
    './art/modelo-1-feminino-retrato.webp': '/webp',
    './art/modelo-1-masculino-retrato.jpeg': '/jpeg',
    './art/modelo-1-masculino-retrato.webp': '/webp2',
  })
  assert.equal(index.find(1, 'feminino', 'retrato'), '/png')
  assert.equal(index.find(1, 'masculino', 'retrato'), '/webp2')
})

test('other files and names do not count', () => {
  const index = indexArtwork({
    './art/README.md': '/readme',
    './art/modelo-4-feminino-retrato.png': '/4',
    './art/modelo-1-feminino-retrato.gif': '/gif',
    './art/modelo-1-feminino-retrato-v2.png': '/v2',
    './art/.png': '/dot',
  })
  assert.equal(index.missing.length, 12)
})

test('once all 12 are there, nothing is missing', () => {
  const files = Object.fromEntries(expectedArtwork().map((name) => [`./art/${name}.png`, name]))
  const index = indexArtwork(files)
  assert.deepEqual(index.missing, [])
  assert.equal(index.find(2, 'feminino', 'corpo'), 'modelo-2-feminino-corpo')
})

test('the address picks the style and the screen, with safe defaults', () => {
  assert.equal(readModel('2'), 2)
  assert.equal(readModel('3'), 3)
  assert.equal(readModel(null), 1)
  assert.equal(readModel('9'), 1)
  assert.equal(readModel('1; drop'), 1)
  assert.equal(readScreen('casal'), 'casal')
  assert.equal(readScreen(null), 'perfil')
  assert.equal(readScreen('admin'), 'perfil')
  assert.deepEqual(
    SCREENS.map((screen) => screen.id),
    ['perfil', 'descoberta', 'match', 'jogo', 'casal'],
  )
})

test('the preview is only routed in development', () => {
  const router = readFileSync(join(ROOT, 'src', 'routes', 'router.tsx'), 'utf8')
  const start = router.indexOf('const developmentRoutes = import.meta.env.DEV')
  assert.ok(start >= 0)
  const end = router.indexOf(': []', start)
  assert.ok(end > start)
  const block = router.slice(start, end)
  assert.match(block, /'\/dev\/avatar-preview'/)
  assert.match(block, /import\('@\/dev\/avatarPreview\/AvatarPreviewPage'\)/)
  // Nowhere else in the router, so a production build has no trace of it.
  assert.equal(router.split('avatarPreview').length - 1, 1)
  assert.equal(router.split('avatar-preview').length - 1, 2)
})
