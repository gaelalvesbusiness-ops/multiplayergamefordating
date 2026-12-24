// A small driver for the browser tests: it starts the computer's own Chrome without a window and
// speaks Chrome's DevTools protocol over Node's WebSocket, so no browser package is needed.
// Chrome's fake camera stands in for a real one: two cameras showing a moving test pattern.
import { spawn, type ChildProcess } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const PLACES = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
]

/** Chrome on this computer, or null: then the browser tests are skipped. CHROME_PATH overrides. */
export function findChrome(): string | null {
  const given = process.env.CHROME_PATH
  if (given) return existsSync(given) ? given : null
  return PLACES.find((place) => existsSync(place)) ?? null
}

type Params = Record<string, unknown>
type Listener = (params: Params) => void

interface Message {
  id?: number
  method?: string
  params?: Params
  result?: Params
  error?: { message: string }
  sessionId?: string
}

class Connection {
  private socket: WebSocket
  private next = 1
  private waiting = new Map<number, { resolve: (r: Params) => void; reject: (e: Error) => void }>()
  private listeners = new Map<string, Set<Listener>>()

  constructor(socket: WebSocket) {
    this.socket = socket
    socket.addEventListener('message', (event) => {
      const message = JSON.parse(String(event.data)) as Message
      if (message.id !== undefined) {
        const waiter = this.waiting.get(message.id)
        this.waiting.delete(message.id)
        if (message.error) waiter?.reject(new Error(message.error.message))
        else waiter?.resolve(message.result ?? {})
        return
      }
      const key = `${message.sessionId ?? ''}:${message.method}`
      for (const listener of this.listeners.get(key) ?? []) listener(message.params ?? {})
    })
  }

  send(method: string, params: Params = {}, sessionId?: string): Promise<Params> {
    const id = this.next++
    this.socket.send(JSON.stringify({ id, method, params, sessionId }))
    return new Promise((resolve, reject) => this.waiting.set(id, { resolve, reject }))
  }

  on(method: string, listener: Listener, sessionId?: string) {
    const key = `${sessionId ?? ''}:${method}`
    let set = this.listeners.get(key)
    if (!set) this.listeners.set(key, (set = new Set()))
    set.add(listener)
  }

  close() {
    this.socket.close()
  }
}

export interface PageEvents {
  /** Every request the page made, by URL. */
  requests: { url: string; method: string; body?: string }[]
  downloads: string[]
  errors: string[]
}

export class Page {
  readonly events: PageEvents = { requests: [], downloads: [], errors: [] }
  readonly contextId: string
  private connection: Connection
  private sessionId: string

  constructor(connection: Connection, sessionId: string, contextId: string) {
    this.connection = connection
    this.sessionId = sessionId
    this.contextId = contextId
    connection.on(
      'Network.requestWillBeSent',
      ({ request }) => {
        const { url, method, postData } = request as {
          url: string
          method: string
          postData?: string
        }
        this.events.requests.push({ url, method, body: postData })
      },
      sessionId,
    )
    connection.on(
      'Runtime.exceptionThrown',
      ({ exceptionDetails }) => {
        const details = exceptionDetails as { exception?: { description?: string }; text: string }
        this.events.errors.push(details.exception?.description ?? details.text)
      },
      sessionId,
    )
  }

  send(method: string, params: Params = {}): Promise<Params> {
    return this.connection.send(method, params, this.sessionId)
  }

  /** Runs `expression` in the page, waiting for it if it's a promise, and returns its value. */
  async evaluate<T>(expression: string): Promise<T> {
    const { result, exceptionDetails } = (await this.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
      userGesture: true,
    })) as {
      result: { value?: T }
      exceptionDetails?: { exception?: { description?: string }; text: string }
    }
    if (exceptionDetails) {
      throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text)
    }
    return result.value as T
  }

  /** Waits until `expression` is truthy in the page, and returns its value. */
  async waitFor<T>(expression: string, what = expression, timeout = 15_000): Promise<T> {
    const until = Date.now() + timeout
    for (;;) {
      const value = await this.evaluate<T>(expression).catch(() => undefined)
      if (value) return value
      if (Date.now() > until) throw new Error(`Timed out waiting for ${what}`)
      await new Promise((resolve) => setTimeout(resolve, 50))
    }
  }

  async goto(url: string) {
    await this.send('Page.navigate', { url })
    await this.waitFor(
      `document.readyState === 'complete' && location.href === ${JSON.stringify(url)}`,
      `${url} to load`,
    )
  }
}

