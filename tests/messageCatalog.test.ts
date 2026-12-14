// The predefined messages and gestures: the database's list and the app's are the same, every one
// has a text in every language, and a history reads in each player's own language.
import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { LANGUAGES } from '../src/i18n/languages.ts'
import en from '../src/i18n/locales/en/index.ts'
import es from '../src/i18n/locales/es/index.ts'
import ptBR from '../src/i18n/locales/pt-BR/index.ts'
import { getLanguage, setLanguage, translate } from '../src/i18n/translate.ts'
import type { MessageKey } from '../src/i18n/types.ts'
import {
  CONVERSATION_MESSAGES,
  GESTURES,
  idsFor,
  isMessageId,
  MESSAGE_CATEGORIES,
  MESSAGE_IDS,
  quickReplies,
  type PredefinedMessageId,
} from '../src/lib/messageCatalog.ts'
import { createDatabase } from './database.ts'

const db = await createDatabase()
after(() => db.close())

const LOCALES = { 'pt-BR': ptBR, en, es }

/** A message's text in one language, straight from its file. */
function textIn(locale: typeof en, id: PredefinedMessageId): unknown {
  const [category = '', name = ''] = id.split('.')
  const texts = locale.messages as Record<string, Record<string, unknown> | undefined>
  return texts[category]?.[name]
}

test('the database offers exactly the app’s messages and gestures, in the same order', async () => {
  const rows = await db.owner<{
    id: string
    category: string
    interaction_kind: string
    content_rating: string
    is_active: boolean
  }>(
    `select id, category, interaction_kind, content_rating, is_active
     from predefined_messages
     order by category = 'gestures', array_position($1::text[], category), sort_order`,
    [[...MESSAGE_CATEGORIES, 'gestures']],
  )

  assert.deepEqual(
    rows.map((row) => row.id),
    MESSAGE_IDS,
  )
  assert.equal(MESSAGE_IDS.length, 53)
  assert.equal(idsFor('conversation').length, 45)
  assert.deepEqual(
    idsFor('social'),
    GESTURES.map((gesture) => `gestures.${gesture}`),
  )

  for (const row of rows) {
    assert.equal(row.category, row.id.split('.')[0])
    assert.equal(row.interaction_kind, row.category === 'gestures' ? 'social' : 'conversation')
    // Nothing but general messages, and all of them can be sent.
    assert.equal(row.content_rating, 'general')
    assert.equal(row.is_active, true)
  }
})

test('every category of the brief has messages', () => {
  assert.deepEqual(MESSAGE_CATEGORIES, [
    'greetings',
    'introductions',
    'general',
    'games',
    'reactions',
    'responses',
    'endings',
  ])
  for (const category of MESSAGE_CATEGORIES) {
    assert.ok(CONVERSATION_MESSAGES[category].length >= 4, category)
  }
})

test('every message and gesture has a text in every language, and every category a name', () => {
  for (const [language, locale] of Object.entries(LOCALES)) {
    for (const id of MESSAGE_IDS) {
      const text = textIn(locale, id)
      assert.equal(typeof text, 'string', `${language} ${id}`)
      assert.ok((text as string).trim().length > 0, `${language} ${id}`)
    }
    for (const category of MESSAGE_CATEGORIES) {
      assert.ok(locale.interactions.talk.categories[category].trim(), `${language} ${category}`)
    }
    // No texts for messages that don't exist.
    const known = Object.entries(locale.messages).flatMap(([category, names]) =>
      Object.keys(names).map((name) => `${category}.${name}`),
    )
    assert.deepEqual(known.sort(), [...MESSAGE_IDS].sort(), language)
  }
})

test('the messages are friendly, with nothing suggestive in any language', () => {
  const suggestive =
    /sex|nud|nude|kiss|beij|beso|bes[aá]r|sensual|er[oó]tic|hot\b|quente|caliente|gostos|bed\b|cama\b|naked|pelad|desnud/i
  for (const [language, locale] of Object.entries(LOCALES)) {
    for (const id of MESSAGE_IDS) {
      const text = textIn(locale, id) as string
      assert.doesNotMatch(text, suggestive, `${language} ${id}: ${text}`)
    }
  }
})

test('quick replies are conversation messages, at most three', () => {
  const conversation = new Set(idsFor('conversation'))
  for (const last of [null, ...MESSAGE_IDS]) {
    const replies = quickReplies(last)
    assert.ok(replies.length >= 1 && replies.length <= 3, String(last))
    for (const reply of replies) assert.ok(conversation.has(reply), `${String(last)} → ${reply}`)
  }
})

test('only known ids are messages: anything else is shown as unknown, not as its text', () => {
  assert.equal(isMessageId('greetings.hello'), true)
  assert.equal(isMessageId('gestures.wave'), true)
  for (const unknown of ['greetings.unknown', 'Hello!', '', null, 3, 'gestures']) {
    assert.equal(isMessageId(unknown), false, String(unknown))
  }
})

test('a history reads in each player’s language, and changing language changes the words, not the history', async () => {
  const start = getLanguage()
  const history: PredefinedMessageId[] = [
    'greetings.hello',
    'general.how_are_you',
    'responses.doing_well',
    'gestures.wave',
  ]
  const stored = [...history]

  const readings = new Map<string, string[]>()
  for (const language of LANGUAGES) {
    await setLanguage(language)
    readings.set(
      language,
      history.map((id) => translate(`messages.${id}` as MessageKey)),
    )
  }
  await setLanguage(start)

  // Each language has its own words for the same messages.
  for (const [index, id] of history.entries()) {
    assert.equal(readings.get('pt-BR')?.[index], textIn(ptBR, id))
    assert.equal(readings.get('en')?.[index], textIn(en, id))
    assert.equal(readings.get('es')?.[index], textIn(es, id))
  }
  assert.notEqual(readings.get('pt-BR')?.[0], readings.get('en')?.[0])
  assert.notEqual(readings.get('en')?.[0], readings.get('es')?.[0])
  // The history itself is only ids, and stays as it was.
  assert.deepEqual(history, stored)
})

test('quick replies leave out what the player has already sent since the other player’s message', () => {
  const first = quickReplies('general.how_are_you')
  assert.equal(first[0], 'responses.doing_well')
  const after = quickReplies('general.how_are_you', ['responses.doing_well'])
  assert.ok(!after.includes('responses.doing_well'))
  assert.equal(after.length, 3)
  // Even with everything likely already sent, there's still something to offer.
  assert.ok(
    quickReplies('reactions.wow', ['reactions.thats_great', 'responses.thank_you']).length > 0,
  )
})
