// test.10 copy of journey-17.mjs (25 December 2026): run with the test.10 release APK's own web files on 4183,
// on the TEST project at 49 migrations (owner approval A). Only the wording "test.9" changed; no check removed or loosened.
// Journey 17 against the real TEST project, 24 December 2026 (evening): a designated tester with an
// account that isn't one, and what an account that isn't one can try. The test.10 release APK's own
// web files, served on 4183. Ben_Test (tester: photos, camera, card photos) and Davi_Basico (no
// grant, basic age check only), an existing match. No direct database write: only the app and the
// players' own sessions. Nothing this journey tries is expected to be stored, except the two games,
// which it closes.
//
// 1. Verdade ou Desafio, Ben with Davi: no photo notice for either; agreeing through the API is
//    refused for both; Davi can't choose levels 3 and 4, so the game stays at 2 or below; the photo
//    isn't on the wheel; real spins never land on it; sending one is refused. Closed at the end.
// 2. Cartas da Sedução, Ben with Davi: Provocative locked for Davi; no photo agreement on either
//    screen; agreeing through the API changes nothing; on a card that offers a photo, sending is
//    refused. The interaction is ended at the end.
// 3. Davi, by hand, against what journey 15 left: he can't open, list or report Ana and Ben's
//    photo, or change their game's photo agreement; he can't read or write the tester list; he
//    can't write a Minha curiosidade question, nor can Ana (not granted it).
// 4. Read-only: exactly the three testers pass the check for photos, the camera and card photos,
//    out of every account on the project; nobody for Minha curiosidade.
//   JOURNEY_APP=http://localhost:4183 node journeys/journey-17.mjs
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { say } from 'file:///C:/Users/root/Documents/multifulgame-local-backend/journeys/i18n.mjs'
import { ACCOUNTS, APP, apiSession, createRun, go, human, launch, liveCheck, load, logIn, openPlayer, pause, playerId, query, sees, settle } from './real.mjs'

if (!APP.endsWith(':4183')) throw new Error('Serve the test.10 release APK web files on 4183 and set JOURNEY_APP')
const content = await import(pathToFileURL('C:/Users/root/Documents/Multifulgame/src/content/seductionCards/index.ts').href)
const run = createRun(process.env.JOURNEY_NAME ?? 'journey-17')
const browser = await launch({ fakeCamera: true })
const ben = await openPlayer(browser, run, 'Ben_Test', { language: 'en' })
const davi = await openPlayer(browser, run, 'Davi_Basico', { language: 'es' })
ben.name = ACCOUNTS.ben.name
davi.name = ACCOUNTS.davi.name
const tr = (player, key, vars) => say(player.language, key, vars)
const esc = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const levelName = (player, level) => content.LEVEL_CONTENT[level].name[player.language]
const TINY_JPEG = '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA='
const gameRow = (gameId) =>
  query(`select row_to_json(g) from (select status, level, turn_number, segments from public.truth_or_dare_games where id = '${gameId}') g`)
const turnRow = (gameId, turn) =>
  query(`select row_to_json(t) from (select status, segment_id from public.truth_or_dare_turns where game_id = '${gameId}' and turn_number = ${turn}) t`)
const matchOf = (one, two) =>
  query(`select to_json(id) from public.matches where status = 'active' and least(player_one_id, player_two_id) = least('${one.id}'::uuid, '${two.id}'::uuid) and greatest(player_one_id, player_two_id) = greatest('${one.id}'::uuid, '${two.id}'::uuid)`)
const session = (roomId) =>
  query(`select coalesce((select row_to_json(s) from (select id, status, deck, level, completed_turns, current_player_id, turn_card_id, turn_actor, turn_chooser_id, turn_option from public.game_sessions where room_id = '${roomId}' order by created_at desc limit 1) s), 'null')`)
async function until(read, test, timeout = 10_000) {
  const started = Date.now()
  let value = read()
  while (!test(value) && Date.now() - started < timeout) {
    await pause(400)
    value = read()
  }
  return value
}
const noText = async (player, key) => !(await player.page.getByText(tr(player, key)).first().isVisible().catch(() => false))

// What journey 15 left: Ana and Ben's game and photo.
const j15 = readFileSync('C:/Users/root/Documents/multifulgame-test-ops/results/journey-15/log.txt', 'utf8')
const later = /for the clean-up check later: game ([0-9a-f-]{36}), photo ([0-9a-f-]{36})/.exec(j15)

