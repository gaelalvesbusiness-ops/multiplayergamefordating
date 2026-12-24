// Verdade ou Desafio's content (src/content/truthOrDare): prompts, levels and segments, in every
// language, and the database's catalogue (add_truth_or_dare.sql), which must be the same.
import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import {
  ALL_PROMPTS,
  findPrompt,
  kindOf,
  LEVEL_CONTENT,
  LEVELS,
  PROMPT_KINDS,
  PROMPTS_BY_KIND,
  SEGMENT_CONTENT,
  SEGMENTS,
  type Texts,
} from '../src/content/truthOrDare/index.ts'
import { LANGUAGES } from '../src/i18n/languages.ts'
import { createDatabase } from './database.ts'

const db = await createDatabase()
after(() => db.close())

const LANGUAGE_CODES = [...LANGUAGES].sort()
const PROMPT_ID = /^(truth|dare|special|surprise|photo)\.[a-z][a-z0-9_]{0,59}$/

// Never in any prompt, at any level: the game is playful and never explicit or graphic, and has
// no drinking. Whole words, so "sexta" (Friday) or "nunca" aren't caught.
const EXPLICIT =
  'sexo|sexual|sexy|sex|nu|nua|nude|nudes|pelad[oa]s?|desnud[oa]s?|naked|porn\\w*|tesão|excitad\\w*|aroused|transar|orgasm\\w*|cama|bed|despir|tirar a roupa|undress\\w*|desvest\\w*|álcool|alcohol|bebida|drink\\w*|drunk|bêbad[oa]|borrach[oa]|shot|dose|selfie'
const NEVER = new RegExp(`(?<![\\p{L}])(${EXPLICIT})(?![\\p{L}])`, 'iu')
// Photos are only ever asked for by the view-once photo's own prompts.
const PHOTOS = /(?<![\p{L}])(foto\p{L}*|photo\p{L}*|câmera|camera|cámara)(?![\p{L}])/iu
// Kisses can come up, only once both have chosen to flirt (level 3 or 4).
const KISSES = /(?<![\p{L}])(beij\w*|kiss\w*|bes[oa]s?|besar)(?![\p{L}])/iu
// The players are never "he" or "she", nor anyone's boyfriend or girlfriend. In Portuguese and
// Spanish "ele" and "él" are also "it", so English, which says "it", is where pronouns are checked.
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
  // A text left untranslated is the same in two languages. Short ones may well be ("Divertido").
  if (texts['pt-BR'].length > 12) {
    assert.notEqual(texts['pt-BR'], texts.en, `${where} isn't translated into English`)
    assert.notEqual(texts.es, texts.en, `${where} isn't translated into Spanish`)
  }
}

test('there are 40 truths and 40 dares, ten at each level, 12 of each kind for both, and 12 photos at the first two levels', () => {
  const expected = { truth: 10, dare: 10, special: 3, surprise: 3 }
  for (const kind of PROMPT_KINDS) {
    for (const level of LEVELS) {
      const count = PROMPTS_BY_KIND[kind].filter((prompt) => prompt.level === level).length
      // Photos stay ordinary: Leve and Divertido only, whatever the game's level.
      const wanted = kind === 'photo' ? (level <= 2 ? 6 : 0) : expected[kind]
      assert.equal(count, wanted, `${kind} at level ${level}`)
    }
  }
  assert.ok(PROMPTS_BY_KIND.truth.length >= 30 && PROMPTS_BY_KIND.dare.length >= 30)
  assert.equal(ALL_PROMPTS.length, 116)
})

test('each prompt has a lasting id of its own kind, unique, and a level', () => {
  const ids = new Set<string>()
  for (const kind of PROMPT_KINDS) {
    for (const prompt of PROMPTS_BY_KIND[kind]) {
      assert.match(prompt.id, PROMPT_ID)
      assert.ok(prompt.id.length <= 60, prompt.id)
      assert.equal(kindOf(prompt.id), kind, prompt.id)
      assert.ok(!ids.has(prompt.id), `${prompt.id} is there twice`)
      ids.add(prompt.id)
      assert.ok((LEVELS as readonly number[]).includes(prompt.level), prompt.id)
      assert.equal(findPrompt(prompt.id), prompt)
    }
  }
  assert.equal(findPrompt('truth.nothing_like_this'), undefined)
  assert.equal(findPrompt(null), undefined)
})

test('every prompt is complete in every language', () => {
  for (const prompt of ALL_PROMPTS) assertComplete(prompt.text, prompt.id, 150)
  // Truths and the special questions are questions.
  for (const prompt of [...PROMPTS_BY_KIND.truth, ...PROMPTS_BY_KIND.special]) {
    for (const code of LANGUAGE_CODES) {
      assert.match(prompt.text[code], /\?$/, `${prompt.id} (${code})`)
    }
  }
})

