import type { QuizQuestion } from '../types.ts'

/** Attraction and first impressions. */
export default [
  {
    id: 'attraction.first_notice',
    audience: 'general',
    insight: 'differences.not_a_problem',
    text: {
      'pt-BR': 'O que mais chama sua atenção em uma pessoa?',
      en: 'What catches your attention most in a person?',
      es: '¿Qué es lo que más te llama la atención de una persona?',
    },
    options: [
      { id: 'eyes', text: { 'pt-BR': 'O olhar', en: 'The way they look at you', es: 'La mirada' } },
      { id: 'smile', text: { 'pt-BR': 'O sorriso', en: 'Their smile', es: 'La sonrisa' } },
      {
        id: 'personality',
        text: { 'pt-BR': 'A personalidade', en: 'Their personality', es: 'La personalidad' },
      },
      {
        id: 'conversation',
        text: {
          'pt-BR': 'O jeito de conversar',
          en: 'The way they talk',
          es: 'Su forma de conversar',
        },
      },
    ],
  },
  {
    id: 'attraction.ideal_first_date',
    audience: 'general',
    text: {
      'pt-BR': 'Como seria o seu primeiro encontro ideal?',
      en: 'What would your ideal first date look like?',
      es: '¿Cómo sería tu primera cita ideal?',
    },
    options: [
      {
        id: 'coffee',
        text: { 'pt-BR': 'Um café sem pressa', en: 'A relaxed coffee', es: 'Un café sin prisa' },
      },
      {
        id: 'walk',
        text: {
          'pt-BR': 'Uma caminhada ao ar livre',
          en: 'A walk outdoors',
          es: 'Una caminata al aire libre',
        },
      },
      {
        id: 'dinner',
        text: {
          'pt-BR': 'Um jantar num lugar charmoso',
          en: 'Dinner somewhere charming',
          es: 'Una cena en un lugar con encanto',
        },
      },
      {
        id: 'show_or_exhibition',
        text: {
          'pt-BR': 'Um show ou uma exposição',
          en: 'A gig or an exhibition',
          es: 'Un concierto o una exposición',
        },
      },
    ],
  },
  {
    id: 'attraction.wins_you_over',
    audience: 'general',
    insight: 'communication.listen_to_understand',
    text: {
      'pt-BR': 'Num primeiro encontro, o que mais conquista você?',
      en: 'On a first date, what wins you over most?',
      es: 'En una primera cita, ¿qué es lo que más te conquista?',
    },
    options: [
      {
        id: 'being_heard',
        text: {
          'pt-BR': 'Sentir que a pessoa me escuta de verdade',
          en: 'Feeling truly listened to',
          es: 'Sentir que me escucha de verdad',
        },
      },
      {
        id: 'laughter',
        text: {
          'pt-BR': 'Muitas risadas na conversa',
          en: 'Lots of laughter as we talk',
          es: 'Muchas risas en la conversación',
        },
      },
      {
        id: 'kindness',
        text: {
          'pt-BR': 'Gentileza com todos, até com quem atende',
          en: 'Kindness to everyone, staff included',
          es: 'Amabilidad con todos, también con quien atiende',
        },
      },
    ],
  },
  {
    id: 'attraction.what_stays_in_memory',
    audience: 'general',
    text: {
      'pt-BR': 'Depois de um bom encontro, o que fica mais tempo na sua memória?',
      en: 'After a good date, what stays on your mind the longest?',
      es: 'Después de una buena cita, ¿qué se te queda más tiempo en la memoria?',
    },
    options: [
      {
        id: 'something_said',
        text: {
          'pt-BR': 'Algo que a pessoa disse',
          en: 'Something they said',
          es: 'Algo que dijo',
        },
      },
      {
        id: 'laugh',
        text: { 'pt-BR': 'O jeito de rir', en: 'The way they laughed', es: 'Su forma de reír' },
      },
      { id: 'scent', text: { 'pt-BR': 'O perfume', en: 'Their scent', es: 'Su perfume' } },
      {
        id: 'place_and_mood',
        text: {
          'pt-BR': 'O lugar e o clima do encontro',
          en: 'The place and the mood',
          es: 'El lugar y el ambiente',
        },
      },
    ],
  },
  {
    id: 'attraction.dating_profile',
    audience: 'general',
    text: {
      'pt-BR': 'Num app de encontros, o que faz você querer conhecer alguém?',
      en: 'On a dating app, what makes you want to meet someone?',
      es: 'En una app de citas, ¿qué hace que quieras conocer a alguien?',
    },
    options: [
      { id: 'photos', text: { 'pt-BR': 'As fotos', en: 'The photos', es: 'Las fotos' } },
      {
        id: 'profile_text',
        text: {
          'pt-BR': 'O que a pessoa escreveu no perfil',
          en: 'What they wrote on their profile',
          es: 'Lo que escribió en su perfil',
        },
      },
      {
        id: 'first_message',
        text: {
          'pt-BR': 'A primeira mensagem',
          en: 'The first message',
          es: 'El primer mensaje',
        },
      },
    ],
  },
  {
    id: 'attraction.first_move',
    audience: 'general',
    insight: 'expectations.pace',
    text: {
      'pt-BR': 'Você costuma dar o primeiro passo?',
      en: 'Do you tend to make the first move?',
      es: '¿Sueles dar el primer paso?',
    },
    options: [
      {
        id: 'usually_me',
        text: {
          'pt-BR': 'Quase sempre sou eu',
          en: 'Usually it’s me',
          es: 'Casi siempre soy yo',
        },
      },
      {
        id: 'depends',
        text: {
          'pt-BR': 'Depende do momento',
          en: 'It depends on the moment',
          es: 'Depende del momento',
        },
      },
      {
        id: 'wait_for_sign',
        text: {
          'pt-BR': 'Prefiro esperar um sinal',
          en: 'I’d rather wait for a sign',
          es: 'Prefiero esperar una señal',
        },
      },
    ],
  },
  {
    id: 'attraction.detail_noticed',
    audience: 'general',
    text: {
      'pt-BR': 'Além do rosto, em que detalhe você repara primeiro?',
      en: 'Beyond someone’s face, which detail do you notice first?',
      es: 'Además de la cara, ¿en qué detalle te fijas primero?',
    },
    options: [
      {
        id: 'style',
        text: {
          'pt-BR': 'O jeito de se vestir',
          en: 'The way they dress',
          es: 'Su forma de vestir',
        },
      },
      { id: 'hair', text: { 'pt-BR': 'O cabelo', en: 'Their hair', es: 'El cabello' } },
      { id: 'hands', text: { 'pt-BR': 'As mãos', en: 'Their hands', es: 'Las manos' } },
      {
        id: 'posture',
        text: {
          'pt-BR': 'A postura e o jeito de andar',
          en: 'Their posture and the way they walk',
          es: 'La postura y la forma de caminar',
        },
      },
    ],
  },
  {
    id: 'attraction.chemistry',
    audience: 'general',
    insight: 'emotional_connection.curiosity',
    text: {
      'pt-BR': 'Para você, a química entre duas pessoas…',
      en: 'For you, chemistry between two people…',
      es: 'Para ti, la química entre dos personas…',
    },
    options: [
      {
        id: 'instant',
        text: {
          'pt-BR': 'Acontece logo de cara',
          en: 'Happens right away',
          es: 'Surge desde el primer momento',
        },
      },
      {
        id: 'grows',
        text: {
          'pt-BR': 'Cresce com o tempo',
          en: 'Grows over time',
          es: 'Crece con el tiempo',
        },
      },
      {
        id: 'good_conversation',
        text: {
          'pt-BR': 'Nasce de boas conversas',
          en: 'Comes from good conversations',
          es: 'Nace de buenas conversaciones',
        },
      },
    ],
  },
  {
    id: 'attraction.first_date_butterflies',
    audience: 'general',
    insight: 'emotional_connection.vulnerability',
    text: {
      'pt-BR': 'Quando bate o frio na barriga num primeiro encontro, o que você faz?',
      en: 'When first-date butterflies kick in, what do you do?',
      es: 'Cuando sientes nervios en una primera cita, ¿qué haces?',
    },
    options: [
      {
        id: 'talk_more',
        text: {
          'pt-BR': 'Falo mais do que o normal',
          en: 'I talk more than usual',
          es: 'Hablo más de lo normal',
        },
      },
      {
        id: 'go_quiet',
        text: {
          'pt-BR': 'Fico mais na minha',
          en: 'I go a bit quiet',
          es: 'Hablo menos y observo',
        },
      },
      {
        id: 'joke',
        text: {
          'pt-BR': 'Faço piada para relaxar',
          en: 'I crack jokes to relax',
          es: 'Hago bromas para relajarme',
        },
      },
      {
        id: 'ask_questions',
        text: {
          'pt-BR': 'Faço muitas perguntas',
          en: 'I ask lots of questions',
          es: 'Hago muchas preguntas',
        },
      },
    ],
  },
  {
    id: 'attraction.lose_interest',
    audience: 'general',
    text: {
      'pt-BR': 'Num encontro, o que faz você perder o interesse rapidinho?',
      en: 'On a date, what makes you lose interest fast?',
      es: 'En una cita, ¿qué hace que pierdas el interés rápido?',
    },
    options: [
      {
        id: 'phone',
        text: {
          'pt-BR': 'Ficar no celular o tempo todo',
          en: 'Being on the phone the whole time',
          es: 'Que esté con el celular todo el tiempo',
        },
      },
      {
        id: 'rudeness',
        text: {
          'pt-BR': 'Falta de educação com os outros',
          en: 'Rudeness to other people',
          es: 'Que trate mal a los demás',
        },
      },
      {
        id: 'self_centred',
        text: {
          'pt-BR': 'Só falar da própria vida',
          en: 'Only talking about themselves',
          es: 'Que solo hable de su vida',
        },
      },
    ],
  },
] satisfies QuizQuestion[]
