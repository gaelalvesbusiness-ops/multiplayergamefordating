// test.10 copy of journey-18.mjs (25 December 2026): run with the test.10 release APK's own web files on 4183,
// on the TEST project at 49 migrations (owner approval A). Only the wording "test.9" changed; no check removed or loosened.
// Journey 18 against the real TEST project, 24 December 2026 (evening): Entre Nós with the test.10
// release APK's own web files (served on 4183). Ana_Teste and Carla_Prueba, an existing match,
// each in the language their app shows. Minha curiosidade isn't granted to anyone (no tester's app
// version could be confirmed), so test.10 must offer neither written questions nor "Pular pergunta".
// No direct database write: only the app and the players' own sessions.
//
// 1. The invitation, live; acceptance moves both to question 1.
// 2. Each answer reaches the other by itself (no button), after they've answered.
// 3. test.10: no "Pular pergunta" on either screen, and the database says skipping isn't possible in
//    this quiz; no Minha curiosidade on the quiz page; the status says it isn't available.
// 4. Ana answers offline: kept on the device and sent by itself when the connection is back.
// 5. Carla opens a new browser and resumes at the right question.
// 6. Both finish: the result on both; the database has every answer. Nothing is left open.
//   JOURNEY_APP=http://localhost:4183 node journeys/journey-18.mjs
import { say } from 'file:///C:/Users/root/Documents/multifulgame-local-backend/journeys/i18n.mjs'
import { ACCOUNTS, APP, apiSession, createRun, go, human, launch, liveCheck, logIn, openPlayer, pause, playerId, query, sees, settle } from './real.mjs'

if (!APP.endsWith(':4183')) throw new Error('Serve the test.10 release APK web files on 4183 and set JOURNEY_APP')
const run = createRun(process.env.JOURNEY_NAME ?? 'journey-18')
const browser = await launch()
let ana = await openPlayer(browser, run, 'Ana_Teste', { language: 'pt-BR' })
let carla = await openPlayer(browser, run, 'Carla_Prueba', { language: 'en' })
ana.name = ACCOUNTS.ana.name
carla.name = ACCOUNTS.carla.name
const tr = (player, key, vars) => say(player.language, key, vars)
const esc = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const question = async (player) => {
  const pattern = new RegExp(`^${esc(tr(player, 'quiz.session.progress', { number: 'N', total: 'T' })).replace('N', '(\\d+)').replace('T', '\\d+')}$`)
  const text = await player.page.getByText(pattern).first().innerText({ timeout: 15_000 }).catch(() => '')
  return Number(pattern.exec(text)?.[1] ?? 0)
}
const answers = (player) => player.page.getByRole('list', { name: tr(player, 'quiz.session.optionsLabel') }).getByRole('button')
async function answer(player, choice = 0) {
  const options = answers(player)
  await options.first().waitFor({ timeout: 20_000 })
  await human()
  await options.nth(Math.min(choice, (await options.count()) - 1)).click()
  await settle(player)
}
async function next(player) {
  await human()
  await player.page.getByRole('button', { name: new RegExp(`${esc(tr(player, 'quiz.session.next'))}|${esc(tr(player, 'quiz.session.seeResult'))}`) }).first().click()
  await settle(player)
}
const noSkip = async (player) => (await player.page.getByRole('button', { name: tr(player, 'quiz.session.skip') }).count()) === 0