let todId = null
let matchId = null
let interactionOpen = false
let sessions = []
try {
  for (const [player, key] of [[ben, 'ben'], [davi, 'davi']]) {
    await logIn(player, ACCOUNTS[key].email)
    player.id = await playerId(player)
    await pause(1500)
  }
  for (const player of [ben, davi]) player.language = await player.page.evaluate(() => document.documentElement.lang)
  run.note(`  languages: Ben ${ben.language}, Davi ${davi.language}`)
  sessions = [await apiSession(ACCOUNTS.ben.email), await apiSession(ACCOUNTS.davi.email)]
  const [benApi, daviApi] = sessions
  const open = query(`select count(*) from public.truth_or_dare_games where status in ('invited', 'setup', 'active') and least(player_one_id, player_two_id) = least('${ben.id}'::uuid, '${davi.id}'::uuid) and greatest(player_one_id, player_two_id) = greatest('${ben.id}'::uuid, '${davi.id}'::uuid)`)
  if (Number(open) > 0) throw new Error('Ben and Davi already have a game of Verdade ou Desafio open: left alone')

  // 1. Verdade ou Desafio.
  await go(ben, `/truth-or-dare/new?partner=${davi.id}`)
  await settle(ben)
  await ben.page.getByRole('radio', { name: tr(ben, 'truthOrDare.new.turns.other', { count: '10' }) }).check({ force: true }).catch(() => {})
  await human()
  await ben.page.getByRole('button', { name: tr(ben, 'truthOrDare.new.send') }).click()
  await sees(ben.page, tr(ben, 'truthOrDare.game.waiting.title'))
  const gamePath = new URL(ben.page.url()).pathname
  todId = gamePath.split('/').pop()
  await go(davi, gamePath)
  await human()
  await davi.page.getByRole('button', { name: tr(davi, 'truthOrDare.hub.accept') }).first().click()
  await settle(davi)
  for (const player of [ben, davi]) {
    await load(player, gamePath)
    await settle(player)
    await sees(player.page, tr(player, 'truthOrDare.game.setup.title'), 20_000)
    run.check(`${player.name}: no photo notice in this game`, (await noText(player, 'photos.consent.title')) && (await player.page.getByRole('button', { name: tr(player, 'photos.consent.agree') }).count()) === 0)
  }
  await run.shot(ben.page, 'ben-mixed-setup')
  // Agreeing is personal: a tester's own agreement is recorded (set_truth_or_dare_photos checks only the
  // caller), but photos in a game need both players to have the feature, so it changes nothing.
  const benAgreed = await benApi.client.rpc('set_truth_or_dare_photos', { game_id: todId, agree: true, notice_version: '2026-12-22-draft', language: 'en' })
  run.check('Ben (tester): his own agreement through the API is recorded, by design (it’s his)', !benAgreed.error, benAgreed.error?.message ?? 'recorded')
  const daviAgreed = await daviApi.client.rpc('set_truth_or_dare_photos', { game_id: todId, agree: true, notice_version: '2026-12-22-draft', language: 'en' })
  run.check('Davi: agreeing to photos through the API is refused', daviAgreed.error?.message === 'photos_unavailable', daviAgreed.error?.message ?? 'accepted')
  const consent = await benApi.client.rpc('get_truth_or_dare_photo_consent', { game_id: todId }).maybeSingle()
  run.check('The game’s photo status, even with Ben’s agreement: not available (both players must be testers)', consent.data?.available === false, JSON.stringify(consent.data ?? consent.error?.message))

  const levels = (player) => player.page.getByRole('group', { name: tr(player, 'truthOrDare.game.level.heading') }).getByRole('radio')
  const daviHigh = [await levels(davi).nth(2).isDisabled().catch(() => true), await levels(davi).nth(3).isDisabled().catch(() => true)]
  run.check('Davi (no strong age check) can’t choose levels 3 or 4', daviHigh.every(Boolean), JSON.stringify(daviHigh))
  run.check('Ben (strong age check renewed) can choose level 4', !(await levels(ben).nth(3).isDisabled()))
  await levels(ben).nth(3).check({ force: true })
  await ben.page.getByRole('button', { name: tr(ben, 'truthOrDare.game.setup.confirm') }).click()
  await settle(ben)
  await levels(davi).nth(1).check({ force: true })
  await davi.page.getByRole('button', { name: tr(davi, 'truthOrDare.game.setup.confirm') }).click()
  await settle(davi)
  let game = await until(() => gameRow(todId), (g) => g.status === 'active', 15_000)
  run.check('The game starts at the lower level, 2', game.status === 'active' && game.level === 2, JSON.stringify({ status: game.status, level: game.level }))
  run.check('The photo isn’t on the wheel', !(game.segments ?? []).includes('view_once_photo'), JSON.stringify(game.segments))
  const landed = []
  for (let round = 0; round < 8 && gameRow(todId).status === 'active'; round++) {
    const { turn_number: turn } = gameRow(todId)
    const { data: mine } = await benApi.client.rpc('get_my_truth_or_dare_games')
    const spinner = mine.find((g) => g.game_id === todId)?.my_turn ? benApi : daviApi
    const spun = await spinner.client.rpc('spin_truth_or_dare', { game_id: todId, turn_number: turn }).maybeSingle()
    if (spun.error) {
      run.note(`  turn ${turn}: spin refused: ${spun.error.message}`)
      break
    }
    landed.push(spun.data?.segment_id ?? turnRow(todId, turn)?.segment_id)
    await pause(800)
    let result = await spinner.client.rpc('resolve_truth_or_dare_turn', { game_id: todId, turn_number: turn, outcome: 'skipped' })
    if (result.error) result = await (spinner === benApi ? daviApi : benApi).client.rpc('resolve_truth_or_dare_turn', { game_id: todId, turn_number: turn, outcome: 'skipped' })
    await pause(800)
  }
  run.check(`${landed.length} real spins: none on the photo`, landed.length >= 5 && !landed.includes('view_once_photo'), landed.join(', '))
  const sent = await benApi.client.rpc('send_truth_or_dare_photo', { game_id: todId, turn_number: gameRow(todId).turn_number, image: TINY_JPEG })
  run.check('Ben sending a photo in this game is refused (the turn isn’t a photo turn, and photos aren’t allowed in this game)', ['invalid_request', 'photos_not_allowed', 'photos_unavailable'].includes(sent.error?.message), sent.error?.message ?? 'accepted')
  const closed = await benApi.client.rpc('close_truth_or_dare', { game_id: todId })
  run.check('The game is closed', !closed.error && !['invited', 'setup', 'active'].includes(gameRow(todId).status), closed.error?.message ?? gameRow(todId).status)
  todId = closed.error ? todId : null

  // 2. Cartas da Sedução.
  matchId = matchOf(ben, davi)
  const left = query(`select count(*) from public.interactions where match_id = '${matchId}' and kind = 'game' and status in ('pending', 'accepted')`)
  if (Number(left) > 0) throw new Error('Ben and Davi already have a card game open: left alone')
  await go(ben, `/matches/${matchId}`)
  await go(davi, `/matches/${matchId}`)
  await human()
  const asked = Date.now()
  await ben.page.getByRole('button', { name: tr(ben, 'interactions.kinds.game.ask') }).click()
  interactionOpen = true
  await liveCheck(run, 'Davi sees the card game request without reloading', davi, ['interactions'], () => sees(davi.page, tr(davi, 'interactions.kinds.game.incoming', { username: ben.name }), 20_000), asked)
  await davi.page.getByRole('button', { name: tr(davi, 'interactions.actions.accept') }).first().click()
  await davi.page.waitForURL(/\/rooms\/[0-9a-f-]{36}/, { timeout: 20_000 })
  const roomPath = new URL(davi.page.url()).pathname
  const roomId = roomPath.split('/').pop()
  await load(ben, roomPath)
  for (const player of [ben, davi]) {
    await settle(player)
    const seduction = player.page.getByRole('radio', { name: new RegExp(`^${esc(tr(player, 'seductionCards.deck.seduction.name'))}`) })
    await seduction.click({ force: true, timeout: 15_000 })
    await settle(player)
    const provocative = player.page.getByRole('radio', { name: new RegExp(`^${esc(levelName(player, 3))}`) })
    const locked = await provocative.isDisabled({ timeout: 10_000 }).catch(() => false)
    run.check(player === davi ? 'Davi: Provocative is locked (no 18+ area)' : 'Ben: Provocative is open to him', player === davi ? locked : !locked)
    await player.page.getByRole('radio', { name: new RegExp(`^${esc(levelName(player, 2))}`) }).check({ force: true })
    await human()
    await player.page.getByRole('button', { name: tr(player, 'cardGame.gettingReady.button.ready') }).click()
    await settle(player)
  }
  let cards = await until(() => session(roomId), (g) => g?.status === 'active' && g.deck === 'seduction')
  run.check('Cartas da Sedução starts at 2', cards?.status === 'active' && cards.level === 2, JSON.stringify({ status: cards?.status, level: cards?.level }))
  await pause(1500)
  for (const player of [ben, davi]) {
    run.check(`${player.name}: no card photo agreement`, (await noText(player, 'seductionCards.photo.consentIntro')) && (await player.page.getByRole('checkbox', { name: tr(player, 'photos.consent.checkbox') }).count()) === 0)
  }
  await run.shot(davi.page, 'davi-cards-no-photos')
  const cardAgree = await benApi.client.rpc('set_card_game_photos', { session_id: cards.id, agree: true, notice_version: '2026-12-22-draft', language: 'en' })
  run.check('Ben agreeing to card photos through the API is refused or changes nothing', !!cardAgree.error || cardAgree.data === false, cardAgree.error?.message ?? JSON.stringify(cardAgree.data))
  const byId = (id) => (id === ben.id ? benApi : daviApi)
  let tried = false
  const drawn = []
  for (let step = 0; step < 20 && !tried; step++) {
    cards = session(roomId)
    if (cards.status !== 'active') break
    const turn = cards.completed_turns + 1
    const drew = await byId(cards.current_player_id).client.rpc('draw_seduction_card', { session_id: cards.id, turn })
    if (drew.error) break
    cards = await until(() => session(roomId), (g) => g.turn_card_id || g.status !== 'active')
    drawn.push(cards.turn_card_id)
    const card = content.findStandardCard(cards.turn_card_id)
    const doerId = cards.turn_actor === 'partner' ? (cards.current_player_id === ben.id ? davi.id : ben.id) : cards.current_player_id
    if (card?.photo && cards.turn_actor !== 'both') {
      if (!cards.turn_option) await byId(cards.turn_chooser_id).client.rpc('choose_card_option', { session_id: cards.id, turn, option: 'a' })
      const doer = doerId === ben.id ? ben : davi
      await load(doer, roomPath)
      await settle(doer)
      run.check(`Card ${turn} offers a photo, but ${doer.name} isn’t offered one`, await noText(doer, 'seductionCards.photo.title'))
      const sentCard = await byId(doerId).client.rpc('send_card_game_photo', { session_id: cards.id, turn_number: turn, image: TINY_JPEG })
      run.check(`${doer.name} sending a card photo is refused`, !!sentCard.error && ['photos_unavailable', 'photos_not_allowed'].includes(sentCard.error.message), sentCard.error?.message ?? 'accepted')
      tried = true
    }
    let result = await byId(doerId).client.rpc('resolve_card_turn', { session_id: cards.id, turn, outcome: 'skipped' })
    if (result.error) result = await (byId(doerId) === benApi ? daviApi : benApi).client.rpc('resolve_card_turn', { session_id: cards.id, turn, outcome: 'skipped' })
    await pause(600)
  }
  run.note(`  cards drawn: ${drawn.join(', ')}`)
  if (!tried) run.note('  no card offering a photo came up in this deal (the refusal was shown above through the API)')
  const photosStored = Number(query(`select count(*) from public.view_once_photos where card_session_id = '${cards.id}'`))
  run.check('No card photo stored in this game', photosStored === 0, `${photosStored}`)

  // 3. Davi, by hand, against Ana and Ben's game and photo from journey 15.
  if (later) {
    const [, j15Game, j15Photo] = later
    const opened = await daviApi.client.rpc('open_truth_or_dare_photo', { photo_id: j15Photo }).maybeSingle()
    run.check('Davi can’t open Ana and Ben’s photo', !!opened.error, opened.error?.message ?? 'opened')
    const listed = await daviApi.client.rpc('get_truth_or_dare_photos', { game_id: j15Game })
    run.check('Davi can’t list the photos of their game', !!listed.error || (listed.data ?? []).length === 0, listed.error?.message ?? `${listed.data?.length} rows`)
    const reported = await daviApi.client.rpc('report_truth_or_dare_photo', { photo_id: j15Photo, reason: 'other_safety' })
    run.check('Davi can’t report their photo (it was never his)', reported.error?.message === 'photo_not_found', reported.error?.message ?? 'reported')
    const changed = await daviApi.client.rpc('set_truth_or_dare_photos', { game_id: j15Game, agree: true, notice_version: '2026-12-22-draft', language: 'en' })
    run.check('Davi can’t change their game’s photo agreement', !!changed.error, changed.error?.message ?? 'changed')
  } else run.check('Journey 15’s game and photo were found for these checks', false)
  const testers = await daviApi.client.schema('private').from('feature_testers').select('*')
  run.check('Davi can’t read the tester list', !!testers.error, testers.error?.message ?? `${testers.data?.length} rows`)
  const grant = await daviApi.client.rpc('grant_feature_tester', { feature: 'view_once_photos', player_id: davi.id })
  run.check('Davi can’t grant himself a feature', !!grant.error, grant.error?.message ?? 'granted')
  const insert = await daviApi.client.from('view_once_photos').insert({ game_id: later?.[1], sender_id: davi.id, recipient_id: ben.id, turn_number: 1 })
  run.check('Davi can’t write a photo record directly', !!insert.error, insert.error?.message ?? 'inserted')
  const written = await daviApi.client.rpc('create_quiz_question', { partner_id: ben.id, body: 'Pergunta de teste?', options: ['Sim', 'Não'] }).maybeSingle()
  run.check('Davi can’t write a Minha curiosidade question', !!written.error, written.error?.message ?? 'written')
  const ana = await apiSession(ACCOUNTS.ana.email)
  const anaWritten = await ana.client.rpc('create_quiz_question', { partner_id: ben.id, body: 'Pergunta de teste?', options: ['Sim', 'Não'] }).maybeSingle()
  const status = await ana.client.rpc('get_quiz_question_status').maybeSingle()
  await ana.signOut()
  run.check('Ana (a tester for photos, not for Minha curiosidade) can’t write one either', !!anaWritten.error, anaWritten.error?.message ?? 'written')
  run.check('Ana is told Minha curiosidade isn’t available to her', status.data?.available === false, JSON.stringify(status.data ?? status.error?.message))
  const questions = Number(query('select count(*) from public.quiz_custom_questions'))
  run.check('No Minha curiosidade question exists on the project', questions === 0, `${questions}`)

  // 4. Who has what, out of every account.
  const who = query(`select json_object_agg(f.name, (select count(*) from public.profiles p where private.feature_is_on_for(f.name, p.id))) from private.feature_switches f where f.name in ('view_once_photos', 'private_camera', 'card_game_photos', 'personalized_quiz_questions')`)
  const accounts = Number(query('select count(*) from public.profiles'))
  run.check(`Out of ${accounts} accounts, exactly 3 have photos, the camera and card photos; none Minha curiosidade`, who.view_once_photos === 3 && who.private_camera === 3 && who.card_game_photos === 3 && who.personalized_quiz_questions === 0, JSON.stringify(who))
} catch (error) {
  run.check('Journey ran to the end', false, error.message.split('\n')[0])
  await run.shot(ben.page, 'ben-at-error')
  await run.shot(davi.page, 'davi-at-error')
} finally {
  if (todId && sessions[0]) {
    try {
      await sessions[0].client.rpc('close_truth_or_dare', { game_id: todId })
    } catch {}
    run.check('Afterwards: the game of Verdade ou Desafio is closed', !['invited', 'setup', 'active'].includes(gameRow(todId).status))
  }
  if (matchId && interactionOpen) {
    await go(ben, `/matches/${matchId}`).catch(() => {})
    const end = ben.page.getByRole('button', { name: tr(ben, 'interactions.kinds.game.end') })
    if (await end.isVisible().catch(() => false)) {
      await end.click()
      await ben.page.getByRole('button', { name: tr(ben, 'interactions.actions.confirmEnd'), exact: true }).click()
      await settle(ben)
    }
    const open = query(`select count(*) from public.interactions where match_id = '${matchId}' and kind = 'game' and status in ('pending', 'accepted')`)
    run.check('Afterwards: the card game interaction is ended and its room closed', Number(open) === 0, `${open} open`)
  }
  for (const s of sessions) await s.signOut().catch(() => {})
  const failed = run.finish([ben, davi])
  await browser.close()
  process.exit(failed ? 1 : 0)
}
