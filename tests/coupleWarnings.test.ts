// The warning shown before removing a friend, removing a match or blocking someone: only when it
// would also end Modo Casal with them (src/lib/coupleEndings.ts).
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { coupleEndedBy } from '../src/lib/coupleEndings.ts'

const PARTNER = 'partner-id'

type Via = 'link' | 'friend' | 'room' | 'match'

const couple = (invitedVia: Via, status = 'linked') => ({
  id: `couple-${invitedVia}`,
  status,
  invitedVia,
  partner: { id: PARTNER, username: 'Lia' },
})

const ready = (...couples: ReturnType<typeof couple>[]) => couples

test('removing a friend warns only when the couple was made through the friendship', () => {
  for (const via of ['link', 'friend', 'room'] as const) {
    assert.ok(coupleEndedBy(ready(couple(via)), PARTNER, 'friendship'), via)
    assert.equal(coupleEndedBy(ready(couple(via)), PARTNER, 'match'), undefined, via)
  }
  assert.equal(coupleEndedBy(ready(couple('match')), PARTNER, 'friendship'), undefined)
})

test('removing a match warns only when the couple was made from the match', () => {
  assert.ok(coupleEndedBy(ready(couple('match')), PARTNER, 'match'))
  assert.equal(coupleEndedBy(ready(couple('friend')), PARTNER, 'match'), undefined)
})

test('blocking warns for any couple; nothing is said about anyone else, or before linking', () => {
  for (const via of ['link', 'friend', 'room', 'match'] as const) {
    assert.ok(coupleEndedBy(ready(couple(via)), PARTNER, 'block'), via)
  }
  assert.equal(coupleEndedBy(ready(couple('friend')), 'someone-else', 'block'), undefined)
  assert.equal(coupleEndedBy(ready(couple('friend', 'invited')), PARTNER, 'friendship'), undefined)
  assert.equal(coupleEndedBy([], PARTNER, 'block'), undefined)
})
