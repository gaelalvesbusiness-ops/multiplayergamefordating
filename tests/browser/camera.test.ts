// Browser tests for the private camera and the photo screens (Milestone 3 Step 5), in Chrome with
// its fake cameras: npm run test:browser. They need Chrome on this computer, and are skipped
// without it. Nothing leaves the computer: every database call is answered by the test's own
// server, and Chrome resolves no other address. The pictures are Chrome's test pattern and a
// drawn gradient, never a photo of anyone.
import assert from 'node:assert/strict'
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, describe, test } from 'node:test'
import { inspectJpeg } from '../../src/lib/jpeg.ts'
import { localHeaders, pageHeaders } from '../../src/lib/securityHeaders.ts'
import en from '../../src/i18n/locales/en/photos.ts'
import { Chrome, findChrome, type Page } from './chrome.ts'
import {
  buildApp,
  freePort,
  HARNESS_URL,
  ROOT,
  startDevServer,
  startPreview,
  startWithSiteHeaders,
  type Running,
} from './servers.ts'

const chromePath = findChrome()
const skip = chromePath ? false : 'Chrome is not installed (set CHROME_PATH to use another copy)'

// Run in every page before the app: records what the app asks of the camera, and can make the
// camera fail the way a refusal or a missing camera does.
const INSTRUMENT = `
window.__camera = { calls: [], streams: [], fail: null }
window.__violations = []
document.addEventListener('securitypolicyviolation', (e) => {
  window.__violations.push(e.violatedDirective + ' ' + e.blockedURI)
})
if (navigator.mediaDevices?.getUserMedia) {
  const original = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices)
  navigator.mediaDevices.getUserMedia = async (constraints) => {
    window.__camera.calls.push(JSON.parse(JSON.stringify(constraints)))
    if (window.__camera.fail) throw new DOMException('Test', window.__camera.fail)
    const stream = await original(constraints)
    window.__camera.streams.push(stream)
    return stream
  }
}
window.__liveTracks = () =>
  window.__camera.streams.flatMap((s) => s.getTracks()).filter((t) => t.readyState === 'live').length
window.__button = (text) =>
  [...document.querySelectorAll('button')].find((b) => b.textContent.trim().includes(text))
window.__click = (text) => {
  const button = window.__button(text)
  if (!button || button.disabled) return false
  button.click()
  return true
}
window.__text = () => document.body.innerText
window.__videoPlaying = () => {
  const video = document.querySelector('video')
  return !!video && video.readyState >= 2 && video.videoWidth > 0 && !!video.srcObject
}
window.__previewLoaded = () => {
  const img = document.querySelector('img[src^="data:image/jpeg;base64,"]')
  return !!img && img.complete && img.naturalWidth > 0
}
// A drawn picture, as a file the player chose.
window.__chooseFile = async () => {
  const canvas = document.createElement('canvas')
  canvas.width = 1200
  canvas.height = 900
  const context = canvas.getContext('2d')
  const gradient = context.createLinearGradient(0, 0, 1200, 900)
  gradient.addColorStop(0, '#7a1030')
  gradient.addColorStop(1, '#f2d7a0')
  context.fillStyle = gradient
  context.fillRect(0, 0, 1200, 900)
  const blob = await new Promise((done) => canvas.toBlob(done, 'image/jpeg', 0.9))
  const input = document.querySelector('input[type=file]')
  const files = new DataTransfer()
  files.items.add(new File([blob], 'drawn.jpg', { type: 'image/jpeg' }))
  input.files = files.files
  input.dispatchEvent(new Event('change', { bubbles: true }))
  return true
}
`

// The harness is shown on the app's "page not found", which has no photo screen of its own.
const HARNESS_HOST = '/browser-tests'

const camera = en.camera
const turn = en.turn
const check = en.check

let chrome: Chrome
const temporary = mkdtempSync(join(tmpdir(), 'camera-tests-'))

before(async () => {
  if (chromePath) chrome = await Chrome.launch(chromePath)
})

