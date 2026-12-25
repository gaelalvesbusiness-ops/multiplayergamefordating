// Modo Casal's couples challenges (src/content/coupleActivities): packs, activities, levels and
// focuses, in every language; what the Android and iOS builds leave out; and the database's
// catalogue (add_couples_mode.sql, then add_couple_activity_catalogue.sql), which must be the
// same. The Kama Sutra pack is a draft awaiting the client's review: off in the database and left
// out of every build that doesn't show drafts.
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { after, test } from 'node:test'
import {
  ACTIVITY_FOCUSES,
  ACTIVITY_LEVEL_CONTENT,
  ACTIVITY_LEVELS,
  ACTIVITY_NEEDS,
  ALL_ACTIVITIES,
  findActivity,
  FOCUS_CONTENT,
  HIGHEST_ACTIVITY_LEVEL,
  isActivityNeed,
  LONGEST_ACTIVITY_MINUTES,
  NEED_CONTENT,
  OPEN_ACTIVITY_LEVEL,
  PACK_IDS,
  PACKS,
  packOfActivity,
  TOGETHER,
  VERIFIED_ADULTS,
  type Activity,
  type ActivityPack,
  type Texts,
} from '../src/content/coupleActivities/index.ts'
import {
  DRAFT_PACK_FILES,
  LEFT_OUT_OF_NATIVE_BUILDS,
  LEFT_OUT_STUB,
  NATIVE_BUILD_MODE,
} from '../src/content/coupleActivities/nativeBuild.ts'
import leftOut from '../src/content/coupleActivities/packs/leftOut.ts'
import { LANGUAGES } from '../src/i18n/languages.ts'
import { createDatabase } from './database.ts'

const db = await createDatabase()
after(() => db.close())

const LANGUAGE_CODES = [...LANGUAGES].sort()
const PACK_ID = /^[a-z][a-z_]{0,39}$/
const PACKS_FOLDER = 'src/content/coupleActivities/packs'

// Never in any activity, at any level: nothing explicit or graphic, no nudity, no drinking.
// Whole words.
const NEVER =
  /(?<![\p{L}])(sexo|sexual|sexy|sex|nu|nua|nude|nudes|nudez|pelad[oa]s?|desnud[oa]s?|naked|porn\w*|tesão|excitad\w*|aroused|transar|orgasm\w*|genita\w*|despir|tirar a roupa|undress\w*|desvest\w*|álcool|alcohol|bebida alcoólica|vinho|vino|wine|cerveja|cerveza|beer|drunk|bêbad[oa]|borrach[oa])(?![\p{L}])/iu
// The partners are never "he" or "she", nor anyone's boyfriend, girlfriend, husband or wife. As in
// Verdade ou Desafio, English is where pronouns are checked.
const GENDERED = {
  'pt-BR': /(?<![\p{L}])(namorad[oa]s?|parceir[oa]s?|marido|esposa)(?![\p{L}])/iu,
  en: /\b(he|she|him|her|his|hers|boyfriend|girlfriend|husband|wife)\b/i,
  es: /(?<![\p{L}])(novi[oa]s?|compañer[oa]s?|marido|esposa)(?![\p{L}])/iu,
} as const

