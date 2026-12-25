// test.10 copy of journey-15.mjs (25 December 2026): run with the test.10 release APK's own web files on 4183,
// on the TEST project at 49 migrations (owner approval A). The wording "test.9" changed; ai_companion is now expected OFF (owner
// decision D, 25 Dec 04:08:51 UTC); a partner's-choice turn ('choosing') is now chosen and skipped like an open one (the first
// run stalled on it). No check removed or loosened.
// Journey 15 against the real TEST project, 24 December 2026 (evening), after the owner approved the
// controlled activation phase: Ana_Teste, Ben_Test and Carla_Prueba are designated testers for
// view-once photos, the private camera and card photos (72 hours), with a renewed strong age check
// (24 hours). The test.10 release APK's own web files, served on 4183, with Chrome's made-up camera
// (a moving test pattern: nothing real is photographed). No direct database write: only the app
// and the players' own sessions.
//
// 1. What the database tells each of the four accounts: the three testers have photos, the camera
//    and card photos, not Minha curiosidade; Davi_Basico has none of the four.
// 2. Profile lists the camera check of the test app, and it opens.
// 3. Verdade ou Desafio between Ana and Ben (friends), 20 turns: the photo notice for each, its box
//    first; both agree; both choose level 4 (the 18+ levels, open to both); the game is at 4 with
//    the photo on the wheel.
// 4. A written answer arrives live on the other's screen.
// 5. The wheel lands on the photo (spun from the players' own sessions); the sender takes it with
//    the app's camera, previews and sends it; the other is told live, opens it once; a second
//    opening gives nothing; the sender can't open it; the picture is kept 10 minutes, then deleted
//    by the clean-up job (checked later, read-only).
// 6. Ben withdraws: photos leave the wheel on both screens, and sending one is refused.
// 7. The game is closed, so nothing of this run is left open.
//   JOURNEY_APP=http://localhost:4183 node journeys/journey-15.mjs
import { say } from 'file:///C:/Users/root/Documents/multifulgame-local-backend/journeys/i18n.mjs'
import { ACCOUNTS, APP, apiSession, createRun, go, human, launch, liveCheck, load, logIn, openPlayer, pause, playerId, query, sees, watchFor, settle } from './real.mjs'

if (!APP.endsWith(':4183')) throw new Error('Serve the test.10 release APK web files on 4183 and set JOURNEY_APP')
const run = createRun(process.env.JOURNEY_NAME ?? 'journey-15')
const browser = await launch({ fakeCamera: true })
const ana = await openPlayer(browser, run, 'Ana_Teste', { language: 'pt-BR' })
const ben = await openPlayer(browser, run, 'Ben_Test', { language: 'en' })
ana.name = ACCOUNTS.ana.name
ben.name = ACCOUNTS.ben.name
const tr = (player, key, vars) => say(player.language, key, vars)
const EVENTS = ['truth_or_dare', 'responses', 'response', 'changed', 'game', 'photos', 'photo']
const TINY_JPEG = '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA='
const composer = (player) => player.page.getByRole('textbox', { name: tr(player, 'responses.yourAnswer') })
const gameRow = (gameId) =>
  query(`select row_to_json(g) from (select status, level, turn_number, segments from public.truth_or_dare_games where id = '${gameId}') g`)
const turnRow = (gameId, turn) =>
  query(`select row_to_json(t) from (select status, segment_id, prompt_id, player_id from public.truth_or_dare_turns where game_id = '${gameId}' and turn_number = ${turn}) t`)
const answersOf = (gameId, turn) =>
  Number(query(`select count(*) from public.game_round_responses where truth_or_dare_game_id = '${gameId}' and turn_number = ${turn}`))
const photo = (id) =>
  query(`select json_build_object('status', p.status, 'width', p.width, 'height', p.height, 'byte_size', p.byte_size,
           'expires_in_hours', round(extract(epoch from (p.expires_at - p.created_at)) / 3600, 2),
           'has_picture', i.photo_id is not null, 'delete_after', i.delete_after,
           'keep_minutes', round(extract(epoch from (i.delete_after - p.opened_at)) / 60, 1),
           'jpeg', i.image is not null and substring(i.image from 1 for 2) = '\\xffd8'::bytea,
           'exif', i.image is not null and position('\\x45786966'::bytea in i.image) > 0)
         from public.view_once_photos p left join private.view_once_photo_images i on i.photo_id = p.id
         where p.id = '${id}'`)
const photoOfTurn = (gameId, turn) =>
  query(`select to_json(id) from public.view_once_photos where game_id = '${gameId}' and turn_number = ${turn}`)

