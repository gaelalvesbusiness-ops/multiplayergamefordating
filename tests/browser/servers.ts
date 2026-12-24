// The servers the browser tests use: Vite's own development and preview servers, built with the
// project's vite.config.ts, and a plain one that sends the deployed site's headers. Each answers
// the database calls itself, on its own address, so no Supabase project is ever reached.
import { readFileSync, existsSync, statSync } from 'node:fs'
import {
  createServer as createHttpServer,
  type IncomingMessage,
  type ServerResponse,
} from 'node:http'
import { createServer as createNetServer } from 'node:net'
import { extname, join, normalize, resolve } from 'node:path'
import { build, createServer, preview, type Plugin } from 'vite'
import { pageHeaders } from '../../src/lib/securityHeaders.ts'

export const ROOT = resolve(import.meta.dirname, '../..')
const CONFIG = join(ROOT, 'vite.config.ts')

export function freePort(): Promise<number> {
  return new Promise((done, fail) => {
    const server = createNetServer()
    server.once('error', fail)
    server.listen(0, '127.0.0.1', () => {
      const address = server.address()
      server.close(() => {
        if (address && typeof address === 'object') done(address.port)
        else fail(new Error('No port'))
      })
    })
  })
}

/**
 * Has the app talk to `origin` for its database: VITE_ variables in the environment come before
 * the .env files, so neither .env.local's project nor the test project is used.
 */
export function useDatabaseAt(origin: string) {
  process.env.VITE_SUPABASE_URL = origin
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_browser_tests_only'
}

/** The database calls, answered here: `answers` by function name, and each call kept. */
export interface FakeDatabase {
  calls: { name: string; body: Record<string, unknown> }[]
  answers: Record<string, (body: Record<string, unknown>) => unknown>
}

export function fakeDatabase(): FakeDatabase {
  return { calls: [], answers: {} }
}

function answer(database: FakeDatabase) {
  return (request: IncomingMessage, response: ServerResponse, next: () => void) => {
    const url = request.url ?? ''
    if (url.startsWith('/auth/v1/')) {
      response.writeHead(401, { 'Content-Type': 'application/json' })
      response.end('{"message":"No accounts in the browser tests"}')
      return
    }
    const name = /^\/rest\/v1\/rpc\/([a-z_]+)/.exec(url)?.[1]
    if (!url.startsWith('/rest/v1/')) return next()
    let text = ''
    request.on('data', (chunk: Buffer) => (text += chunk.toString()))
    request.on('end', () => {
      const body = (text ? JSON.parse(text) : {}) as Record<string, unknown>
      database.calls.push({ name: name ?? url, body })
      const handler = name ? database.answers[name] : undefined
      if (!handler) {
        response.writeHead(404, { 'Content-Type': 'application/json' })
        response.end('{"message":"Not in the browser tests"}')
        return
      }
      let data = handler(body)
      if (Array.isArray(data) && (request.headers.accept ?? '').includes('vnd.pgrst.object')) {
        data = data[0]
      }
      response.writeHead(200, { 'Content-Type': 'application/json' })
      response.end(JSON.stringify(data ?? null))
    })
  }
}

/** Answers the database calls on the server's own address. */
function databasePlugin(database: FakeDatabase): Plugin {
  return {
    name: 'browser-tests-database',
    configureServer: (server) => void server.middlewares.use(answer(database)),
    configurePreviewServer: (server) => void server.middlewares.use(answer(database)),
  }
}

