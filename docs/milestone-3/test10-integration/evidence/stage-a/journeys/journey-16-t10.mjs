// test.10 copy of journey-16.mjs (25 December 2026): run with the test.10 release APK's own web files on 4183,
// on the TEST project at 49 migrations (owner approval A). Only the wording "test.9" changed; no check removed or loosened.
// Journey 16 against the real TEST project, 24 December 2026 (evening), with the designated testers
// in place (Ana_Teste, Ben_Test, Carla_Prueba: photos, the camera and card photos, 72 hours) and
// their strong age checks renewed. The test.10 release APK's own web files, served on 4183, with
// Chrome's made-up camera. Ben_Test and Carla_Prueba, an existing match, both testers. No direct
// database write: only the app and the players' own sessions. The deck is the server's real deal.
//
// 1. A private card room from their match; Cartas da Sedução at Provocative (level 3), open to both.
// 2. The photo agreement for both, in this game; "Photos are on in this game." on both screens.
// 3. Cards are drawn (from the players' own sessions) until Ben does a card that offers a photo:
//    the optional photo is offered to him only; he takes it with the app's camera and sends it; it
//    earns no points and doesn't end the turn; Carla is told live and opens it once; a second
//    opening gives nothing.
// 4. Carla reports the photo, without blocking. It joins the report she already has open about
//    Ben (journey 10, 24 December): no new report, no block. A reported photo is kept for review.
// 5. A written answer on a card arrives live on the other's screen.
// 6. Done: the option's points only. Then the game interaction is ended, closing the room.
//   JOURNEY_APP=http://localhost:4183 node journeys/journey-16.mjs
import { pathToFileURL } from 'node:url'
import { randomUUID } from 'node:crypto'
import { say } from 'file:///C:/Users/root/Documents/multifulgame-local-backend/journeys/i18n.mjs'
import { ACCOUNTS, APP, apiSession, createRun, go, human, launch, liveCheck, load, logIn, openPlayer, pause, playerId, query, sees, watchFor, settle } from './real.mjs'

if (!APP.endsWith(':4183')) throw new Error('Serve the test.10 release APK web files on 4183 and set JOURNEY_APP')
const content = await import(pathToFileURL('C:/Users/root/Documents/Multifulgame/src/content/seductionCards/index.ts').href)
const { takesWrittenAnswer } = await import(pathToFileURL('C:/Users/root/Documents/Multifulgame/src/content/seductionCards/responses.ts').href)
const run = createRun(process.env.JOURNEY_NAME ?? 'journey-16')
const browser = await launch({ fakeCamera: true })
const ben = await openPlayer(browser, run, 'Ben_Test', { language: 'pt-BR' })
const carla = await openPlayer(browser, run, 'Carla_Prueba', { language: 'en' })
ben.name = ACCOUNTS.ben.name
carla.name = ACCOUNTS.carla.name
const tr = (player, key, vars) => say(player.language, key, vars)
const esc = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const EVENTS = ['game', 'room', 'session', 'changed', 'cards', 'card', 'photos', 'photo', 'responses', 'response']
const levelName = (player, level) => content.LEVEL_CONTENT[level].name[player.language]
const other = (player) => (player === ben ? carla : ben)

const matchOf = (one, two) =>
  query(`select to_json(id) from public.matches where status = 'active' and least(player_one_id, player_two_id) = least('${one.id}'::uuid, '${two.id}'::uuid) and greatest(player_one_id, player_two_id) = greatest('${one.id}'::uuid, '${two.id}'::uuid)`)
const session = (roomId) =>
  query(`select coalesce((select row_to_json(s) from (select id, status, deck, level, completed_turns, current_player_id, turn_card_id, turn_special_id, turn_chooser_id, turn_actor, turn_multiplier, turn_option, player_one_id, player_one_score, player_two_score from public.game_sessions where room_id = '${roomId}' order by created_at desc limit 1) s), 'null')`)
const cardPhoto = (sessionId) =>
  query(`select coalesce((select json_agg(json_build_object('id', p.id, 'status', p.status, 'card_id', p.card_id, 'turn', p.turn_number, 'sender', p.sender_id, 'report_id', p.report_id, 'has_picture', i.photo_id is not null)) from public.view_once_photos p left join private.view_once_photo_images i on i.photo_id = p.id where p.card_session_id = '${sessionId}'), '[]'::json)`)
