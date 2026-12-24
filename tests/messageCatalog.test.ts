// The predefined messages and gestures: the database's list and the app's are the same, every one
// has a text in every language, and a history reads in each player's own language. Flirting
// replaced the friendly gestures, which stay known for older histories.
import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { LANGUAGES } from '../src/i18n/languages.ts'
import en from '../src/i18n/locales/en/index.ts'
import es from '../src/i18n/locales/es/index.ts'
import ptBR from '../src/i18n/locales/pt-BR/index.ts'
import { getLanguage, setLanguage, translate } from '../src/i18n/translate.ts'
import type { MessageKey } from '../src/i18n/types.ts'
import {
  ALL_MESSAGE_IDS,
  CONVERSATION_MESSAGES,
  experienceMessagesIn,
  GESTURES,
  idsFor,
  isExperienceCategory,
  isMessageId,
  MESSAGE_CATEGORIES,
  MESSAGE_IDS,
  quickReplies,
  RETIRED_GESTURES,
  RETIRED_MESSAGE_IDS,
  THEMED_CATEGORIES,
  THEMED_MESSAGE_IDS,
  THEMED_MESSAGES,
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
     order by array_position($1::text[], category), sort_order`,
    [[...MESSAGE_CATEGORIES, 'gestures', ...THEMED_CATEGORIES]],
  )

  // The conversation's messages and gestures, then the themed experiences' own.
  assert.deepEqual(
    rows.map((row) => row.id),
    [...MESSAGE_IDS, ...THEMED_MESSAGE_IDS],
  )
  assert.deepEqual(ALL_MESSAGE_IDS, [...MESSAGE_IDS, ...THEMED_MESSAGE_IDS])
  // 45 conversation messages, the 8 friendly gestures that were, and the 10 flirts.
  assert.equal(MESSAGE_IDS.length, 63)
  assert.equal(THEMED_MESSAGE_IDS.length, 37)
  assert.equal(idsFor('conversation').length, 45)
  assert.equal(GESTURES.length, 10)
  assert.equal(RETIRED_GESTURES.length, 8)
  assert.deepEqual(
    idsFor('social'),
    GESTURES.map((gesture) => `gestures.${gesture}`),
  )
  const retired = new Set<string>(RETIRED_MESSAGE_IDS)

  const themed = new Set<string>(THEMED_CATEGORIES)
  for (const row of rows) {
    assert.equal(row.category, row.id.split('.')[0])
    assert.equal(
      row.interaction_kind,
      row.category === 'gestures' ? 'social' : themed.has(row.category) ? 'themed' : 'conversation',
    )
    // Nothing but general messages, and all of them can be sent but the friendly gestures.
    assert.equal(row.content_rating, 'general')
    assert.equal(row.is_active, !retired.has(row.id), row.id)
  }
})

test('on a project with only Steps 1-5, like the live one, flirting applies on its own and works', async () => {
  const live = await createDatabase({ before: '20261217120000' })
  try {
    await live.applyOnly('20261220120000_let_match_invitations_wait_two_days.sql')
    await live.applyOnly('20261222120000_replace_gestures_with_flirting.sql')
    const offered = await live.owner<{ id: string }>(
      `select id from predefined_messages where category = 'gestures' and is_active
       order by sort_order`,
    )
    assert.deepEqual(
      offered.map((row) => row.id),
      idsFor('social'),
    )

    await live.openDiscovery()
    const one = await live.addMember()
    const two = await live.addMember()
    const match = await live.makeMatch(one, two)
    const [asked] = await live.as<{ interaction_id: string }>(
      one,
      'select * from request_interaction($1, $2)',
      [match, 'social'],
    )
    const id = asked?.interaction_id
    await live.as(two, 'select * from accept_interaction($1)', [id])
    const send = (message: string) =>
      live.as(two, 'select * from send_interaction_message($1, $2, gen_random_uuid())', [
        id,
        message,
      ])
    await send('gestures.wink')
    await assert.rejects(send('gestures.wave'), /invalid_message/)
  } finally {
    await live.close()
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

test('themed experiences have their own categories, each with messages, and know every category', () => {
  assert.deepEqual(THEMED_CATEGORIES, [
    'atmosphere',
    'questions',
    'couples',
    'compliments',
    'challenges',
    'boundaries',
  ])
  for (const category of THEMED_CATEGORIES) {
    assert.ok(THEMED_MESSAGES[category].length >= 4, category)
    assert.equal(isExperienceCategory(category), true, category)
  }
  for (const category of [...MESSAGE_CATEGORIES, 'gestures']) {
    assert.equal(isExperienceCategory(category), true, category)
  }
  assert.equal(isExperienceCategory('explicit'), false)
  assert.deepEqual(experienceMessagesIn('gestures'), idsFor('social'))
  assert.deepEqual(experienceMessagesIn('boundaries'), [
    'boundaries.slow_down',
    'boundaries.not_comfortable',
    'boundaries.change_topic',
    'boundaries.need_a_break',
    'boundaries.all_good',
    'boundaries.thanks_for_respect',
  ])
  // Themed messages are never offered in an ordinary conversation.
  for (const id of THEMED_MESSAGE_IDS) {
    assert.equal(idsFor('conversation').includes(id), false, id)
    assert.equal(isMessageId(id), true, id)
  }
})

test('every message and gesture has a text in every language, and every category a name', () => {
  for (const [language, locale] of Object.entries(LOCALES)) {
    for (const id of ALL_MESSAGE_IDS) {
      const text = textIn(locale, id)
      assert.equal(typeof text, 'string', `${language} ${id}`)
      assert.ok((text as string).trim().length > 0, `${language} ${id}`)
    }
    for (const category of [...MESSAGE_CATEGORIES, ...THEMED_CATEGORIES, 'gestures'] as const) {
      assert.ok(locale.interactions.talk.categories[category].trim(), `${language} ${category}`)
    }
    // No texts for messages that don't exist.
    const known = Object.entries(locale.messages).flatMap(([category, names]) =>
      Object.keys(names).map((name) => `${category}.${name}`),
    )
    assert.deepEqual(known.sort(), [...ALL_MESSAGE_IDS].sort(), language)
  }
})

test('every theme offers only categories and activities this app knows, named in every language', async () => {
  const themes = await db.owner<{ id: string; activities: string[]; message_categories: string[] }>(
    'select id, activities, message_categories from experience_themes order by sort_order',
  )
  assert.equal(themes.length, 6)
  for (const theme of themes) {
    for (const category of theme.message_categories) {
      assert.equal(isExperienceCategory(category), true, `${theme.id} ${category}`)
      for (const [language, locale] of Object.entries(LOCALES)) {
        const names = locale.interactions.talk.categories as Record<string, string | undefined>
        assert.ok(names[category]?.trim(), `${language} ${theme.id} ${category}`)
      }
    }
    for (const activity of theme.activities) {
      for (const [language, locale] of Object.entries(LOCALES)) {
        const names = locale.area.themes.activities as Record<string, string | undefined>
        assert.ok(names[activity]?.trim(), `${language} ${theme.id} ${activity}`)
      }
    }
  }
})

test('the 18+ area’s own texts are as non-explicit as its messages, in every language', () => {
  const suggestive =
    /sex|nud|nude|kiss|beij|beso|bes[aá]r|sensual|er[oó]tic|hot\b|quente|caliente|gostos|bed\b|cama\b|naked|pelad|desnud|hookup|ficada/i
  const texts = (tree: unknown): string[] =>
    typeof tree === 'string' ? [tree] : Object.values(tree as object).flatMap(texts)
  for (const [language, locale] of Object.entries(LOCALES)) {
    for (const text of texts(locale.area)) {
      assert.doesNotMatch(text, suggestive, `${language}: ${text}`)
    }
  }
})

test('the messages are tasteful, with nothing suggestive in any language', () => {
  const suggestive =
    /sex|nud|nude|kiss|beij|beso|bes[aá]r|sensual|er[oó]tic|hot\b|quente|caliente|gostos|bed\b|cama\b|naked|pelad|desnud/i
  // The one exception the client asked for: a blown kiss, and only that one, by name. Its texts
  // say only that, in each language.
  const blownKiss: Record<string, RegExp> = {
    'pt-BR': /^Um beijo para você\.$/,
    en: /^Sending you a kiss\.$/,
    es: /^Te mando un beso\.$/,
  }
  for (const [language, locale] of Object.entries(LOCALES)) {
    for (const id of ALL_MESSAGE_IDS) {
      const text = textIn(locale, id) as string
      if (id === 'gestures.kiss') {
        assert.match(text, blownKiss[language] ?? /^$/, `${language} ${id}: ${text}`)
        continue
      }
      assert.doesNotMatch(text, suggestive, `${language} ${id}: ${text}`)
    }
    // The buttons that send them, the same way.
    for (const [flirt, label] of Object.entries(locale.interactions.flirt.actions)) {
      if (flirt === 'kiss') continue
      assert.doesNotMatch(label, suggestive, `${language} ${flirt}: ${label}`)
    }
  }
})

test('every flirt has its button in every language, and the friendly gestures keep their texts', () => {
  for (const [language, locale] of Object.entries(LOCALES)) {
    assert.deepEqual(Object.keys(locale.interactions.flirt.actions), [...GESTURES], language)
    for (const label of Object.values(locale.interactions.flirt.actions)) {
      assert.ok(label.trim(), language)
    }
    // Older histories still read.
    for (const id of RETIRED_MESSAGE_IDS) {
      assert.equal(isMessageId(id), true, id)
      assert.ok((textIn(locale, id) as string).trim(), `${language} ${id}`)
    }
  }
  // The buttons are actions; what the other player reads is the message, which differs.
  assert.equal(ptBR.interactions.flirt.actions.wink, 'Piscadinha')
  assert.equal(ptBR.messages.gestures.wink, 'Uma piscadinha para você.')
  assert.equal(ptBR.interactions.kinds.social.name, 'Flerte')
  assert.equal(en.interactions.kinds.social.name, 'Flirt')
  assert.equal(es.interactions.kinds.social.name, 'Coqueteo')
})

test('no theme still promises the friendly gestures', async () => {
  const themes = await db.owner<{ id: string; labels: Record<string, { description: string }> }>(
    'select id, labels from experience_themes order by sort_order',
  )
  for (const theme of themes) {
    for (const [language, label] of Object.entries(theme.labels)) {
      assert.doesNotMatch(
        label.description,
        /gestos simp|friendly gestures|gestos amables/i,
        `${theme.id} ${language}`,
      )
    }
  }
  const relaxed = themes.find((theme) => theme.id === 'relaxed_social')
  assert.match(relaxed?.labels['pt-BR']?.description ?? '', /flerte/)
  assert.match(relaxed?.labels.en?.description ?? '', /flirting/)
  assert.match(relaxed?.labels.es?.description ?? '', /coqueteo/)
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
    // A friendly gesture from before flirting, and a flirt.
    'gestures.wave',
    'gestures.wink',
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
