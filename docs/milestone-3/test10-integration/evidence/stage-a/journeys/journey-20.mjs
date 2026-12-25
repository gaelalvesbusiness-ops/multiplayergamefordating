// Journey 20 against the real TEST project, 25 December 2026, with the owner's approval A of the
// test.10 integration phase: Modo Casal and its activity catalogue (new in test.10) with the test.10
// release APK's own web files served on 4183, on TEST's 49 migrations (migration 50, the
// catalogue's progress function, deliberately not applied). Ana_Teste and Ben_Test, friends, each
// in the language their app shows. No direct database write: only the app and the players' own
// sessions; the database is only read, to check.
//
// 1. Before: friends, in no couple, nothing open between them; the progress function and the
//    Kama Sutra pack are not in the database.
// 2. Modo Casal from the friendship: Ana invites, Ben accepts, both confirm, live.
// 3. The catalogue before agreeing to the challenges: the way in, every open activity (the 12
//    drafts included), no restricted pack, and why what they did isn't shown.
// 4. Both agree; the catalogue says, quietly, that this server doesn't show what they did yet;
//    the progress read is refused only as "function not found".
// 5. The draft collection: 12 activities, each marked; a draft's page with its notice and its
//    draft picture; a restricted activity can't be opened; Ben sees it in his language.
// 6. A session: both join; the database keeps only the packs it has (essentials), though the app
//    sends the Kama Sutra pack too; three activities drawn, each from essentials, each live on
//    Ben's screen; done, skipped, done; the session ended.
// 7. The catalogue after the session: the same quiet note, no error.
// 8. The layout at 390, 662 and 1280 px.
// Then Ana undoes the link through the app: nothing is left open between them.
//   JOURNEY_APP=http://localhost:4183 node journeys/journey-20.mjs
import { pathToFileURL } from 'node:url'
import { say } from 'file:///C:/Users/root/Documents/multifulgame-local-backend/journeys/i18n.mjs'
import { ACCOUNTS, APP, createRun, go, human, launch, liveCheck, logIn, openPlayer, pause, playerId, query, sees, settle } from './real.mjs'

if (!APP.endsWith(':4183')) throw new Error('Serve the test.10 release APK web files on 4183 and set JOURNEY_APP')
const activities = await import(pathToFileURL('C:/Users/root/Documents/Multifulgame/src/content/coupleActivities/index.ts').href)
const run = createRun(process.env.JOURNEY_NAME ?? 'journey-20')
run.note(`app ${APP}`)
const browser = await launch()
const ana = await openPlayer(browser, run, 'Ana_Teste', { language: 'en' })
const ben = await openPlayer(browser, run, 'Ben_Test', { language: 'en' })
ana.name = ACCOUNTS.ana.name
ben.name = ACCOUNTS.ben.name
/** A text in the player's own language, by its key. */
const t = (player, key, vars = {}) => say(player.language, key, vars)
const esc = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const count = (player, n) => t(player, n === 1 ? 'couples.catalogue.count.one' : 'couples.catalogue.count.other', { count: String(n) })
const KAMA = activities.PACKS.find((pack) => pack.id === 'kama_sutra')
const RESTRICTED = activities.PACKS.find((pack) => pack.restricted)
const OPEN_TOTAL = activities.PACKS.filter((pack) => !pack.restricted).reduce((sum, pack) => sum + pack.activities.length, 0)
// The only page problem expected on 49 migrations: the progress read, refused as "function not found".
const expectedProblem = (p) => /404 POST \/rest\/v1\/rpc\/get_couple_activity_progress .*PGRST202/.test(p) || /console Failed to load resource: the server responded with a status of 404/.test(p)

const coupleOf = () =>
  query(`select coalesce((select json_build_object('id', id, 'status', status, 'via', invited_via, 'started', started_at is not null)
         from public.couples where '${ana.id}' in (inviter_id, partner_id) and '${ben.id}' in (inviter_id, partner_id) order by created_at desc limit 1), 'null')`)
