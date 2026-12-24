// Which links may open which pages in the Android and iOS apps.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { APP_LINK_START, readAppLink } from '../src/lib/appLink.ts'

test('email links keep everything Supabase added', () => {
  assert.equal(
    readAppLink(`${APP_LINK_START}/login#access_token=a.b.c&refresh_token=r&type=signup`),
    '/login#access_token=a.b.c&refresh_token=r&type=signup',
  )
  assert.equal(
    readAppLink(`${APP_LINK_START}/reset-password?error=access_denied#error_code=otp_expired`),
    '/reset-password?error=access_denied#error_code=otp_expired',
  )
})

test('invitations and the home page', () => {
  const token = 'x'.repeat(43)
  assert.equal(readAppLink(`${APP_LINK_START}/invite#${token}`), `/invite#${token}`)
  assert.equal(readAppLink(`${APP_LINK_START}/invite/#${token}`), `/invite#${token}`)
  // Modo Casal's partner links.
  assert.equal(readAppLink(`${APP_LINK_START}/couple/invite#${token}`), `/couple/invite#${token}`)
  assert.equal(readAppLink(APP_LINK_START), '/')
  assert.equal(readAppLink(`${APP_LINK_START}/`), '/')
})

test('the scheme and host are not case-sensitive', () => {
  assert.equal(readAppLink('COM.MultiplayergameForDating.App://APP/login'), '/login')
})

test('links may not open other pages', () => {
  for (const path of [
    '/profile',
    '/play',
    '/rooms/1',
    '/couple',
    '/couple/challenges',
    '/style-guide',
    '/login/extra',
    '/%6Cogin',
  ]) {
    assert.equal(readAppLink(APP_LINK_START + path), null, path)
  }
})

test('links may not lead out of the app', () => {
  for (const url of [
    `${APP_LINK_START}//evil.example/login`,
    `${APP_LINK_START}/\\evil.example`,
    'com.multiplayergamefordating.app://application/login',
    'com.multiplayergamefordating.app://evil.example/login',
    'com.multiplayergamefordating.app:/login',
    'https://localhost/login',
    'https://evil.example/login',
    'javascript:alert(1)',
    '',
  ]) {
    assert.equal(readAppLink(url), null, url)
  }
})
