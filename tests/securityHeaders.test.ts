// The site's security headers, and the local servers' (Milestone 3 Step 5 corrections): the
// deployed site keeps blocking the camera, and only the development server and `vite preview`
// allow it, on the app's own pages, with every other header the same.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import viteConfig from '../vite.config.ts'
import { localHeaders, pageHeaders, permissionsPolicy } from '../src/lib/securityHeaders.ts'

const site = pageHeaders(readFileSync(new URL('../public/_headers', import.meta.url), 'utf8'))

interface VercelHeaders {
  headers: { source: string; headers: { key: string; value: string }[] }[]
}

test('the deployed site blocks the camera, the microphone and location, on every host', () => {
  assert.equal(site['Permissions-Policy'], 'camera=(), geolocation=(), microphone=()')
  const vercel = JSON.parse(
    readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'),
  ) as VercelHeaders
  const pages = vercel.headers.find(({ source }) => source === '/(.*)')
  assert.ok(pages)
  // Vercel's are the same as Netlify's and Cloudflare's, header for header.
  assert.deepEqual(Object.fromEntries(pages.headers.map(({ key, value }) => [key, value])), site)
  for (const name of [
    'Content-Security-Policy',
    'Referrer-Policy',
    'Strict-Transport-Security',
    'X-Content-Type-Options',
    'X-Frame-Options',
  ]) {
    assert.ok(site[name], name)
  }
})

test("the local servers allow the camera on the app's own pages, and change nothing else", () => {
  const local = localHeaders(site)
  assert.deepEqual(permissionsPolicy(local['Permissions-Policy'] ?? ''), {
    camera: '(self)',
    geolocation: '()',
    microphone: '()',
  })
  // No HSTS over plain HTTP on this computer.
  assert.equal(local['Strict-Transport-Security'], undefined)
  const without = (headers: Record<string, string>, ...names: string[]) =>
    Object.fromEntries(Object.entries(headers).filter(([name]) => !names.includes(name)))
  assert.deepEqual(
    without(local, 'Permissions-Policy'),
    without(site, 'Permissions-Policy', 'Strict-Transport-Security'),
  )
  // Frames still can't be used to reach the camera.
  assert.equal(local['X-Frame-Options'], 'DENY')
  assert.equal(local['Content-Security-Policy'], "frame-ancestors 'none'")
})

test("without the camera in the site's policy, the local servers don't start", () => {
  assert.throws(
    () => localHeaders({ ...site, 'Permissions-Policy': 'geolocation=()' }),
    /no Permissions-Policy for the camera/,
  )
  assert.throws(() => localHeaders({}), /no Permissions-Policy for the camera/)
})

test('vite.config.ts sends the local headers from both servers', () => {
  for (const command of ['serve', 'build'] as const) {
    const config =
      typeof viteConfig === 'function' ? viteConfig({ mode: 'development', command }) : viteConfig
    assert.ok(!(config instanceof Promise))
    assert.deepEqual(config.server?.headers, localHeaders(site))
    assert.deepEqual(config.preview?.headers, localHeaders(site))
  }
})
