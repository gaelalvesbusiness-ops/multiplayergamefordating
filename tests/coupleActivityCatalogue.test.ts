// Modo Casal's activities as a catalogue: each card's difficulty next to its level, and the
// support for pictures (src/content/coupleActivities/illustrations.ts). No picture exists yet, so
// these check the rules a picture will have to meet, and that nothing stands in for one.
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import {
  ACTIVITY_DIFFICULTIES,
  ALL_ACTIVITIES,
  DIFFICULTY_CONTENT,
  ILLUSTRATED_PACKS,
  ILLUSTRATIONS_FOLDER,
  illustrationPath,
  isActivityDifficulty,
  PACKS,
  shownIllustration,
  type Activity,
} from '../src/content/coupleActivities/index.ts'
import { LANGUAGES } from '../src/i18n/languages.ts'

const ROOT = join(import.meta.dirname, '..')
const LANGUAGE_CODES = [...LANGUAGES].sort()

test('every activity has a difficulty, and each difficulty is named in every language', () => {
  assert.deepEqual(ACTIVITY_DIFFICULTIES, [1, 2, 3])
  for (const activity of ALL_ACTIVITIES) {
    assert.ok(isActivityDifficulty(activity.difficulty), activity.id)
  }
  // Every difficulty is used in the open pack, so the marks mean something.
  const open = PACKS.filter((pack) => !pack.restricted).flatMap((pack) => pack.activities)
  assert.deepEqual([...new Set(open.map((activity) => activity.difficulty))].sort(), [1, 2, 3])
  for (const difficulty of ACTIVITY_DIFFICULTIES) {
    const { name, description } = DIFFICULTY_CONTENT[difficulty]
    for (const texts of [name, description]) {
      assert.deepEqual(Object.keys(texts).sort(), LANGUAGE_CODES)
      for (const code of LANGUAGE_CODES) assert.ok(texts[code].trim().length > 0)
    }
  }
})

test('no activity has a picture yet, and no file is waiting without one', () => {
  assert.deepEqual(
    ALL_ACTIVITIES.filter((activity) => activity.illustration).map((activity) => activity.id),
    [],
  )
  const folder = join(ROOT, ILLUSTRATIONS_FOLDER)
  if (!existsSync(folder)) return
  for (const pack of readdirSync(folder)) {
    if (!statSync(join(folder, pack)).isDirectory()) continue
    // Only open packs' folders are read; a restricted pack's pictures would reach the native apps.
    assert.ok(ILLUSTRATED_PACKS.includes(pack), `${pack} isn't a pack the app shows pictures for`)
    for (const file of readdirSync(join(folder, pack))) {
      const activity = ALL_ACTIVITIES.find((one) => `${one.id}.webp` === file)
      assert.ok(activity?.illustration, `${pack}/${file} belongs to no activity with a picture`)
    }
  }
})

test('an approved picture has its file, original credits and a description in every language', () => {
  for (const activity of ALL_ACTIVITIES) {
    const illustration = activity.illustration
    if (!illustration) continue
    assert.ok(illustration.credit.trim().length > 0, activity.id)
    assert.deepEqual(Object.keys(illustration.alt).sort(), LANGUAGE_CODES, activity.id)
    for (const code of LANGUAGE_CODES) assert.ok(illustration.alt[code].trim(), activity.id)
    if (illustration.approved) {
      assert.ok(existsSync(join(ROOT, illustrationPath(activity))), illustrationPath(activity))
    }
  }
})

test('only open packs can have pictures, and the app looks in their folders only', () => {
  for (const pack of ILLUSTRATED_PACKS) {
    assert.equal(PACKS.find((one) => one.id === pack)?.restricted, false, pack)
  }
  const files = readFileSync(
    join(ROOT, 'src/components/couples/activityIllustrationFiles.ts'),
    'utf8',
  )
  const folders = [...files.matchAll(/assets\/couple-activities\/([^/'"]+)\//g)].map(
    ([, folder]) => folder,
  )
  assert.deepEqual(folders.sort(), [...ILLUSTRATED_PACKS].sort())
})

test('a picture shows only once approved and in the build, never a stand-in', () => {
  const base = ALL_ACTIVITIES.find((one) => one.id === 'essentials.long_hug') as Activity
  const alt = { 'pt-BR': 'Um abraço', en: 'A hug', es: 'Un abrazo' }
  const file = { '../../assets/couple-activities/essentials/essentials.long_hug.webp': '/x.webp' }
  assert.equal(shownIllustration(base, file, 'en'), null)
  const waiting = { ...base, illustration: { alt, credit: 'Artist', approved: false } }
  assert.equal(shownIllustration(waiting, file, 'en'), null)
  const approved = { ...waiting, illustration: { ...waiting.illustration, approved: true } }
  assert.equal(shownIllustration(approved, {}, 'en'), null)
  assert.deepEqual(shownIllustration(approved, file, 'es'), { src: '/x.webp', alt: 'Un abrazo' })
  assert.equal(
    illustrationPath(base),
    'src/assets/couple-activities/essentials/essentials.long_hug.webp',
  )
  // Another activity's file isn't taken for this one's.
  const other = { '../../assets/couple-activities/essentials/essentials.long_hug_two.webp': '/y' }
  assert.equal(shownIllustration(approved, other, 'en'), null)
  // A restricted pack's activity never shows one, whatever it says.
  const intimate = ALL_ACTIVITIES.find((one) => one.id.startsWith('intimate.'))
  if (intimate) {
    const marked = { ...intimate, illustration: approved.illustration }
    const path = `../../assets/couple-activities/intimate/${intimate.id}.webp`
    assert.equal(shownIllustration(marked, { [path]: '/z' }, 'en'), null)
  }
})
