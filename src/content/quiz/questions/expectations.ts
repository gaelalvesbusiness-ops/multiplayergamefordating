import type { QuizQuestion } from '../types.ts'

/** Relationship expectations. */
export default [
  {
    id: 'expectations.shared_free_time',
    audience: 'general',
    insight: 'respect.individual_space',
    text: {
      'pt-BR': 'Num relacionamento, quanto do seu tempo livre você gostaria de dividir?',
      en: 'In a relationship, how much of your free time would you like to share?',
      es: 'En una relación, ¿cuánto de tu tiempo libre te gustaría compartir?',
    },
    options: [
      {
        id: 'most',
        text: { 'pt-BR': 'A maior parte dele', en: 'Most of it', es: 'La mayor parte' },
      },
      {
        id: 'about_half',
        text: { 'pt-BR': 'Mais ou menos metade', en: 'About half', es: 'Más o menos la mitad' },
      },
      {
        id: 'special_moments',
        text: {
          'pt-BR': 'Alguns momentos especiais por semana',
          en: 'A few special moments a week',
          es: 'Algunos momentos especiales por semana',
        },
      },
    ],
  },
  {
    id: 'expectations.contact_apart',
    audience: 'general',
    insight: 'expectations.say_them_out_loud',
    text: {
      'pt-BR': 'Num relacionamento, nos dias sem se ver, quanto contato você gosta de ter?',
      en: 'In a relationship, on days you don’t meet, how much contact do you like?',
      es: 'En una relación, los días que no se ven, ¿cuánto contacto te gusta tener?',
    },
    options: [
      {
        id: 'all_day',
        text: {
          'pt-BR': 'Mensagens ao longo do dia',
          en: 'Messages throughout the day',
          es: 'Mensajes a lo largo del día',
        },
      },
      {
        id: 'morning_and_night',
        text: {
          'pt-BR': 'Um bom-dia e um boa-noite',
          en: 'A good morning and a goodnight',
          es: 'Un buenos días y un buenas noches',
        },
      },
      {
        id: 'one_call',
        text: {
          'pt-BR': 'Uma ligação para saber do dia',
          en: 'One call to catch up on the day',
          es: 'Una llamada para contarnos el día',
        },
      },
      {
        id: 'something_to_share',
        text: {
          'pt-BR': 'Só quando houver algo para contar',
          en: 'Only when there’s something to share',
          es: 'Solo cuando hay algo que contar',
        },
      },
    ],
  },
  {
    id: 'expectations.early_pace',
    audience: 'general',
    insight: 'expectations.pace',
    text: {
      'pt-BR': 'Qual ritmo você prefere no começo de uma relação?',
      en: 'What pace do you prefer at the start of a relationship?',
      es: '¿Qué ritmo prefieres al comienzo de una relación?',
    },
    options: [
      {
        id: 'slow',
        text: {
          'pt-BR': 'Devagar, sem pular etapas',
          en: 'Slowly, one step at a time',
          es: 'Despacio, sin saltarse etapas',
        },
      },
      {
        id: 'natural',
        text: {
          'pt-BR': 'Do jeito que for acontecendo',
          en: 'However it naturally unfolds',
          es: 'Como se vaya dando',
        },
      },
      {
        id: 'intense',
        text: {
          'pt-BR': 'Intenso desde o início',
          en: 'Intense from the start',
          es: 'Intenso desde el principio',
        },
      },
    ],
  },
  {
    id: 'expectations.exclusivity_talk',
    audience: 'general',
    text: {
      'pt-BR': 'Quando você acha que vale conversar sobre exclusividade?',
      en: 'When do you think it’s worth talking about being exclusive?',
      es: '¿Cuándo crees que vale la pena hablar de exclusividad?',
    },
    options: [
      {
        id: 'from_the_start',
        text: {
          'pt-BR': 'Desde o começo, para deixar claro',
          en: 'From the start, so it’s clear',
          es: 'Desde el principio, para que quede claro',
        },
      },
      {
        id: 'after_weeks',
        text: {
          'pt-BR': 'Depois de algumas semanas',
          en: 'After a few weeks',
          es: 'Después de algunas semanas',
        },
      },
      {
        id: 'after_months',
        text: {
          'pt-BR': 'Depois de alguns meses',
          en: 'After a few months',
          es: 'Después de algunos meses',
        },
      },
      {
        id: 'when_serious',
        text: {
          'pt-BR': 'Quando a relação já parecer séria',
          en: 'Once it already feels serious',
          es: 'Cuando la relación ya se sienta seria',
        },
      },
    ],
  },
  {
    id: 'expectations.friends_place',
    audience: 'general',
    text: {
      'pt-BR': 'Para você, que lugar os amigos devem ter num relacionamento?',
      en: 'For you, what place should friends have in a relationship?',
      es: 'Para ti, ¿qué lugar deben tener los amigos en una relación?',
    },
    options: [
      {
        id: 'merge_groups',
        text: {
          'pt-BR': 'Gosto de juntar as turmas',
          en: 'I like merging friend groups',
          es: 'Me gusta juntar los grupos de amigos',
        },
      },
      {
        id: 'separate_friends',
        text: {
          'pt-BR': 'Cada um com seus amigos, e tudo bem',
          en: 'Each with their own friends, and that’s fine',
          es: 'Cada uno con sus amigos, y está bien',
        },
      },
      {
        id: 'some_in_common',
        text: {
          'pt-BR': 'Alguns em comum, outros só meus',
          en: 'Some in common, some just mine',
          es: 'Algunos en común, otros solo míos',
        },
      },
    ],
  },
  {
    id: 'expectations.meeting_family',
    audience: 'general',
    text: {
      'pt-BR': 'Quando você imagina apresentar alguém para a sua família?',
      en: 'When do you picture introducing someone to your family?',
      es: '¿En qué momento te imaginas presentarle a alguien a tu familia?',
    },
    options: [
      {
        id: 'early_on',
        text: {
          'pt-BR': 'Logo, sem cerimônia',
          en: 'Early on, no fuss',
          es: 'Pronto, sin ceremonias',
        },
      },
      {
        id: 'special_occasion',
        text: {
          'pt-BR': 'Numa ocasião especial, como um aniversário',
          en: 'At a special occasion, like a birthday',
          es: 'En una ocasión especial, como un cumpleaños',
        },
      },
      {
        id: 'once_official',
        text: {
          'pt-BR': 'Só quando for oficial',
          en: 'Only once it’s official',
          es: 'Solo cuando sea oficial',
        },
      },
      {
        id: 'family_apart',
        text: {
          'pt-BR': 'Minha família fica mais à parte',
          en: 'My family stays fairly separate',
          es: 'Mi familia queda más al margen',
        },
      },
    ],
  },
  {
    id: 'expectations.jealousy',
    audience: 'general',
    insight: 'emotional_connection.share_feelings',
    text: {
      'pt-BR': 'Para você, um pouco de ciúme num relacionamento é…',
      en: 'For you, a little jealousy in a relationship is…',
      es: 'Para ti, un poco de celos en una relación es…',
    },
    options: [
      {
        id: 'normal_if_talked',
        text: {
          'pt-BR': 'Normal, se for conversado',
          en: 'Normal, as long as it’s talked about',
          es: 'Normal, si se habla',
        },
      },
      {
        id: 'warning_sign',
        text: {
          'pt-BR': 'Um sinal de alerta',
          en: 'A warning sign',
          es: 'Una señal de alerta',
        },
      },
      {
        id: 'rather_avoid',
        text: {
          'pt-BR': 'Algo que prefiro evitar',
          en: 'Something I’d rather avoid',
          es: 'Algo que prefiero evitar',
        },
      },
    ],
  },
  {
    id: 'expectations.special_dates',
    audience: 'general',
    text: {
      'pt-BR': 'Como você gosta de celebrar as datas especiais do casal?',
      en: 'How do you like to celebrate special dates as a couple?',
      es: '¿Cómo te gusta celebrar las fechas especiales de la pareja?',
    },
    options: [
      {
        id: 'memorable_plan',
        text: {
          'pt-BR': 'Com algo planejado e marcante',
          en: 'With something planned and memorable',
          es: 'Con algo planeado y memorable',
        },
      },
      {
        id: 'simple_moment',
        text: {
          'pt-BR': 'Com algo simples, a dois',
          en: 'With something simple, just the two of us',
          es: 'Con algo sencillo, en pareja',
        },
      },
      {
        id: 'every_month',
        text: {
          'pt-BR': 'Comemorando todo mês',
          en: 'By celebrating every month',
          es: 'Celebrando cada mes',
        },
      },
      {
        id: 'not_a_priority',
        text: {
          'pt-BR': 'Datas não fazem tanta diferença para mim',
          en: 'Dates don’t matter much to me',
          es: 'Las fechas no me importan tanto',
        },
      },
    ],
  },
  {
    id: 'expectations.everyday_decisions',
    audience: 'general',
    text: {
      'pt-BR': 'Em decisões do dia a dia, como os planos do fim de semana, você prefere…',
      en: 'For everyday decisions, like weekend plans, you’d rather…',
      es: 'En decisiones cotidianas, como los planes del fin de semana, prefieres…',
    },
    options: [
      {
        id: 'decide_together',
        text: {
          'pt-BR': 'Decidir sempre a dois',
          en: 'Always decide as a pair',
          es: 'Decidir siempre en pareja',
        },
      },
      {
        id: 'take_turns',
        text: {
          'pt-BR': 'Revezar quem escolhe',
          en: 'Take turns choosing',
          es: 'Turnarse para elegir',
        },
      },
      {
        id: 'whoever_cares_more',
        text: {
          'pt-BR': 'Deixar com quem se importa mais',
          en: 'Leave it to whoever cares more',
          es: 'Dejarlo a quien le importe más',
        },
      },
    ],
  },
  {
    id: 'expectations.hope_most',
    audience: 'general',
    insight: 'expectations.realistic',
    text: {
      'pt-BR': 'O que você mais espera de alguém com quem se relaciona?',
      en: 'What do you hope for most from someone you’re with?',
      es: '¿Qué es lo que más esperas de alguien con quien tienes una relación?',
    },
    options: [
      {
        id: 'companionship',
        text: { 'pt-BR': 'Companheirismo', en: 'Companionship', es: 'Compañerismo' },
      },
      {
        id: 'lightness',
        text: {
          'pt-BR': 'Leveza e diversão',
          en: 'Lightness and fun',
          es: 'Ligereza y diversión',
        },
      },
      {
        id: 'support',
        text: {
          'pt-BR': 'Apoio nos meus planos',
          en: 'Support for my plans',
          es: 'Apoyo en mis planes',
        },
      },
      {
        id: 'growth',
        text: {
          'pt-BR': 'Alguém que me inspire a crescer',
          en: 'Someone who inspires me to grow',
          es: 'Alguien que me inspire a crecer',
        },
      },
    ],
  },
] satisfies QuizQuestion[]
