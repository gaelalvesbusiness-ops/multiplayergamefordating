import type ptBR from './locales/pt-BR/index.ts'

/**
 * A text that depends on a number, given as `count`. `other` is required. The rest are the
 * categories of Intl.PluralRules, and each language uses the ones it needs: Portuguese and
 * Spanish use `one` and `other`, and `many` for numbers such as 1,000,000. `zero`, if a text has
 * it, is used for 0 in any language. Without it, 0 takes `other` in Portuguese, as the app always
 * has, although the rules would give it `one`.
 */
export interface Plural {
  zero?: string
  one?: string
  two?: string
  few?: string
  many?: string
  other: string
}

export interface MessageTree {
  [name: string]: string | Plural | MessageTree
}

/** The same groups and names as `T`, with any text allowed. A group must not have a text called `other`. */
type Shape<T> = {
  [K in keyof T]: T[K] extends string
    ? string
    : T[K] extends { other: string }
      ? Plural
      : Shape<T[K]>
}

/** Every language has the same texts as Brazilian Portuguese, the language the app was written in. */
export type Messages = Shape<typeof ptBR>

type Leaves<T, Prefix extends string = ''> = {
  [K in keyof T & string]: T[K] extends string | Plural
    ? `${Prefix}${K}`
    : Leaves<T[K], `${Prefix}${K}.`>
}[keyof T & string]

/** The name of a text, such as "profile.title". */
export type MessageKey = Leaves<Messages>

/** Values for the {placeholders} in a text. A Plural picks its form from `count`. */
export type MessageValues = Record<string, string | number>
