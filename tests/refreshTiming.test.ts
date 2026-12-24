// How often the app checks for changes by itself. Without live updates, the lists the database
// counts as browsing must leave most of each player's browsing allowance for what the player does:
// found in Step 6's end-to-end tests, where four lists checking every 5 seconds used 46 of the 60
// requests a minute while the player did nothing.
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { CHECK_EVERY, refreshInterval } from '../src/lib/refreshTiming.ts'

const ROOT = join(import.meta.dirname, '..')

function sourceFiles(folder: string): string[] {
  return readdirSync(join(ROOT, folder), { recursive: true, encoding: 'utf8' })
    .filter((name) => /\.tsx?$/.test(name))
    .map((name) => join(folder, name))
}

/** The per-minute limit of an allowance, as the latest migration that sets the limits has it. */
function perMinuteLimit(kind: string): number {
  const folder = join(ROOT, 'supabase', 'migrations')
  const latest = readdirSync(folder)
    .sort()
    .map((name) => readFileSync(join(folder, name), 'utf8'))
    .filter((sql) => sql.includes('function private.take_allowance'))
    .at(-1)
  const found = new RegExp(`\\('${kind}', (\\d+), (\\d+)\\)`).exec(latest ?? '')
  assert.ok(found, `no ${kind} limit in the migrations`)
  return Number(found[1])
}

test('checks once a minute with live updates, more often without them', () => {
  assert.equal(refreshInterval(true, 'standard'), 60_000)
  assert.equal(refreshInterval(true, 'browse'), 60_000)
  assert.equal(refreshInterval(false, 'standard'), CHECK_EVERY.disconnected)
  assert.equal(refreshInterval(false, 'browse'), CHECK_EVERY.disconnectedBrowse)
  assert.ok(CHECK_EVERY.disconnected < CHECK_EVERY.disconnectedBrowse)
})

test('the lists that count as browsing say so', () => {
  // Each of these lists calls a database function that takes the 'browse' allowance.
  const browsing = {
    'src/components/discovery/DiscoveryProvider.tsx': 'get_my_matches',
    'src/components/quiz/QuizProvider.tsx': 'get_my_quizzes',
    'src/components/truthOrDare/TruthOrDareProvider.tsx': 'get_my_truth_or_dare_games',
    'src/components/couples/CoupleProvider.tsx': 'get_my_couples',
  }
  const migrations = readdirSync(join(ROOT, 'supabase', 'migrations'))
    .sort()
    .map((name) => readFileSync(join(ROOT, 'supabase', 'migrations', name), 'utf8'))
  for (const [file, rpc] of Object.entries(browsing)) {
    const latest = migrations.filter((sql) => sql.includes(`function public.${rpc}(`)).at(-1) ?? ''
    const body = latest.slice(latest.indexOf(`function public.${rpc}(`))
    const end = body.indexOf('\n$$;')
    assert.match(body.slice(0, end), /take_allowance\(me, 'browse'\)/, `${rpc} counts as browsing`)
    assert.match(
      readFileSync(join(ROOT, file), 'utf8'),
      /useAutoRefresh\([^)]*'browse'\)/,
      `${file} checks as a browsing list`,
    )
  }
})

test('without live updates, the browsing lists use at most a third of the allowance', () => {
  const calls = sourceFiles('src')
    .map((file) => readFileSync(join(ROOT, file), 'utf8'))
    .flatMap((source) => source.match(/useAutoRefresh\([^)]*\)/g) ?? [])
  const browsing = calls.filter((call) => call.includes("'browse'")).length
  assert.ok(browsing >= 4, `${browsing} browsing lists`)
  const perMinute = browsing * (60_000 / refreshInterval(false, 'browse'))
  const limit = perMinuteLimit('browse')
  assert.ok(perMinute <= limit / 3, `${perMinute} of ${limit} a minute`)
})
