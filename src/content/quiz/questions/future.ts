import type { QuizQuestion } from '../types.ts'

/** Compatibility and future expectations. Every life choice is a valid answer. */
export default [
  {
    id: 'future.where_to_live',
    audience: 'general',
    text: {
      'pt-BR': 'Onde você se imagina morando daqui a alguns anos?',
      en: 'Where do you picture yourself living a few years from now?',
      es: '¿Dónde te imaginas viviendo dentro de unos años?',
    },
    options: [
      {
        id: 'big_city',
        text: {
          'pt-BR': 'Numa cidade grande e agitada',
          en: 'In a big, busy city',
          es: 'En una ciudad grande y movida',
        },
      },
      {
        id: 'small_town',
        text: {
          'pt-BR': 'Numa cidade pequena e tranquila',
          en: 'In a small, quiet town',
          es: 'En un pueblo pequeño y tranquilo',
        },
      },
      {
        id: 'close_to_nature',
        text: {
          'pt-BR': 'Perto da natureza, na praia ou na serra',
          en: 'Close to nature, by the sea or in the hills',
          es: 'Cerca de la naturaleza, en el mar o la montaña',
        },
      },
      {
        id: 'another_country',
        text: {
          'pt-BR': 'Em outro país, quem sabe',
          en: 'In another country, who knows',
          es: 'En otro país, quién sabe',
        },
      },
    ],
  },
  {
    id: 'future.life_priority',
    audience: 'general',
    text: {
      'pt-BR': 'Nesta fase da vida, qual é a sua prioridade?',
      en: 'At this stage of life, what’s your priority?',
      es: 'En esta etapa de tu vida, ¿cuál es tu prioridad?',
    },
    options: [
      {
        id: 'career_growth',
        text: {
          'pt-BR': 'Crescer na carreira',
          en: 'Growing in my career',
          es: 'Crecer en mi carrera',
        },
      },
      {
        id: 'work_life_balance',
        text: {
          'pt-BR': 'Equilíbrio entre trabalho e vida pessoal',
          en: 'Balancing work and personal life',
          es: 'Equilibrio entre trabajo y vida personal',
        },
      },
      {
        id: 'still_figuring_it_out',
        text: {
          'pt-BR': 'Ainda estou descobrindo',
          en: 'Still figuring it out',
          es: 'Todavía lo estoy descubriendo',
        },
      },
    ],
  },
  {
    id: 'future.money_style',
    audience: 'general',
    insight: 'differences.complement',
    text: {
      'pt-BR': 'Qual frase descreve melhor o seu jeito com dinheiro?',
      en: 'Which best describes your way with money?',
      es: '¿Qué frase describe mejor tu manera de llevar el dinero?',
    },
    options: [
      {
        id: 'save_for_plans',
        text: {
          'pt-BR': 'Guardo para planos de longo prazo',
          en: 'I save for long-term plans',
          es: 'Ahorro para planes a largo plazo',
        },
      },
      {
        id: 'spend_on_experiences',
        text: {
          'pt-BR': 'Gasto com experiências, não com coisas',
          en: 'I spend on experiences, not things',
          es: 'Gasto en experiencias, no en cosas',
        },
      },
      {
        id: 'a_bit_of_both',
        text: {
          'pt-BR': 'Um pouco de cada, com tudo anotado',
          en: 'A bit of both, keeping track',
          es: 'Un poco de cada cosa, con todo anotado',
        },
      },
    ],
  },
  {
    id: 'future.sharing_expenses',
    audience: 'general',
    insight: 'communication.timing_matters',
    text: {
      'pt-BR': 'Numa relação séria, como você prefere organizar as despesas?',
      en: 'In a serious relationship, how would you like to handle shared costs?',
      es: 'En una relación seria, ¿cómo prefieres organizar los gastos?',
    },
    options: [
      {
        id: 'split_evenly',
        text: {
          'pt-BR': 'Meio a meio em tudo',
          en: 'Fifty-fifty on everything',
          es: 'Mitad y mitad en todo',
        },
      },
      {
        id: 'in_proportion',
        text: {
          'pt-BR': 'Cada um contribui conforme o que ganha',
          en: 'Each pays in proportion to income',
          es: 'Cada quien aporta según lo que gana',
        },
      },
      {
        id: 'fully_pooled',
        text: {
          'pt-BR': 'Tudo junto numa conta só',
          en: 'Everything pooled in one account',
          es: 'Todo junto en una sola cuenta',
        },
      },
      {
        id: 'not_sure_yet',
        text: {
          'pt-BR': 'Ainda não pensei nisso',
          en: 'I haven’t thought about it yet',
          es: 'Todavía no lo he pensado',
        },
      },
    ],
  },
  {
    id: 'future.commitment_pace',
    audience: 'general',
    insight: 'expectations.pace',
    text: {
      'pt-BR': 'Quando o assunto é compromisso, qual é o seu ritmo?',
      en: 'When it comes to commitment, what’s your pace?',
      es: 'Cuando se trata de compromiso, ¿cuál es tu ritmo?',
    },
    options: [
      {
        id: 'when_i_know',
        text: {
          'pt-BR': 'Quando eu sei, eu sei: vou rápido',
          en: 'When I know, I know: I move fast',
          es: 'Cuando lo sé, lo sé: voy rápido',
        },
      },
      {
        id: 'step_by_step',
        text: {
          'pt-BR': 'Passo a passo, sem pular etapas',
          en: 'Step by step, no skipping stages',
          es: 'Paso a paso, sin saltarme etapas',
        },
      },
      {
        id: 'plenty_of_time',
        text: {
          'pt-BR': 'Devagar, preciso de bastante tempo',
          en: 'Slowly; I need plenty of time',
          es: 'Despacio, necesito bastante tiempo',
        },
      },
      {
        id: 'no_labels',
        text: {
          'pt-BR': 'Prefiro viver sem pensar em rótulos',
          en: 'I’d rather not think about labels',
          es: 'Prefiero vivirlo sin pensar en etiquetas',
        },
      },
    ],
  },
  {
    id: 'future.having_children',
    audience: 'general',
    insight: 'communication.ask_open_questions',
    text: {
      'pt-BR': 'O que você pensa sobre ter filhos?',
      en: 'How do you feel about having children?',
      es: '¿Qué piensas sobre tener hijos?',
    },
    options: [
      {
        id: 'want_them',
        text: {
          'pt-BR': 'Quero, de um jeito ou de outro',
          en: 'I want them, one way or another',
          es: 'Quiero, de una forma u otra',
        },
      },
      {
        id: 'already_have',
        text: {
          'pt-BR': 'Já tenho filhos',
          en: 'I already have children',
          es: 'Ya tengo hijos',
        },
      },
      {
        id: 'still_deciding',
        text: {
          'pt-BR': 'Talvez, ainda estou decidindo',
          en: 'Maybe; I’m still deciding',
          es: 'Tal vez, todavía lo estoy pensando',
        },
      },
      {
        id: 'not_in_my_plans',
        text: {
          'pt-BR': 'Não fazem parte dos meus planos',
          en: 'They’re not part of my plans',
          es: 'No están en mis planes',
        },
      },
    ],
  },
  {
    id: 'future.pets',
    audience: 'general',
    text: {
      'pt-BR': 'Animais de estimação fazem parte do seu futuro?',
      en: 'Are pets part of your future?',
      es: '¿Las mascotas forman parte de tu futuro?',
    },
    options: [
      {
        id: 'already_do',
        text: {
          'pt-BR': 'Já fazem, não vivo sem',
          en: 'Already; I can’t live without them',
          es: 'Ya son parte, no vivo sin ellas',
        },
      },
      {
        id: 'someday',
        text: {
          'pt-BR': 'Sim, quero ter um dia',
          en: 'Yes, I’d love one someday',
          es: 'Sí, quiero tener una algún día',
        },
      },
      {
        id: 'other_peoples_pets',
        text: {
          'pt-BR': 'Gosto, mas na casa dos outros',
          en: 'I like them, but in other people’s homes',
          es: 'Me gustan, pero en casa ajena',
        },
      },
    ],
  },
  {
    id: 'future.family_in_daily_life',
    audience: 'general',
    text: {
      'pt-BR': 'No futuro, quão presente você imagina a família no seu dia a dia?',
      en: 'How involved would you like family to be in your future day-to-day?',
      es: 'En el futuro, ¿qué tan presente imaginas a la familia en tu día a día?',
    },
    options: [
      {
        id: 'very_involved',
        text: {
          'pt-BR': 'Bem presente: almoço de domingo toda semana',
          en: 'Very: Sunday lunch every week',
          es: 'Muy presente: almuerzo dominical cada semana',
        },
      },
      {
        id: 'frequent_visits',
        text: {
          'pt-BR': 'Visitas frequentes, cada um na sua casa',
          en: 'Frequent visits, each in their own home',
          es: 'Visitas frecuentes, cada quien en su casa',
        },
      },
      {
        id: 'special_occasions',
        text: {
          'pt-BR': 'Encontros em datas especiais',
          en: 'Get-togethers on special occasions',
          es: 'Encuentros en fechas especiales',
        },
      },
      {
        id: 'chosen_family',
        text: {
          'pt-BR': 'Minha família são os amigos que escolhi',
          en: 'My family is the friends I’ve chosen',
          es: 'Mi familia son los amigos que elegí',
        },
      },
    ],
  },
  {
    id: 'future.dream_for_next_years',
    audience: 'general',
    text: {
      'pt-BR': 'Qual destes sonhos mais combina com os seus próximos anos?',
      en: 'Which of these dreams best fits your next few years?',
      es: '¿Cuál de estos sueños va más con tus próximos años?',
    },
    options: [
      {
        id: 'a_place_of_my_own',
        text: {
          'pt-BR': 'Ter um cantinho só meu',
          en: 'Having a place of my own',
          es: 'Tener un lugar propio',
        },
      },
      {
        id: 'see_the_world',
        text: {
          'pt-BR': 'Conhecer muitos lugares do mundo',
          en: 'Seeing lots of the world',
          es: 'Conocer muchos lugares del mundo',
        },
      },
      {
        id: 'own_business',
        text: {
          'pt-BR': 'Abrir o meu próprio negócio',
          en: 'Starting my own business',
          es: 'Abrir mi propio negocio',
        },
      },
    ],
  },
  {
    id: 'future.long_term_shape',
    audience: 'general',
    insight: 'expectations.say_them_out_loud',
    text: {
      'pt-BR': 'Como você imagina uma relação de longo prazo para você?',
      en: 'How do you picture a long-term relationship for yourself?',
      es: '¿Cómo te imaginas una relación a largo plazo?',
    },
    options: [
      {
        id: 'marriage',
        text: {
          'pt-BR': 'Casamento, com festa e tudo',
          en: 'Marriage, party and all',
          es: 'Matrimonio, con fiesta y todo',
        },
      },
      {
        id: 'living_together',
        text: {
          'pt-BR': 'Morar junto, sem precisar de papel',
          en: 'Living together, no paperwork needed',
          es: 'Vivir en pareja, sin papeles de por medio',
        },
      },
      {
        id: 'separate_homes',
        text: {
          'pt-BR': 'Cada um na sua casa, com muita parceria',
          en: 'Separate homes, plenty of closeness',
          es: 'Cada quien en su casa, con mucha complicidad',
        },
      },
      {
        id: 'not_sure_yet',
        text: {
          'pt-BR': 'Ainda não sei, vou descobrindo',
          en: 'Not sure yet; I’ll find out as I go',
          es: 'Aún no lo sé, lo iré descubriendo',
        },
      },
    ],
  },
] satisfies QuizQuestion[]
