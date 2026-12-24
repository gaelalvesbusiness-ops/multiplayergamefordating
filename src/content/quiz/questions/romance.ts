import type { QuizQuestion } from '../types.ts'

/** Romance and affection. */
export default [
  {
    id: 'romance.thoughtful_detail',
    audience: 'general',
    insight: 'emotional_connection.bids_for_attention',
    text: {
      'pt-BR': 'Qual detalhe mostra que alguém andou pensando em você?',
      en: 'Which little detail shows you someone has been thinking of you?',
      es: '¿Qué detalle te muestra que alguien estuvo pensando en ti?',
    },
    options: [
      {
        id: 'unexpected_note',
        text: {
          'pt-BR': 'Um bilhete inesperado',
          en: 'An unexpected note',
          es: 'Una nota inesperada',
        },
      },
      {
        id: 'remembered_detail',
        text: {
          'pt-BR': 'Lembrar de algo que eu contei',
          en: 'Remembering something I told them',
          es: 'Recordar algo que le conté',
        },
      },
      {
        id: 'sent_reminder',
        text: {
          'pt-BR': 'Mandar algo que lembrou de mim',
          en: 'Sending something that reminded them of me',
          es: 'Enviarme algo que le hizo pensar en mí',
        },
      },
      {
        id: 'favourite_treat',
        text: {
          'pt-BR': 'Trazer meu doce favorito',
          en: 'Bringing my favourite treat',
          es: 'Traerme mi dulce favorito',
        },
      },
    ],
  },
  {
    id: 'romance.everyday_affection',
    audience: 'general',
    insight: 'differences.ways_of_showing_affection',
    text: {
      'pt-BR': 'No dia a dia, que tipo de carinho mais toca você?',
      en: 'Day to day, which kind of affection means the most to you?',
      es: 'En el día a día, ¿qué tipo de cariño te llega más?',
    },
    options: [
      {
        id: 'hugs',
        text: {
          'pt-BR': 'Abraços e cafuné',
          en: 'Hugs and gentle touches',
          es: 'Abrazos y mimos',
        },
      },
      {
        id: 'loving_words',
        text: {
          'pt-BR': 'Palavras carinhosas',
          en: 'Loving words',
          es: 'Palabras cariñosas',
        },
      },
      {
        id: 'helping_hand',
        text: {
          'pt-BR': 'Ajuda com as tarefas',
          en: 'A hand with the chores',
          es: 'Ayuda con las tareas',
        },
      },
      {
        id: 'undivided_attention',
        text: {
          'pt-BR': 'Atenção, sem celular por perto',
          en: 'Attention, with no phone around',
          es: 'Atención, sin el celular cerca',
        },
      },
    ],
  },
  {
    id: 'romance.lasting_compliment',
    audience: 'general',
    insight: 'maintaining_connection.gratitude',
    text: {
      'pt-BR': 'Que tipo de elogio fica mais tempo na sua cabeça?',
      en: 'Which kind of compliment stays with you longest?',
      es: '¿Qué tipo de halago se te queda más tiempo en la cabeza?',
    },
    options: [
      {
        id: 'looks',
        text: {
          'pt-BR': 'Sobre a minha aparência',
          en: 'About how I look',
          es: 'Sobre mi apariencia',
        },
      },
      {
        id: 'way_of_thinking',
        text: {
          'pt-BR': 'Sobre o meu jeito de pensar',
          en: 'About the way I think',
          es: 'Sobre mi forma de pensar',
        },
      },
      {
        id: 'effort',
        text: {
          'pt-BR': 'Sobre algo em que me esforcei',
          en: 'About something I worked hard on',
          es: 'Sobre algo en lo que me esforcé',
        },
      },
    ],
  },
  {
    id: 'romance.romantic_outing',
    audience: 'general',
    insight: 'maintaining_connection.quality_time',
    text: {
      'pt-BR': 'Qual programa romântico combina mais com você?',
      en: 'Which romantic outing suits you best?',
      es: '¿Qué plan romántico va más contigo?',
    },
    options: [
      {
        id: 'candlelit_dinner',
        text: {
          'pt-BR': 'Jantar à luz de velas',
          en: 'A candlelit dinner',
          es: 'Una cena a la luz de las velas',
        },
      },
      {
        id: 'stargazing',
        text: {
          'pt-BR': 'Ver as estrelas num lugar afastado',
          en: 'Stargazing somewhere far from the city',
          es: 'Mirar las estrellas en un lugar apartado',
        },
      },
      {
        id: 'sunset_picnic',
        text: {
          'pt-BR': 'Piquenique ao pôr do sol',
          en: 'A picnic at sunset',
          es: 'Un pícnic al atardecer',
        },
      },
      {
        id: 'dancing',
        text: { 'pt-BR': 'Sair para dançar', en: 'Going out dancing', es: 'Salir a bailar' },
      },
    ],
  },
  {
    id: 'romance.moving_gift',
    audience: 'general',
    text: {
      'pt-BR': 'Que tipo de presente mais emociona você?',
      en: 'What kind of gift moves you most?',
      es: '¿Qué tipo de regalo te emociona más?',
    },
    options: [
      {
        id: 'handmade',
        text: { 'pt-BR': 'Algo feito à mão', en: 'Something handmade', es: 'Algo hecho a mano' },
      },
      {
        id: 'shared_experience',
        text: {
          'pt-BR': 'Uma experiência para viver a dois',
          en: 'An experience to share',
          es: 'Una experiencia para vivir en pareja',
        },
      },
      {
        id: 'long_wanted',
        text: {
          'pt-BR': 'Algo que eu queria fazia tempo',
          en: 'Something I’d wanted for ages',
          es: 'Algo que quería desde hace tiempo',
        },
      },
    ],
  },
  {
    id: 'romance.public_affection',
    audience: 'general',
    insight: 'respect.no_pressure',
    text: {
      'pt-BR': 'Para você, carinho em público é…',
      en: 'For you, affection in public is…',
      es: 'Para ti, el cariño en público es…',
    },
    options: [
      {
        id: 'natural',
        text: {
          'pt-BR': 'Natural, gosto bastante',
          en: 'Natural, I quite like it',
          es: 'Natural, me gusta bastante',
        },
      },
      {
        id: 'discreet',
        text: {
          'pt-BR': 'Bom, mas discreto',
          en: 'Nice, but low-key',
          es: 'Lindo, pero discreto',
        },
      },
      {
        id: 'in_private',
        text: {
          'pt-BR': 'Algo que prefiro em particular',
          en: 'Something I prefer in private',
          es: 'Algo que prefiero en privado',
        },
      },
    ],
  },
  {
    id: 'romance.declaration_of_love',
    audience: 'general',
    text: {
      'pt-BR': 'Como você prefere receber uma declaração de amor?',
      en: 'How would you rather receive a declaration of love?',
      es: '¿Cómo prefieres recibir una declaración de amor?',
    },
    options: [
      {
        id: 'face_to_face',
        text: { 'pt-BR': 'Olho no olho', en: 'Face to face', es: 'Cara a cara' },
      },
      {
        id: 'handwritten_letter',
        text: {
          'pt-BR': 'Numa carta escrita à mão',
          en: 'In a handwritten letter',
          es: 'En una carta escrita a mano',
        },
      },
      {
        id: 'voice_message',
        text: {
          'pt-BR': 'Num áudio inesperado',
          en: 'In an unexpected voice message',
          es: 'En un audio inesperado',
        },
      },
      {
        id: 'dedicated_song',
        text: {
          'pt-BR': 'Numa música dedicada a mim',
          en: 'In a song dedicated to me',
          es: 'En una canción dedicada a mí',
        },
      },
    ],
  },
  {
    id: 'romance.pet_names',
    audience: 'general',
    text: {
      'pt-BR': 'O que você acha de apelidos carinhosos?',
      en: 'How do you feel about pet names?',
      es: '¿Qué opinas de los apodos cariñosos?',
    },
    options: [
      {
        id: 'love_them',
        text: {
          'pt-BR': 'Adoro, quanto mais fofo, melhor',
          en: 'Love them, the cuter the better',
          es: 'Me encantan, cuanto más tiernos, mejor',
        },
      },
      {
        id: 'just_one',
        text: {
          'pt-BR': 'Gosto de um só, bem nosso',
          en: 'I like just one, all our own',
          es: 'Me gusta uno solo, muy nuestro',
        },
      },
      {
        id: 'my_name',
        text: {
          'pt-BR': 'Prefiro meu nome mesmo',
          en: 'I’d rather hear my own name',
          es: 'Prefiero mi nombre',
        },
      },
    ],
  },
  {
    id: 'romance.romantic_style',
    audience: 'general',
    text: {
      'pt-BR': 'Qual é o seu estilo de romantismo?',
      en: 'What’s your style of romance?',
      es: '¿Cuál es tu estilo romántico?',
    },
    options: [
      {
        id: 'classic_cliche',
        text: {
          'pt-BR': 'Adoro um clichê romântico',
          en: 'I love a romantic cliché',
          es: 'Me encantan los clichés románticos',
        },
      },
      {
        id: 'in_the_details',
        text: {
          'pt-BR': 'Do meu jeito, nos detalhes',
          en: 'My own way, in the little details',
          es: 'A mi manera, en los detalles',
        },
      },
      {
        id: 'through_actions',
        text: {
          'pt-BR': 'Mostro mais com atitudes do que com flores',
          en: 'I show it through actions more than flowers',
          es: 'Lo demuestro más con hechos que con flores',
        },
      },
    ],
  },
  {
    id: 'romance.keeping_it_alive',
    audience: 'general',
    insight: 'maintaining_connection.novelty',
    text: {
      'pt-BR': 'Para você, o que mais mantém o romance vivo?',
      en: 'What keeps romance alive for you?',
      es: 'Para ti, ¿qué es lo que más mantiene vivo el romance?',
    },
    options: [
      {
        id: 'new_places',
        text: {
          'pt-BR': 'Encontros em lugares novos',
          en: 'Dates in new places',
          es: 'Citas en lugares nuevos',
        },
      },
      {
        id: 'everyday_care',
        text: {
          'pt-BR': 'O cuidado no dia a dia',
          en: 'Care in the little everyday things',
          es: 'El cuidado del día a día',
        },
      },
      {
        id: 'flirting',
        text: {
          'pt-BR': 'Nunca parar de flertar',
          en: 'Never stopping the flirting',
          es: 'Nunca dejar de coquetear',
        },
      },
      {
        id: 'long_talks',
        text: {
          'pt-BR': 'Conversas longas e sinceras',
          en: 'Long, honest conversations',
          es: 'Charlas largas y sinceras',
        },
      },
    ],
  },
] satisfies QuizQuestion[]