// A module the tests import into a page of the running app, so it shares the app's React and
// texts: a photo turn and the photo viewer, outside a game, with a player logged in.
const HARNESS_ID = 'virtual:photos-harness'
const HARNESS = `
import { createElement as h } from 'react'
import { createRoot } from 'react-dom/client'
import { AuthContext } from '/src/hooks/useAuth.ts'
import { PhotoTurn } from '/src/components/viewOncePhotos/PhotoTurn.tsx'
import { PhotoViewer } from '/src/components/viewOncePhotos/PhotoViewer.tsx'

const auth = { status: 'loggedIn', user: { id: 'player-1' }, accountGone: false, finishRecovery() {} }
const log = []
let root = null

function show(element) {
  root?.unmount()
  let host = document.querySelector('#photos-harness')
  if (!host) {
    host = document.createElement('div')
    host.id = 'photos-harness'
    document.body.prepend(host)
  }
  root = createRoot(host)
  root.render(h(AuthContext, { value: auth }, element))
}

window.__harness = {
  log,
  photoTurn() {
    show(h(PhotoTurn, {
      game: { id: 'game-1', partner: { username: 'Bianca' } },
      turn: { turnNumber: 3 },
      onSent: async () => void log.push('sent'),
    }))
  },
  viewer(image) {
    show(h(PhotoViewer, {
      image,
      username: 'Bianca',
      onClose: () => log.push('closed'),
      onReport: () => log.push('report'),
    }))
  },
  unmount() {
    root?.unmount()
    root = null
  },
}
`

export const HARNESS_URL = `/@id/__x00__${HARNESS_ID}`

function harnessPlugin(): Plugin {
  return {
    name: 'browser-tests-photos-harness',
    apply: 'serve',
    resolveId: (id) => (id === HARNESS_ID ? `\0${HARNESS_ID}` : null),
    load: (id) => (id === `\0${HARNESS_ID}` ? HARNESS : null),
  }
}

export interface Running {
  origin: string
  database: FakeDatabase
  close: () => Promise<void>
}

/** The development server, as `npm run dev` runs it, with the camera check and the harness. */
export async function startDevServer(): Promise<Running> {
  const port = await freePort()
  const origin = `http://127.0.0.1:${port}`
  useDatabaseAt(origin)
  const database = fakeDatabase()
  const server = await createServer({
    configFile: CONFIG,
    root: ROOT,
    mode: 'development',
    logLevel: 'error',
    server: { host: '127.0.0.1', port, strictPort: true, hmr: false },
    plugins: [databasePlugin(database), harnessPlugin()],
  })
  await server.listen()
  return { origin, database, close: () => server.close() }
}

/** Builds the app in `mode` into `outDir`, talking to `origin` for its database. */
export async function buildApp(mode: string, outDir: string, origin: string) {
  useDatabaseAt(origin)
  await build({
    configFile: CONFIG,
    root: ROOT,
    mode,
    logLevel: 'error',
    build: { outDir, emptyOutDir: true },
  })
}

/** Vite's preview server, as `npm run preview` runs it, for a build made with buildApp. */
export async function startPreview(outDir: string, port: number): Promise<Running> {
  const origin = `http://127.0.0.1:${port}`
  useDatabaseAt(origin)
  const database = fakeDatabase()
  const server = await preview({
    configFile: CONFIG,
    root: ROOT,
    logLevel: 'error',
    build: { outDir },
    preview: { host: '127.0.0.1', port, strictPort: true },
    plugins: [databasePlugin(database)],
  })
  return {
    origin,
    database,
    close: () => server.close(),
  }
}

const TYPES: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
}

/**
 * A build served with the deployed site's own headers, from public/_headers, as Netlify and
 * Vercel send them: the camera is blocked (`camera=()`).
 */
export async function startWithSiteHeaders(outDir: string, port: number): Promise<Running> {
  const origin = `http://127.0.0.1:${port}`
  const headers = pageHeaders(readFileSync(join(ROOT, 'public/_headers'), 'utf8'))
  const database = fakeDatabase()
  const databaseAnswer = answer(database)
  const server = createHttpServer((request, response) => {
    databaseAnswer(request, response, () => {
      const path = normalize(decodeURIComponent(new URL(request.url ?? '/', origin).pathname))
      let file = join(outDir, path)
      if (!file.startsWith(outDir) || !existsSync(file) || statSync(file).isDirectory()) {
        file = join(outDir, 'index.html')
      }
      response.writeHead(200, {
        ...headers,
        'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream',
      })
      response.end(readFileSync(file))
    })
  })
  await new Promise<void>((done) => server.listen(port, '127.0.0.1', done))
  return {
    origin,
    database,
    close: () =>
      new Promise((done) => {
        server.close(() => done())
        server.closeAllConnections()
      }),
  }
}
