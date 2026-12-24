// Cartas da Sedução's content (src/content/seductionCards): 55 standard cards with two options
// each, five special cards, levels and categories, in every language, and the database's
// catalogue (add_seduction_cards.sql), which must be the same.
import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import {
  ALL_STANDARD_CARDS,
  CARDS_BY_CATEGORY,
  CATEGORIES,
  CATEGORY_CONTENT,
  cardLevel,
  classifyCard,
  findSpecialCard,
  findStandardCard,
  LEVEL_CONTENT,
  LEVELS,
  SHOWS_WEB_ONLY_CARDS,
  SPECIAL_CARDS,
  SPECIAL_EFFECTS,
  WEB_ONLY_CARDS,
  type Texts,
} from '../src/content/seductionCards/index.ts'
import leftOut from '../src/content/seductionCards/packs/leftOut.ts'
import { LANGUAGES } from '../src/i18n/languages.ts'
import {
  REPLACED_IN_NATIVE_BUILDS,
  REPLACED_IN_NATIVE_TEST_BUILDS,
} from '../src/lib/nativeBuild.ts'
import { createDatabase } from './database.ts'

const db = await createDatabase()
after(() => db.close())

const LANGUAGE_CODES = [...LANGUAGES].sort()
const CARD_ID = /^(romance|flirt|provocative|couples)\.[a-z][a-z0-9_]{0,59}$/

// Never on any card, at any level: suggestive at most, never explicit or graphic, and no drinking.
// Whole words, so "sexta" (Friday) isn't caught.
const EXPLICIT =
  'sexo|sexual|sexy|sex|nu|nua|nude|nudes|pelad[oa]s?|desnud[oa]s?|naked|porn\\w*|tesão|excitad\\w*|aroused|transar|orgasm\\w*|cama|bed|despir|tirar a roupa|undress\\w*|desvest\\w*|lingerie|álcool|alcohol|bebida|drink\\w*|drunk|bêbad[oa]|borrach[oa]|shot|dose|selfie|corpo|body|cuerpo|toque|touch\\w*|tocar'
const NEVER = new RegExp(`(?<![\\p{L}])(${EXPLICIT})(?![\\p{L}])`, 'iu')
// The options never ask for a photo: only the optional view-once photo does, apart from them.
const PHOTOS = /(?<![\p{L}])(foto\p{L}*|photo\p{L}*|câmera|camera|cámara)(?![\p{L}])/iu
// Kisses are only talked about, and only on cards dealt at level 3.
const KISSES = /(?<![\p{L}])(beij\w*|kiss\w*|bes[oa]s?|besar)(?![\p{L}])/iu
// The players are never "he" or "she", nor anyone's boyfriend or girlfriend, in English, where it
// shows. The partner is "seu par", "your partner", "tu pareja".
const GENDERED = /\b(he|she|him|her|his|hers|boyfriend|girlfriend|husband|wife)\b/i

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

test('60 cards: 15 romantic, 15 flirting, 15 provocative, 10 couples challenges and 5 special', () => {
  assert.equal(CARDS_BY_CATEGORY.romance.length, 15)
  assert.equal(CARDS_BY_CATEGORY.flirt.length, 15)
  assert.equal(CARDS_BY_CATEGORY.provocative.length, 15)
  assert.equal(CARDS_BY_CATEGORY.couples.length, 10)
  assert.equal(SPECIAL_CARDS.length, 5)
  assert.equal(ALL_STANDARD_CARDS.length + SPECIAL_CARDS.length, 60)
  // Two options on every standard card: 110 in all.
  assert.equal(ALL_STANDARD_CARDS.flatMap((card) => [card.options.a, card.options.b]).length, 110)
  assert.deepEqual(
    SPECIAL_CARDS.map((card) => card.effect),
    [...SPECIAL_EFFECTS],
  )
  assert.deepEqual(
    SPECIAL_CARDS.map((card) => card.name['pt-BR']),
    [
      'Troca de vez',
      'Escolha do parceiro',
      'Pergunta surpresa',
      'Carta coringa',
      'Desafio em dupla',
    ],
  )
})