test('nothing is explicit, graphic, about drinking or photos, and kisses wait for level 3', () => {
  for (const prompt of ALL_PROMPTS) {
    for (const code of LANGUAGE_CODES) {
      const text = prompt.text[code]
      assert.doesNotMatch(text, NEVER, `${prompt.id} (${code})`)
      // Only a photo prompt asks for a photo, and every one of them says so.
      if (kindOf(prompt.id) === 'photo') assert.match(text, PHOTOS, `${prompt.id} (${code})`)
      else assert.doesNotMatch(text, PHOTOS, `${prompt.id} (${code})`)
      if (prompt.level < 3) assert.doesNotMatch(text, KISSES, `${prompt.id} (${code})`)
      assert.doesNotMatch(text, GENDERED[code], `${prompt.id} (${code}) is gendered`)
    }
  }
})

test('no prompt is there twice, in any language', () => {
  for (const code of LANGUAGE_CODES) {
    const texts = ALL_PROMPTS.map((prompt) => prompt.text[code].toLowerCase())
    assert.equal(new Set(texts).size, texts.length, code)
  }
})

test('prompts for both players say so', () => {
  // In English: Portuguese and Spanish say it in the verb too (disputem, jueguen).
  for (const prompt of [...PROMPTS_BY_KIND.special, ...PROMPTS_BY_KIND.surprise]) {
    assert.match(
      prompt.text.en,
      /both|each|you two|together|take turns|the other person/i,
      prompt.id,
    )
  }
})

test('every level and segment has its name in every language', () => {
  for (const level of LEVELS) {
    assertComplete(LEVEL_CONTENT[level].name, `level ${level}`, 20)
    assertComplete(LEVEL_CONTENT[level].description, `level ${level}`, 80)
  }
  assert.equal(LEVEL_CONTENT[1].name['pt-BR'], 'Leve')
  assert.equal(LEVEL_CONTENT[2].name['pt-BR'], 'Divertido')
  assert.equal(LEVEL_CONTENT[3].name['pt-BR'], 'Provocante')
  assert.equal(LEVEL_CONTENT[4].name['pt-BR'], 'Íntimo')
  for (const segment of SEGMENTS) {
    assertComplete(SEGMENT_CONTENT[segment].name, segment, 30)
    assertComplete(SEGMENT_CONTENT[segment].instruction, segment, 60)
  }
})

test('the database’s catalogue is the app’s', async () => {
  const prompts = await db.owner<{ id: string; kind: string; level: number; is_active: boolean }>(
    'select id, kind, level, is_active from truth_or_dare_prompts order by id',
  )
  assert.deepEqual(
    prompts,
    ALL_PROMPTS.map((prompt) => ({
      id: prompt.id,
      kind: kindOf(prompt.id),
      level: prompt.level,
      is_active: true,
    })).sort((a, b) => (a.id < b.id ? -1 : 1)),
  )

  // The wheel: the same segments in the same order, the same kinds, and only those the app can
  // play are on. The view-once photo is on, for two verified adults who both agreed to photos
  // (viewOncePhotos.test.ts); the couples challenge too, for partners in Modo Casal only
  // (couples.test.ts).
  const segments = await db.owner<{ id: string; prompt_kind: string | null; is_active: boolean }>(
    'select id, prompt_kind, is_active from truth_or_dare_segments order by sort_order',
  )
  assert.deepEqual(
    segments,
    SEGMENTS.map((id) => ({
      id,
      prompt_kind: SEGMENT_CONTENT[id].kind,
      is_active: SEGMENT_CONTENT[id].ready,
    })),
  )
  assert.equal(SEGMENT_CONTENT.view_once_photo.ready, true)
  assert.equal(SEGMENT_CONTENT.view_once_photo.kind, 'photo')
  assert.equal(SEGMENT_CONTENT.couples_challenge.ready, true)
})

test('the catalogue refuses a prompt whose id doesn’t say its kind, a level outside 1 to 4, or a photo above level 2', async () => {
  await assert.rejects(
    db.owner(`insert into truth_or_dare_prompts (id, kind, level) values ('dare.x', 'truth', 1)`),
    /truth_or_dare_prompts_id_format/,
  )
  await assert.rejects(
    db.owner(`insert into truth_or_dare_prompts (id, kind, level) values ('truth.x', 'truth', 5)`),
    /truth_or_dare_prompts_level_known/,
  )
  await assert.rejects(
    db.owner(
      `insert into truth_or_dare_prompts (id, kind, level, response_type)
       values ('photo.x', 'photo', 3, 'photo_challenge')`,
    ),
    /truth_or_dare_prompts_photo_levels/,
  )
})
