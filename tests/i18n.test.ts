// The app's languages: choosing one, and the texts in each.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { AuthApiError } from '@supabase/supabase-js'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import {
  FALLBACK_LANGUAGE,
  LANGUAGES,
  matchLanguage,
  PLANNED_LANGUAGES,
} from '../src/i18n/languages.ts'
import en from '../src/i18n/locales/en/index.ts'
import es from '../src/i18n/locales/es/index.ts'
import ptBR from '../src/i18n/locales/pt-BR/index.ts'
import { rich } from '../src/i18n/rich.ts'
import {
  getFormattingLocale,
  getLanguage,
  hasMessage,
  setLanguage,
  translate,
} from '../src/i18n/translate.ts'
import type { MessageKey } from '../src/i18n/types.ts'
import { cardText } from '../src/lib/cardText.ts'
import { formatDateTime, formatTimeUntil } from '../src/lib/dates.ts'
import { checkEmail, checkUsername } from '../src/lib/validation.ts'
import { toFailure } from '../src/services/authFailures.ts'

const LOCALES = { 'pt-BR': ptBR, en, es }

/** Every text, by its key. A plural's forms come as "key.one", "key.other" and so on. */
function flatten(tree: object, prefix = ''): Map<string, string> {
  const texts = new Map<string, string>()
  for (const [name, value] of Object.entries(tree)) {
    if (typeof value === 'string') texts.set(prefix + name, value)
    else
      for (const [key, text] of flatten(value as object, `${prefix}${name}.`)) texts.set(key, text)
  }
  return texts
}

const placeholders = (text: string) =>
  [...text.matchAll(/\{(\w+)\}/g)].map(([, name]) => name).sort()
const tags = (text: string) => [...text.matchAll(/<(\w+)>/g)].map(([, name]) => name).sort()

test('the device’s language is matched exactly, then by its main part, then English', () => {
  const cases: [string[], string][] = [
    [['pt-BR'], 'pt-BR'],
    [['pt'], 'pt-BR'],
    [['pt-PT'], 'pt-BR'],
    [['es'], 'es'],
    [['es-MX', 'en'], 'es'],
    [['es_AR'], 'es'],
    [['en-GB'], 'en'],
    [['EN-us'], 'en'],
    [['fr-FR'], 'en'],
    [['de-DE', 'pt-BR'], 'pt-BR'],
    [['ja', 'it', 'zh-CN'], 'en'],
    [[], 'en'],
  ]
  for (const [device, expected] of cases)
    assert.equal(matchLanguage(device), expected, device.join())
})

test('languages that aren’t translated yet are never picked', () => {
  assert.equal(FALLBACK_LANGUAGE, 'en')
  for (const planned of PLANNED_LANGUAGES) {
    assert.ok(!(LANGUAGES as readonly string[]).includes(planned))
    assert.equal(matchLanguage([planned]), 'en')
  }
})

test('every language has every text, with the same placeholders and tags', () => {
  const source = flatten(ptBR)
  assert.ok(source.size > 300, `only ${source.size} texts`)
  for (const [language, messages] of Object.entries(LOCALES)) {
    const texts = flatten(messages)
    // A plural may have extra forms, such as "many", but always has "other".
    const withoutExtraForms = [...texts.keys()].filter(
      (key) => !/\.(zero|two|few|many)$/.test(key) || source.has(key),
    )
    assert.deepEqual(withoutExtraForms.sort(), [...source.keys()].sort(), language)
    for (const [key, text] of texts) {
      assert.ok(text.trim().length > 0, `${language} ${key} is empty`)
      const original = source.get(key) ?? source.get(key.replace(/\.\w+$/, '.other')) ?? ''
      assert.deepEqual(placeholders(text), placeholders(original), `${language} ${key}`)
      assert.deepEqual(tags(text), tags(original), `${language} ${key}`)
    }
  }
})

test('English and Spanish texts have no Portuguese in them', () => {
  const portuguese = /[ãõç]|\b(você|vocês|não|seu|sua|seus|suas|também|então|agora|obrigad[oa])\b/i
  for (const [language, messages] of Object.entries({ en, es })) {
    for (const [key, text] of flatten(messages)) {
      assert.doesNotMatch(text, portuguese, `${language} ${key}: ${text}`)
    }
  }
})