test('the levels go from romance to provocative', () => {
  for (const card of CARDS_BY_CATEGORY.romance) assert.ok(cardLevel(card) <= 2, card.id)
  for (const card of CARDS_BY_CATEGORY.flirt) assert.equal(cardLevel(card), 2, card.id)
  for (const card of CARDS_BY_CATEGORY.provocative) assert.equal(cardLevel(card), 3, card.id)
  for (const card of ALL_STANDARD_CARDS) {
    for (const option of [card.options.a, card.options.b]) {
      assert.ok((LEVELS as readonly number[]).includes(option.level), card.id)
      assert.ok(option.kind === 'question' || option.kind === 'challenge', card.id)
    }
  }
  // Enough for a game at every level.
  const dealt = (level: number) =>
    ALL_STANDARD_CARDS.filter((card) => card.category !== 'couples' && cardLevel(card) <= level)
  assert.ok(dealt(1).length >= 10)
  assert.ok(dealt(2).length >= 25)
  assert.ok(dealt(3).length >= 40)
  // Restricted is exactly the cards with a Provocante option.
  for (const card of ALL_STANDARD_CARDS) {
    assert.equal(classifyCard(card), cardLevel(card) === 3 ? 'restricted' : 'general', card.id)
  }
})

test('each card has a lasting id of its own category, unique', () => {
  const ids = new Set<string>()
  for (const category of CATEGORIES) {
    for (const card of CARDS_BY_CATEGORY[category]) {
      assert.match(card.id, CARD_ID)
      assert.equal(card.id.split('.')[0], category)
      assert.equal(card.category, category)
      assert.ok(!ids.has(card.id), `${card.id} is there twice`)
      ids.add(card.id)
      assert.equal(findStandardCard(card.id), card)
    }
  }
  for (const card of SPECIAL_CARDS) {
    assert.equal(card.id, `special.${card.effect}`)
    assert.equal(findSpecialCard(card.id), card)
  }
  assert.equal(findStandardCard('romance.nothing_like_this'), undefined)
  assert.equal(findStandardCard(null), undefined)
})

test('every text is complete and natural in every language', () => {
  for (const card of ALL_STANDARD_CARDS) {
    assertComplete(card.options.a.text, `${card.id} A`, 150)
    assertComplete(card.options.b.text, `${card.id} B`, 150)
    if (card.photo) assertComplete(card.photo, `${card.id} photo`, 80)
    for (const option of [card.options.a, card.options.b]) {
      for (const code of LANGUAGE_CODES) {
        if (option.kind === 'question')
          assert.match(option.text[code], /\?$/, `${card.id} (${code})`)
        else assert.match(option.text[code], /\.$/, `${card.id} (${code})`)
      }
    }
  }
  for (const card of SPECIAL_CARDS) {
    assertComplete(card.name, card.id, 30)
    assertComplete(card.text, card.id, 120)
  }
  for (const level of LEVELS) {
    assertComplete(LEVEL_CONTENT[level].name, `level ${level}`, 20)
    assertComplete(LEVEL_CONTENT[level].description, `level ${level}`, 80)
  }
  assert.deepEqual(
    LEVELS.map((level) => LEVEL_CONTENT[level].name['pt-BR']),
    ['Leve', 'Flertante', 'Provocante'],
  )
  for (const category of CATEGORIES) assertComplete(CATEGORY_CONTENT[category].name, category, 20)
})

