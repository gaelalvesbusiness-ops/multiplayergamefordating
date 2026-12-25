import type {
  ActivityDifficulty,
  ActivityFocus,
  ActivityLevel,
  ActivityNeed,
  Texts,
} from './types.ts'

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

/**
 * What each need means, in the catalogue. Every activity also needs the two partners together, in
 * the same place, and a restricted pack's need both to be verified adults: TOGETHER and
 * VERIFIED_ADULTS say so.
 */
export const NEED_CONTENT: Record<ActivityNeed, { name: Texts }> = {
  privacy: {
    name: {
      'pt-BR': 'Um lugar reservado, só os dois',
      en: 'A private place, just the two of you',
      es: 'Un lugar reservado, solo ustedes dos',
    },
  },
  space: {
    name: {
      'pt-BR': 'Espaço para ficar de pé e se mover',
      en: 'Room to stand and move',
      es: 'Espacio para estar de pie y moverse',
    },
  },
  music: {
    name: { 'pt-BR': 'Uma música para tocar', en: 'A song to play', es: 'Una canción para poner' },
  },
  paper: { name: { 'pt-BR': 'Papel e caneta', en: 'Pen and paper', es: 'Papel y bolígrafo' } },
  cushions: {
    name: {
      'pt-BR': 'Um sofá, almofadas ou uma manta',
      en: 'A sofa, cushions or a blanket',
      es: 'Un sofá, cojines o una manta',
    },
  },
  candle: {
    name: {
      'pt-BR': 'Uma vela ou luz suave',
      en: 'A candle or soft light',
      es: 'Una vela o luz suave',
    },
  },
  drinks: { name: { 'pt-BR': 'Algo para beber', en: 'Something to drink', es: 'Algo de tomar' } },
  lotion: {
    name: {
      'pt-BR': 'Um creme, se quiserem',
      en: 'A lotion, if you like',
      es: 'Una crema, si quieren',
    },
  },
  scarf: { name: { 'pt-BR': 'Um lenço macio', en: 'A soft scarf', es: 'Un pañuelo suave' } },
  bath: {
    name: {
      'pt-BR': 'Banheira ou chuveiro, e uma toalha',
      en: 'A bath or shower, and a towel',
      es: 'Bañera o ducha, y una toalla',
    },
  },
  comb: {
    name: { 'pt-BR': 'Um pente ou uma escova', en: 'A comb or brush', es: 'Un peine o un cepillo' },
  },
  scents: {
    name: {
      'pt-BR': 'Aromas da cozinha: café, canela, uma fruta',
      en: 'Kitchen scents: coffee, cinnamon, a fruit',
      es: 'Aromas de la cocina: café, canela, una fruta',
    },
  },
  sky: {
    name: {
      'pt-BR': 'Uma janela ou um lugar com vista do céu',
      en: 'A window or somewhere you can see the sky',
      es: 'Una ventana o un lugar con vista al cielo',
    },
  },
  small_things: {
    name: {
      'pt-BR': 'Flores, fitas ou papel colorido',
      en: 'Flowers, ribbon or coloured paper',
      es: 'Flores, cintas o papel de colores',
    },
  },
  photo: {
    name: {
      'pt-BR': 'Uma foto dos dois',
      en: 'A photo of the two of you',
      es: 'Una foto de los dos',
    },
  },
  planning: {
    name: {
      'pt-BR': 'Combinar algo para os próximos dias',
      en: 'Something to plan for the days ahead',
      es: 'Algo que acordar para los próximos días',
    },
  },
}

/** What every activity needs. */
export const TOGETHER: Texts = {
  'pt-BR': 'Os dois juntos, no mesmo lugar',
  en: 'The two of you, together in the same place',
  es: 'Los dos juntos, en el mismo lugar',
}

/** What a restricted pack's activities need too. */
export const VERIFIED_ADULTS: Texts = {
  'pt-BR': 'Os dois verificados como adultos na área 18+',
  en: 'Both verified as adults in the 18+ area',
  es: 'Los dos verificados como adultos en el área 18+',
}