test('texts fill in their placeholders, and pick the right plural', async () => {
  await setLanguage('en')
  assert.equal(getLanguage(), 'en')
  assert.equal(
    translate('profile.loadFailed', { reason: 'Oops.' }),
    'We couldn’t load your profile. Oops.',
  )
  assert.equal(translate('settings.country.results', { count: 1 }), '1 country found.')
  assert.equal(translate('settings.country.results', { count: 3 }), '3 countries found.')

  await setLanguage('pt-BR')
  assert.equal(translate('settings.country.results', { count: 1 }), '1 país encontrado.')
  assert.equal(translate('settings.country.results', { count: 0 }), '0 países encontrados.')
  // Numbers are written the language's way.
  assert.equal(translate('settings.country.results', { count: 1000 }), '1.000 países encontrados.')

  await setLanguage('es')
  assert.equal(translate('settings.country.results', { count: 0 }), '0 países encontrados.')
})

test('a text that doesn’t exist shows its name instead of breaking the screen', async () => {
  await setLanguage('es')
  const errors: unknown[] = []
  const original = console.error
  console.error = (message: unknown) => errors.push(message)
  try {
    assert.equal(translate('nothing.here' as MessageKey), 'nothing.here')
  } finally {
    console.error = original
  }
  assert.equal(errors.length, 1)
  assert.equal(hasMessage('nothing.here'), false)
  assert.equal(hasMessage('failures.codes.room_closed'), true)
})

test('the last language asked for wins, even if an earlier one loads later', async () => {
  await setLanguage('pt-BR')
  await Promise.all([setLanguage('es'), setLanguage('en')])
  assert.equal(getLanguage(), 'en')
})

test('form checks and failures speak the current language', async () => {
  await setLanguage('en')
  assert.equal(checkEmail(''), 'Enter your email.')
  assert.equal(checkUsername('ab'), 'Use at least 3 characters.')
  assert.match(
    toFailure(new AuthApiError('wrong', 400, 'invalid_credentials'))?.message ?? '',
    /^That email and password don’t match/,
  )

  await setLanguage('es')
  assert.equal(checkEmail(''), 'Escribe tu correo.')
  assert.equal(checkUsername('ab'), 'Usa al menos 3 caracteres.')
})

test('dates and times follow the current language', async () => {
  const now = Date.parse('2026-12-10T12:00:00Z')
  await setLanguage('en')
  assert.equal(formatTimeUntil('2026-12-11T11:00:00Z', now), 'in 23 hours')
  await setLanguage('es')
  assert.equal(formatTimeUntil('2026-12-10T12:05:00Z', now), 'dentro de 5 minutos')
  await setLanguage('pt-BR')
  assert.equal(formatTimeUntil('2026-12-10T12:00:01Z', now), 'em 1 minuto')
})

test('dates follow the device’s variety of the language, if it has one', async () => {
  const real = Object.getOwnPropertyDescriptor(globalThis, 'navigator')
  const pretend = (languages: string[]) =>
    Object.defineProperty(globalThis, 'navigator', { value: { languages }, configurable: true })
  try {
    await setLanguage('en')
    pretend(['en-GB', 'pt-BR'])
    assert.equal(getFormattingLocale(), 'en-GB')
    assert.equal(formatDateTime('2026-12-10T14:05:00Z').startsWith('10 Dec 2026'), true)
    pretend(['en-US'])
    assert.equal(formatDateTime('2026-12-10T14:05:00Z').startsWith('Dec 10, 2026'), true)
    // A device in another language gets the app's language.
    pretend(['pt-BR'])
    assert.equal(getFormattingLocale(), 'en')
    await setLanguage('es')
    pretend(['es_MX'])
    assert.equal(getFormattingLocale(), 'es-MX')
  } finally {
    if (real) Object.defineProperty(globalThis, 'navigator', real)
  }
})

test('tags in a text become elements, wherever the language puts them', () => {
  const link = (text: string) => createElement('a', { href: '/login' }, text)
  const html = (text: string) =>
    renderToStaticMarkup(createElement('p', null, rich(text, { link })))
  assert.equal(
    html('Já tem uma conta? <link>Entre</link>'),
    '<p>Já tem uma conta? <a href="/login">Entre</a></p>',
  )
  assert.equal(
    html('<link>Log in</link> if you have an account'),
    '<p><a href="/login">Log in</a> if you have an account</p>',
  )
  assert.equal(html('<other>Plain</other> text'), '<p>Plain text</p>')
})

test('a card is shown in the player’s language, or else in English, or else in Portuguese', () => {
  const card = { text: 'Oi', translations: { en: 'Hi', es: 'Hola' } }
  assert.equal(cardText(card, 'pt-BR'), 'Oi')
  assert.equal(cardText(card, 'en'), 'Hi')
  assert.equal(cardText(card, 'es'), 'Hola')
  assert.equal(cardText({ text: 'Oi', translations: { en: 'Hi' } }, 'es'), 'Hi')
  assert.equal(cardText({ text: 'Oi' }, 'es'), 'Oi')
})
