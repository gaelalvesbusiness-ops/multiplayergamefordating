import type { QuizQuestion } from '../types.ts'

/** Couples and shared experiences. */
export default [
  {
    id: 'shared.rainy_sunday',
    audience: 'general',
    insight: 'maintaining_connection.quality_time',
    text: {
      'pt-BR': 'Domingo chuvoso a dois: qual é o programa?',
      en: 'A rainy Sunday for two: what’s the plan?',
      es: 'Domingo lluvioso en pareja: ¿cuál es el plan?',
    },
    options: [
      {
        id: 'film_marathon',
        text: {
          'pt-BR': 'Maratona de filmes debaixo da coberta',
          en: 'A film marathon under a blanket',
          es: 'Maratón de películas bajo una manta',
        },
      },
      {
        id: 'new_recipe',
        text: {
          'pt-BR': 'Inventar uma receita nova a dois',
          en: 'Trying a new recipe together',
          es: 'Probar una receta nueva en pareja',
        },
      },
      {
        id: 'board_games',
        text: {
          'pt-BR': 'Jogos de tabuleiro e petiscos',
          en: 'Board games and snacks',
          es: 'Juegos de mesa y algo para picar',
        },
      },
      {
        id: 'walk_in_the_rain',
        text: {
          'pt-BR': 'Sair mesmo assim e tomar chuva',
          en: 'Going out anyway and getting soaked',
          es: 'Salir igual y mojarse con la lluvia',
        },
      },
    ],
  },
  {
    id: 'shared.best_place_for_two',
    audience: 'general',
    text: {
      'pt-BR': 'Para um programa a dois, onde você se diverte mais?',
      en: 'For a plan for two, where do you have the most fun?',
      es: 'Para un plan en pareja, ¿dónde te diviertes más?',
    },
    options: [
      {
        id: 'at_home',
        text: {
          'pt-BR': 'Em casa, no aconchego',
          en: 'At home, nice and cosy',
          es: 'En casa, con comodidad',
        },
      },
      {
        id: 'somewhere_new',
        text: {
          'pt-BR': 'Num lugar novo da cidade',
          en: 'Somewhere new in town',
          es: 'En un lugar nuevo de la ciudad',
        },
      },
      {
        id: 'outdoors',
        text: {
          'pt-BR': 'Ao ar livre, no meio do verde',
          en: 'Outdoors, surrounded by green',
          es: 'Al aire libre, entre árboles',
        },
      },
    ],
  },
  {
    id: 'shared.travel_style',
    audience: 'general',
    text: {
      'pt-BR': 'Numa viagem a dois, qual é o seu estilo?',
      en: 'On a trip for two, what’s your style?',
      es: 'En un viaje en pareja, ¿cuál es tu estilo?',
    },
    options: [
      {
        id: 'full_itinerary',
        text: {
          'pt-BR': 'Roteiro pronto, hora a hora',
          en: 'A full itinerary, hour by hour',
          es: 'Itinerario completo, hora por hora',
        },
      },
      {
        id: 'loose_plan',
        text: {
          'pt-BR': 'Alguns planos e muito improviso',
          en: 'A few plans, lots of improvising',
          es: 'Algunos planes y mucha improvisación',
        },
      },
      {
        id: 'pure_rest',
        text: {
          'pt-BR': 'Descansar e quase não fazer nada',
          en: 'Resting and doing next to nothing',
          es: 'Descansar y no hacer casi nada',
        },
      },
      {
        id: 'adventure',
        text: {
          'pt-BR': 'Aventura: trilha, mergulho, emoção',
          en: 'Adventure: hikes, diving, thrills',
          es: 'Aventura: senderismo, buceo, emoción',
        },
      },
    ],
  },
  {
    id: 'shared.splitting_chores',
    audience: 'general',
    insight: 'expectations.check_in',
    text: {
      'pt-BR': 'Como você prefere dividir as tarefas da casa?',
      en: 'How would you rather split the household chores?',
      es: '¿Cómo prefieres repartir las tareas de la casa?',
    },
    options: [
      {
        id: 'by_preference',
        text: {
          'pt-BR': 'Cada um faz o que gosta mais',
          en: 'Each does what they like best',
          es: 'Cada quien hace lo que más le gusta',
        },
      },
      {
        id: 'taking_turns',
        text: {
          'pt-BR': 'Revezando, uma semana cada um',
          en: 'Taking turns, week by week',
          es: 'Turnándonos, una semana cada quien',
        },
      },
      {
        id: 'all_together',
        text: {
          'pt-BR': 'Tudo a dois, com música alta',
          en: 'All together, with music on loud',
          es: 'Todo en pareja, con música a todo volumen',
        },
      },
      {
        id: 'clear_list',
        text: {
          'pt-BR': 'Uma lista clara de quem faz o quê',
          en: 'A clear list of who does what',
          es: 'Una lista clara de quién hace qué',
        },
      },
    ],
  },
  {
    id: 'shared.new_activity_together',
    audience: 'general',
    insight: 'maintaining_connection.novelty',
    text: {
      'pt-BR': 'Que atividade nova você toparia começar a dois?',
      en: 'What new activity would you be up for starting together?',
      es: '¿Qué actividad nueva te animarías a empezar en pareja?',
    },
    options: [
      {
        id: 'dance_classes',
        text: {
          'pt-BR': 'Aulas de dança',
          en: 'Dance classes',
          es: 'Clases de baile',
        },
      },
      {
        id: 'a_sport',
        text: {
          'pt-BR': 'Um esporte, como corrida ou escalada',
          en: 'A sport, like running or climbing',
          es: 'Un deporte, como correr o escalar',
        },
      },
      {
        id: 'volunteering',
        text: {
          'pt-BR': 'Trabalho voluntário',
          en: 'Volunteering',
          es: 'Voluntariado',
        },
      },
    ],
  },
  {
    id: 'shared.celebrating_good_news',
    audience: 'general',
    text: {
      'pt-BR': 'Quando chega uma boa notícia, qual é a comemoração ideal para você?',
      en: 'When good news arrives, what’s your ideal way to celebrate?',
      es: 'Cuando llega una buena noticia, ¿cuál es tu forma ideal de celebrar?',
    },
    options: [
      {
        id: 'special_dinner',
        text: {
          'pt-BR': 'Um jantar especial a dois',
          en: 'A special dinner for two',
          es: 'Una cena especial para dos',
        },
      },
      {
        id: 'party_with_everyone',
        text: {
          'pt-BR': 'Uma festa com todo mundo',
          en: 'A party with everyone',
          es: 'Una fiesta con todo el mundo',
        },
      },
      {
        id: 'weekend_getaway',
        text: {
          'pt-BR': 'Uma escapada de fim de semana',
          en: 'A weekend getaway',
          es: 'Una escapada de fin de semana',
        },
      },
    ],
  },
  {
    id: 'shared.little_ritual',
    audience: 'general',
    insight: 'maintaining_connection.rituals',
    text: {
      'pt-BR': 'Qual pequeno ritual a dois você mais gostaria de ter?',
      en: 'Which little ritual for two would you most like to have?',
      es: '¿Qué pequeño ritual en pareja te gustaría tener?',
    },
    options: [
      {
        id: 'slow_breakfast',
        text: {
          'pt-BR': 'Um café da manhã sem pressa',
          en: 'An unhurried breakfast',
          es: 'Un desayuno sin prisa',
        },
      },
      {
        id: 'evening_walk',
        text: {
          'pt-BR': 'Uma caminhada no fim do dia',
          en: 'A walk at the end of the day',
          es: 'Una caminata al final del día',
        },
      },
      {
        id: 'weekly_date',
        text: {
          'pt-BR': 'Um encontro fixo toda semana',
          en: 'A standing weekly date',
          es: 'Una cita fija cada semana',
        },
      },
      {
        id: 'best_and_worst_of_the_day',
        text: {
          'pt-BR': 'Contar o melhor e o pior do dia',
          en: 'Sharing the best and worst of the day',
          es: 'Contarnos lo mejor y lo peor del día',
        },
      },
    ],
  },
  {
    id: 'shared.balance_with_friends_and_family',
    audience: 'general',
    text: {
      'pt-BR': 'Como você gosta de equilibrar o tempo a dois com amigos e família?',
      en: 'How do you like to balance time as a couple with friends and family?',
      es: '¿Cómo te gusta equilibrar el tiempo en pareja con amigos y familia?',
    },
    options: [
      {
        id: 'mostly_the_two_of_us',
        text: {
          'pt-BR': 'Mais tempo a dois, com os outros às vezes',
          en: 'Mostly the two of us, others sometimes',
          es: 'Más tiempo en pareja, con los demás a veces',
        },
      },
      {
        id: 'half_and_half',
        text: {
          'pt-BR': 'Metade a dois, metade com a turma',
          en: 'Half just us, half with everyone',
          es: 'Mitad en pareja, mitad con los demás',
        },
      },
      {
        id: 'full_house',
        text: {
          'pt-BR': 'Gosto de casa cheia quase sempre',
          en: 'I like a full house most of the time',
          es: 'Me gusta la casa llena casi siempre',
        },
      },
    ],
  },
  {
    id: 'shared.experience_to_share',
    audience: 'general',
    text: {
      'pt-BR': 'Qual experiência você mais gostaria de viver a dois pelo menos uma vez?',
      en: 'Which experience would you most like to share with someone at least once?',
      es: '¿Qué experiencia te gustaría vivir en pareja al menos una vez?',
    },
    options: [
      {
        id: 'northern_lights',
        text: {
          'pt-BR': 'Ver a aurora boreal',
          en: 'Seeing the northern lights',
          es: 'Ver la aurora boreal',
        },
      },
      {
        id: 'hot_air_balloon',
        text: {
          'pt-BR': 'Voar de balão ao amanhecer',
          en: 'A hot-air balloon ride at dawn',
          es: 'Volar en globo al amanecer',
        },
      },
      {
        id: 'camping_under_the_stars',
        text: {
          'pt-BR': 'Acampar sob um céu cheio de estrelas',
          en: 'Camping under a sky full of stars',
          es: 'Acampar bajo un cielo lleno de estrellas',
        },
      },
    ],
  },
  {
    id: 'shared.stay_in_or_go_out',
    audience: 'general',
    insight: 'differences.compromise',
    text: {
      'pt-BR': 'Se você quer sair e a outra pessoa quer ficar em casa, o que costuma propor?',
      en: 'If you want to go out and the other person wants to stay in, what do you suggest?',
      es: 'Si quieres salir y la otra persona prefiere quedarse en casa, ¿qué sueles proponer?',
    },
    options: [
      {
        id: 'take_turns',
        text: {
          'pt-BR': 'Revezar: hoje do seu jeito, depois do meu',
          en: 'Take turns: your way today, mine next time',
          es: 'Turnarnos: hoy a tu manera, luego a la mía',
        },
      },
      {
        id: 'middle_ground',
        text: {
          'pt-BR': 'Meio-termo: chamar amigos para casa',
          en: 'Meet halfway: have friends over',
          es: 'Término medio: invitar amigos a casa',
        },
      },
      {
        id: 'each_their_own',
        text: {
          'pt-BR': 'Cada um faz o que quer e depois a gente se vê',
          en: 'Each does their thing, then we meet up',
          es: 'Cada quien hace lo suyo y luego nos vemos',
        },
      },
      {
        id: 'stay_in',
        text: {
          'pt-BR': 'Fico em casa, sair pode esperar',
          en: 'I stay in; going out can wait',
          es: 'Me quedo en casa, salir puede esperar',
        },
      },
    ],
  },
] satisfies QuizQuestion[]