const reportsCarlaBen = (carlaId, benId) =>
  query(`select json_build_object('open', count(*) filter (where status in ('open', 'reviewing')), 'ids', coalesce(json_agg(id) filter (where status in ('open', 'reviewing')), '[]'::json)) from public.player_reports where reporter_id = '${carlaId}' and reported_id = '${benId}'`)
const blocksBetween = (one, two) =>
  Number(query(`select count(*) from public.player_blocks where (blocker_id = '${one}' and blocked_id = '${two}') or (blocker_id = '${two}' and blocked_id = '${one}')`))
async function until(read, test, timeout = 10_000) {
  const started = Date.now()
  let value = read()
  while (!test(value) && Date.now() - started < timeout) {
    await pause(400)
    value = read()
  }
  return value
}

async function startCardRoom(asker, answerer, matchId) {
  await go(asker, `/matches/${matchId}`)
  await go(answerer, `/matches/${matchId}`)
  await human()
  const since = Date.now()
  await asker.page.getByRole('button', { name: tr(asker, 'interactions.kinds.game.ask') }).click()
  const incoming = tr(answerer, 'interactions.kinds.game.incoming', { username: asker.name })
  await liveCheck(run, `${answerer.name} sees “${incoming}” without reloading`, answerer, ['interactions'], () => sees(answerer.page, incoming, 20_000), since)
  await human()
  await answerer.page.getByRole('button', { name: tr(answerer, 'interactions.actions.accept') }).first().click()
  await answerer.page.waitForURL(/\/rooms\/[0-9a-f-]{36}/, { timeout: 20_000 })
  await settle(answerer)
  const link = asker.page.getByRole('link', { name: tr(asker, 'interactions.kinds.game.open') }).first()
  await link.waitFor({ timeout: 20_000 })
  await link.click()
  await asker.page.waitForURL(/\/rooms\/[0-9a-f-]{36}/, { timeout: 20_000 })
  await settle(asker)
  return new URL(asker.page.url()).pathname.split('/').pop()
}
async function endInteraction(player, matchId) {
  await go(player, `/matches/${matchId}`)
  const end = player.page.getByRole('button', { name: tr(player, 'interactions.kinds.game.end') })
  if (!(await end.isVisible().catch(() => false))) return false
  await human()
  await end.click()
  await player.page.getByRole('button', { name: tr(player, 'interactions.actions.confirmEnd'), exact: true }).click()
  await settle(player)
  return true
}

/** Both choose Cartas da Sedução at Provocative and agree to photos in this game. */
async function setUpGame(roomId, roomPath, round) {
  for (const player of [ben, carla]) {
    await load(player, roomPath)
    await settle(player)
    const notReady = player.page.getByRole('button', { name: tr(player, 'cardGame.gettingReady.button.notReady') })
    if (await notReady.isVisible().catch(() => false)) {
      await notReady.click()
      await settle(player)
    }
    const seduction = player.page.getByRole('radio', { name: new RegExp(`^${esc(tr(player, 'seductionCards.deck.seduction.name'))}`) })
    await seduction.click({ force: true, timeout: 15_000 })
    await settle(player)
    const provocative = player.page.getByRole('radio', { name: new RegExp(`^${esc(levelName(player, 3))}`) })
    if (round === 1) run.check(`${player.name} can choose Provocative (level 3: strong age check renewed, guidelines accepted)`, await provocative.isEnabled({ timeout: 10_000 }).catch(() => false))
    await provocative.check({ force: true })
    await human()
    await player.page.getByRole('button', { name: tr(player, 'cardGame.gettingReady.button.ready') }).click()
    await settle(player)
  }
  const game = await until(() => session(roomId), (g) => g?.status === 'active' && g.deck === 'seduction')
  run.check(`Game ${round}: Cartas da Sedução at Provocative (3)`, game?.status === 'active' && game.level === 3, JSON.stringify({ status: game?.status, level: game?.level }))
  for (const player of [ben, carla]) {
    const box = player.page.getByRole('checkbox', { name: tr(player, 'photos.consent.checkbox') })
    if (round === 1) run.check(`${player.name} is offered the photo agreement, with its notice`, (await box.isVisible({ timeout: 15_000 }).catch(() => false)) && (await sees(player.page, tr(player, 'seductionCards.photo.consentIntro'), 5000)))
    await human()
    await box.check()
    await player.page.getByRole('button', { name: tr(player, 'photos.consent.agree') }).click()
    await settle(player)
  }
  run.check(`Game ${round}: “Photos are on in this game.” on both screens`, (await sees(ben.page, tr(ben, 'seductionCards.photo.consentOn'), 20_000)) && (await sees(carla.page, tr(carla, 'seductionCards.photo.consentOn'), 20_000)))
  return game
}