function assertComplete(texts: Texts, where: string, limit: number) {
  assert.deepEqual(Object.keys(texts).sort(), LANGUAGE_CODES, where)
  for (const code of LANGUAGE_CODES) {
    const text = texts[code]
    assert.equal(typeof text, 'string', `${where} (${code})`)
    assert.ok(text.length > 0 && text.trim() === text, `${where} (${code}) is empty or padded`)
    assert.ok(text.length <= limit, `${where} (${code}) is ${text.length} characters`)
    // Case matters: "todo" is Spanish for "all".
    assert.doesNotMatch(
      text,
      /\b(TODO|TBD|FIXME|XXX)\b|lorem|ipsum|\{|\}|\.\.\./,
      `${where} (${code})`,
    )
    assert.doesNotMatch(text, /'/, `${where} (${code}) uses a straight apostrophe`)
  }
  if (texts['pt-BR'].length > 12) {
    assert.notEqual(texts['pt-BR'], texts.en, `${where} isn't translated into English`)
    assert.notEqual(texts.es, texts.en, `${where} isn't translated into Spanish`)
  }
}

/** Every text an activity has: its title, its text, its steps and where it comes from. */
function textsOf(activity: Activity): Texts[] {
  return [
    activity.title,
    activity.text,
    ...(activity.steps ?? []),
    ...(activity.inspiration ? [activity.inspiration] : []),
  ]
}

test('the packs: essentials for everyone, intimate, restricted, at level 3 only, and the Kama Sutra draft', () => {
  assert.deepEqual(PACK_IDS, ['essentials', 'intimate', 'kama_sutra'])
  for (const pack of PACKS) {
    assert.match(pack.id, PACK_ID)
    assertComplete(pack.name, pack.id, 30)
    assertComplete(pack.description, pack.id, 90)
    for (const activity of pack.activities) {
      // Level 3 is only ever in a restricted pack, and a restricted pack holds only level 3.
      assert.equal(activity.level > OPEN_ACTIVITY_LEVEL, pack.restricted, activity.id)
    }
  }
  const [essentials, intimate, kamaSutra] = PACKS
  assert.equal(essentials.restricted, false)
  assert.equal(intimate.restricted, true)
  // Only the new pack is a draft: the reviewed ones aren't marked.
  assert.equal(essentials.draft, undefined)
  assert.equal(intimate.draft, undefined)
  assert.equal(kamaSutra.draft, true)
  assert.equal(kamaSutra.restricted, false)
  assert.equal(essentials.activities.length, 36)
  assert.equal(intimate.activities.length, 12)
  assert.equal(kamaSutra.activities.length, 12)
  // Three activities for each focus at each open level, and two for each at level 3.
  for (const focus of ACTIVITY_FOCUSES) {
    for (const level of [1, 2]) {
      assert.equal(
        essentials.activities.filter((a) => a.focus === focus && a.level === level).length,
        3,
        `${focus} at ${level}`,
      )
    }
    assert.equal(intimate.activities.filter((a) => a.focus === focus).length, 2, focus)
    // Two for each focus in the draft, at the open levels only.
    assert.equal(kamaSutra.activities.filter((a) => a.focus === focus).length, 2, focus)
  }
  for (const activity of kamaSutra.activities) {
    assert.ok(activity.level <= OPEN_ACTIVITY_LEVEL, activity.id)
  }
  assert.equal(ALL_ACTIVITIES.length, 60)
  assert.equal(HIGHEST_ACTIVITY_LEVEL, 3)
})

test('each activity has a lasting id in its pack, unique, a focus and a level', () => {
  const ids = new Set<string>()
  for (const pack of PACKS) {
    for (const activity of pack.activities) {
      assert.ok(activity.id.startsWith(`${pack.id}.`), activity.id)
      assert.match(activity.id, /^[a-z][a-z_]{0,39}\.[a-z][a-z0-9_]{0,59}$/)
      assert.ok(!ids.has(activity.id), `${activity.id} is there twice`)
      ids.add(activity.id)
      assert.ok((ACTIVITY_FOCUSES as readonly string[]).includes(activity.focus), activity.id)
      assert.ok((ACTIVITY_LEVELS as readonly number[]).includes(activity.level), activity.id)
      assert.equal(findActivity(activity.id), activity)
    }
  }
  assert.equal(findActivity('essentials.nothing_like_this'), undefined)
  assert.equal(findActivity(null), undefined)
})

test('every activity, level and focus is complete in every language', () => {
  for (const activity of ALL_ACTIVITIES) {
    assertComplete(activity.title, activity.id, 30)
    assertComplete(activity.text, activity.id, 180)
    for (const [index, step] of (activity.steps ?? []).entries()) {
      assertComplete(step, `${activity.id} step ${index + 1}`, 150)
    }
    if (activity.inspiration) assertComplete(activity.inspiration, activity.id, 140)
  }
  for (const level of ACTIVITY_LEVELS) {
    assertComplete(ACTIVITY_LEVEL_CONTENT[level].name, `level ${level}`, 20)
    assertComplete(ACTIVITY_LEVEL_CONTENT[level].description, `level ${level}`, 90)
  }
  assert.deepEqual(
    ACTIVITY_LEVELS.map((level) => ACTIVITY_LEVEL_CONTENT[level].name['pt-BR']),
    ['Suave', 'Próximo', 'Íntimo'],
  )
  for (const focus of ACTIVITY_FOCUSES) assertComplete(FOCUS_CONTENT[focus].name, focus, 20)
})

test('nothing is explicit, graphic, about nudity or drinking, or gendered', () => {
  for (const activity of ALL_ACTIVITIES) {
    for (const code of LANGUAGE_CODES) {
      // Steps and sources included.
      for (const text of textsOf(activity).map((texts) => texts[code])) {
        assert.doesNotMatch(text, NEVER, `${activity.id} (${code})`)
        assert.doesNotMatch(text, GENDERED[code], `${activity.id} (${code}) is gendered`)
      }
    }
  }
})

test('each activity says how long it takes and what it needs; a draft’s, how to do it and where it comes from', () => {
  for (const activity of ALL_ACTIVITIES) {
    assert.ok(Number.isInteger(activity.minutes), activity.id)
    assert.ok(activity.minutes >= 1 && activity.minutes <= LONGEST_ACTIVITY_MINUTES, activity.id)
    assert.ok(Array.isArray(activity.needs), activity.id)
    for (const need of activity.needs) assert.ok(isActivityNeed(need), `${activity.id}: ${need}`)
    assert.equal(new Set(activity.needs).size, activity.needs.length, `${activity.id}: twice`)
    // A restricted pack's activities are always for a private place.
    if (packOfActivity(activity)?.restricted && activity.id !== 'intimate.pause_word') {
      assert.ok(activity.needs.includes('privacy'), activity.id)
    }
    // Steps, if any: two to five.
    if (activity.steps) assert.ok(activity.steps.length >= 2 && activity.steps.length <= 5)
    if (packOfActivity(activity)?.draft) {
      assert.equal(activity.steps?.length, 3, `${activity.id} has three steps`)
      assert.ok(activity.inspiration, `${activity.id} says where it comes from`)
      // Every draft adapts the Kama Sutra, and says so in every language.
      for (const code of LANGUAGE_CODES) {
        assert.match(activity.inspiration[code], /Kama Sutra/, `${activity.id} (${code})`)
      }
    }
  }
  // Every need is named in every language, and so is what every activity needs.
  assert.deepEqual(Object.keys(NEED_CONTENT).sort(), [...ACTIVITY_NEEDS].sort())
  for (const need of ACTIVITY_NEEDS) assertComplete(NEED_CONTENT[need].name, need, 60)
  assertComplete(TOGETHER, 'together', 60)
  assertComplete(VERIFIED_ADULTS, 'verified adults', 60)
  // Every need is used, so none is there for nothing.
  assert.deepEqual(
    [...new Set(ALL_ACTIVITIES.flatMap((activity) => activity.needs))].sort(),
    [...ACTIVITY_NEEDS].sort(),
  )
})

test('no activity is there twice, in any language', () => {
  for (const code of LANGUAGE_CODES) {
    for (const part of ['title', 'text'] as const) {
      const texts = ALL_ACTIVITIES.map((activity) => activity[part][code].toLowerCase())
      assert.equal(new Set(texts).size, texts.length, `${part} (${code})`)
    }
  }
})

test('every restricted pack is left out of the Android and iOS builds, by a pack with nothing in it', async () => {
  assert.equal(NATIVE_BUILD_MODE, 'native')
  assert.equal(LEFT_OUT_STUB, `${PACKS_FOLDER}/leftOut.ts`)
  assert.deepEqual(leftOut.activities, [])
  assert.equal(leftOut.restricted, true)
  for (const texts of [leftOut.name, leftOut.description]) {
    assert.deepEqual(Object.values(texts), ['', '', ''])
  }

  // Each pack file: restricted ones listed, nothing else listed.
  const files = readdirSync(PACKS_FOLDER).filter((name) => name !== 'leftOut.ts')
  const restricted: string[] = []
  for (const name of files) {
    const pack = ((await import(`../${PACKS_FOLDER}/${name}`)) as { default: ActivityPack }).default
    assert.ok(PACK_IDS.includes(pack.id), `${name} isn't in PACKS`)
    if (pack.restricted) restricted.push(`${PACKS_FOLDER}/${name}`)
  }
  assert.deepEqual([...LEFT_OUT_OF_NATIVE_BUILDS].sort(), restricted.sort())
  assert.deepEqual(restricted, [`${PACKS_FOLDER}/intimate.ts`])
})

test('every draft pack is left out of every build that doesn’t show drafts, and only those', async () => {
  const files = readdirSync(PACKS_FOLDER).filter((name) => name !== 'leftOut.ts')
  const drafts: string[] = []
  for (const name of files) {
    const pack = ((await import(`../${PACKS_FOLDER}/${name}`)) as { default: ActivityPack }).default
    if (pack.draft) drafts.push(`${PACKS_FOLDER}/${name}`)
    // A draft is never restricted: a restricted draft would need both lists.
    if (pack.draft) assert.equal(pack.restricted, false, name)
  }
  assert.deepEqual([...DRAFT_PACK_FILES].sort(), drafts.sort())
  assert.deepEqual(drafts, [`${PACKS_FOLDER}/kamaSutra.ts`])
})

test('the database’s catalogue is the app’s, and a restricted or draft pack starts off', async () => {
  const packs = await db.owner<{ id: string; restricted: boolean; is_active: boolean }>(
    'select id, restricted, is_active from couple_activity_packs order by sort_order',
  )
  assert.deepEqual(
    packs,
    PACKS.map((pack) => ({
      id: pack.id,
      restricted: pack.restricted,
      is_active: !pack.restricted && !pack.draft,
    })),
  )
  // The draft is off, so nothing of it can be drawn.
  assert.deepEqual(
    await db.owner('select id from couple_activity_packs where not is_active order by id'),
    [{ id: 'intimate' }, { id: 'kama_sutra' }],
  )
  const activities = await db.owner<{
    id: string
    pack_id: string
    focus: string
    level: number
    is_active: boolean
  }>('select id, pack_id, focus, level, is_active from couple_activities order by id')
  assert.deepEqual(
    activities,
    ALL_ACTIVITIES.map((activity) => ({
      id: activity.id,
      pack_id: activity.id.split('.')[0],
      focus: activity.focus,
      level: activity.level,
      is_active: true,
    })).sort((a, b) => (a.id < b.id ? -1 : 1)),
  )
})

test('the catalogue refuses an activity outside its pack, an unknown focus, or a level outside 1 to 3', async () => {
  await assert.rejects(
    db.owner(
      `insert into couple_activities (id, pack_id, focus, level) values ('intimate.x', 'essentials', 'trust', 1)`,
    ),
    /couple_activities_id_format/,
  )
  await assert.rejects(
    db.owner(
      `insert into couple_activities (id, pack_id, focus, level) values ('essentials.x', 'essentials', 'spice', 1)`,
    ),
    /couple_activities_focus_known/,
  )
  await assert.rejects(
    db.owner(
      `insert into couple_activities (id, pack_id, focus, level) values ('essentials.x', 'essentials', 'trust', 4)`,
    ),
    /couple_activities_level_known/,
  )
})