const TESTER = { view_once_photos: true, private_camera: true, seduction_card_photos: true, seduction_card_camera: true, personalized_quiz_questions: false }
const NOT_TESTER = { view_once_photos: false, private_camera: false, seduction_card_photos: false, seduction_card_camera: false, personalized_quiz_questions: false }
const ORDINARY = { truth_or_dare: true, quiz: true, seduction_cards: true, game_responses: true, couples_mode: true, couple_activities: true, adult_area: true, ai_companion: false, tic_tac_toe: true }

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

let gameId = null
let sessions = []
const summary = {}
try {
  // 1. Availability, as each account's own session reads it.
  for (const key of ['ana', 'ben', 'carla', 'davi']) {
    const session = await apiSession(ACCOUNTS[key].email)
    const { data, error } = await session.client.rpc('get_feature_availability')
    await session.signOut()
    const rows = Object.fromEntries((data ?? []).map((row) => [row.feature, row.available]))
    const expected = { ...(key === 'davi' ? NOT_TESTER : TESTER), ...ORDINARY }
    const wrong = Object.entries(expected).filter(([feature, value]) => rows[feature] !== value)
    run.check(
      `${ACCOUNTS[key].name}: ${key === 'davi' ? 'none of the four restricted features' : 'photos, camera and card photos; not Minha curiosidade'}; the ordinary features on`,
      !error && wrong.length === 0,
      `${error?.message ?? ''}${wrong.length ? `wrong: ${JSON.stringify(wrong.map(([f]) => [f, rows[f]]))}` : 'as expected'}`,
    )
  }

  for (const [player, key] of [[ana, 'ana'], [ben, 'ben']]) {
    await logIn(player, ACCOUNTS[key].email)
    player.id = await playerId(player)
    await pause(1500)
  }
  for (const player of [ana, ben]) {
    player.language = await player.page.evaluate(() => document.documentElement.lang)
    player.label = `${player.name} (${player.language})`
  }
  run.note(`  languages: Ana ${ana.language}, Ben ${ben.language}`)
  const open = query(`select count(*) from public.truth_or_dare_games where status in ('invited', 'setup', 'active') and least(player_one_id, player_two_id) = least('${ana.id}'::uuid, '${ben.id}'::uuid) and greatest(player_one_id, player_two_id) = greatest('${ana.id}'::uuid, '${ben.id}'::uuid)`)
  if (Number(open) > 0) throw new Error('Ana and Ben already have a game of Verdade ou Desafio open: left alone')

  // 2. The camera check of the test app.
  await go(ana, '/profile')
  const checkLink = ana.page.getByRole('link', { name: tr(ana, 'photos.check.link') })
  run.check('Profile lists the camera check of the test app', await checkLink.isVisible({ timeout: 15_000 }).catch(() => false))
  await checkLink.click()
  await settle(ana)
  run.check('The camera check opens, and says it runs in a browser here (not a phone)', (await sees(ana.page, tr(ana, 'photos.check.title'))) && (await sees(ana.page, tr(ana, 'photos.check.where', { platform: tr(ana, 'photos.check.platforms.web') }))))
  await run.shot(ana.page, 'ana-camera-check')

  // 3. A new game from Ana; Ben accepts.
  await go(ana, `/truth-or-dare/new?partner=${ben.id}`)
  await settle(ana)
  await ana.page.getByRole('radio', { name: tr(ana, 'truthOrDare.new.turns.other', { count: '20' }) }).check({ force: true })
  await human()
  await ana.page.getByRole('button', { name: tr(ana, 'truthOrDare.new.send') }).click()
  await sees(ana.page, tr(ana, 'truthOrDare.game.waiting.title'))
  const gamePath = new URL(ana.page.url()).pathname
  gameId = gamePath.split('/').pop()
  run.note(`  game ${gameId}`)
  await go(ben, '/truth-or-dare')
  run.check(`${ben.name} sees the invitation without reloading`, await sees(ben.page, tr(ben, 'truthOrDare.hub.incoming', { username: ana.name }), 20_000))
  await human()
  await ben.page.getByRole('button', { name: tr(ben, 'truthOrDare.hub.accept') }).first().click()
  await ben.page.waitForURL(/\/truth-or-dare\/[0-9a-f-]{36}/, { timeout: 20_000 }).catch(() => {})
  if (!ben.page.url().includes(gameId)) await go(ben, gamePath)
  await settle(ana)
  sessions = [await apiSession(ACCOUNTS.ana.email), await apiSession(ACCOUNTS.ben.email)]
  const [anaApi, benApi] = sessions
  const apiOf = (player) => (player === ana ? anaApi : benApi)
  const other = (player) => (player === ana ? ben : ana)
  const byId = (id) => (id === ana.id ? ana : ben)

  // Photos need both to agree, in this game, after reading the notice.
  for (const player of [ana, ben]) {
    await sees(player.page, tr(player, 'truthOrDare.game.setup.title'), 20_000)
    const agree = player.page.getByRole('button', { name: tr(player, 'photos.consent.agree') })
    run.check(`${player.label}: the photo notice is offered, and “agree” waits for its box`, await agree.isDisabled({ timeout: 15_000 }).catch(() => false))
    if (player === ana) await run.shot(ana.page, 'ana-photo-notice')
    await human()
    await player.page.getByRole('checkbox', { name: tr(player, 'photos.consent.checkbox') }).check()
    await agree.click()
    await settle(player)
  }
  run.check('Photos are on once both agree, on both screens', (await sees(ana.page, tr(ana, 'photos.consent.on'), 20_000)) && (await sees(ben.page, tr(ben, 'photos.consent.on'), 20_000)))

  // Level 4: the most intense, open to both (each has the 18+ area).
  const levels = (player) => player.page.getByRole('group', { name: tr(player, 'truthOrDare.game.level.heading') }).getByRole('radio')
  for (const player of [ana, ben]) {
    const count = await levels(player).count()
    const fourth = levels(player).nth(3)
    run.check(`${player.label}: four levels, and level 4 can be chosen`, count === 4 && !(await fourth.isDisabled()), `${count} levels`)
    await human()
    await fourth.check({ force: true })
    await player.page.getByRole('button', { name: tr(player, 'truthOrDare.game.setup.confirm') }).click()
    await settle(player)
  }
  let game = gameRow(gameId)
  for (let i = 0; i < 20 && game.status !== 'active'; i++) {
    await pause(500)
    game = gameRow(gameId)
  }
  run.check('The game starts at level 4', game.status === 'active' && game.level === 4, JSON.stringify({ status: game.status, level: game.level }))
  run.check('The view-once photo is on this game’s wheel', (game.segments ?? []).includes('view_once_photo'), JSON.stringify(game.segments))
  await run.shot(ana.page, 'ana-level-4-photos-on')

  // 4 and 5. Spins: a written answer from the app; then the photo.
  const landed = []
  let answered = 0
  let photoDone = false
  for (let round = 0; round < 32 && !(answered >= 1 && photoDone); round++) {
    game = gameRow(gameId)
    if (game.status !== 'active') break
    const turn = game.turn_number
    const { data: mine } = await anaApi.client.rpc('get_my_truth_or_dare_games')
    const spinner = mine.find((g) => g.game_id === gameId)?.my_turn ? ana : ben
    const useApp = answered < 1
    if (useApp) {
      for (const player of [ana, ben]) {
        await load(player, gamePath)
        await settle(player)
      }
      await human()
      await press(spinner, spinner.page.getByRole('button', { name: tr(spinner, 'truthOrDare.wheel.spin') }), 'spin')
      await settle(spinner)
    } else {
      const { error } = await apiOf(spinner).client.rpc('spin_truth_or_dare', { game_id: gameId, turn_number: turn }).maybeSingle()
      if (error) throw new Error(`spinning turn ${turn}: ${error.message}`)
    }
    let row = turnRow(gameId, turn)
    for (let i = 0; i < 10 && !row?.segment_id; i++) {
      await pause(500)
      row = turnRow(gameId, turn)
    }
    landed.push(row?.segment_id)

    if (row?.segment_id === 'view_once_photo' && !photoDone) {
      const sender = spinner
      const recipient = other(sender)
      run.note(`  ${sender.label} spun the photo on turn ${turn}`)
      for (const player of [sender, recipient]) {
        await load(player, gamePath)
        await settle(player)
      }
      run.check(`${sender.label} is asked for a photo`, await sees(sender.page, tr(sender, 'photos.turn.openCamera'), 20_000))
      run.check(`${recipient.label} is told a photo is coming`, await sees(recipient.page, tr(recipient, 'photos.turn.waiting', { username: sender.name }), 20_000))
      await human()
      await press(sender, sender.page.getByRole('button', { name: tr(sender, 'photos.turn.openCamera') }), 'open the camera')
      run.check('The private camera turns on, and says so (Chrome’s made-up camera)', await sees(sender.page, tr(sender, 'photos.camera.on'), 15_000))
      const switchButton = sender.page.getByRole('button', { name: tr(sender, 'photos.camera.switch') })
      if (await switchButton.isVisible().catch(() => false)) {
        await switchButton.click()
        run.check('Switching camera works', await sees(sender.page, tr(sender, 'photos.camera.on'), 15_000))
      }
      await run.shot(sender.page, 'sender-camera')
      await human()
      await press(sender, sender.page.getByRole('button', { name: tr(sender, 'photos.camera.take') }), 'take the photo')
      run.check('The preview shows how it will be seen', await sees(sender.page, tr(sender, 'photos.turn.preview', { username: recipient.name }), 15_000))
      await run.shot(sender.page, 'sender-preview')
      await human()
      const sentAt = Date.now()
      // Watched from now, so the checks below don't count as time to the other screen.
      const shown = watchFor(recipient.page, tr(recipient, 'photos.list.fromThem', { username: sender.name }))
      await press(sender, sender.page.getByRole('button', { name: tr(sender, 'photos.turn.send') }), 'send the photo')
      await settle(sender)
      await pause(1500)
      const photoId = photoOfTurn(gameId, turn)
      summary.photoId = photoId
      const sent = photoId && photo(photoId)
      run.check('The photo is stored, waiting, with its picture', !!sent && sent.status === 'waiting' && sent.has_picture, JSON.stringify(sent))
      run.check('Made smaller, a JPEG without Exif', !!sent && Math.max(sent.width, sent.height) <= 1280 && sent.jpeg && !sent.exif, sent && `${sent.width}×${sent.height}, ${sent.byte_size} bytes`)
      run.check('Unopened, it would be deleted after 24 hours', !!sent && Number(sent.expires_in_hours) === 24, sent && `${sent.expires_in_hours} h`)
      const streams = await sender.page.evaluate(() => [...document.querySelectorAll('video')].filter((video) => video.srcObject).length)
      run.check('After sending, the camera is off', streams === 0, `${streams} live video elements`)
      const own = await apiOf(sender).client.rpc('open_truth_or_dare_photo', { photo_id: photoId })
      run.check('The sender can’t open their own photo', !!own.error, own.error?.message)
      await liveCheck(run, `${recipient.label} sees “${sender.name} sent a photo” without reloading`, recipient, EVENTS, () => shown, sentAt)
      await human()
      await press(recipient, recipient.page.getByRole('button', { name: tr(recipient, 'photos.list.open') }), 'see the photo')
      const viewer = recipient.page.getByRole('img', { name: tr(recipient, 'photos.viewer.alt', { username: sender.name }) })
      run.check('The photo opens', await viewer.waitFor({ timeout: 20_000 }).then(() => true, () => false))
      run.check('The viewer says it’s the only time', await sees(recipient.page, tr(recipient, 'photos.viewer.once'), 5000))
      await run.shot(recipient.page, 'recipient-viewer')
      await pause(1500)
      await recipient.page.getByRole('button', { name: tr(recipient, 'photos.viewer.close') }).first().click()
      await settle(recipient)
      const opened = photo(photoId)
      run.check('Opened: hidden, kept 10 minutes for a report, then deleted', opened.status === 'opened' && opened.has_picture && Number(opened.keep_minutes) === 10, JSON.stringify(opened))
      const again = await apiOf(recipient).client.rpc('open_truth_or_dare_photo', { photo_id: photoId }).maybeSingle()
      run.check('Opening it again gives no picture', !again.error && again.data?.status === 'opened' && !again.data?.image, JSON.stringify(again.data ?? again.error))
      run.check('The recipient’s screen no longer offers it', !(await recipient.page.getByRole('button', { name: tr(recipient, 'photos.list.open') }).isVisible().catch(() => false)))
      summary.deleteAfter = opened.delete_after
      photoDone = true
    } else if (useApp) {
      // Partner's choice: the other player chooses truth.
      // A partner's-choice turn waits in 'choosing' until the other player chooses (the first run on
      // 25 Dec stalled here: it looked only for 'open', which a partner's choice never is).
      if (!row?.prompt_id && (row?.status === 'choosing' || row?.status === 'open')) {
        await apiOf(other(spinner)).client.rpc('choose_truth_or_dare_for_partner', { game_id: gameId, turn_number: turn, kind: 'truth' })
        await pause(1000)
        row = turnRow(gameId, turn)
        for (const player of [ana, ben]) {
          await load(player, gamePath)
          await settle(player)
        }
      }
      const doer = byId(row?.player_id ?? spinner.id)
      const field = composer(doer)
      if (await field.isVisible({ timeout: 5000 }).catch(() => false)) {
        const text = `Resposta escrita de teste, turno ${turn}`
        await field.fill(text)
        const sentAt = Date.now()
        await press(doer, doer.page.getByRole('button', { name: tr(doer, 'responses.send') }), 'send the answer')
        await liveCheck(run, `Turn ${turn} at level 4 (${row?.prompt_id}): ${other(doer).name} sees ${doer.name}’s written answer live`, other(doer), EVENTS, () => sees(other(doer).page, text, 15_000), sentAt)
        await settle(doer)
        run.check(`Turn ${turn}: the answer is stored once`, answersOf(gameId, turn) === 1, `${answersOf(gameId, turn)} stored`)
        answered++
      }
    }
    // Whoever can resolve the turn skips it (no penalty), so the next one can be spun.
    if (['open', 'choosing'].includes(turnRow(gameId, turn)?.status)) {
      let result = await apiOf(spinner).client.rpc('resolve_truth_or_dare_turn', { game_id: gameId, turn_number: turn, outcome: 'skipped' })
      if (result.error) result = await apiOf(other(spinner)).client.rpc('resolve_truth_or_dare_turn', { game_id: gameId, turn_number: turn, outcome: 'skipped' })
      if (result.error) run.note(`  turn ${turn}: skipping refused: ${result.error.message}`)
    }
    await pause(1200)
  }
  run.note(`  segments: ${landed.join(', ')}`)
  run.check('A written answer was sent and seen live', answered >= 1, `${answered}`)
  run.check('The wheel landed on the photo and it went through', photoDone, landed.join(', '))

  // 6. Ben withdraws: photos leave the wheel, on both screens; sending is refused.
  for (const player of [ana, ben]) {
    await load(player, gamePath)
    await settle(player)
  }
  const withdraw = ben.page.getByRole('button', { name: tr(ben, 'photos.consent.withdraw') })
  run.check(`${ben.label} can withdraw from photos during the game`, await withdraw.isVisible({ timeout: 15_000 }).catch(() => false))
  await human()
  const withdrewAt = Date.now()
  await press(ben, withdraw, 'no more photos')
  await settle(ben)
  const consent = await anaApi.client.rpc('get_truth_or_dare_photo_consent', { game_id: gameId }).maybeSingle()
  run.check('The game’s photo status, as Ana reads it: available to both, Ben no longer agreed', consent.data?.available === true && consent.data?.partner_agreed === false, JSON.stringify(consent.data ?? consent.error?.message))
  game = gameRow(gameId)
  run.check('The photo is off this game’s wheel', !(game.segments ?? []).includes('view_once_photo'), JSON.stringify(game.segments))
  const offOnAna = await (async () => {
    for (let i = 0; i < 40; i++) {
      if (!(await ana.page.getByText(tr(ana, 'photos.consent.on')).first().isVisible().catch(() => false))) return true
      await pause(500)
    }
    return false
  })()
  run.check(`${ana.label}’s screen stops showing photos as on, without reloading`, offOnAna, `${Date.now() - withdrewAt} ms`)
  const refused = await benApi.client.rpc('send_truth_or_dare_photo', { game_id: gameId, turn_number: game.turn_number, image: TINY_JPEG })
  run.check('Sending a photo after withdrawing is refused', !!refused.error, refused.error?.message ?? 'accepted')
  await run.shot(ana.page, 'ana-after-withdrawal')
} catch (error) {
  run.check('Journey ran to the end', false, error.message.split('\n')[0])
  await run.shot(ana.page, 'ana-at-error')
  await run.shot(ben.page, 'ben-at-error')
} finally {
  if (gameId) {
    let leave = null
    try {
      leave = sessions[0] ? await sessions[0].client.rpc('close_truth_or_dare', { game_id: gameId }) : null
    } catch (error) {
      leave = { error }
    }
    const status = query(`select to_json(status) from public.truth_or_dare_games where id = '${gameId}'`)
    run.check('Afterwards: the game is closed, nothing left open', !['invited', 'setup', 'active'].includes(status), `${status}${leave?.error ? `; ${leave.error.message}` : ''}`)
  }
  run.note(`  for the clean-up check later: game ${gameId}, photo ${summary.photoId}, picture to be deleted after ${summary.deleteAfter}`)
  for (const s of sessions) await s.signOut().catch(() => {})
  const failed = run.finish([ana, ben])
  await browser.close()
  process.exit(failed ? 1 : 0)
}
