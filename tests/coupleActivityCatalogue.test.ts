// Modo Casal's activities as a catalogue: each card's difficulty next to its level, the support
// for pictures (src/content/coupleActivities/illustrations.ts), and the catalogue itself
// (catalogue.ts). No picture is approved yet, so these check the rules a picture will have to
// meet, and that nothing stands in for one. The Kama Sutra draft pack has draft pictures, never
// approved, kept apart from approved ones and out of every build that doesn't show drafts.
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import {
  CATALOGUE,
  CATALOGUE_PACKS,
  filterCatalogue,
  findInCatalogue,
  hasFilters,
  NO_FILTERS,
  placeInList,
  readFilters,
  writeFilters,
} from '../src/content/coupleActivities/catalogue.ts'
import {
  ACTIVITY_DIFFICULTIES,
  ALL_ACTIVITIES,
  DIFFICULTY_CONTENT,
  DRAFT_ILLUSTRATED_PACKS,
  draftIllustrationPath,
  DRAFTS_FOLDER,
  ILLUSTRATED_PACKS,
  ILLUSTRATIONS_FOLDER,
  illustrationPath,
  isActivityDifficulty,
  packOfActivity,
  PACKS,
  shownDraftIllustration,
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

/** A WebP file's size in pixels, from its header, or null if it isn't one. */
function webpSize(path: string): { width: number; height: number } | null {
  const bytes = readFileSync(path)
  if (bytes.toString('latin1', 0, 4) !== 'RIFF' || bytes.toString('latin1', 8, 12) !== 'WEBP') {
    return null
  }
  const chunk = bytes.toString('latin1', 12, 16)
  if (chunk === 'VP8 ') {
    return { width: bytes.readUInt16LE(26) & 0x3fff, height: bytes.readUInt16LE(28) & 0x3fff }
  }
  if (chunk === 'VP8L') {
    const bits = bytes.readUInt32LE(21)
    return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 }
  }
  if (chunk === 'VP8X') {
    return { width: bytes.readUIntLE(24, 3) + 1, height: bytes.readUIntLE(27, 3) + 1 }
  }
  return null
}

