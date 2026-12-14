import { createElement, Fragment, type ReactNode } from 'react'

/**
 * Turns the tags in a translated text into elements, so a sentence can keep a link or a bold word
 * in the right place for each language. For example:
 *
 *   rich(t('auth.haveAccount'), { link: (text) => <TextLink to={paths.login}>{text}</TextLink> })
 *
 * with the text "Já tem uma conta? <link>Entre</link>". Tags can't be nested. A tag with no
 * function stays as plain text.
 */
export function rich(text: string, tags: Record<string, (text: string) => ReactNode>): ReactNode {
  const parts: ReactNode[] = []
  const pattern = /<(\w+)>(.*?)<\/\1>/g
  let last = 0
  for (const match of text.matchAll(pattern)) {
    const [whole, tag = '', inner = ''] = match
    if (match.index > last) parts.push(text.slice(last, match.index))
    const render = tags[tag]
    parts.push(render ? render(inner) : inner)
    last = match.index + whole.length
  }
  if (last < text.length) parts.push(text.slice(last))
  return parts.map((part, index) => createElement(Fragment, { key: index }, part))
}