test('nothing is explicit, graphic or about drinking; kisses wait for level 3; no option asks for a photo', () => {
  for (const card of ALL_STANDARD_CARDS) {
    for (const [name, option] of Object.entries(card.options)) {
      for (const code of LANGUAGE_CODES) {
        const text = option.text[code]
        const where = `${card.id} ${name} (${code})`
        assert.doesNotMatch(text, NEVER, where)
        assert.doesNotMatch(text, PHOTOS, where)
        if (cardLevel(card) < 3) assert.doesNotMatch(text, KISSES, where)
      }
      assert.doesNotMatch(option.text.en, GENDERED, `${card.id} ${name} is gendered`)
    }
  }
  // Photos are ordinary pictures, on general cards only, and never of a person.
  for (const card of ALL_STANDARD_CARDS.filter((each) => each.photo)) {
    assert.equal(classifyCard(card), 'general', card.id)
    for (const code of LANGUAGE_CODES) {
      assert.doesNotMatch(card.photo?.[code] ?? '', NEVER, `${card.id} photo (${code})`)
      assert.doesNotMatch(card.photo?.[code] ?? '', KISSES, `${card.id} photo (${code})`)
    }
  }
  assert.ok(ALL_STANDARD_CARDS.filter((card) => card.photo).length >= 6)
})

test('no option is there twice, in any language', () => {
  for (const code of LANGUAGE_CODES) {
    const texts = ALL_STANDARD_CARDS.flatMap((card) => [
      card.options.a.text[code].toLowerCase(),
      card.options.b.text[code].toLowerCase(),
    ])
    assert.equal(new Set(texts).size, texts.length, code)
  }
})

// The brief's examples, in the game's own voice: each card speaks to the player whose turn it is,
// and the other player is "seu par".
test('the brief’s two examples are there, with their points', () => {
  const first = findStandardCard('romance.first_impression')
  assert.equal(
    first?.options.a.text['pt-BR'],
    'Qual foi a primeira coisa que chamou sua atenção no seu par?',
  )
  assert.equal(first?.options.a.level, 1)
  assert.equal(first?.options.b.text['pt-BR'], 'Que tipo de flerte mais desperta o seu interesse?')
  assert.equal(first?.options.b.level, 2)
  const second = findStandardCard('provocative.unshared_wish')
  assert.equal(second?.options.a.text['pt-BR'], 'Faça um elogio inesperado ao seu par.')
  assert.equal(
    second?.options.b.text['pt-BR'],
    'Conte ao seu par uma vontade que você ainda não compartilhou.',
  )
  assert.equal(second?.options.a.level, 1)
  assert.equal(second?.options.b.level, 3)
})

test('web-only cards: none, never in a native build, and the app says it can’t show them', () => {
  assert.deepEqual(WEB_ONLY_CARDS, [])
  assert.equal(SHOWS_WEB_ONLY_CARDS, false)
  assert.deepEqual(leftOut, [])
  const pack = 'src/content/seductionCards/packs/webOnly.ts'
  assert.equal(REPLACED_IN_NATIVE_BUILDS[pack], 'src/content/seductionCards/packs/leftOut.ts')
  assert.equal(REPLACED_IN_NATIVE_TEST_BUILDS[pack], 'src/content/seductionCards/packs/leftOut.ts')
})

test('the database’s catalogue is the app’s', async () => {
  const rows = await db.owner<{
    id: string
    kind: string
    category: string | null
    a: number | null
    b: number | null
    effect: string | null
    has_photo: boolean
    classification: string
    is_active: boolean
  }>(
    `select id, kind, category, option_a_level as a, option_b_level as b, special_effect as effect,
       has_photo, classification, is_active
     from seduction_cards order by id`,
  )
  const expected = [
    ...ALL_STANDARD_CARDS.map((card) => ({
      id: card.id,
      kind: 'standard',
      category: card.category,
      a: card.options.a.level,
      b: card.options.b.level,
      effect: null,
      has_photo: Boolean(card.photo),
      classification: classifyCard(card),
      is_active: true,
    })),
    ...SPECIAL_CARDS.map((card) => ({
      id: card.id,
      kind: 'special',
      category: null,
      a: null,
      b: null,
      effect: card.effect,
      has_photo: false,
      classification: 'general',
      is_active: true,
    })),
  ].sort((one, two) => (one.id < two.id ? -1 : 1))
  assert.deepEqual(rows, expected)
})
