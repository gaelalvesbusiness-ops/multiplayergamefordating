// Invitation links pasted into the app (Amigos and Modo Casal's "Got a link?").
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { APP_LINK_START } from '../src/lib/appLink.ts'
import { readPastedInvitation } from '../src/lib/pastedInvitation.ts'

const token = 'aB3-_'.repeat(8) + 'xyz'

test('a whole link opens its own page, whichever box it is pasted in', () => {
  for (const assume of ['room', 'couple'] as const) {
    assert.equal(
      readPastedInvitation(`${APP_LINK_START}/invite#${token}`, assume),
      `/invite#${token}`,
    )
    assert.equal(
      readPastedInvitation(`${APP_LINK_START}/couple/invite#${token}`, assume),
      `/couple/invite#${token}`,
    )
    assert.equal(
      readPastedInvitation(`https://example.org/invite/#${token}`, assume),
      `/invite#${token}`,
    )
    assert.equal(
      readPastedInvitation(`http://localhost:4180/couple/invite#${token}`, assume),
      `/couple/invite#${token}`,
    )
  }
})

test('the message a link was shared in, with spaces and lines around it', () => {
  const message = `Vem jogar comigo no app!\n\n  ${APP_LINK_START}/invite#${token}  \n`
  assert.equal(readPastedInvitation(message, 'couple'), `/invite#${token}`)
  const couple = `Quer jogar comigo no Modo Casal? ${APP_LINK_START}/couple/invite#${token}`
  assert.equal(readPastedInvitation(couple, 'room'), `/couple/invite#${token}`)
})

test('the token alone opens the kind of invitation the box is for', () => {
  assert.equal(readPastedInvitation(token, 'room'), `/invite#${token}`)
  assert.equal(readPastedInvitation(` ${token}\n`, 'couple'), `/couple/invite#${token}`)
})

test('anything else is refused', () => {
  for (const text of [
    '',
    'hello',
    `${APP_LINK_START}/invite`,
    `${APP_LINK_START}/invite#${token.slice(1)}`,
    `${APP_LINK_START}/invite#${token}x`,
    `${APP_LINK_START}/login#${token}`,
    `${APP_LINK_START}/rooms/abc#${token}`,
    `https://example.org/inviter#${token}`,
    token.slice(2),
    `${token} ${token}`,
  ]) {
    assert.equal(readPastedInvitation(text, 'room'), null, text)
  }
})
