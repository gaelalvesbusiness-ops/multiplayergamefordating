import type { CardOption, Level, Texts } from './types.ts'

/** A question the player answers out loud. */
export function ask(level: Level, ptBR: string, en: string, es: string): CardOption {
  return { level, kind: 'question', text: { 'pt-BR': ptBR, en, es } }
}

/** Something the player does now, in person or on a call. */
export function act(level: Level, ptBR: string, en: string, es: string): CardOption {
  return { level, kind: 'challenge', text: { 'pt-BR': ptBR, en, es } }
}

/** A text in every language. */
export function texts(ptBR: string, en: string, es: string): Texts {
  return { 'pt-BR': ptBR, en, es }
}
