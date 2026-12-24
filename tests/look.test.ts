// The mature look from Milestone 3 Step 1: no animated hearts, a still background, and nothing
// that moves on its own except the small "working on it" indicators.
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'

const ROOT = join(import.meta.dirname, '..')
const read = (...path: string[]) => readFileSync(join(ROOT, ...path), 'utf8')

function sourceFiles(): string[] {
  return readdirSync(join(ROOT, 'src'), { recursive: true, encoding: 'utf8' })
    .filter((name) => /\.(tsx?|css)$/.test(name))
    .map((name) => join('src', name))
}

test('no animation is about hearts, floating or beating', () => {
  const css = read('src', 'styles', 'index.css')
  const names = [...css.matchAll(/@keyframes\s+([\w-]+)/g)].map(([, name]) => name)
  assert.ok(names.length > 0)
  for (const name of names) assert.doesNotMatch(name, /heart|float|beat|pulse|bubble|confetti/i)
})

test('only the "working on it" indicators move without end', () => {
  const css = read('src', 'styles', 'index.css')
  const looping = [...css.matchAll(/--animate-([\w-]+):[^;]*\binfinite\b/g)].map(([, name]) => name)
  assert.deepEqual(looping, ['dot'])
})

test('no heart icon is animated', () => {
  for (const file of sourceFiles()) {
    const source = read(file)
    for (const [element] of source.matchAll(/<Heart\w*\b[^>]*>/g)) {
      assert.doesNotMatch(element, /animate-/, `${file}: ${element}`)
    }
  }
})

test('the background stands still', () => {
  const backdrop = read('src', 'components', 'Backdrop.tsx')
  assert.doesNotMatch(backdrop, /animate-|@keyframes|requestAnimationFrame/)
  for (const removed of ['CardFan.tsx', 'CardRibbon.tsx']) {
    assert.equal(existsSync(join(ROOT, 'src', 'components', removed)), false, removed)
  }
})

// Found in Step 6's screen review: on a 320 × 568 phone, Skip and Like started out under the menu.
test('on a short screen, Discover gives its room to the card', () => {
  const deck = read('src', 'components', 'discovery', 'DiscoveryDeck.tsx')
  const page = read('src', 'pages', 'DiscoverPage.tsx')
  assert.match(
    read('src', 'styles', 'index.css'),
    /@custom-variant short \(@media \(max-height: 600px\)\)/,
  )
  assert.match(deck, /short:max-w-\[clamp\(11rem,calc\(\(100dvh-20rem\)\*0\.8\),24rem\)\]/)
  assert.match(
    page,
    /className="mt-2 text-velvet-200 short:sr-only">\{t\('discover\.description'\)\}/,
  )
})
