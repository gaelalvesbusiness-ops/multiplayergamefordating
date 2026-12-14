// The cards in every language the app has.
import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { createDatabase } from './database.ts'

const MIGRATION = '20261213130000'
const DENIED = /permission denied/

// A game that was already going when the cards were translated.
const db = await createDatabase({ before: MIGRATION })
const [one, two] = [await db.addPlayer('One'), await db.addPlayer('Two')]
const { game } = await db.startGame(one, two)
const first = game.current_player_id ?? ''
await db.draw(first, game.id, 1)
await db.migrate()
after(() => db.close())

type Card = { id: string; body: string; translations: Record<string, string> }

test('every card is in English and Spanish, as well as Portuguese', async () => {
  const cards = await db.owner<Card>('select id, body, translations from game_cards order by id')
  assert.equal(cards.length, 24)
  for (const { id, body, translations } of cards) {
    assert.deepEqual(Object.keys(translations).sort(), ['en', 'es'], id)
    const texts = [body, translations.en, translations.es]
    assert.equal(new Set(texts).size, 3, `${id} has a text that wasn't translated`)
    for (const text of texts) assert.ok(text.length >= 1 && text.length <= 200, id)
  }
})

test('a card in English or Spanish never calls the other player a friend', async () => {
  const cards = await db.owner<Card>('select id, body, translations from game_cards')
  for (const { id, translations } of cards) {
    assert.doesNotMatch(translations.en, /\bfriend\b/i, id)
    assert.doesNotMatch(translations.es, /\bamig[oa]\b/i, id)
  }
})

test('a game that was going keeps going, and its card can now be read in every language', async () => {
  const visible = await db.as<Card>(first, 'select id, translations from game_cards')
  assert.equal(visible.length, 1)
  assert.equal(visible[0].id, (await db.latestGame(game.room_id as string)).current_card_id)
  assert.ok(visible[0].translations.es)
  await db.complete(first, game.id, 1)
})

test('players can read translations only for the card in play, as with its text', async () => {
  const stranger = await db.addPlayer()
  assert.deepEqual(await db.as(stranger, 'select id, translations from game_cards'), [])
  await assert.rejects(db.as(null, 'select translations from game_cards'), DENIED)
  await assert.rejects(db.as(one, `update game_cards set translations = '{}'`), DENIED)
})

test('the cards on the home page are real cards, word for word, in every language', async () => {
  const cards = await db.owner<Card>('select id, body, translations from game_cards')
  const samples = {
    'pt-BR': (await import('../src/i18n/locales/pt-BR/home.ts')).default.ribbon.cards,
    en: (await import('../src/i18n/locales/en/home.ts')).default.ribbon.cards,
    es: (await import('../src/i18n/locales/es/home.ts')).default.ribbon.cards,
  }
  for (const [language, texts] of Object.entries(samples)) {
    const deck = new Set(
      cards.map((card) => (language === 'pt-BR' ? card.body : card.translations[language])),
    )
    for (const [name, text] of Object.entries(texts)) {
      assert.ok(deck.has(text), `${language} home.ribbon.cards.${name} isn't a card: ${text}`)
    }
  }
})

test('the secret key can still change cards', async () => {
  // Supabase gives service_role every right on its tables. This copy doesn't, so grant them here.
  await db.owner('grant select, update on game_cards to service_role')
  await db.owner(`select set_config('role', 'service_role', false)`)
  try {
    const changed = await db.owner(
      `update game_cards set is_active = is_active, translations = translations
       where id = 'q01' returning id`,
    )
    assert.equal(changed.length, 1)
  } finally {
    await db.owner('reset role')
  }
})

test('a translation has to be in a known language, and the right length', async () => {
  const [{ translations: original }] = await db.owner<Card>(
    `select translations from game_cards where id = 'q01'`,
  )
  const set = (translations: unknown) =>
    db.owner(`update game_cards set translations = $1 where id = 'q01'`, [translations])
  for (const wrong of [
    { pt: 'Oi' },
    { 'pt-BR': 'Oi' },
    { xx: 'Hi' },
    { en: '' },
    { en: 'a'.repeat(201) },
    { en: 1 },
    { en: null },
    ['en', 'Hi'],
  ]) {
    await assert.rejects(set(wrong), /game_cards_translations_valid/, JSON.stringify(wrong))
  }
  await set({ en: 'Hi', ja: 'こんにちは', fr: 'Salut', de: 'Hallo', it: 'Ciao' })
  await set({})
  await set(original)
})
