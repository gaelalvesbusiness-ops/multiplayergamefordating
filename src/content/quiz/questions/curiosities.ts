import type { QuizQuestion } from '../types.ts'

/** Curiosities and surprises. */
export default [
  {
    id: 'curiosities.overnight_talent',
    audience: 'general',
    text: {
      'pt-BR': 'Se pudesse ganhar um talento da noite para o dia, qual seria?',
      en: 'If you could gain a talent overnight, which would it be?',
      es: 'Si pudieras tener un talento de la noche a la mañana, ¿cuál sería?',
    },
    options: [
      {
        id: 'play_by_ear',
        text: {
          'pt-BR': 'Tocar qualquer instrumento de ouvido',
          en: 'Playing any instrument by ear',
          es: 'Tocar cualquier instrumento de oído',
        },
      },
      {
        id: 'speak_any_language',
        text: {
          'pt-BR': 'Falar qualquer idioma',
          en: 'Speaking any language',
          es: 'Hablar cualquier idioma',
        },
      },
      {
        id: 'cook_without_recipes',
        text: {
          'pt-BR': 'Cozinhar qualquer coisa sem receita',
          en: 'Cooking anything without a recipe',
          es: 'Cocinar lo que sea sin receta',
        },
      },
    ],
  },
  {
    id: 'curiosities.everyday_superpower',
    audience: 'general',
    text: {
      'pt-BR': 'Que superpoder você escolheria só para o dia a dia?',
      en: 'Which superpower would you pick just for everyday life?',
      es: '¿Qué superpoder elegirías solo para el día a día?',
    },
    options: [
      {
        id: 'teleporting',
        text: {
          'pt-BR': 'Teletransporte: adeus, trânsito',
          en: 'Teleporting: goodbye, traffic',
          es: 'Teletransporte: adiós, tráfico',
        },
      },
      {
        id: 'pausing_time',
        text: {
          'pt-BR': 'Pausar o tempo quando quiser',
          en: 'Pausing time whenever I like',
          es: 'Pausar el tiempo cuando quiera',
        },
      },
      {
        id: 'reading_minds',
        text: {
          'pt-BR': 'Ler mentes (só de vez em quando)',
          en: 'Reading minds (only now and then)',
          es: 'Leer mentes (solo de vez en cuando)',
        },
      },
      {
        id: 'never_tiring',
        text: {
          'pt-BR': 'Nunca sentir cansaço',
          en: 'Never feeling tired',
          es: 'No sentir cansancio nunca',
        },
      },
    ],
  },
  {
    id: 'curiosities.best_surprise',
    audience: 'general',
    text: {
      'pt-BR': 'Qual destas surpresas mais alegraria o seu dia?',
      en: 'Which of these surprises would make your day the most?',
      es: '¿Cuál de estas sorpresas te alegraría más el día?',
    },
    options: [
      {
        id: 'trip_without_warning',
        text: {
          'pt-BR': 'Uma viagem curta, sem aviso',
          en: 'A short trip with no warning',
          es: 'Un viaje corto, sin aviso',
        },
      },
      {
        id: 'visit_from_someone_dear',
        text: {
          'pt-BR': 'Uma visita inesperada e muito querida',
          en: 'An unexpected visit from someone dear',
          es: 'Una visita inesperada y muy querida',
        },
      },
      {
        id: 'day_planned_for_me',
        text: {
          'pt-BR': 'Um dia inteiro planejado para mim',
          en: 'A whole day planned just for me',
          es: 'Un día entero planeado para mí',
        },
      },
    ],
  },
  {
    id: 'curiosities.unexpected_day_off',
    audience: 'general',
    text: {
      'pt-BR': 'Se você ganhasse uma folga inesperada, como aproveitaria o dia?',
      en: 'If you got an unexpected day off, how would you spend it?',
      es: 'Si te dieran un día libre inesperado, ¿cómo lo aprovecharías?',
    },
    options: [
      {
        id: 'sleeping_in',
        text: {
          'pt-BR': 'Dormindo até tarde, sem culpa',
          en: 'Sleeping in, guilt-free',
          es: 'Durmiendo hasta tarde, sin culpa',
        },
      },
      {
        id: 'exploring_the_city',
        text: {
          'pt-BR': 'Explorando um canto novo da cidade',
          en: 'Exploring a new corner of the city',
          es: 'Explorando un rincón nuevo de la ciudad',
        },
      },
      {
        id: 'reviving_a_project',
        text: {
          'pt-BR': 'Tirando um projeto da gaveta',
          en: 'Dusting off a shelved project',
          es: 'Sacando un proyecto del cajón',
        },
      },
    ],
  },
  {
    id: 'curiosities.childhood_dream',
    audience: 'general',
    insight: 'emotional_connection.curiosity',
    text: {
      'pt-BR': 'Na infância, qual era o seu grande sonho?',
      en: 'As a child, what was your big dream?',
      es: 'En tu infancia, ¿cuál era tu gran sueño?',
    },
    options: [
      {
        id: 'stage_or_screen',
        text: {
          'pt-BR': 'Brilhar nos palcos ou nas telas',
          en: 'Shining on stage or screen',
          es: 'Brillar en escenarios o pantallas',
        },
      },
      {
        id: 'exploring_space_or_sea',
        text: {
          'pt-BR': 'Explorar o espaço ou o fundo do mar',
          en: 'Exploring space or the deep sea',
          es: 'Explorar el espacio o el fondo del mar',
        },
      },
      {
        id: 'caring_for_others',
        text: {
          'pt-BR': 'Cuidar de pessoas ou de animais',
          en: 'Taking care of people or animals',
          es: 'Cuidar de personas o animales',
        },
      },
      {
        id: 'winning_championships',
        text: {
          'pt-BR': 'Ganhar campeonatos no esporte',
          en: 'Winning sports championships',
          es: 'Ganar campeonatos deportivos',
        },
      },
    ],
  },
  {
    id: 'curiosities.little_quirk',
    audience: 'general',
    insight: 'differences.not_a_problem',
    text: {
      'pt-BR': 'Qual destas pequenas esquisitices tem mais a ver com você?',
      en: 'Which of these little quirks sounds most like you?',
      es: '¿Cuál de estas pequeñas rarezas va más contigo?',
    },
    options: [
      {
        id: 'talking_to_things',
        text: {
          'pt-BR': 'Falo com plantas, objetos ou o carro',
          en: 'I talk to plants, objects or my car',
          es: 'Les hablo a plantas, objetos o al auto',
        },
      },
      {
        id: 'narrating_my_life',
        text: {
          'pt-BR': 'Narro minha vida como num filme',
          en: 'I narrate my life like a film',
          es: 'Narro mi vida como en una película',
        },
      },
      {
        id: 'rehearsing_conversations',
        text: {
          'pt-BR': 'Ensaio conversas antes de acontecerem',
          en: 'I rehearse conversations in advance',
          es: 'Ensayo conversaciones antes de tenerlas',
        },
      },
      {
        id: 'sorting_by_colour',
        text: {
          'pt-BR': 'Organizo coisas por cor ou tamanho',
          en: 'I sort things by colour or size',
          es: 'Ordeno las cosas por color o tamaño',
        },
      },
    ],
  },
  {
    id: 'curiosities.day_in_another_era',
    audience: 'general',
    text: {
      'pt-BR': 'Se pudesse passar um dia em outra época, qual escolheria?',
      en: 'If you could spend a day in another era, which would you pick?',
      es: 'Si pudieras pasar un día en otra época, ¿cuál elegirías?',
    },
    options: [
      {
        id: 'ancient_times',
        text: {
          'pt-BR': 'A Antiguidade, entre pirâmides e templos',
          en: 'Ancient times, among pyramids and temples',
          es: 'La Antigüedad, entre pirámides y templos',
        },
      },
      {
        id: 'the_seventies',
        text: {
          'pt-BR': 'Os anos 70, com discoteca e vinil',
          en: 'The ’70s, with disco and vinyl',
          es: 'Los años 70, con música disco y vinilos',
        },
      },
      {
        id: 'far_future',
        text: {
          'pt-BR': 'Daqui a 200 anos, para ver no que deu',
          en: '200 years ahead, to see how it turned out',
          es: 'Dentro de 200 años, para ver cómo terminó',
        },
      },
    ],
  },
  {
    id: 'curiosities.guilty_pleasure',
    audience: 'general',
    insight: 'respect.kind_humor',
    text: {
      'pt-BR': 'Qual destes prazeres culpados é mais a sua cara?',
      en: 'Which of these guilty pleasures is most you?',
      es: '¿Cuál de estos placeres culposos va más contigo?',
    },
    options: [
      {
        id: 'reality_shows',
        text: {
          'pt-BR': 'Maratonar reality shows',
          en: 'Binge-watching reality shows',
          es: 'Ver realities en maratón',
        },
      },
      {
        id: 'cheesy_songs',
        text: {
          'pt-BR': 'Cantar alto músicas bregas',
          en: 'Belting out cheesy songs',
          es: 'Cantar a gritos canciones cursis',
        },
      },
      {
        id: 'celebrity_gossip',
        text: {
          'pt-BR': 'Acompanhar fofoca de famosos',
          en: 'Following celebrity gossip',
          es: 'Seguir los chismes de famosos',
        },
      },
      {
        id: 'same_film_again',
        text: {
          'pt-BR': 'Ver o mesmo filme pela décima vez',
          en: 'Watching the same film for the tenth time',
          es: 'Ver la misma película por décima vez',
        },
      },
    ],
  },
  {
    id: 'curiosities.mystery_box',
    audience: 'general',
    text: {
      'pt-BR': 'Num jogo, você trocaria um prêmio garantido por uma caixa misteriosa?',
      en: 'In a game, would you swap a sure prize for a mystery box?',
      es: 'En un juego, ¿cambiarías un premio seguro por una caja misteriosa?',
    },
    options: [
      {
        id: 'always',
        text: {
          'pt-BR': 'Sempre, o mistério é a graça',
          en: 'Always; the mystery is the fun part',
          es: 'Siempre, el misterio es lo divertido',
        },
      },
      {
        id: 'depends_on_prize',
        text: {
          'pt-BR': 'Depende do tamanho do prêmio',
          en: 'Depends on how big the prize is',
          es: 'Depende de qué tan grande sea el premio',
        },
      },
      {
        id: 'keep_the_sure_thing',
        text: {
          'pt-BR': 'Nunca, fico com o garantido',
          en: 'Never; I’ll keep the sure thing',
          es: 'Nunca, me quedo con lo seguro',
        },
      },
    ],
  },
  {
    id: 'curiosities.feelings_about_surprises',
    audience: 'general',
    insight: 'communication.say_what_you_need',
    text: {
      'pt-BR': 'No geral, como você se dá com surpresas?',
      en: 'In general, how do you feel about surprises?',
      es: 'En general, ¿cómo te llevas con las sorpresas?',
    },
    options: [
      {
        id: 'love_them',
        text: {
          'pt-BR': 'Adoro, quanto mais inesperada melhor',
          en: 'Love them; the more unexpected, the better',
          es: 'Me encantan, cuanto más inesperadas, mejor',
        },
      },
      {
        id: 'small_ones_only',
        text: {
          'pt-BR': 'Gosto das pequenas; das grandes, nem tanto',
          en: 'Small ones yes, big ones not so much',
          es: 'Las pequeñas sí; las grandes, no tanto',
        },
      },
      {
        id: 'a_hint_please',
        text: {
          'pt-BR': 'Prefiro uma pista para me preparar',
          en: 'I’d rather get a hint to prepare',
          es: 'Prefiero una pista para prepararme',
        },
      },
      {
        id: 'rather_know_ahead',
        text: {
          'pt-BR': 'Prefiro saber tudo com antecedência',
          en: 'I’d rather know everything ahead',
          es: 'Prefiero saberlo todo con anticipación',
        },
      },
    ],
  },
] satisfies QuizQuestion[]
