/**
 * The security headers pages are sent with. The deployed site's are in public/_headers (Netlify,
 * Cloudflare Pages) and vercel.json, and they block the camera: `Permissions-Policy: camera=()`.
 * They stay that way until view-once photos are switched on for real players.
 *
 * The development server and `vite preview`, which only run on the developer's own computer,
 * send the same headers with one change and one omission (vite.config.ts):
 *
 * - **`camera=(self)`**: the app's own pages may ask for the camera, so the private camera can be
 *   tested. Frames and other sites still can't, and the microphone and location stay blocked.
 * - **No `Strict-Transport-Security`**: it's for HTTPS sites. Sent by a local server over HTTPS, it
 *   would make the browser insist on HTTPS for every project on localhost for a year.
 *
 * Imported by vite.config.ts and the tests, so it has no imports.
 */

export type Headers = Record<string, string>

/** The headers public/_headers sends with every page, the `/*` block, by name. */
export function pageHeaders(file: string): Headers {
  const headers: Headers = {}
  let inPages = false
  for (const line of file.split(/\r?\n/)) {
    if (!line.trim() || line.trimStart().startsWith('#')) continue
    if (!/^\s/.test(line)) {
      inPages = line.trim() === '/*'
      continue
    }
    if (!inPages) continue
    const colon = line.indexOf(':')
    if (colon < 0) continue
    headers[line.slice(0, colon).trim()] = line.slice(colon + 1).trim()
  }
  return headers
}

/** A Permissions-Policy's directives, by feature: `camera=()` is `camera` → `()`. */
export function permissionsPolicy(policy: string): Record<string, string> {
  return Object.fromEntries(
    policy
      .split(',')
      .map((directive) => directive.trim())
      .filter(Boolean)
      .map((directive) => {
        const equals = directive.indexOf('=')
        return [directive.slice(0, equals).trim(), directive.slice(equals + 1).trim()]
      }),
  )
}

/** The headers for the development server and `vite preview`: see the top of this file. */
export function localHeaders(production: Headers): Headers {
  const policy = production['Permissions-Policy']
  if (!policy || permissionsPolicy(policy).camera === undefined) {
    throw new Error('public/_headers has no Permissions-Policy for the camera.')
  }
  const local: Headers = {}
  for (const [name, value] of Object.entries(production)) {
    if (name === 'Strict-Transport-Security') continue
    local[name] =
      name === 'Permissions-Policy'
        ? Object.entries(permissionsPolicy(value))
            .map(([feature, allowed]) => `${feature}=${feature === 'camera' ? '(self)' : allowed}`)
            .join(', ')
        : value
  }
  return local
}