let quizId = null
try {
  await logIn(ana, ACCOUNTS.ana.email)
  await logIn(carla, ACCOUNTS.carla.email)
  ana.id = await playerId(ana)
  carla.id = await playerId(carla)
  for (const player of [ana, carla]) player.language = await player.page.evaluate(() => document.documentElement.lang)
  run.note(`  languages: Ana ${ana.language}, Carla ${carla.language}`)
  const open = query(`select count(*) from public.quiz_sessions where status in ('invited', 'active') and least(player_one_id, player_two_id) = least('${ana.id}'::uuid, '${carla.id}'::uuid) and greatest(player_one_id, player_two_id) = greatest('${ana.id}'::uuid, '${carla.id}'::uuid)`)
  if (Number(open) > 0) throw new Error('Ana and Carla already have a quiz open: left alone')

  // 3 (first part). Minha curiosidade isn't offered.
  await go(ana, '/quiz')
  await settle(ana)
  run.check('The quiz page offers no Minha curiosidade (not granted)', !(await ana.page.getByText(tr(ana, 'quiz.questions.title')).first().isVisible().catch(() => false)))

  // 1. The invitation.
  await go(carla, '/quiz')
  await go(ana, `/quiz/new?partner=${carla.id}`)
  await settle(ana)
  await ana.page.getByRole('radio', { name: new RegExp(`^${esc(tr(ana, 'quiz.new.count', { count: '5' }))}`) }).check({ force: true }).catch(() => {})
  await human()
  const since = Date.now()
  await ana.page.getByRole('button', { name: tr(ana, 'quiz.new.send') }).click()
  await settle(ana)
  await ana.page.waitForURL(/\/quiz\/[0-9a-f-]{36}/, { timeout: 20_000 })
  const quizPath = new URL(ana.page.url()).pathname
  quizId = quizPath.split('/').pop()
  run.note(`  quiz ${quizId}`)
  await liveCheck(run, 'The invitation reaches Carla without reloading', carla, ['quiz'], () => sees(carla.page, tr(carla, 'quiz.hub.incoming', { username: ana.name }), 20_000), since)
  await human()
  const accepted = Date.now()
  await carla.page.getByRole('button', { name: tr(carla, 'quiz.hub.accept') }).first().click()
  await carla.page.waitForURL(/\/quiz\/[0-9a-f-]{36}/, { timeout: 20_000 }).catch(() => {})
  if (!carla.page.url().includes(quizId)) await go(carla, quizPath)
  run.check('Carla accepts and question 1 opens', (await question(carla)) === 1)
  await liveCheck(run, 'Ana’s page moves on to question 1 by itself', ana, ['quiz'], async () => (await question(ana)) === 1, accepted)

  // 3. No "Pular pergunta" (test.10 asks the database first).
  run.check('test.10: no “Pular pergunta” on either screen', (await noSkip(ana)) && (await noSkip(carla)))
  const anaApi = await apiSession(ACCOUNTS.ana.email)
  const canSkip = await anaApi.client.rpc('can_skip_quiz_questions', { session_id: quizId })
  const status = await anaApi.client.rpc('get_quiz_question_status').maybeSingle()
  await anaApi.signOut()
  run.check('The database: skipping isn’t possible in this quiz', !canSkip.error && canSkip.data === false, canSkip.error?.message ?? JSON.stringify(canSkip.data))
  run.check('The database: Minha curiosidade isn’t available to Ana', status.data?.available === false, JSON.stringify(status.data ?? status.error?.message))

  // 2. Question 1: Ana first; Carla is told; then Carla; each sees the other's answer by itself.
  let at = Date.now()
  await answer(ana, 0)
  await liveCheck(run, 'Carla is told live that Ana answered', carla, ['quiz'], () => sees(carla.page, tr(carla, 'quiz.session.partnerAnswered', { username: ana.name }), 20_000), at)
  at = Date.now()
  await answer(carla, 1)
  run.check('Carla sees Ana’s answer once she has answered', await sees(carla.page, tr(carla, 'quiz.session.theirAnswer', { username: ana.name })))
  await liveCheck(run, 'Ana receives Carla’s answer by itself, live', ana, ['quiz'], () => sees(ana.page, tr(ana, 'quiz.session.theirAnswer', { username: carla.name }), 20_000), at)
  await run.shot(ana.page, 'ana-question-1')

  // 4. Ana goes ahead to question 3, then answers question 4 offline.
  for (let n = 2; n <= 3; n++) {
    await next(ana)
    await answer(ana, n % 3)
  }
  await next(ana)
  await ana.context.setOffline(true)
  await pause(2500)
  await answer(ana, 1)
  run.check('Offline, Ana’s answer is kept on the device, and she’s told', await sees(ana.page, tr(ana, 'quiz.session.waitingToSend')))
  await run.shot(ana.page, 'ana-offline-answer')
  await ana.context.setOffline(false)
  let sent = 0
  for (let i = 0; i < 60 && sent < 4; i++) {
    sent = Number(query(`select count(*) from public.quiz_answers where session_id = '${quizId}' and player_id = '${ana.id}'`))
    if (sent < 4) await pause(1000)
  }
  run.check('Back online, the answer is sent by itself', sent >= 4, `${sent} of Ana’s answers stored`)

  // 5. Carla, in a new browser, resumes at question 2.
  await carla.context.close()
  carla = Object.assign(await openPlayer(browser, run, 'Carla_Prueba (new browser)', { language: carla.language }), { name: carla.name, id: carla.id })
  await logIn(carla, ACCOUNTS.carla.email)
  carla.language = await carla.page.evaluate(() => document.documentElement.lang)
  await go(carla, quizPath)
  const resumed = await question(carla)
  run.check('In a new browser, Carla resumes at question 2', resumed === 2, `question ${resumed}`)
  run.check('…and is told Ana already answered it', await sees(carla.page, tr(carla, 'quiz.session.partnerAnswered', { username: ana.name })))

  // 6. Both finish the 5 questions.
  await answer(carla, 0)
  for (let n = 3; n <= 5; n++) {
    await next(carla)
    await answer(carla, 0)
  }
  await next(ana)
  await answer(ana, 2)
  await next(ana)
  await next(carla)
  run.check('Ana sees the result', await sees(ana.page, tr(ana, 'quiz.session.done.completedTitle'), 20_000))
  run.check('Carla sees the result', await sees(carla.page, tr(carla, 'quiz.session.done.completedTitle'), 20_000))
  const done = query(`select json_build_object('status', status, 'answers', (select count(*) from public.quiz_answers a where a.session_id = s.id), 'skipped', (select count(*) from public.quiz_answers a where a.session_id = s.id and a.option_id = 'skipped')) from public.quiz_sessions s where id = '${quizId}'`)
  // A skip is stored as the answer 'skipped' (add_personalized_quiz_questions.sql); there is no skip column.
  run.check('The quiz is completed, with all 10 answers and no skip', done?.status === 'completed' && Number(done?.answers) === 10 && Number(done?.skipped) === 0, JSON.stringify(done))
  await run.shot(carla.page, 'carla-result')
} catch (error) {
  run.check('Journey ran to the end', false, error.message.split('\n')[0])
  await run.shot(ana.page, 'ana-at-error')
  await run.shot(carla.page, 'carla-at-error')
} finally {
  if (quizId) {
    const status = query(`select to_json(status) from public.quiz_sessions where id = '${quizId}'`)
    run.check('Afterwards: the quiz isn’t left open', !['invited', 'active'].includes(status), status)
  }
  const failed = run.finish([ana, carla])
  await browser.close()
  process.exit(failed ? 1 : 0)
}
