/**
 * Lets the app keep working while a browser translates the page, as Chrome's built-in Google
 * Translate does.
 *
 * A translator swaps each piece of the page's text for elements of its own. React doesn't know, so
 * when it later puts something in front of a piece of text it wrote, or takes that text away, the
 * text is no longer where React left it, the browser throws, and the whole screen fails ("Algo deu
 * errado"). See https://github.com/facebook/react/issues/11538.
 *
 * This makes those two cases harmless: something meant to go in front of swapped-out text goes at
 * the end instead, and text that's already gone stays gone. The page may then show an old
 * translation for a moment, which is better than failing. Pages that aren't being translated
 * behave exactly as before, because neither case happens.
 */
export function tolerateTranslators(): void {
  if (typeof Node !== 'function') return

  // The browser's own versions, always called with `.call(this, ...)` below.
  // eslint-disable-next-line @typescript-eslint/unbound-method
  const { insertBefore, removeChild } = Node.prototype

  Node.prototype.insertBefore = function <T extends Node>(
    this: Node,
    node: T,
    before: Node | null,
  ): T {
    const stillHere = !before || before.parentNode === this
    return insertBefore.call(this, node, stillHere ? before : null) as T
  }

  Node.prototype.removeChild = function <T extends Node>(this: Node, child: T): T {
    if (child.parentNode !== this) return child
    return removeChild.call(this, child) as T
  }
}

/**
 * Whether a browser translator is translating the page now. Chrome's and Edge's mark the page
 * with a `translated-ltr` or `translated-rtl` class while they do.
 */
export function pageIsTranslated(): boolean {
  return /\btranslated-(ltr|rtl)\b/.test(document.documentElement.className)
}
