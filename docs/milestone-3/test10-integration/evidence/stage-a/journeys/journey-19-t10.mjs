// test.10 copy of journey-19.mjs (25 December 2026): run with the test.10 release APK's own web files on 4183,
// on the TEST project at 49 migrations (owner approval A). The wording "test.9" changed, and checks were added (the served build, the
// catalogue routes, /dev/moderation not in the build); none removed or loosened.
// Journey 19 against the real TEST project, 24 December 2026 (night): every route of the test.10
// release APK's own web files, served on 4183, at a phone's size, in Portuguese. Read-only: it
// opens pages, signed in as Davi_Basico (the account without the restricted features), and makes
// no change of its own. For each route: no error screen, no page error, no file of the app that
// fails to load. The development-only pages must not be in the build (they show "not found"), and
// an unknown address must show "not found".
//   JOURNEY_APP=http://localhost:4183 node journeys/journey-19.mjs
import { say } from 'file:///C:/Users/root/Documents/multifulgame-local-backend/journeys/i18n.mjs'
import { ACCOUNTS, APP, createRun, launch, load, logIn, openPlayer, query, settle } from './real.mjs'

if (!APP.endsWith(':4183')) throw new Error('Serve the test.10 release APK web files on 4183 and set JOURNEY_APP')
const run = createRun(process.env.JOURNEY_NAME ?? 'journey-19')
const browser = await launch({ fakeCamera: false })
const davi = await openPlayer(browser, run, 'Davi_Basico', { language: 'pt-BR' })
const tr = (key) => say('pt-BR', key)
const ERROR = tr('home.error.title')
const NOT_FOUND = tr('home.notFound.title')
const NOWHERE = '00000000-0000-4000-8000-000000000000'

// The app's own files that fail to load (the local server is the APK's file server here).
const failedFiles = []
davi.page.on('response', (response) => {
  if (response.url().startsWith(APP) && response.status() >= 400) failedFiles.push(`${response.status()} ${response.url().slice(APP.length)}`)
})
davi.page.on('requestfailed', (request) => {
  if (request.url().startsWith(APP)) failedFiles.push(`failed ${request.url().slice(APP.length)}`)
})

// Pacing. Each page here is opened afresh (as a link from outside the app opens it), so each one
// repeats the app's background reads; the server allows 60 reads a minute per account ("browse").
// A first run that didn't wait was refused with too_many_requests after about ten pages
// (results/journey-19-first-run). So: no more than 30 reads in one clock minute, else wait for the next.
async function pace() {
  const minute = Math.floor(Date.now() / 60_000)
  const thisMinute = davi.calls.filter((call) => Math.floor(call.at / 60_000) === minute).length
  if (thisMinute <= 30) return
  const wait = (minute + 1) * 60_000 - Date.now() + 2_000
  run.note(`  (${thisMinute} reads this minute: waiting ${Math.round(wait / 1000)} s for the next)`)
  await davi.page.waitForTimeout(wait)
}

async function visit(path, expect = 'page') {
  await pace()
  const problemsBefore = run.problems.length
  const filesBefore = failedFiles.length
  await load(davi, path)
  await settle(davi)
  await davi.page.waitForTimeout(400)
  const body = (await davi.page.locator('body').innerText().catch(() => '')).trim()
  const errorScreen = body.includes(ERROR)
  const notFound = body.includes(NOT_FOUND)
  // An address with an id that doesn't exist may get a refusal from the server (noted, not hidden);
  // anywhere else any problem fails the check.
  const allProblems = run.problems.slice(problemsBefore)
  const expected = (p) => expect === 'missing' && (/: 4\d\d (GET|POST) \/rest\/v1\//.test(p) || /console Failed to load resource: the server responded with a status of 4\d\d/.test(p))
  const newProblems = allProblems.filter((p) => !expected(p))
  const refusals = allProblems.filter(expected)
  if (refusals.length) run.note(`  ${path}: server refusals for an id that doesn't exist: ${refusals.map((p) => p.slice(0, 160)).join(' | ')}`)
  const newFiles = failedFiles.slice(filesBefore)
  const where = new URL(davi.page.url()).pathname
  const shown = expect === 'not-found' ? notFound : expect === 'missing' ? !errorScreen && body.length > 20 : !errorScreen && !notFound && body.length > 20
  const label =
    expect === 'not-found' ? `${path}: shows “not found”` : expect === 'missing' ? `${path}: a clear message, no error screen (now at ${where})` : `${path}: opens (now at ${where})`
  run.check(label, shown && !errorScreen && newProblems.length === 0 && newFiles.length === 0, [errorScreen ? 'ERROR SCREEN' : '', notFound && expect !== 'not-found' ? 'NOT FOUND' : '', ...newProblems, ...newFiles].filter(Boolean).join('; ') || `${body.length} characters`)
}

try {
  // The build served is test.10's (its main file, as packaged in the delivery APK).
  const served = await (await fetch(`${APP}/`)).text()
  run.check('The served build is the test.10 release APK’s (main file index-Dmpx_8xL.js)', served.includes('assets/index-Dmpx_8xL.js'))

  // Signed out.
  for (const path of ['/', '/login', '/register', '/forgot-password', '/reset-password', '/invite', '/couple/invite']) await visit(path)

  await logIn(davi, ACCOUNTS.davi.email)
  await settle(davi)
  const idOf = (name) => query(`select to_json(id) from public.profiles where username = '${name}'`)
  const [daviId, benId] = [idOf(ACCOUNTS.davi.name), idOf(ACCOUNTS.ben.name)]
  const match = query(`select to_json(id) from public.matches where status = 'active' and least(player_one_id, player_two_id) = least('${daviId}'::uuid, '${benId}'::uuid) and greatest(player_one_id, player_two_id) = greatest('${daviId}'::uuid, '${benId}'::uuid)`)
  run.note(`  Davi and Ben's match: ${match ? 'found' : 'none'}`)

  const signedIn = [
    '/start', '/discover', '/matches', '/play', '/play/tic-tac-toe', '/friends', '/profile', '/invitations', '/companion',
    '/area', '/quiz', '/quiz/new', '/quiz/questions', '/truth-or-dare', '/truth-or-dare/new', '/couple', '/couple/challenges', '/camera-check',
    // New in test.10: the Modo Casal catalogue and an activity's page (an ordinary one and a draft).
    '/couple/activities', '/couple/activities/essentials.three_good_things', '/couple/activities/kama_sutra.sesame_and_rice',
  ]
  if (match) signedIn.push(`/matches/${match}`, `/matches/${match}/conversation`, `/matches/${match}/gestures`)
  for (const path of signedIn) await visit(path)

  // Addresses with an id that doesn't exist: a clear message, not an error screen.
  for (const path of [`/rooms/${NOWHERE}`, `/quiz/${NOWHERE}`, `/truth-or-dare/${NOWHERE}`, `/area/experiences/${NOWHERE}`, `/matches/${NOWHERE}`]) await visit(path, 'missing')

  // Development pages aren't in the build; an unknown address isn't either.
  // test.10 adds the moderators' console, also development-only.
  for (const path of ['/style-guide', '/dev/avatar-preview', '/dev/moderation', '/no-such-page']) await visit(path, 'not-found')
  await run.shot(davi.page, 'davi-not-found')
} catch (error) {
  run.check('Journey ran to the end', false, error.message.split('\n')[0])
} finally {
  await browser.close()
  run.finish([davi])
}
