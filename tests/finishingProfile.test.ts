// What changes the moment a player finishes their profile. Found in Step 6's end-to-end tests: the
// app read discovery and the features once at login, before the profile existed, and until its
// next regular check it said "Finish your profile first" and offered no Tic-tac-toe with a match.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { after, test } from 'node:test'
import { createDatabase } from './database.ts'

const db = await createDatabase()
after(() => db.close())
await db.openDiscovery()
await db.setSwitch('tic_tac_toe')

const ticTacToe = async (player: string) =>
  (
    await db.as<{ feature: string; available: boolean }>(
      player,
      'select * from get_feature_availability()',
    )
  ).find(({ feature }) => feature === 'tic_tac_toe')?.available

test('Tic-tac-toe with a match waits for a finished profile', async () => {
  const player = await db.register({ date_of_birth: '1990-01-01', age_confirmed: true })
  await db.recordAgeCheck(player)
  assert.equal(await ticTacToe(player), false)
  await db.owner(`update profiles set username = 'Newcomer', avatar_id = 'koa' where id = $1`, [
    player,
  ])
  assert.equal(await ticTacToe(player), true)
})

test('saving the profile reads discovery and the features again', () => {
  const source = readFileSync(
    join(import.meta.dirname, '..', 'src', 'components', 'profile', 'ProfileForm.tsx'),
    'utf8',
  )
  const saved = source.slice(source.indexOf('onSaved(saved)'))
  assert.match(
    saved,
    /^onSaved\(saved\)\s+void discovery\?\.refresh\(\)\s+void refreshFeatures\(\)/,
  )
  assert.match(source, /const \{ refresh: refreshFeatures \} = useFeatures\(\)/)
  assert.match(source, /const discovery = use\(DiscoveryContext\)/)
})
