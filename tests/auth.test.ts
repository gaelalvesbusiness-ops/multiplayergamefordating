// What players are told when Supabase turns down an auth request.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { AuthApiError, AuthRetryableFetchError } from '@supabase/supabase-js'
import { setLanguage } from '../src/i18n/translate.ts'
import { toFailure, toSignUpFailure } from '../src/services/authFailures.ts'

// These check the Portuguese texts. i18n.test.ts checks the others.
await setLanguage('pt-BR')

const LIMIT = 'over_email_send_rate_limit'

test('requests that worked', () => {
  assert.equal(toFailure(null), null)
  assert.equal(toSignUpFailure(null), null)
})

test('signing up when the whole project has sent too many emails', () => {
  const failure = toSignUpFailure(new AuthApiError('email rate limit exceeded', 429, LIMIT))
  assert.equal(failure?.code, 'email_limit')
  assert.match(failure.message, /^Sua conta não foi criada\./)
  assert.match(failure.message, /mais ou menos uma hora/)
})

test('asking for another email within a minute', () => {
  const say = (seconds: string) =>
    toSignUpFailure(
      new AuthApiError(
        `For security purposes, you can only request this after ${seconds}.`,
        429,
        LIMIT,
      ),
    )
  assert.equal(say('47 seconds')?.wait, 47)
  assert.match(say('47 seconds')?.message ?? '', /tente de novo em 47 segundos\.$/)
  assert.match(say('1 second')?.message ?? '', /tente de novo em 1 segundo\.$/)
  // The account may well exist, so don't say that it doesn't.
  assert.doesNotMatch(say('47 seconds')?.message ?? '', /não foi criada/)
})

test('signing up when the email could not be sent', () => {
  for (const error of [
    new AuthRetryableFetchError('Error sending confirmation email', 500),
    new AuthApiError('Email address not authorized', 400, 'email_address_not_authorized'),
  ]) {
    assert.match(toSignUpFailure(error)?.message ?? '', /^Sua conta não foi criada\./)
  }
})

test('other requests do not mention creating an account', () => {
  for (const error of [
    new AuthApiError('email rate limit exceeded', 429, LIMIT),
    new AuthRetryableFetchError('Error sending recovery email', 500),
  ]) {
    assert.doesNotMatch(toFailure(error)?.message ?? '', /account/)
  }
})

test('signing up when the database refuses the date of birth', () => {
  const refusal = new AuthRetryableFetchError('Database error saving new user', 500)
  assert.equal(toSignUpFailure(refusal)?.code, 'age_check_failed')
})

test('no connection, and a server that is not working', () => {
  assert.equal(toFailure(new AuthRetryableFetchError('Failed to fetch', 0))?.code, 'network')
  assert.equal(toFailure(new AuthRetryableFetchError('Bad gateway', 502))?.code, 'server')
})

test('a reason we do not know', () => {
  const failure = toFailure(new AuthApiError('Secret details', 400, 'something_new'))
  assert.equal(failure?.message, 'Algo deu errado. Tente de novo.')
})
