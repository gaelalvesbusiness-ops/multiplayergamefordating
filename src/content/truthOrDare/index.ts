/**
 * Verdade ou Desafio's content, in every language: four levels, the wheel's segments, and the
 * prompts. The database keeps the same ids (its catalogue is generated from these files, and
 * tests/truthOrDareContent.test.ts checks the two agree).
 *
 * Imported by the tests too, so imports here are relative, with their extension.
 */
import type { Language } from '../../i18n/languages.ts'
import { LEVEL_CONTENT } from './levels.ts'
import dares from './prompts/dares.ts'
import photos from './prompts/photos.ts'
import specials from './prompts/specials.ts'
import surprises from './prompts/surprises.ts'
import truths from './prompts/truths.ts'
import { isSegment, SEGMENT_CONTENT, SEGMENTS, type Segment } from './segments.ts'
import type { Prompt, PromptKind, Texts } from './types.ts'

export * from './types.ts'
export { isSegment, LEVEL_CONTENT, SEGMENT_CONTENT, SEGMENTS, type Segment }

export const PROMPTS_BY_KIND: Record<PromptKind, Prompt[]> = {
  truth: truths,
  dare: dares,
  special: specials,
  surprise: surprises,
  photo: photos,
}

export const ALL_PROMPTS: Prompt[] = [...truths, ...dares, ...specials, ...surprises, ...photos]

const byId = new Map(ALL_PROMPTS.map((prompt) => [prompt.id, prompt]))

export function findPrompt(id: string | null | undefined): Prompt | undefined {
  return id ? byId.get(id) : undefined
}

/** The kind of a prompt, from its id. */
export function kindOf(id: string): PromptKind | undefined {
  const kind = id.split('.')[0]
  return kind !== undefined && kind in PROMPTS_BY_KIND ? (kind as PromptKind) : undefined
}

export function inLanguage(texts: Texts, language: Language): string {
  return texts[language]
}
