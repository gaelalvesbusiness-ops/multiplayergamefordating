import type { Level, Texts } from './types.ts'

interface LevelContent {
  name: Texts
  description: Texts
}

/** Each level's name and what it holds, lightest first. */
export const LEVEL_CONTENT: Record<Level, LevelContent> = {
  1: {
    name: { 'pt-BR': 'Leve', en: 'Light', es: 'Ligero' },
    description: {
      'pt-BR': 'Para quebrar o gelo: perguntas e desafios tranquilos.',
      en: 'To break the ice: easy questions and dares.',
      es: 'Para romper el hielo: preguntas y retos tranquilos.',
    },
  },
  2: {
    name: { 'pt-BR': 'Divertido', en: 'Fun', es: 'Divertido' },
    description: {
      'pt-BR': 'Bobagens, risadas e alguns micos.',
      en: 'Silly, playful and a little embarrassing.',
      es: 'Tonterías, risas y algún que otro bochorno.',
    },
  },
  3: {
    name: { 'pt-BR': 'Provocante', en: 'Flirty', es: 'Provocador' },
    description: {
      'pt-BR': 'Flerte, charme e provocação, sem nada explícito.',
      en: 'Flirting, charm and teasing, nothing explicit.',
      es: 'Coqueteo, encanto y provocación, sin nada explícito.',
    },
  },
  4: {
    name: { 'pt-BR': 'Íntimo', en: 'Intimate', es: 'Íntimo' },
    description: {
      'pt-BR': 'Proximidade, carinho e desejo, com delicadeza.',
      en: 'Closeness, tenderness and desire, tastefully.',
      es: 'Cercanía, ternura y deseo, con delicadeza.',
    },
  },
}
