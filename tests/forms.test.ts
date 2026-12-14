// The checks that forms make before they're sent.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { setLanguage } from '../src/i18n/translate.ts'
import { formatTimeUntil } from '../src/lib/dates.ts'
import { isSecretSupabaseKey } from '../src/lib/supabaseKey.ts'
import {
  checkDateOfBirth,
  checkEmail,
  checkNewPassword,
  checkPasswordsMatch,
  checkUsername,
} from '../src/lib/validation.ts'

// These check the Portuguese texts. i18n.test.ts checks the others.
await setLanguage('pt-BR')

const passes = (message: string | undefined) => assert.equal(message, undefined)
const fails = (message: string | undefined, reason: RegExp) => assert.match(message ?? '', reason)

test('email addresses', () => {
  passes(checkEmail('name@example.com'))
  passes(checkEmail('  name@example.com '))
  fails(checkEmail(''), /Digite seu e-mail/)
  for (const wrong of ['name', 'name@', '@example.com', 'a b@example.com', 'name@example']) {
    fails(checkEmail(wrong), /e-mail completo/)
  }
})

test('passwords', () => {
  passes(checkNewPassword('Abcdefg1'))
  for (const weak of ['Abcdef1', 'abcdefg1', 'ABCDEFG1', 'Abcdefgh']) {
    fails(checkNewPassword(weak), /todos os itens da lista/)
  }
  // Supabase counts bytes, and these take two each.
  fails(checkNewPassword('Aa1' + 'é'.repeat(35)), /senha mais curta/)
  passes(checkPasswordsMatch('Abcdefg1', 'Abcdefg1'))
  fails(checkPasswordsMatch('Abcdefg1', 'Abcdefg2'), /não são iguais/)
})

test('players have to be 18', () => {
  const today = new Date(2026, 11, 10)
  passes(checkDateOfBirth('2008-12-10', today))
  fails(checkDateOfBirth('2008-12-11', today), /pelo menos 18 anos/)
  for (const wrong of ['1990-02-31', '1899-12-31', '2027-01-01', 'yesterday']) {
    fails(checkDateOfBirth(wrong, today), /data de nascimento válida/)
  }
})

test('usernames', () => {
  for (const fine of ['abc', 'Player_1', 'a'.repeat(20), 'modest']) passes(checkUsername(fine))
  fails(checkUsername('ab'), /pelo menos 3 caracteres/)
  fails(checkUsername('a'.repeat(21)), /no máximo 20 caracteres/)
  fails(checkUsername('two words'), /não pode ter espaços/)
  fails(checkUsername('café'), /de A a Z/)
  for (const name of ['admin', 'Admin_1', 'M_O_D', 'multifulgame']) {
    fails(checkUsername(name), /é reservado/)
  }
})

test('a Supabase key that must stay secret is recognised', () => {
  const legacyKey = (role: string) =>
    `eyJhbGciOiJIUzI1NiJ9.${Buffer.from(JSON.stringify({ role })).toString('base64url')}.x`

  assert.equal(isSecretSupabaseKey('sb_publishable_example'), false)
  assert.equal(isSecretSupabaseKey(legacyKey('anon')), false)
  assert.equal(isSecretSupabaseKey('sb_secret_example'), true)
  assert.equal(isSecretSupabaseKey(legacyKey('service_role')), true)
  assert.equal(isSecretSupabaseKey('eyJnonsense'), true)
})

test('time left on an invitation', () => {
  const now = Date.parse('2026-12-10T12:00:00Z')
  assert.equal(formatTimeUntil('2026-12-11T11:00:00Z', now), 'em 23 horas')
  assert.equal(formatTimeUntil('2026-12-10T12:05:00Z', now), 'em 5 minutos')
  assert.equal(formatTimeUntil('2026-12-10T12:00:01Z', now), 'em 1 minuto')
})