test('no picture is approved yet: only a draft pack’s activities have pictures, and no approved file waits without one', () => {
  assert.deepEqual(
    ALL_ACTIVITIES.filter((activity) => activity.illustration?.approved).map(({ id }) => id),
    [],
  )
  // Outside the draft pack, no activity has a picture at all.
  assert.deepEqual(
    ALL_ACTIVITIES.filter(
      (activity) => activity.illustration && !packOfActivity(activity)?.draft,
    ).map(({ id }) => id),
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

test('each draft picture is there, original, described, 1200 × 900 WebP under 200 KB, and nothing else is in the drafts folder', () => {
  const drafts = ALL_ACTIVITIES.filter((activity) => packOfActivity(activity)?.draft)
  assert.equal(drafts.length, 12)
  for (const activity of drafts) {
    const illustration = activity.illustration
    assert.ok(illustration, `${activity.id} has a draft picture`)
    assert.equal(illustration.approved, false, activity.id)
    assert.match(illustration.credit, /^Original draft drawn in code/, activity.id)
    assert.match(illustration.credit, /awaiting the client’s review/, activity.id)
    assert.deepEqual(Object.keys(illustration.alt).sort(), LANGUAGE_CODES, activity.id)
    for (const code of LANGUAGE_CODES) {
      const alt: string = illustration.alt[code]
      assert.ok(alt.trim().length > 10 && alt.length <= 120, `${activity.id} (${code})`)
    }
    const path = join(ROOT, draftIllustrationPath(activity))
    assert.ok(existsSync(path), draftIllustrationPath(activity))
    assert.deepEqual(webpSize(path), { width: 1200, height: 900 }, activity.id)
    assert.ok(statSync(path).size < 200 * 1024, `${activity.id} is too big`)
    // Never in the approved pictures' folder.
    assert.equal(existsSync(join(ROOT, illustrationPath(activity))), false, activity.id)
  }
  // The drafts folder: only draft packs' folders, only their activities' pictures.
  const folder = join(ROOT, DRAFTS_FOLDER)
  for (const pack of readdirSync(folder)) {
    assert.ok(DRAFT_ILLUSTRATED_PACKS.includes(pack), `${pack} isn't a draft pack with pictures`)
    for (const file of readdirSync(join(folder, pack))) {
      assert.ok(
        drafts.some((activity) => `${activity.id}.webp` === file),
        `${pack}/${file} belongs to no draft activity`,
      )
    }
  }
  for (const pack of DRAFT_ILLUSTRATED_PACKS) {
    const found = PACKS.find((one) => one.id === pack)
    assert.equal(found?.draft, true, pack)
    assert.equal(found?.restricted, false, pack)
  }
  // The app looks for draft pictures in the draft packs' folders only, from a file that every
  // build without drafts replaces (src/lib/nativeBuild.ts).
  const files = readFileSync(join(ROOT, 'src/components/couples/draftIllustrationFiles.ts'), 'utf8')
  const folders = [...files.matchAll(/assets\/couple-activities-drafts\/([^/'"]+)\//g)].map(
    ([, one]) => one,
  )
  assert.deepEqual(folders.sort(), [...DRAFT_ILLUSTRATED_PACKS].sort())
  assert.doesNotMatch(
    readFileSync(join(ROOT, 'src/components/couples/activityIllustrationFiles.ts'), 'utf8'),
    /couple-activities-drafts/,
  )
})

test('a draft picture shows only for a draft pack’s activity, unapproved, with its file and a description', () => {
  const activity = ALL_ACTIVITIES.find((one) => one.id === 'kama_sutra.twining_creeper') as Activity
  const file = {
    '../../assets/couple-activities-drafts/kama_sutra/kama_sutra.twining_creeper.webp': '/d.webp',
  }
  const alt = activity.illustration?.alt.es
  assert.deepEqual(shownDraftIllustration(activity, true, file, 'es'), { src: '/d.webp', alt })
  // Not a draft pack (once approved, the pack stops being a draft): never as a draft.
  assert.equal(shownDraftIllustration(activity, false, file, 'es'), null)
  // An approved picture is shownIllustration's, never a draft's.
  const approved = {
    ...activity,
    illustration: {
      ...(activity.illustration as NonNullable<Activity['illustration']>),
      approved: true,
    },
  }
  assert.equal(shownDraftIllustration(approved, true, file, 'es'), null)
  // No file, or another activity's file: nothing.
  assert.equal(shownDraftIllustration(activity, true, {}, 'es'), null)
  assert.equal(
    shownDraftIllustration(
      activity,
      true,
      {
        '../../assets/couple-activities-drafts/kama_sutra/kama_sutra.twining_creeper_two.webp':
          '/x',
      },
      'es',
    ),
    null,
  )
  // No description in the language: nothing.
  const silent = {
    ...activity,
    illustration: {
      ...(activity.illustration as NonNullable<Activity['illustration']>),
      alt: { 'pt-BR': '', en: '', es: '' },
    },
  }
  assert.equal(shownDraftIllustration(silent, true, file, 'es'), null)
  // An essentials activity is never shown a draft picture, whatever it's given.
  const essential = ALL_ACTIVITIES.find((one) => one.id === 'essentials.long_hug') as Activity
  const marked = { ...essential, illustration: activity.illustration }
  assert.equal(
    shownDraftIllustration(
      marked,
      true,
      { '../../assets/couple-activities-drafts/essentials/essentials.long_hug.webp': '/y' },
      'en',
    ),
    null,
  )
  // And the draft pack's picture never shows as an approved one.
  assert.equal(shownIllustration(activity, file, 'es'), null)
})

test('the catalogue: the open packs only, in a lasting order, filtered, with the previous and next', () => {
  // Never a restricted pack's activity.
  assert.deepEqual(
    CATALOGUE_PACKS.map((pack) => pack.id),
    PACKS.filter((pack) => !pack.restricted).map((pack) => pack.id),
  )
  assert.ok(CATALOGUE.every(({ pack }) => !pack.restricted))
  assert.equal(CATALOGUE.length, 48)
  assert.equal(findInCatalogue('intimate.pause_word'), null)
  assert.equal(findInCatalogue('essentials.long_hug')?.activity.id, 'essentials.long_hug')
  assert.equal(findInCatalogue(undefined), null)
  // Each activity once, in order of pack, focus, level and difficulty.
  assert.equal(new Set(CATALOGUE.map(({ activity }) => activity.id)).size, CATALOGUE.length)
  assert.equal(CATALOGUE[0]?.pack.id, 'essentials')
  assert.equal(CATALOGUE[0]?.activity.focus, 'connection')
  assert.equal(CATALOGUE.at(-1)?.pack.id, 'kama_sutra')

  // Filters from an address, anything unknown ignored, and back.
  const filters = readFilters(
    new URLSearchParams('pack=kama_sutra&focus=trust&level=2&difficulty=3'),
  )
  assert.deepEqual(filters, {
    pack: 'kama_sutra',
    focus: 'trust',
    level: 2,
    difficulty: 3,
    progress: null,
  })
  assert.equal(writeFilters(filters), '?pack=kama_sutra&focus=trust&level=2&difficulty=3')
  assert.deepEqual(
    readFilters(new URLSearchParams('pack=intimate&focus=spice&level=3&difficulty=9&progress=x')),
    { ...NO_FILTERS, level: 3 },
  )
  // Level 3 is never in the catalogue: filtering by it finds nothing.
  assert.deepEqual(filterCatalogue({ ...NO_FILTERS, level: 3 }), [])
  assert.equal(writeFilters(NO_FILTERS), '')
  assert.equal(hasFilters(NO_FILTERS), false)
  assert.equal(hasFilters(filters), true)
  assert.deepEqual(
    filterCatalogue(filters).map(({ activity }) => activity.id),
    ['kama_sutra.three_evenings'],
  )
  assert.equal(filterCatalogue({ ...NO_FILTERS, pack: 'essentials' }).length, 36)
  assert.equal(filterCatalogue({ ...NO_FILTERS, focus: 'romance' }).length, 8)

  // What's done: ignored while unknown, then either side of it.
  const done = new Set(['essentials.long_hug', 'kama_sutra.garland_gift'])
  assert.equal(filterCatalogue({ ...NO_FILTERS, progress: 'done' }).length, 48)
  assert.deepEqual(
    filterCatalogue({ ...NO_FILTERS, progress: 'done' }, done).map(({ activity }) => activity.id),
    ['essentials.long_hug', 'kama_sutra.garland_gift'],
  )
  assert.equal(filterCatalogue({ ...NO_FILTERS, progress: 'not_done' }, done).length, 46)

  // The previous and next of the same list.
  const romance = filterCatalogue({ ...NO_FILTERS, focus: 'romance' })
  const first = placeInList(romance, romance[0]?.activity.id ?? '')
  assert.equal(first?.position, 1)
  assert.equal(first?.total, 8)
  assert.equal(first?.previous, null)
  assert.equal(first?.next?.activity.id, romance[1]?.activity.id)
  const last = placeInList(romance, romance.at(-1)?.activity.id ?? '')
  assert.equal(last?.next, null)
  assert.equal(last?.previous?.activity.id, romance.at(-2)?.activity.id)
  assert.equal(placeInList(romance, 'essentials.long_hug'), null)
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
