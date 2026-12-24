import type { ActivityDifficulty, ActivityFocus, ActivityLevel, Texts } from './types.ts'

interface LevelContent {
  name: Texts
  description: Texts
}

/** Each level's name and what it holds, gentlest first. */
export const ACTIVITY_LEVEL_CONTENT: Record<ActivityLevel, LevelContent> = {
  1: {
    name: { 'pt-BR': 'Suave', en: 'Gentle', es: 'Suave' },
    description: {
      'pt-BR': 'Conversas, risadas e pequenos gestos.',
      en: 'Talking, laughing and small gestures.',
      es: 'Conversaciones, risas y pequeños gestos.',
    },
  },
  2: {
    name: { 'pt-BR': 'Próximo', en: 'Close', es: 'Cercano' },
    description: {
      'pt-BR': 'Carinho e toques delicados, como um abraço, uma dança ou uma massagem nas mãos.',
      en: 'Affection and gentle touch, such as a hug, a dance or a hand massage.',
      es: 'Cariño y contacto suave, como un abrazo, un baile o un masaje de manos.',
    },
  },
  3: {
    name: { 'pt-BR': 'Íntimo', en: 'Intimate', es: 'Íntimo' },
    description: {
      'pt-BR': 'Proximidade sensual, sem nada explícito. Só para adultos verificados.',
      en: 'Sensual closeness, nothing explicit. For verified adults only.',
      es: 'Cercanía sensual, sin nada explícito. Solo para adultos verificados.',
    },
  },
}

/** Each difficulty's name and what it means, easiest first. */
export const DIFFICULTY_CONTENT: Record<ActivityDifficulty, LevelContent> = {
  1: {
    name: { 'pt-BR': 'Fácil', en: 'Easy', es: 'Fácil' },
    description: {
      'pt-BR': 'Poucos minutos, sem preparar nada.',
      en: 'A few minutes, nothing to prepare.',
      es: 'Unos minutos, sin preparar nada.',
    },
  },
  2: {
    name: { 'pt-BR': 'Médio', en: 'Moderate', es: 'Medio' },
    description: {
      'pt-BR': 'Um pouco mais de tempo, de preparo ou de abertura.',
      en: 'A little more time, preparation or openness.',
      es: 'Un poco más de tiempo, preparación o apertura.',
    },
  },
  3: {
    name: { 'pt-BR': 'Desafiador', en: 'Challenging', es: 'Desafiante' },
    description: {
      'pt-BR': 'Pede mais tempo ou coragem, ou algo combinado para os próximos dias.',
      en: 'Takes more time or courage, or something planned for the days ahead.',
      es: 'Pide más tiempo o valor, o algo acordado para los próximos días.',
    },
  },
}

/** Each focus's name, in the order they're offered. */
export const FOCUS_CONTENT: Record<ActivityFocus, { name: Texts }> = {
  connection: { name: { 'pt-BR': 'Conexão', en: 'Connection', es: 'Conexión' } },
  affection: { name: { 'pt-BR': 'Carinho', en: 'Affection', es: 'Cariño' } },
  communication: { name: { 'pt-BR': 'Conversa', en: 'Communication', es: 'Comunicación' } },
  trust: { name: { 'pt-BR': 'Confiança', en: 'Trust', es: 'Confianza' } },
  comfort: { name: { 'pt-BR': 'Conforto', en: 'Comfort', es: 'Bienestar' } },
  romance: { name: { 'pt-BR': 'Romance', en: 'Romance', es: 'Romance' } },
}