after(async () => {
  await chrome?.close()
  rmSync(temporary, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
})

async function openPage(url: string): Promise<Page> {
  const page = await chrome.newPage(INSTRUMENT)
  await page.goto(url)
  return page
}

const click = (page: Page, text: string) =>
  page.waitFor(`__click(${JSON.stringify(text)})`, `the "${text}" button`)
const waitForText = (page: Page, text: string) =>
  page.waitFor(`__text().includes(${JSON.stringify(text)})`, `"${text}"`)
const liveTracks = (page: Page) => page.evaluate<number>('__liveTracks()')
const hasButton = (page: Page, text: string) =>
  page.evaluate<boolean>(`!!__button(${JSON.stringify(text)})`)

/** Opens the camera, and waits for its picture. */
async function cameraOn(page: Page) {
  await click(page, turn.openCamera)
  await page.waitFor('__videoPlaying()', 'the camera')
  await waitForText(page, camera.on)
}

function requestsElsewhere(page: Page, origin: string) {
  return page.events.requests.filter(
    ({ url }) => !url.startsWith(origin) && !url.startsWith('data:') && !url.startsWith('blob:'),
  )
}

describe('the development server', { skip }, () => {
  let server: Running

  before(async () => {
    server = await startDevServer()
  })
  after(() => server?.close())

  test("sends the site's headers, with the camera allowed on the app's own pages", async () => {
    const response = await fetch(server.origin + '/')
    const site = pageHeaders(readFileSync(join(ROOT, 'public/_headers'), 'utf8'))
    for (const [name, value] of Object.entries(localHeaders(site))) {
      assert.equal(response.headers.get(name), value, name)
    }
    assert.equal(
      response.headers.get('Permissions-Policy'),
      'camera=(self), geolocation=(), microphone=()',
    )
    assert.equal(response.headers.get('Strict-Transport-Security'), null)
  })

  test('the camera check: rear camera first, switching, taking, retaking and cancelling', async () => {
    const page = await openPage(server.origin + '/camera-check')
    await waitForText(page, check.title)
    await waitForText(page, check.allowed.replace('{answer}', check.yes))
    // Nothing is asked of the camera until the player opens it.
    assert.equal(await page.evaluate('__camera.calls.length'), 0)

    await cameraOn(page)
    // The development server's React runs each effect twice (StrictMode), so the camera is asked
    // twice and the first stream stopped at once: what matters is the last request, and that one
    // camera at most is on.
    const first = await page.evaluate<{ video: { facingMode: unknown }; audio: boolean }>(
      '__camera.calls.at(-1)',
    )
    assert.deepEqual(first.video.facingMode, { ideal: 'environment' })
    assert.equal(first.audio, false, 'never the microphone')
    await waitForText(page, 'Camera on (back). Cameras on this device: 2.')
    assert.equal(await liveTracks(page), 1)

    // Two cameras, so it can switch: the first stops before the other starts.
    await click(page, camera.switch)
    await waitForText(page, 'Camera on (front).')
    await page.waitFor('__videoPlaying()', 'the front camera')
    const last = await page.evaluate<{ video: { facingMode: unknown } }>('__camera.calls.at(-1)')
    assert.deepEqual(last.video.facingMode, { ideal: 'user' })
    assert.equal(await liveTracks(page), 1)

    // Taking the photo turns the camera off, and shows it.
    await click(page, camera.take)
    await page.waitFor('__previewLoaded()', 'the preview')
    assert.equal(await liveTracks(page), 0)
    assert.equal(await page.evaluate('!!document.querySelector("video")'), false)
    await waitForText(page, check.previewNote)
    await waitForText(page, 'Camera off.')

    // Taking another opens the camera again.
    await click(page, turn.retake)
    await page.waitFor('__videoPlaying()', 'the camera again')
    assert.equal(await liveTracks(page), 1)
    await click(page, camera.take)
    await page.waitFor('__previewLoaded()', 'the second preview')
    assert.equal(await liveTracks(page), 0)

    // Cancel: back to the start, with nothing kept.
    await click(page, turn.cancel)
    await page.waitFor(`!__previewLoaded() && !!__button(${JSON.stringify(turn.openCamera)})`)
    assert.equal(await liveTracks(page), 0)

    // Closing the camera without taking anything turns it off too.
    await cameraOn(page)
    await click(page, camera.close)
    await page.waitFor(`!document.querySelector('video')`, 'the camera to close')
    assert.equal(await liveTracks(page), 0)

    // Nothing was sent anywhere, and nothing was downloaded or saved.
    assert.deepEqual(server.database.calls, [])
    assert.deepEqual(requestsElsewhere(page, server.origin), [])
    assert.deepEqual(
      page.events.requests.filter(({ method }) => method !== 'GET'),
      [],
      'no request but the page and its code',
    )
    assert.deepEqual(page.events.downloads, [])
    assert.deepEqual(page.events.errors, [])
  })

  test('the camera check sends nothing: it only checks the photo the way the server would', async () => {
    const page = await openPage(server.origin + '/camera-check')
    await cameraOn(page)
    await click(page, camera.take)
    await page.waitFor('__previewLoaded()', 'the preview')
    await click(page, check.send)
    const result = await page.waitFor<string>(
      `[...document.querySelectorAll('[role=status]')].map((e) => e.textContent).find((t) => t.startsWith('Ready to send'))`,
      'the result',
    )
    assert.match(result, /^Ready to send: \d+ × \d+, \d+ KB, no metadata\. Nothing was sent\.$/)
    assert.deepEqual(server.database.calls, [])
    assert.deepEqual(
      page.events.requests.filter(({ method }) => method !== 'GET'),
      [],
    )
  })

  test('choosing a photo: no camera app, no capture attribute, and "Choose another"', async () => {
    const page = await openPage(server.origin + '/camera-check')
    await waitForText(page, turn.choose)
    const input = await page.evaluate<{ accept: string; capture: boolean }>(
      `(() => { const i = document.querySelector('input[type=file]'); return { accept: i.accept, capture: i.hasAttribute('capture') } })()`,
    )
    assert.deepEqual(input, { accept: 'image/*', capture: false })
    await page.evaluate('__chooseFile()')
    await page.waitFor('__previewLoaded()', 'the chosen photo')
    assert.equal(await hasButton(page, turn.chooseAnother), true)
    assert.equal(await hasButton(page, turn.retake), false)
    assert.equal(await page.evaluate('__camera.calls.length'), 0, 'the camera stayed off')
    await click(page, turn.cancel)
    await waitForText(page, turn.openCamera)
  })

  test('leaving turns the camera off: the app going to the background, the tab hidden, the screen left', async () => {
    const page = await openPage(server.origin + '/camera-check')

    // What src/native/setup.ts sends when the Android or iOS app goes into the background.
    await cameraOn(page)
    await page.evaluate(`window.dispatchEvent(new Event('app-paused'))`)
    await page.waitFor(`!document.querySelector('video')`, 'the camera to close')
    assert.equal(await liveTracks(page), 0)

    // The tab hidden: another tab brought to the front.
    await cameraOn(page)
    const other = await chrome.newPage('', page)
    await other.send('Page.bringToFront')
    await page.waitFor(`document.visibilityState === 'hidden'`, 'the tab to be hidden')
    await page.waitFor(`!document.querySelector('video')`, 'the camera to close')
    assert.equal(await liveTracks(page), 0)
    const asked = await page.evaluate<number>('__camera.calls.length')
    await page.send('Page.bringToFront')
    await page.waitFor(`document.visibilityState === 'visible'`)
    // It doesn't come back on by itself.
    await new Promise((resolve) => setTimeout(resolve, 300))
    assert.equal(await page.evaluate('__camera.calls.length'), asked)
    assert.equal(await liveTracks(page), 0)

    // Another screen of the app.
    await cameraOn(page)
    await page.evaluate(
      `history.pushState(null, '', '/'); window.dispatchEvent(new PopStateEvent('popstate'))`,
    )
    await page.waitFor(`!document.querySelector('video')`, 'the camera screen to go')
    assert.equal(await liveTracks(page), 0)
  })

  test('refused, missing and lost cameras', async () => {
    const page = await openPage(server.origin + '/camera-check')

    // Lost while in use (another app took it): it can be opened again.
    await cameraOn(page)
    await page.evaluate(
      `__camera.streams.at(-1).getVideoTracks()[0].dispatchEvent(new Event('ended'))`,
    )
    await waitForText(page, turn.cameraLost)
    assert.equal(await liveTracks(page), 0)
    assert.equal(await hasButton(page, turn.openCamera), true)

    // Refused, by the player or the phone: no camera button any more, choosing a photo still works.
    await page.evaluate(`__camera.fail = 'NotAllowedError'`)
    await click(page, turn.openCamera)
    await waitForText(page, turn.cameraDenied)
    assert.equal(await hasButton(page, turn.openCamera), false)
    assert.equal(await hasButton(page, turn.choose), true)

    // Missing or busy.
    await page.goto(server.origin + '/camera-check')
    await page.evaluate(`__camera.fail = 'NotFoundError'`)
    await click(page, turn.openCamera)
    await waitForText(page, turn.noCamera)
    assert.equal(await hasButton(page, turn.openCamera), false)
    assert.equal(await liveTracks(page), 0)
  })

  test('a photo turn offers the camera only when its switch is on, and sends only on Send', async () => {
    const { database } = server
    let privateCamera = false
    database.answers.get_feature_availability = () => [
      { feature: 'truth_or_dare', available: true },
      { feature: 'view_once_photos', available: true },
      { feature: 'private_camera', available: privateCamera },
    ]
    database.answers.send_truth_or_dare_photo = () => 'photo-1'

    // Switched off: no camera, only choosing a photo.
    database.calls.length = 0
    let page = await openPage(server.origin + HARNESS_HOST)
    await page.evaluate(`import(${JSON.stringify(HARNESS_URL)}).then(() => __harness.photoTurn())`)
    await page.waitFor(
      `document.querySelector('#photos-harness')?.innerText.includes(${JSON.stringify(turn.choose)})`,
    )
    await waitForAnswer(() =>
      database.calls.some(({ name }) => name === 'get_feature_availability'),
    )
    await new Promise((resolve) => setTimeout(resolve, 300))
    assert.equal(
      await page.evaluate(
        `document.querySelector('#photos-harness').innerText.includes(${JSON.stringify(turn.openCamera)})`,
      ),
      false,
    )
    await page.evaluate('__chooseFile()')
    await page.waitFor('__previewLoaded()', 'the chosen photo')
    assert.equal(sent(database).length, 0, 'nothing sent before Send')
    await click(page, turn.send)
    await page.waitFor(`__harness.log.includes('sent')`, 'the photo to be sent')
    assertSentJpeg(sent(database))

    // Switched on: the camera, and still nothing sent until Send.
    privateCamera = true
    database.calls.length = 0
    page = await openPage(server.origin + HARNESS_HOST)
    await page.evaluate(`import(${JSON.stringify(HARNESS_URL)}).then(() => __harness.photoTurn())`)
    await cameraOn(page)
    await click(page, camera.take)
    await page.waitFor('__previewLoaded()', 'the preview')
    await waitForText(page, turn.preview.replace('{username}', 'Bianca'))
    assert.equal(sent(database).length, 0, 'nothing sent before Send')
    await click(page, turn.send)
    await page.waitFor(`__harness.log.includes('sent')`, 'the photo to be sent')
    assertSentJpeg(sent(database))
    assert.equal(await liveTracks(page), 0)
  })

  test('an open view-once photo closes when the app goes to the background or the tab is hidden', async () => {
    const page = await openPage(server.origin + HARNESS_HOST)
    await page.evaluate(`import(${JSON.stringify(HARNESS_URL)})`)
    const show = `__harness.viewer('data:image/jpeg;base64,' + btoa('not shown'))`
    await page.evaluate(show)
    await page.waitFor(`!!document.querySelector('[role=dialog]')`, 'the viewer')
    await page.evaluate(`window.dispatchEvent(new Event('app-paused'))`)
    await page.waitFor(`__harness.log.filter((e) => e === 'closed').length === 1`, 'it to close')

    await page.evaluate(show)
    const other = await chrome.newPage('', page)
    await other.send('Page.bringToFront')
    await page.waitFor(`__harness.log.filter((e) => e === 'closed').length === 2`, 'it to close')
  })
})

function sent(database: Running['database']) {
  return database.calls.filter(({ name }) => name === 'send_truth_or_dare_photo')
}

async function waitForAnswer(condition: () => boolean) {
  const until = Date.now() + 15_000
  while (!condition()) {
    if (Date.now() > until) throw new Error('Timed out waiting for the database call')
    await new Promise((resolve) => setTimeout(resolve, 50))
  }
}

/** One photo sent: a JPEG the server's check accepts, made anew, with no metadata. */
function assertSentJpeg(calls: ReturnType<typeof sent>) {
  const [call] = calls
  assert.equal(calls.length, 1)
  assert.ok(call)
  const { game_id, turn_number, image } = call.body
  assert.equal(game_id, 'game-1')
  assert.equal(turn_number, 3)
  assert.equal(typeof image, 'string')
  const bytes = Buffer.from(image as string, 'base64')
  const size = inspectJpeg(new Uint8Array(bytes))
  assert.ok(size, 'a JPEG the server would accept')
  // No bigger than the app makes them: PHOTO_MAX_SIDE in src/lib/photoImage.ts.
  const maxSide = Number(
    /PHOTO_MAX_SIDE = (\d+)/.exec(readFileSync(join(ROOT, 'src/lib/photoImage.ts'), 'utf8'))?.[1],
  )
  assert.equal(maxSide, 1280)
  assert.ok(Math.max(size.width, size.height) <= maxSide)
  assert.equal(bytes.includes(Buffer.from('Exif')), false, 'no EXIF')
  assert.equal(bytes.includes(Buffer.from([0xff, 0xe1])), false, 'no APP1 segment')
}

describe('the builds', { skip }, () => {
  test("the website's build and the store apps' build have no camera check", async () => {
    const origin = `http://127.0.0.1:${await freePort()}`
    for (const mode of ['production', 'native']) {
      const outDir = join(temporary, mode)
      await buildApp(mode, outDir, origin)
      const files = readdirSync(join(outDir, 'assets'))
      assert.equal(files.filter((file) => file.startsWith('CameraCheckPage')).length, 0, mode)
      const code = files
        .filter((file) => file.endsWith('.js'))
        .map((file) => readFileSync(join(outDir, 'assets', file), 'utf8'))
        .join('\n')
      // The store build leaves the photos and the camera out altogether.
      assert.equal(code.includes('getUserMedia'), mode === 'production', mode)
    }
  })

  test("the website's build shows no camera check at its address", async () => {
    const port = await freePort()
    const outDir = join(temporary, 'production-preview')
    await buildApp('production', outDir, `http://127.0.0.1:${port}`)
    const server = await startPreview(outDir, port)
    try {
      const page = await openPage(server.origin + '/camera-check')
      await page.waitFor(`document.querySelector('main')?.innerText.length > 0`, 'the page')
      await new Promise((resolve) => setTimeout(resolve, 500))
      assert.equal(await page.evaluate(`__text().includes(${JSON.stringify(check.title)})`), false)
      assert.equal(await page.evaluate('__camera.calls.length'), 0)
    } finally {
      await server.close()
    }
  })

  test("the camera test build's camera works under the built app's Content-Security-Policy", async () => {
    const port = await freePort()
    const outDir = join(temporary, 'native-test')
    await buildApp('native-test', outDir, `http://127.0.0.1:${port}`)
    const html = readFileSync(join(outDir, 'index.html'), 'utf8')
    assert.match(html, /http-equiv="Content-Security-Policy" content="default-src &#39;none&#39;;/)
    const server = await startPreview(outDir, port)
    try {
      const page = await openPage(server.origin + '/camera-check')
      await cameraOn(page)
      await click(page, camera.take)
      await page.waitFor('__previewLoaded()', 'the preview')
      await click(page, check.send)
      await waitForText(page, 'Nothing was sent.')
      assert.deepEqual(await page.evaluate('__violations'), [])
      assert.equal(await liveTracks(page), 0)
      assert.deepEqual(server.database.calls, [])
    } finally {
      await server.close()
    }
  })

  test("with the deployed site's headers, the camera is blocked and only choosing a photo is offered", async () => {
    const port = await freePort()
    const outDir = join(temporary, 'native-test-site-headers')
    await buildApp('native-test', outDir, `http://127.0.0.1:${port}`)
    const server = await startWithSiteHeaders(outDir, port)
    try {
      const response = await fetch(server.origin + '/')
      assert.equal(
        response.headers.get('Permissions-Policy'),
        'camera=(), geolocation=(), microphone=()',
      )
      const page = await openPage(server.origin + '/camera-check')
      await waitForText(page, check.allowed.replace('{answer}', check.no))
      assert.equal(await hasButton(page, turn.openCamera), false)
      assert.equal(await hasButton(page, turn.choose), true)
      const refused = await page.evaluate<string>(
        `navigator.mediaDevices.getUserMedia({ video: true }).then(() => 'opened', (e) => e.name)`,
      )
      assert.equal(refused, 'NotAllowedError')
      assert.equal(await liveTracks(page), 0)
    } finally {
      await server.close()
    }
  })
})