async function until(read, test, timeout = 10_000) {
  const started = Date.now()
  let value = read()
  while (!test(value) && Date.now() - started < timeout) {
    await pause(400)
    value = read()
  }
  return value
}
async function confirm(player) {
  const button = player.page.getByRole('button', { name: t(player, 'couples.join.confirm') })
  if (await button.isVisible().catch(() => false)) {
    await human()
    await button.click()
    await settle(player)
  }
}
/** Clicks a filter chip on its visible label, inside its own group. */
async function chip(player, legendKey, label) {
  await player.page.getByRole('group', { name: t(player, legendKey) }).locator('label').filter({ hasText: new RegExp(`^${esc(label)}$`) }).click()
  await settle(player)
}
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)

let couple = null
let problemsBeforeCleanup = 0
try {
  await logIn(ana, ACCOUNTS.ana.email)
  await logIn(ben, ACCOUNTS.ben.email)
  ana.id = await playerId(ana)
  ben.id = await playerId(ben)
  for (const player of [ana, ben]) player.language = await player.page.evaluate(() => document.documentElement.lang)
  run.note(`  languages: Ana ${ana.language}, Ben ${ben.language}`)

  // 1. Before.
  const before = query(`select json_build_object(
      'friends', (select count(*) from public.friendships where least(player_one_id, player_two_id) = least('${ana.id}'::uuid, '${ben.id}'::uuid) and greatest(player_one_id, player_two_id) = greatest('${ana.id}'::uuid, '${ben.id}'::uuid)),
      'members', (select count(*) from public.couple_members where player_id in ('${ana.id}', '${ben.id}')),
      'open_couples', (select count(*) from public.couples where status in ('invited', 'linked') and ('${ana.id}' in (inviter_id, partner_id) or '${ben.id}' in (inviter_id, partner_id))),
      'quizzes', (select count(*) from public.quiz_sessions where status in ('invited', 'active') and '${ana.id}' in (player_one_id, player_two_id) and '${ben.id}' in (player_one_id, player_two_id)),
      'rooms', (select count(*) from public.game_rooms where status = 'active' and '${ana.id}' in (player_one_id, player_two_id) and '${ben.id}' in (player_one_id, player_two_id)))`)
  run.check('1. Before: Ana and Ben are friends, in no couple, with nothing open between them', Number(before.friends) === 1 && Number(before.members) === 0 && Number(before.open_couples) === 0 && Number(before.quizzes) === 0 && Number(before.rooms) === 0, JSON.stringify(before))
  if (Number(before.members) || Number(before.open_couples) || Number(before.quizzes) || Number(before.rooms)) throw new Error('something is already open for Ana or Ben: left alone')
  const server = query(`select json_build_object(
      'progress_function', (select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'get_couple_activity_progress'),
      'packs', (select json_agg(id order by sort_order) from public.couple_activity_packs))`)
  run.check('1. The database is at 49 migrations for this: no progress function, no Kama Sutra pack', Number(server.progress_function) === 0 && JSON.stringify(server.packs) === '["essentials","intimate"]', JSON.stringify(server))
  run.check('1. The app’s catalogue has the 12 Kama Sutra drafts and no restricted activity in this build’s list', KAMA?.activities.length === 12 && OPEN_TOTAL === 48, `${OPEN_TOTAL} open activities`)

  // 2. Modo Casal, from the friendship.
  await go(ben, '/couple')
  await go(ana, '/couple')
  await human()
  let since = Date.now()
  await ana.page.getByRole('button', { name: t(ana, 'couples.invite.inviteFriendName', { username: ben.name }) }).click()
  const benSees = liveCheck(run, '2. Ben sees the invitation without reloading', ben, ['couple'], () => sees(ben.page, t(ben, 'couples.invitations.from', { username: ana.name }), 20_000), since)
  run.check('2. Ana invites her friend Ben to Modo Casal', await sees(ana.page, new RegExp(`${esc(t(ana, 'couples.invite.sent', { username: ben.name }))}|^${esc(t(ana, 'couples.option.invited'))}$`)))
  await benSees
  await human()
  since = Date.now()
  await ben.page.getByRole('button', { name: t(ben, 'couples.invitations.accept') }).first().click()
  await settle(ben)
  await liveCheck(run, '2. Ana is told Ben accepted, without reloading', ana, ['couple'], () => sees(ana.page, t(ana, 'couples.join.title'), 20_000), since)
  await confirm(ben)
  await human()
  since = Date.now()
  await ana.page.getByRole('button', { name: t(ana, 'couples.join.confirm') }).click()
  await liveCheck(run, '2. The dashboard opens for Ben by itself once both confirmed', ben, ['couple'], () => sees(ben.page, new RegExp(esc(t(ben, 'couples.partner.since', { date: '§' })).replace('§', '.+')), 20_000), since)
  couple = coupleOf()
  run.check('2. The couple is linked and started in the database (from a friendship)', couple?.status === 'linked' && couple?.started && couple?.via === 'friend', JSON.stringify(couple))

  // 3. The catalogue, before agreeing to the challenges.
  await go(ana, '/couple')
  const link = ana.page.getByRole('link', { name: t(ana, 'couples.catalogue.open') })
  run.check('3. The challenges panel links to the catalogue', await link.isVisible().catch(() => false))
  await human()
  await link.click()
  await settle(ana)
  run.check('3. The catalogue opens at /couple/activities', new URL(ana.page.url()).pathname === '/couple/activities', ana.page.url())
  run.check('3. Its heading', await sees(ana.page, t(ana, 'couples.catalogue.name')))
  run.check(`3. All ${OPEN_TOTAL} open activities, the drafts included`, await sees(ana.page, count(ana, OPEN_TOTAL)))
  run.check('3. Before both agree, it says why what they did isn’t shown', await sees(ana.page, t(ana, 'couples.catalogue.progressOff')))
  run.check('3. No restricted collection in the catalogue', !(await ana.page.getByText(RESTRICTED.name[ana.language], { exact: true }).isVisible().catch(() => false)), RESTRICTED.name[ana.language])
  await run.shot(ana.page, 'ana-catalogue')

  // 4. Both agree to couples' challenges; then the catalogue on this server.
  for (const player of [ana, ben]) {
    await go(player, '/couple')
    await human()
    await player.page.getByRole('link', { name: t(player, 'couples.dashboard.challenges.agree') }).or(player.page.getByRole('link', { name: t(player, 'couples.dashboard.challenges.open') })).first().click()
    await settle(player)
    const agree = player.page.getByRole('button', { name: t(player, 'couples.activities.agree') })
    if (await agree.isVisible().catch(() => false)) {
      await human()
      await agree.click()
      await settle(player)
    }
  }
  const startOrContinue = (player) => new RegExp(`${esc(t(player, 'couples.activities.start'))}|${esc(t(player, 'couples.activities.continue'))}`)
  run.check('4. Both agree to couples’ challenges', (await sees(ana.page, startOrContinue(ana))) && (await sees(ben.page, startOrContinue(ben))))
  const problemsBefore = run.problems.length
  await go(ana, '/couple/activities')
  run.check('4. On this server, a quiet note instead of what they did, and the activities still there', (await sees(ana.page, t(ana, 'couples.catalogue.progressMissing'))) && (await sees(ana.page, count(ana, OPEN_TOTAL))))
  const progressRefusals = run.problems.slice(problemsBefore)
  run.check('4. The progress read is refused only as “function not found” (PGRST202), and no error screen', progressRefusals.length > 0 && progressRefusals.every(expectedProblem) && !(await ana.page.getByText(t(ana, 'home.error.title')).isVisible().catch(() => false)), progressRefusals.map((p) => p.slice(0, 120)).join(' | '))
  await run.shot(ana.page, 'ana-catalogue-49')

  // 5. The draft collection, a draft's page, a restricted activity, Ben's language.
  await chip(ana, 'couples.catalogue.pack', t(ana, 'couples.catalogue.draftPack', { name: KAMA.name[ana.language] }))
  run.check('5. The Kama Sutra draft collection: 12 activities', await sees(ana.page, count(ana, 12)))
  const marks = await ana.page.getByText(t(ana, 'couples.catalogue.draft'), { exact: true }).count()
  run.check('5. Each of its cards is marked as a draft', marks === 12, `${marks} marks`)
  run.check('5. The filter is in the address', new URL(ana.page.url()).search === '?pack=kama_sutra', ana.page.url())
  const draft = activities.findActivity('kama_sutra.three_evenings')
  await go(ana, '/couple/activities/kama_sutra.three_evenings')
  run.check('5. A draft’s page: its title and the draft notice', (await sees(ana.page, draft.title[ana.language])) && (await sees(ana.page, t(ana, 'couples.catalogue.draftNotice'))))
  const picture = ana.page.locator('figure img')
  await picture.waitFor({ timeout: 8000 }).catch(() => {})
  run.check('5. Its draft picture, loaded and marked as a draft', (await picture.evaluate((img) => img.complete && img.naturalWidth > 0).catch(() => false)) && (await sees(ana.page, t(ana, 'couples.catalogue.draftPicture'))))
  await run.shot(ana.page, 'ana-draft-activity')
  await go(ana, `/couple/activities/${RESTRICTED.activities[0].id}`)
  run.check('5. A restricted activity can’t be opened in this build', await sees(ana.page, t(ana, 'couples.catalogue.notFound.title')))
  await go(ben, '/couple/activities')
  run.check(`5. Ben sees the catalogue in his language (${ben.language})`, (await sees(ben.page, t(ben, 'couples.catalogue.name'))) && (await sees(ben.page, count(ben, OPEN_TOTAL))) && (await sees(ben.page, t(ben, 'couples.catalogue.draftPack', { name: KAMA.name[ben.language] }))))

  // 6. A session.
  await go(ana, '/couple/challenges')
  await human()
  await ana.page.getByRole('button', { name: t(ana, 'couples.activities.start') }).or(ana.page.getByRole('link', { name: t(ana, 'couples.activities.start') })).first().click()
  await settle(ana)
  await pause(1500)
  await go(ben, '/couple/challenges')
  const cont = ben.page.getByRole('link', { name: t(ben, 'couples.activities.continue') }).or(ben.page.getByRole('button', { name: t(ben, 'couples.activities.continue') }))
  if (await cont.first().isVisible({ timeout: 10_000 }).catch(() => false)) {
    await human()
    await cont.first().click()
    await settle(ben)
  }
  for (const player of [ana, ben]) {
    const together = player.page.getByRole('checkbox', { name: t(player, 'couples.session.together') })
    if (await together.isVisible().catch(() => false)) await together.check()
    const join = player.page.getByRole('button', { name: t(player, 'couples.session.join') })
    if (await join.isVisible().catch(() => false)) {
      await human()
      await join.click()
      await settle(player)
    }
  }
  const sessionRow = () =>
    query(`select coalesce((select json_build_object('id', id, 'status', status, 'p1', player_one_packs, 'p2', player_two_packs, 'level', level) from public.couple_sessions where couple_id = '${couple.id}' order by created_at desc limit 1), 'null')`)
  let session = await until(sessionRow, (s) => s?.status === 'active')
  run.check('6. Both joined: the session is active', session?.status === 'active', JSON.stringify(session))
  run.check('6. The database kept only the packs it has: essentials, for both (the app also sent kama_sutra)', JSON.stringify(session?.p1) === '["essentials"]' && JSON.stringify(session?.p2) === '["essentials"]', JSON.stringify({ p1: session?.p1, p2: session?.p2 }))
  const cards = () => query(`select coalesce(json_agg(json_build_object('n', card_number, 'activity', activity_id, 'status', status) order by card_number), '[]') from public.couple_session_cards where session_id = '${session.id}'`)
  const outcomes = ['done', 'skipped', 'done']
  for (let n = 1; n <= outcomes.length; n++) {
    const draw = ana.page.getByRole('button', { name: new RegExp(`${esc(t(ana, 'couples.session.draw'))}|${esc(t(ana, 'couples.session.next'))}`) })
    await draw.first().waitFor({ timeout: 20_000 })
    await human()
    since = Date.now()
    await draw.first().click()
    const drawn = await until(cards, (list) => list.length >= n, 15_000)
    const card = drawn[n - 1]
    run.check(`6. Activity ${n} is drawn from essentials`, !!card && card.activity.startsWith('essentials.'), card?.activity)
    if (!card) break
    const activity = activities.findActivity(card.activity)
    await liveCheck(run, `6. Activity ${n}: Ben sees it without reloading (${card.activity})`, ben, ['couple'], () => sees(ben.page, activity.title[ben.language], 20_000), since)
    await settle(ana)
    await human()
    await ana.page.getByRole('button', { name: t(ana, outcomes[n - 1] === 'done' ? 'couples.session.done' : 'couples.session.skip'), exact: true }).click()
    const resolved = await until(cards, (list) => list[n - 1]?.status !== 'open', 15_000)
    run.check(`6. Activity ${n} is ${outcomes[n - 1]} in the database`, resolved[n - 1]?.status === outcomes[n - 1], resolved[n - 1]?.status)
    await settle(ana)
  }
  const all = cards()
  run.check('6. None of the activities drawn is from the Kama Sutra drafts', all.length === outcomes.length && all.every((c) => !c.activity.startsWith('kama_sutra.')), all.map((c) => c.activity).join(', '))
  await human()
  await ana.page.getByRole('button', { name: t(ana, 'couples.session.end.label') }).click()
  await ana.page.getByRole('button', { name: t(ana, 'couples.session.end.confirm'), exact: true }).click()
  await settle(ana)
  run.check('6. The session ends, with what they did', await sees(ana.page, t(ana, 'couples.session.ended.title')))
  session = await until(sessionRow, (s) => s?.status === 'ended')
  run.check('6. The session is ended in the database', session?.status === 'ended', session?.status)
  await run.shot(ana.page, 'ana-session-ended')

  // 7. The catalogue after the session.
  await go(ana, '/couple/activities')
  run.check('7. After the session: the same quiet note, the activities still there', (await sees(ana.page, t(ana, 'couples.catalogue.progressMissing'))) && (await sees(ana.page, count(ana, OPEN_TOTAL))))

  // 8. The layout.
  for (const width of [390, 662, 1280]) {
    await ana.page.setViewportSize({ width, height: 900 })
    for (const path of ['/couple/activities', '/couple/activities/kama_sutra.sesame_and_rice']) {
      await go(ana, path)
      const extra = await overflow(ana.page)
      run.check(`8. ${path} fits ${width} px`, extra <= 0, `${extra}px wider`)
      await run.shot(ana.page, `ana-${width}-${path.split('/').pop()}`)
    }
  }
  await ana.page.setViewportSize({ width: 390, height: 844 })
} catch (error) {
  run.check('Journey ran to the end', false, error.message.split('\n')[0])
  await run.shot(ana.page, 'ana-at-error')
  await run.shot(ben.page, 'ben-at-error')
} finally {
  problemsBeforeCleanup = run.problems.length
  const unexpected = run.problems.filter((p) => !expectedProblem(p))
  run.check('No page problem other than the expected “function not found” of the progress read', unexpected.length === 0, unexpected.map((p) => p.slice(0, 160)).join(' | ') || `${run.problems.length} expected`)
  // Ana undoes the link through the app.
  try {
    if (coupleOf()?.status === 'linked') {
      await go(ben, '/couple')
      await go(ana, '/couple')
      await human()
      await ana.page.getByRole('button', { name: t(ana, 'couples.dashboard.remove.label', { username: ben.name }) }).click()
      const undoneAt = Date.now()
      await ana.page.getByRole('button', { name: t(ana, 'couples.dashboard.remove.confirm'), exact: true }).click()
      await settle(ana)
      await liveCheck(run, 'Ana undoes the link; Ben is told without reloading', ben, ['couple'], () => sees(ben.page, new RegExp(`${esc(t(ben, 'couples.ended.title', { username: ana.name }))}|${esc(t(ben, 'couples.invite.inviteFriendName', { username: ana.name }))}`), 20_000), undoneAt)
    }
  } catch (error) {
    run.check('Cleanup through the app', false, error.message.split('\n')[0])
  }
  const after = query(`select json_build_object(
      'members', (select count(*) from public.couple_members where player_id in ('${ana.id}', '${ben.id}')),
      'open_couples', (select count(*) from public.couples where status in ('invited', 'linked') and ('${ana.id}' in (inviter_id, partner_id) or '${ben.id}' in (inviter_id, partner_id))),
      'this_couple', ${couple ? `(select to_json(status) from public.couples where id = '${couple.id}')` : 'null'},
      'its_sessions', ${couple ? `(select count(*) from public.couple_sessions where couple_id = '${couple.id}')` : 'null'})`)
  run.check('Afterwards: no couple or couple invitation open for Ana or Ben', Number(after.members) === 0 && Number(after.open_couples) === 0, JSON.stringify(after))
  run.note(`  after the link was undone: this couple ${JSON.stringify(after.this_couple)}, its sessions kept: ${after.its_sessions}`)
  if (run.problems.length > problemsBeforeCleanup) run.note(`  page problems during the clean-up: ${run.problems.slice(problemsBeforeCleanup).map((p) => p.slice(0, 160)).join(' | ')}`)
  const failed = run.finish([ana, ben])
  await browser.close()
  process.exit(failed ? 1 : 0)
}