export class Chrome {
  private process: ChildProcess
  private connection: Connection
  private profile: string

  private constructor(process: ChildProcess, connection: Connection, profile: string) {
    this.process = process
    this.connection = connection
    this.profile = profile
  }

  static async launch(executable: string, extraArgs: string[] = []): Promise<Chrome> {
    const profile = mkdtempSync(join(tmpdir(), 'camera-tests-chrome-'))
    const child = spawn(
      executable,
      [
        '--headless=new',
        '--remote-debugging-port=0',
        `--user-data-dir=${profile}`,
        '--no-first-run',
        '--no-default-browser-check',
        '--disable-extensions',
        '--disable-sync',
        // Nothing leaves this computer: every name but the local servers' fails to resolve.
        '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1',
        // Two fake cameras, and the camera question answered yes, as a player would.
        '--use-fake-device-for-media-stream=device-count=2',
        '--use-fake-ui-for-media-stream',
        ...extraArgs,
        'about:blank',
      ],
      { stdio: ['ignore', 'ignore', 'pipe'] },
    )
    const address = await new Promise<string>((resolve, reject) => {
      let seen = ''
      const timer = setTimeout(() => reject(new Error(`Chrome didn't start: ${seen}`)), 30_000)
      child.stderr?.on('data', (chunk: Buffer) => {
        seen += chunk.toString()
        const found = /DevTools listening on (ws:\/\/\S+)/.exec(seen)
        if (found?.[1]) {
          clearTimeout(timer)
          resolve(found[1])
        }
      })
      child.on('exit', (code) => reject(new Error(`Chrome stopped (${code}): ${seen}`)))
    })
    const socket = new WebSocket(address)
    await new Promise((resolve, reject) => {
      socket.addEventListener('open', resolve)
      socket.addEventListener('error', reject)
    })
    return new Chrome(child, new Connection(socket), profile)
  }

  /**
   * A new tab, in English, with `before` run in every document before the app's own code. Each
   * has its own window and storage, unless it's opened `beside` another page: then it's another
   * tab in that page's window, and bringing it to the front hides the other.
   */
  async newPage(before = '', beside?: Page): Promise<Page> {
    const browserContextId =
      beside?.contextId ??
      ((await this.connection.send('Target.createBrowserContext')).browserContextId as string)
    const { targetId } = await this.connection.send('Target.createTarget', {
      url: 'about:blank',
      browserContextId,
      ...(beside ? { newWindow: false } : {}),
    })
    const { sessionId } = await this.connection.send('Target.attachToTarget', {
      targetId,
      flatten: true,
    })
    const page = new Page(this.connection, sessionId as string, browserContextId)
    this.connection.on('Browser.downloadWillBegin', ({ url }) => {
      page.events.downloads.push(String(url))
    })
    await this.connection.send('Browser.setDownloadBehavior', {
      behavior: 'deny',
      browserContextId,
      eventsEnabled: true,
    })
    await page.send('Network.enable')
    await page.send('Runtime.enable')
    await page.send('Page.enable')
    await page.send('Page.addScriptToEvaluateOnNewDocument', {
      source: `localStorage.setItem('language-choice', JSON.stringify({ language: 'en', saved: true }));\n${before}`,
    })
    return page
  }

  async close() {
    await this.connection.send('Browser.close').catch(() => undefined)
    this.connection.close()
    await new Promise((resolve) => {
      if (this.process.exitCode !== null) resolve(null)
      else this.process.once('exit', resolve)
    })
    rmSync(this.profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
  }
}
