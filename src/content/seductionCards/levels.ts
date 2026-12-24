import type { Category, Level, Texts } from './types.ts'

interface LevelContent {
  name: Texts
  description: Texts
}

/** Each level's name and what it holds, lightest first. A level is also its points. */
export const LEVEL_CONTENT: Record<Level, LevelContent> = {
  1: {
    name: { 'pt-BR': 'Leve', en: 'Light', es: 'Ligero' },
    description: {
      'pt-BR': 'Romance e conversa para se conhecerem melhor.',
      en: 'Romance and conversation, to get to know each other.',
      es: 'Romance y conversación para conocerse mejor.',
    },
  },
  2: {
    name: { 'pt-BR': 'Flertante', en: 'Flirty', es: 'Coqueto' },
    description: {
      'pt-BR': 'Flerte, charme e elogios no ponto certo.',
      en: 'Flirting, charm and well-timed compliments.',
      es: 'Coqueteo, encanto y cumplidos en su punto.',
    },
  },
  3: {
    name: { 'pt-BR': 'Provocante', en: 'Provocative', es: 'Provocador' },
    description: {
      'pt-BR': 'Provocação e desejo, com elegância e sem nada explícito.',
      en: 'Teasing and desire, with elegance and nothing explicit.',
      es: 'Provocación y deseo, con elegancia y sin nada explícito.',
    },
  },
}

/** Each category's name, on the card. */
export const CATEGORY_CONTENT: Record<Category, { name: Texts }> = {
  romance: { name: { 'pt-BR': 'Romance', en: 'Romance', es: 'Romance' } },
  flirt: { name: { 'pt-BR': 'Flerte', en: 'Flirting', es: 'Coqueteo' } },
  provocative: { name: { 'pt-BR': 'Provocação', en: 'Teasing', es: 'Provocación' } },
  couples: { name: { 'pt-BR': 'Casal', en: 'Couple', es: 'Pareja' } },
}
