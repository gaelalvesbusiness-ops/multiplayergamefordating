import type { InsightTopic, QuizCategory, Texts } from './types.ts'

interface CategoryContent {
  name: Texts
  description: Texts
  /** The topics of the insights shown when a quiz of this category is complete. */
  topics: InsightTopic[]
}

/** Each category's name and description, in the order they're offered. */
export const CATEGORY_CONTENT: Record<QuizCategory, CategoryContent> = {
  attraction: {
    name: {
      'pt-BR': 'Atração e primeiras impressões',
      en: 'Attraction and first impressions',
      es: 'Atracción y primeras impresiones',
    },
    description: {
      'pt-BR': 'O que chama sua atenção, o que conquista e o que fica na memória.',
      en: 'What catches your eye, what wins you over and what stays with you.',
      es: 'Lo que te llama la atención, lo que te conquista y lo que se queda contigo.',
    },
    topics: ['differences', 'emotional_connection'],
  },
  preferences: {
    name: {
      'pt-BR': 'Preferências pessoais',
      en: 'Personal preferences',
      es: 'Preferencias personales',
    },
    description: {
      'pt-BR': 'Gostos, manias e jeitos de aproveitar a vida.',
      en: 'Tastes, habits and ways of enjoying life.',
      es: 'Gustos, manías y formas de disfrutar la vida.',
    },
    topics: ['differences', 'respect'],
  },
  expectations: {
    name: {
      'pt-BR': 'Expectativas no relacionamento',
      en: 'Relationship expectations',
      es: 'Expectativas en la relación',
    },
    description: {
      'pt-BR': 'O que cada um espera de uma relação, dito com calma.',
      en: 'What each of you hopes for in a relationship, said calmly.',
      es: 'Lo que cada uno espera de una relación, dicho con calma.',
    },
    topics: ['expectations', 'communication'],
  },
  romance: {
    name: {
      'pt-BR': 'Romance e carinho',
      en: 'Romance and affection',
      es: 'Romance y cariño',
    },
    description: {
      'pt-BR': 'Gestos, encontros e pequenas atenções.',
      en: 'Gestures, dates and small attentions.',
      es: 'Gestos, citas y pequeños detalles.',
    },
    topics: ['maintaining_connection', 'emotional_connection'],
  },
  communication: {
    name: {
      'pt-BR': 'Comunicação',
      en: 'Communication',
      es: 'Comunicación',
    },
    description: {
      'pt-BR': 'Como vocês conversam, discordam e se entendem.',
      en: 'How you talk, disagree and understand each other.',
      es: 'Cómo conversan, discrepan y se entienden.',
    },
    topics: ['communication', 'respect'],
  },
  trust: {
    name: {
      'pt-BR': 'Confiança e conexão emocional',
      en: 'Trust and emotional connection',
      es: 'Confianza y conexión emocional',
    },
    description: {
      'pt-BR': 'O que traz segurança, escuta e proximidade.',
      en: 'What makes you feel safe, heard and close.',
      es: 'Lo que da seguridad, escucha y cercanía.',
    },
    topics: ['trust', 'emotional_connection'],
  },
  curiosities: {
    name: {
      'pt-BR': 'Curiosidades e surpresas',
      en: 'Curiosities and surprises',
      es: 'Curiosidades y sorpresas',
    },
    description: {
      'pt-BR': 'Detalhes inesperados e um pouco de imaginação.',
      en: 'Unexpected details and a little imagination.',
      es: 'Detalles inesperados y un poco de imaginación.',
    },
    topics: ['maintaining_connection', 'emotional_connection'],
  },
  intimacy: {
    name: {
      'pt-BR': 'Intimidade e limites pessoais',
      en: 'Intimacy and personal boundaries',
      es: 'Intimidad y límites personales',
    },
    description: {
      'pt-BR': 'Proximidade, conforto e respeito, sem nada explícito.',
      en: 'Closeness, comfort and respect, with nothing explicit.',
      es: 'Cercanía, comodidad y respeto, sin nada explícito.',
    },
    topics: ['consent', 'boundaries'],
  },
  shared: {
    name: {
      'pt-BR': 'Vida a dois e experiências',
      en: 'Couples and shared experiences',
      es: 'Vida en pareja y experiencias',
    },
    description: {
      'pt-BR': 'Rotinas, aventuras e o que vocês vivem juntos.',
      en: 'Routines, adventures and what you share.',
      es: 'Rutinas, aventuras y lo que viven juntos.',
    },
    topics: ['maintaining_connection', 'differences'],
  },
  future: {
    name: {
      'pt-BR': 'Compatibilidade e futuro',
      en: 'Compatibility and the future',
      es: 'Compatibilidad y futuro',
    },
    description: {
      'pt-BR': 'Planos, sonhos e o ritmo de cada um.',
      en: 'Plans, dreams and each person’s pace.',
      es: 'Planes, sueños y el ritmo de cada uno.',
    },
    topics: ['expectations', 'communication'],
  },
}

/** A quiz that mixes every category's general questions. */
export const MIXED_CONTENT = {
  name: {
    'pt-BR': 'Surpresa: um pouco de tudo',
    en: 'Surprise: a bit of everything',
    es: 'Sorpresa: un poco de todo',
  } satisfies Texts,
  description: {
    'pt-BR': 'Perguntas sorteadas de todas as categorias, menos a de intimidade.',
    en: 'Questions drawn from every category except intimacy.',
    es: 'Preguntas sorteadas de todas las categorías, menos la de intimidad.',
  } satisfies Texts,
  topics: [
    'communication',
    'differences',
    'maintaining_connection',
    'emotional_connection',
  ] satisfies InsightTopic[],
}

/** A category's name and description, or the mix's when it's empty. */
export function categoryContent(category: QuizCategory | null): CategoryContent {
  return category ? CATEGORY_CONTENT[category] : MIXED_CONTENT
}