/** Clicks a button the way a person would; if something on top takes the click, notes what. */
async function press(player, locator, what) {
  await locator.first().waitFor({ timeout: 20_000 })
  await locator.first().scrollIntoViewIfNeeded().catch(() => {})
  try {
    await locator.first().click({ timeout: 8000 })
  } catch {
    const cover = await locator.first().evaluate((element) => {
      const box = element.getBoundingClientRect()
      const top = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)
      return { box: [Math.round(box.y), Math.round(box.height)], covered: top && !element.contains(top) ? top.closest('nav,header,footer,dialog,section,div')?.outerHTML.slice(0, 120) : null }
    })
    run.problems.push(`${player.label}: “${what}” wasn’t clickable by the mouse (${JSON.stringify(cover)}); clicked directly`)
    await locator.first().dispatchEvent('click')
  }
}

let matchId = null
let sessions = []
try {
  for (const [player, key] of [[ben, 'ben'], [carla, 'carla']]) {
    await logIn(player, ACCOUNTS[key].email)
    player.id = await playerId(player)
    await pause(1500)
  }
  for (const player of [ben, carla]) player.language = await player.page.evaluate(() => document.documentElement.lang)
  run.note(`  languages: Ben ${ben.language}, Carla ${carla.language}`)
  matchId = matchOf(ben, carla)
  const left = query(`select count(*) from public.interactions where match_id = '${matchId}' and kind = 'game' and status in ('pending', 'accepted')`)
  if (Number(left) > 0) throw new Error(`Ben and Carla already have ${left} card game open: left alone`)
  const reportsBefore = reportsCarlaBen(carla.id, ben.id)
  run.note(`  Carla's open reports about Ben before: ${reportsBefore.open}`)

  const roomId = await startCardRoom(ben, carla, matchId)
  const roomPath = `/rooms/${roomId}`
  run.check('Both are in the same private card room', carla.page.url().includes(roomId), roomId)
  sessions = [await apiSession(ACCOUNTS.ben.email), await apiSession(ACCOUNTS.carla.email)]
  const apiOf = (player) => (player === ben ? sessions[0] : sessions[1])
  const byId = (id) => (id === ben.id ? ben : carla)

  let game = await setUpGame(roomId, roomPath, 1)
  let round = 1
  let photoDone = false
  let answered = false
  const drawn = []
  for (let step = 0; step < 45 && !(photoDone && answered); step++) {
    game = session(roomId)
    if (game.status !== 'active') {
      if (round >= 3) break
      round++
      await load(ben, roomPath)
      await settle(ben)
      await ben.page.getByRole('button', { name: tr(ben, 'seductionCards.results.playAgain') }).click({ timeout: 15_000 })
      await settle(ben)
      game = await setUpGame(roomId, roomPath, round)
      continue
    }
    const turn = game.completed_turns + 1
    const current = byId(game.current_player_id)
    const drew = await apiOf(current).client.rpc('draw_seduction_card', { session_id: game.id, turn })
    if (drew.error) throw new Error(`drawing turn ${turn}: ${drew.error.message}`)
    game = await until(() => session(roomId), (g) => g.turn_card_id || g.status !== 'active')
    if (!game.turn_card_id) continue
    const card = content.findStandardCard(game.turn_card_id)
    drawn.push(game.turn_card_id)
    const doer = game.turn_actor === 'partner' ? other(current) : current
    const chooser = byId(game.turn_chooser_id)
    const both = game.turn_actor === 'both'

    if (card?.photo && doer === ben && !both && !photoDone) {
      // 3. The photo card, done by Ben.
      let option = game.turn_option
      if (!option) {
        option = 'a'
        const chose = await apiOf(chooser).client.rpc('choose_card_option', { session_id: game.id, turn, option })
        if (chose.error) throw new Error(`choosing: ${chose.error.message}`)
      }
      for (const player of [ben, carla]) {
        await load(player, roomPath)
        await settle(player)
      }
      run.note(`  turn ${turn}: ${game.turn_card_id} (option ${option}${game.turn_special_id ? `, after ${game.turn_special_id}` : ''}), done by Ben`)
      run.check(`${ben.name} is offered the optional photo, with what it’s for`, (await sees(ben.page, tr(ben, 'seductionCards.photo.title'), 15_000)) && (await sees(ben.page, tr(ben, 'seductionCards.photo.noPoints'), 5000)))
      run.check(`${carla.name} isn’t (she isn’t doing the card)`, !(await carla.page.getByRole('button', { name: tr(carla, 'seductionCards.photo.offer') }).isVisible().catch(() => false)))
      await human()
      await press(ben, ben.page.getByRole('button', { name: tr(ben, 'seductionCards.photo.offer') }), 'send a photo')
      await press(ben, ben.page.getByRole('button', { name: tr(ben, 'photos.turn.openCamera') }), 'open the camera')
      run.check('The app’s camera turns on (Chrome’s made-up camera)', await sees(ben.page, tr(ben, 'photos.camera.on'), 15_000))
      await human()
      await press(ben, ben.page.getByRole('button', { name: tr(ben, 'photos.camera.take') }), 'take the photo')
      run.check('The preview says how Carla will see it', await sees(ben.page, tr(ben, 'seductionCards.photo.preview', { username: carla.name }), 15_000))
      await run.shot(ben.page, 'ben-card-photo-preview')
      const sentAt = Date.now()
      // Watched from now, so the checks below don't count as time to the other screen.
      const shown = watchFor(carla.page, tr(carla, 'photos.list.fromThem', { username: ben.name }))
      await press(ben, ben.page.getByRole('button', { name: tr(ben, 'seductionCards.photo.send') }), 'send the photo')
      await settle(ben)
      await pause(1500)
      const photos = cardPhoto(game.id)
      const mine = photos.find((p) => p.turn === turn)
      run.check('One photo, for this card and turn, waiting, with its picture', photos.filter((p) => p.turn === turn).length === 1 && mine?.card_id === game.turn_card_id && mine?.status === 'waiting' && mine?.has_picture, JSON.stringify(photos))
      const streams = await ben.page.evaluate(() => [...document.querySelectorAll('video')].filter((video) => video.srcObject).length)
      run.check('The camera is off after sending', streams === 0)
      const now = session(roomId)
      run.check('Sending gives no points and doesn’t end the turn', now.completed_turns === game.completed_turns && now.player_one_score === game.player_one_score && now.player_two_score === game.player_two_score && now.turn_card_id === game.turn_card_id)
      await liveCheck(run, `${carla.name} is told “${ben.name} sent a photo” without reloading`, carla, EVENTS, () => shown, sentAt)
      await human()
      await press(carla, carla.page.getByRole('button', { name: tr(carla, 'photos.list.open') }), 'see the photo')
      run.check('Carla sees it, once', await sees(carla.page, tr(carla, 'photos.viewer.once'), 15_000))
      await run.shot(carla.page, 'carla-card-photo-viewer')
      await pause(1200)
      await carla.page.getByRole('button', { name: tr(carla, 'photos.viewer.close') }).first().click()
      await settle(carla)
      const opened = cardPhoto(game.id).find((p) => p.id === mine.id)
      run.check('The photo is opened', opened?.status === 'opened', JSON.stringify(opened))
      const again = await apiOf(carla).client.rpc('open_card_game_photo', { photo_id: mine.id }).maybeSingle()
      run.check('Opening it again gives no picture', !again.data?.image, JSON.stringify(again.data ?? again.error?.message))
      const own = await apiOf(ben).client.rpc('open_card_game_photo', { photo_id: mine.id }).maybeSingle()
      run.check('Ben can’t open his own photo', !!own.error || !own.data?.image, own.error?.message ?? JSON.stringify(own.data))

      // 4. Carla reports it, without blocking.
      const reportButton = carla.page.getByRole('button', { name: tr(carla, 'photos.list.report') })
      run.check('Carla can report the photo she received', await reportButton.isVisible({ timeout: 10_000 }).catch(() => false))
      await human()
      await press(carla, reportButton, 'report the photo')
      await carla.page.getByRole('radio', { name: tr(carla, 'safety.report.reasons.unwanted_interaction') }).check()
      const alsoBlock = carla.page.getByRole('checkbox', { name: tr(carla, 'safety.report.alsoBlock', { username: ben.name }) })
      if (await alsoBlock.isChecked().catch(() => false)) await alsoBlock.uncheck()
      run.check('“Also block” is left unticked', !(await alsoBlock.isChecked().catch(() => false)))
      await human()
      await press(carla, carla.page.getByRole('button', { name: tr(carla, 'safety.report.send') }), 'send report')
      await settle(carla)
      run.check('Carla is told the moderation team will review it', await sees(carla.page, tr(carla, 'photos.list.reported'), 15_000))
      const reportsAfter = reportsCarlaBen(carla.id, ben.id)
      const reported = cardPhoto(game.id).find((p) => p.id === mine.id)
      run.check('The photo joins Carla’s open report about Ben: no new report', reportsAfter.open === reportsBefore.open && reportsAfter.open >= 1 && reportsAfter.ids.includes(reported?.report_id), JSON.stringify({ before: reportsBefore.open, after: reportsAfter.open, photo_report: reported?.report_id }))
      run.check('A reported photo is kept for the review (its picture stays, hidden)', reported?.has_picture === true, JSON.stringify(reported))
      run.check('No block between them', blocksBetween(ben.id, carla.id) === 0)
      run.check('The game goes on for both', session(roomId).status === 'active')

      // 6. Done: the option's points only.
      const points = card.options[option].level * game.turn_multiplier
      const before = session(roomId)
      const done = await apiOf(ben).client.rpc('resolve_card_turn', { session_id: game.id, turn, outcome: 'done' })
      const after = await until(() => session(roomId), (g) => g.completed_turns === before.completed_turns + 1)
      const benScore = (g) => (g.player_one_id === ben.id ? g.player_one_score : g.player_two_score)
      run.check(`Done: +${points}, the option’s points only (nothing for the photo)`, !done.error && benScore(after) === benScore(before) + points, done.error?.message ?? `${benScore(before)} → ${benScore(after)}`)
      photoDone = true
      continue
    }

    if (!answered && !both) {
      // 5. A written answer, on a card whose option takes one.
      let option = game.turn_option
      if (!option) {
        option = ['a', 'b'].find((o) => card && takesWrittenAnswer(card, o))
        if (option) {
          const chose = await apiOf(chooser).client.rpc('choose_card_option', { session_id: game.id, turn, option })
          if (chose.error) option = null
        }
      }
      if (option && card && takesWrittenAnswer(card, option)) {
        for (const player of [ben, carla]) {
          await load(player, roomPath)
          await settle(player)
        }
        const field = doer.page.getByRole('textbox', { name: tr(doer, 'responses.yourAnswer') })
        if (await field.isVisible({ timeout: 8000 }).catch(() => false)) {
          const text = `Resposta de teste na carta ${turn}`
          await field.fill(text)
          const sentAt = Date.now()
          await press(doer, doer.page.getByRole('button', { name: tr(doer, 'responses.send') }), 'send the answer')
          await liveCheck(run, `Card ${turn} (${game.turn_card_id}:${option}): ${other(doer).name} sees ${doer.name}’s written answer live`, other(doer), EVENTS, () => sees(other(doer).page, text, 15_000), sentAt)
          await settle(doer)
          const stored = Number(query(`select count(*) from public.game_round_responses where card_session_id = '${game.id}' and turn_number = ${turn}`))
          run.check(`Card ${turn}: the answer is stored once`, stored === 1, `${stored}`)
          answered = true
        }
      }
    }
    // Anything else: skipped, with no points, by whoever may.
    let result = await apiOf(doer).client.rpc('resolve_card_turn', { session_id: game.id, turn, outcome: 'skipped' })
    if (result.error) result = await apiOf(other(doer)).client.rpc('resolve_card_turn', { session_id: game.id, turn, outcome: 'skipped' })
    if (result.error) run.note(`  turn ${turn}: skipping refused: ${result.error.message}`)
    await pause(800)
  }
  run.note(`  cards drawn: ${drawn.join(', ')} (${round} game${round > 1 ? 's' : ''})`)
  run.check('A card photo went from Ben to Carla', photoDone)
  run.check('A written card answer was sent and seen live', answered)
} catch (error) {
  run.check('Journey ran to the end', false, error.message.split('\n')[0])
  await run.shot(ben.page, 'ben-at-error')
  await run.shot(carla.page, 'carla-at-error')
} finally {
  if (matchId) {
    const ended = await endInteraction(ben, matchId).catch(() => false)
    const open = query(`select count(*) from public.interactions where match_id = '${matchId}' and kind = 'game' and status in ('pending', 'accepted')`)
    run.check('Afterwards: the card game interaction is ended and its room closed', Number(open) === 0, `${ended ? 'ended' : 'nothing to end'}, ${open} open`)
  }
  for (const s of sessions) await s.signOut().catch(() => {})
  const failed = run.finish([ben, carla])
  await browser.close()
  process.exit(failed ? 1 : 0)
}
void randomUUID
