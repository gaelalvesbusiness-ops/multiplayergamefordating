import type { QuizQuestion } from '../types.ts'

/** Personal preferences. */
export default [
  {
    id: 'preferences.best_time_of_day',
    audience: 'general',
    insight: 'differences.complement',
    text: {
      'pt-BR': 'Em que parte do dia você tem mais energia?',
      en: 'What time of day do you have the most energy?',
      es: '¿En qué momento del día tienes más energía?',
    },
    options: [
      {
        id: 'morning',
        text: {
          'pt-BR': 'De manhã, bem cedinho',
          en: 'In the morning, bright and early',
          es: 'Por la mañana, bien temprano',
        },
      },
      {
        id: 'afternoon',
        text: {
          'pt-BR': 'À tarde, sem dúvida',
          en: 'In the afternoon, no question',
          es: 'Por la tarde, sin duda',
        },
      },
      {
        id: 'night',
        text: {
          'pt-BR': 'À noite, quando eu ganho vida',
          en: 'At night, when I come alive',
          es: 'De noche, cuando cobro vida',
        },
      },
    ],
  },
  {
    id: 'preferences.tidiness',
    audience: 'general',
    insight: 'differences.not_a_problem',
    text: {
      'pt-BR': 'Como você lida com a arrumação das suas coisas?',
      en: 'How do you get on with keeping your things tidy?',
      es: '¿Cómo te llevas con el orden de tus cosas?',
    },
    options: [
      {
        id: 'always_tidy',
        text: {
          'pt-BR': 'Tudo no lugar, sempre',
          en: 'Everything in its place, always',
          es: 'Todo en su lugar, siempre',
        },
      },
      {
        id: 'organised_chaos',
        text: {
          'pt-BR': 'Uma bagunça organizada',
          en: 'Organised chaos',
          es: 'Un desorden organizado',
        },
      },
      {
        id: 'tidy_when_needed',
        text: {
          'pt-BR': 'Arrumo quando precisa',
          en: 'I tidy up when it’s needed',
          es: 'Ordeno cuando hace falta',
        },
      },
    ],
  },
  {
    id: 'preferences.dinner_tonight',
    audience: 'general',
    text: {
      'pt-BR': 'Se pudesse escolher o jantar de hoje, o que seria?',
      en: 'If you could pick tonight’s dinner, what would it be?',
      es: 'Si pudieras elegir la cena de hoy, ¿qué sería?',
    },
    options: [
      { id: 'pizza', text: { 'pt-BR': 'Pizza', en: 'Pizza', es: 'Pizza' } },
      {
        id: 'japanese_food',
        text: { 'pt-BR': 'Comida japonesa', en: 'Japanese food', es: 'Comida japonesa' },
      },
      {
        id: 'home_cooking',
        text: { 'pt-BR': 'Comida caseira', en: 'A home-cooked meal', es: 'Comida casera' },
      },
      {
        id: 'street_food',
        text: {
          'pt-BR': 'Comida de rua caprichada',
          en: 'Really good street food',
          es: 'Buena comida callejera',
        },
      },
    ],
  },
  {
    id: 'preferences.music_for_the_day',
    audience: 'general',
    text: {
      'pt-BR': 'Que tipo de música não pode faltar no seu dia?',
      en: 'What kind of music can’t be missing from your day?',
      es: '¿Qué tipo de música no puede faltar en tu día?',
    },
    options: [
      {
        id: 'pop',
        text: {
          'pt-BR': 'Pop e os hits do momento',
          en: 'Pop and the latest hits',
          es: 'Pop y los éxitos del momento',
        },
      },
      {
        id: 'rock',
        text: {
          'pt-BR': 'Rock, de qualquer época',
          en: 'Rock from any era',
          es: 'Rock de cualquier época',
        },
      },
      {
        id: 'dance',
        text: {
          'pt-BR': 'Algo para dançar',
          en: 'Something to dance to',
          es: 'Algo para bailar',
        },
      },
      {
        id: 'mellow',
        text: {
          'pt-BR': 'Algo calmo, como lo-fi ou jazz',
          en: 'Something mellow, like lo-fi or jazz',
          es: 'Algo tranquilo, como lo-fi o jazz',
        },
      },
    ],
  },
  {
    id: 'preferences.winding_down',
    audience: 'general',
    insight: 'differences.compromise',
    text: {
      'pt-BR': 'Para relaxar antes de dormir, o que você escolhe?',
      en: 'To unwind before going to sleep, what do you reach for?',
      es: 'Para relajarte antes de dormir, ¿qué eliges?',
    },
    options: [
      {
        id: 'book',
        text: {
          'pt-BR': 'Um livro',
          en: 'A book',
          es: 'Un libro',
        },
      },
      {
        id: 'series',
        text: {
          'pt-BR': 'Uma série ou um vídeo',
          en: 'A series or a video',
          es: 'Una serie o un video',
        },
      },
      {
        id: 'music_or_podcast',
        text: {
          'pt-BR': 'Música ou podcast',
          en: 'Music or a podcast',
          es: 'Música o un pódcast',
        },
      },
      {
        id: 'chat',
        text: {
          'pt-BR': 'Uma boa conversa',
          en: 'A good chat',
          es: 'Una buena conversación',
        },
      },
    ],
  },
  {
    id: 'preferences.recharge',
    audience: 'general',
    insight: 'respect.individual_space',
    text: {
      'pt-BR': 'Depois de uma semana puxada, como você recarrega as energias?',
      en: 'After a hard week, how do you recharge?',
      es: 'Después de una semana pesada, ¿cómo recargas energías?',
    },
    options: [
      {
        id: 'time_alone',
        text: {
          'pt-BR': 'Com um tempo só para mim',
          en: 'With some time to myself',
          es: 'Con un rato para mí',
        },
      },
      {
        id: 'loved_ones',
        text: {
          'pt-BR': 'Saindo com gente querida',
          en: 'Going out with people I love',
          es: 'Saliendo con gente querida',
        },
      },
      {
        id: 'exercise',
        text: {
          'pt-BR': 'Fazendo exercício',
          en: 'Getting some exercise',
          es: 'Haciendo ejercicio',
        },
      },
      {
        id: 'series',
        text: {
          'pt-BR': 'Maratonando uma série',
          en: 'Bingeing a series',
          es: 'Maratoneando una serie',
        },
      },
    ],
  },
  {
    id: 'preferences.favourite_weather',
    audience: 'general',
    text: {
      'pt-BR': 'Qual clima combina mais com você?',
      en: 'Which weather suits you best?',
      es: '¿Qué clima va más contigo?',
    },
    options: [
      {
        id: 'sun_and_heat',
        text: { 'pt-BR': 'Sol e calor', en: 'Sunshine and heat', es: 'Sol y calor' },
      },
      {
        id: 'cool_weather',
        text: {
          'pt-BR': 'Um friozinho e um bom casaco',
          en: 'A chill in the air and a cosy jumper',
          es: 'Fresquito y un buen abrigo',
        },
      },
      {
        id: 'rainy_day',
        text: {
          'pt-BR': 'Chuva lá fora e eu aqui dentro',
          en: 'Rain outside while I’m indoors',
          es: 'Lluvia afuera y yo en casa',
        },
      },
    ],
  },
  {
    id: 'preferences.night_in_watch',
    audience: 'general',
    text: {
      'pt-BR': 'Numa noite em casa, o que você prefere assistir?',
      en: 'On a night in, what would you rather watch?',
      es: 'En una noche en casa, ¿qué prefieres ver?',
    },
    options: [
      { id: 'comedy', text: { 'pt-BR': 'Uma comédia', en: 'A comedy', es: 'Una comedia' } },
      {
        id: 'thriller',
        text: {
          'pt-BR': 'Suspense ou terror',
          en: 'A thriller or a horror film',
          es: 'Suspenso o terror',
        },
      },
      {
        id: 'documentary',
        text: { 'pt-BR': 'Um documentário', en: 'A documentary', es: 'Un documental' },
      },
      {
        id: 'romantic_film',
        text: {
          'pt-BR': 'Um filme romântico',
          en: 'A romantic film',
          es: 'Una película romántica',
        },
      },
    ],
  },
  {
    id: 'preferences.party_spot',
    audience: 'general',
    text: {
      'pt-BR': 'Numa festa, onde é mais fácil encontrar você?',
      en: 'At a party, where are you most likely to be found?',
      es: 'En una fiesta, ¿dónde es más fácil encontrarte?',
    },
    options: [
      {
        id: 'dance_floor',
        text: {
          'pt-BR': 'Na pista de dança',
          en: 'On the dance floor',
          es: 'En la pista de baile',
        },
      },
      {
        id: 'kitchen_chat',
        text: {
          'pt-BR': 'Na cozinha, conversando',
          en: 'In the kitchen, chatting',
          es: 'En la cocina, conversando',
        },
      },
      {
        id: 'quiet_corner',
        text: {
          'pt-BR': 'Num cantinho com poucas pessoas',
          en: 'In a corner with a few people',
          es: 'En un rincón con poca gente',
        },
      },
      {
        id: 'mingling',
        text: {
          'pt-BR': 'Circulando e conhecendo gente',
          en: 'Mingling and meeting people',
          es: 'Circulando y conociendo gente',
        },
      },
    ],
  },
  {
    id: 'preferences.new_skill',
    audience: 'general',
    insight: 'maintaining_connection.novelty',
    text: {
      'pt-BR': 'Que coisa nova você adoraria aprender agora?',
      en: 'What new skill would you love to learn right now?',
      es: '¿Qué cosa nueva te encantaría aprender ahora?',
    },
    options: [
      {
        id: 'language',
        text: { 'pt-BR': 'Um idioma novo', en: 'A new language', es: 'Un idioma nuevo' },
      },
      {
        id: 'instrument',
        text: {
          'pt-BR': 'Um instrumento musical',
          en: 'A musical instrument',
          es: 'Un instrumento musical',
        },
      },
      {
        id: 'cooking',
        text: {
          'pt-BR': 'Pratos de outras culturas',
          en: 'Dishes from other cultures',
          es: 'Platos de otras culturas',
        },
      },
    ],
  },
] satisfies QuizQuestion[]
