/** Reads what a token says, without checking that it's genuine. Returns null if it can't be read. */
export function readJwt(token: string): Record<string, unknown> | null {
  try {
    const payload = (token.split('.')[1] ?? '').replaceAll('-', '+').replaceAll('_', '/')
    return JSON.parse(atob(payload)) as Record<string, unknown> | null
  } catch {
    return null
  }
}
