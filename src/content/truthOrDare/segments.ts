import type { PromptKind, Texts } from './types.ts'

/**
 * The wheel's segments, in order around it, as in the database (truth_or_dare_segments). The
 * database says which are on a game's wheel; the app only draws them.
 */
export const SEGMENTS = [
  'truth',
  'dare',
  'surprise',
  'special',
  'partner_choice',
  'view_once_photo',
  'couples_challenge',
] as const

export type Segment = (typeof SEGMENTS)[number]

export function isSegment(id: unknown): id is Segment {
  return typeof id === 'string' && (SEGMENTS as readonly string[]).includes(id)
}

interface SegmentContent {
  /** On the wheel: short. */
  name: Texts
  /** Under the result: what to do. */
  instruction: Texts
  /**
   * The kind of prompt it draws. Empty for the partner's choice and the couples challenge (which
   * draws a couples activity, src/content/coupleActivities).
   */
  kind: PromptKind | null
  /**
   * Whether the app can play it. The view-once photo is on, but only on the wheel of two verified
   * adults who both agreed to photos in that game, behind its own switch (add_view_once_photos.sql).
   * The couples challenge is on, but only on the wheel of two partners in Modo Casal who both
   * agreed to couples challenges and both said they're together (add_couples_mode.sql).
   */
  ready: boolean
}

export const SEGMENT_CONTENT: Record<Segment, SegmentContent> = {
  truth: {
    name: { 'pt-BR': 'Verdade', en: 'Truth', es: 'Verdad' },
    instruction: {
      'pt-BR': 'Responda com sinceridade, em voz alta.',
      en: 'Answer honestly, out loud.',
      es: 'Responde con sinceridad, en voz alta.',
    },
    kind: 'truth',
    ready: true,
  },
  dare: {
    name: { 'pt-BR': 'Desafio', en: 'Dare', es: 'Reto' },
    instruction: {
      'pt-BR': 'Faça agora, do seu jeito.',
      en: 'Do it now, your way.',
      es: 'Hazlo ahora, a tu manera.',
    },
    kind: 'dare',
    ready: true,
  },
  surprise: {
    name: { 'pt-BR': 'Surpresa', en: 'Surprise', es: 'Sorpresa' },
    instruction: {
      'pt-BR': 'Para os dois, ao mesmo tempo.',
      en: 'For both of you, at the same time.',
      es: 'Para los dos, al mismo tiempo.',
    },
    kind: 'surprise',
    ready: true,
  },
  special: {
    name: { 'pt-BR': 'Pergunta especial', en: 'Special question', es: 'Pregunta especial' },
    instruction: {
      'pt-BR': 'Os dois respondem. Quem girou começa.',
      en: 'You both answer. Whoever spun goes first.',
      es: 'Responden los dos. Empieza quien giró.',
    },
    kind: 'special',
    ready: true,
  },
  partner_choice: {
    name: { 'pt-BR': 'Escolha do parceiro', en: 'Partner’s pick', es: 'Elección de la pareja' },
    instruction: {
      'pt-BR': 'Quem não girou escolhe: verdade ou desafio.',
      en: 'The other player picks: truth or dare.',
      es: 'Quien no giró elige: verdad o reto.',
    },
    kind: null,
    ready: true,
  },
  view_once_photo: {
    name: {
      'pt-BR': 'Foto de visualização única',
      en: 'View-once photo',
      es: 'Foto de una sola vista',
    },
    instruction: {
      'pt-BR': 'Quem girou manda uma foto; a outra pessoa vê só uma vez.',
      en: 'Whoever spun sends a photo; the other person sees it once.',
      es: 'Quien giró manda una foto; la otra persona la ve una vez.',
    },
    kind: 'photo',
    ready: true,
  },
  couples_challenge: {
    name: { 'pt-BR': 'Desafio para casais', en: 'Couples’ challenge', es: 'Reto para parejas' },
    instruction: {
      'pt-BR': 'Para fazer juntos, no mesmo lugar. Qualquer um pode pular.',
      en: 'To do together, in person. Either of you can skip it.',
      es: 'Para hacer juntos, en persona. Cualquiera puede saltarlo.',
    },
    kind: null,
    ready: true,
  },
}
