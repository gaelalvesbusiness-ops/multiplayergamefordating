import type { QuizQuestion } from '../types.ts'

/** Trust and emotional connection. */
export default [
  {
    id: 'trust.safe_to_open_up',
    audience: 'general',
    insight: 'emotional_connection.vulnerability',
    text: {
      'pt-BR': 'O que faz você se sentir à vontade para se abrir com alguém?',
      en: 'What makes you feel comfortable opening up to someone?',
      es: '¿Qué hace que te sientas en confianza para abrirte con alguien?',
    },
    options: [
      {
        id: 'no_judgment',
        text: {
          'pt-BR': 'Saber que não haverá julgamento',
          en: 'Knowing there’ll be no judgment',
          es: 'Saber que no habrá juicios',
        },
      },
      {
        id: 'full_attention',
        text: {
          'pt-BR': 'Atenção de verdade, celular de lado',
          en: 'Real attention, phone put away',
          es: 'Atención de verdad, sin celular',
        },
      },
      {
        id: 'other_opens_first',
        text: {
          'pt-BR': 'Ver a outra pessoa se abrir primeiro',
          en: 'Seeing the other person open up first',
          es: 'Ver que la otra persona se abre primero',
        },
      },
    ],
  },
  {
    id: 'trust.hard_day_support',
    audience: 'general',
    insight: 'communication.listen_to_understand',
    text: {
      'pt-BR': 'Num dia difícil, que tipo de apoio você mais gostaria de receber?',
      en: 'On a hard day, what kind of support would you most like to get?',
      es: 'En un día difícil, ¿qué tipo de apoyo te gustaría más recibir?',
    },
    options: [
      {
        id: 'just_listen',
        text: {
          'pt-BR': 'Alguém que só escute',
          en: 'Someone who just listens',
          es: 'Alguien que solo escuche',
        },
      },
      {
        id: 'practical_help',
        text: {
          'pt-BR': 'Ajuda prática com o que está pesando',
          en: 'Practical help with what’s weighing on me',
          es: 'Ayuda práctica con lo que me pesa',
        },
      },
      {
        id: 'distraction',
        text: {
          'pt-BR': 'Uma distração: filme, passeio, risada',
          en: 'A distraction: a film, a walk, a laugh',
          es: 'Una distracción: película, paseo, risas',
        },
      },
      {
        id: 'quiet_company',
        text: {
          'pt-BR': 'Companhia em silêncio, sem perguntas',
          en: 'Quiet company, no questions asked',
          es: 'Compañía en silencio, sin preguntas',
        },
      },
    ],
  },
  {
    id: 'trust.what_builds_trust',
    audience: 'general',
    insight: 'trust.small_promises',
    text: {
      'pt-BR': 'O que mais faz a sua confiança em alguém crescer?',
      en: 'What makes your trust in someone grow the most?',
      es: '¿Qué hace crecer más tu confianza en alguien?',
    },
    options: [
      {
        id: 'keeping_promises',
        text: {
          'pt-BR': 'Cumprir o que promete, até no pequeno',
          en: 'Keeping promises, even small ones',
          es: 'Cumplir lo que promete, hasta en lo pequeño',
        },
      },
      {
        id: 'honesty_when_hard',
        text: {
          'pt-BR': 'Honestidade mesmo quando é difícil',
          en: 'Honesty even when it’s hard',
          es: 'Honestidad aun cuando cuesta',
        },
      },
      {
        id: 'remembering_details',
        text: {
          'pt-BR': 'Lembrar do que eu conto',
          en: 'Remembering what I share',
          es: 'Recordar lo que le cuento',
        },
      },
      {
        id: 'being_there',
        text: {
          'pt-BR': 'Estar presente quando eu preciso',
          en: 'Being there when I need it',
          es: 'Estar presente cuando lo necesito',
        },
      },
    ],
  },
  {
    id: 'trust.rebuilding_trust',
    audience: 'general',
    insight: 'trust.repair_after_mistakes',
    text: {
      'pt-BR': 'Se alguém quebra a sua confiança, o que mais ajudaria a reconstruí-la?',
      en: 'If someone breaks your trust, what would help most to rebuild it?',
      es: 'Si alguien rompe tu confianza, ¿qué ayudaría más a reconstruirla?',
    },
    options: [
      {
        id: 'changed_actions',
        text: {
          'pt-BR': 'Ver atitudes diferentes, não só palavras',
          en: 'Seeing new actions, not just words',
          es: 'Ver actitudes distintas, no solo palabras',
        },
      },
      {
        id: 'whole_truth',
        text: {
          'pt-BR': 'Ouvir a história toda, sem meias-verdades',
          en: 'Hearing the whole story, no half-truths',
          es: 'Escuchar toda la historia, sin medias verdades',
        },
      },
      {
        id: 'patience_with_me',
        text: {
          'pt-BR': 'Paciência com o meu tempo de voltar a confiar',
          en: 'Patience while I learn to trust again',
          es: 'Paciencia mientras vuelvo a confiar',
        },
      },
    ],
  },
  {
    id: 'trust.handling_jealousy',
    audience: 'general',
    insight: 'emotional_connection.share_feelings',
    text: {
      'pt-BR': 'Quando bate um ciúme, o que você costuma fazer?',
      en: 'When a pang of jealousy hits, what do you usually do?',
      es: 'Cuando aparecen los celos, ¿qué sueles hacer?',
    },
    options: [
      {
        id: 'talk_calmly',
        text: {
          'pt-BR': 'Falo sobre isso com calma',
          en: 'I talk about it calmly',
          es: 'Lo hablo con calma',
        },
      },
      {
        id: 'find_the_root',
        text: {
          'pt-BR': 'Tento entender de onde vem isso',
          en: 'I try to understand where it comes from',
          es: 'Intento entender de dónde viene',
        },
      },
      {
        id: 'let_it_pass',
        text: {
          'pt-BR': 'Deixo passar: costuma ser coisa minha',
          en: 'I let it pass; it’s usually just me',
          es: 'Lo dejo pasar: suele ser cosa mía',
        },
      },
      {
        id: 'ask_for_reassurance',
        text: {
          'pt-BR': 'Peço um pouco mais de carinho',
          en: 'I ask for a little reassurance',
          es: 'Pido un poco más de cariño',
        },
      },
    ],
  },
  {
    id: 'trust.showing_support',
    audience: 'general',
    text: {
      'pt-BR': 'Quando uma pessoa querida passa por um momento ruim, como você costuma apoiar?',
      en: 'When someone you care about is going through a rough patch, how do you usually help?',
      es: 'Cuando una persona querida pasa por un mal momento, ¿cómo sueles apoyarla?',
    },
    options: [
      {
        id: 'checking_in',
        text: {
          'pt-BR': 'Mando mensagem para saber como está',
          en: 'I text often to see how they’re doing',
          es: 'Le escribo seguido para saber cómo está',
        },
      },
      {
        id: 'showing_up',
        text: {
          'pt-BR': 'Apareço com um lanche e companhia',
          en: 'I show up with snacks and company',
          es: 'Aparezco con algo rico y compañía',
        },
      },
      {
        id: 'solving_problems',
        text: {
          'pt-BR': 'Ajudo a resolver o que estiver ao meu alcance',
          en: 'I help sort out whatever I can',
          es: 'Ayudo a resolver lo que esté a mi alcance',
        },
      },
      {
        id: 'space_nearby',
        text: {
          'pt-BR': 'Dou espaço, mas fico por perto',
          en: 'I give space but stay close by',
          es: 'Doy espacio, pero me quedo cerca',
        },
      },
    ],
  },
  {
    id: 'trust.sharing_worries',
    audience: 'general',
    text: {
      'pt-BR': 'Quando algo te preocupa, em que momento você costuma contar?',
      en: 'When something worries you, when do you usually share it?',
      es: 'Cuando algo te preocupa, ¿en qué momento sueles contarlo?',
    },
    options: [
      {
        id: 'right_away',
        text: {
          'pt-BR': 'Na hora, não consigo guardar',
          en: 'Right away; I can’t hold it in',
          es: 'Enseguida, no puedo guardármelo',
        },
      },
      {
        id: 'after_sorting_thoughts',
        text: {
          'pt-BR': 'Depois de organizar as ideias',
          en: 'After sorting out my thoughts',
          es: 'Después de ordenar mis ideas',
        },
      },
      {
        id: 'when_someone_asks',
        text: {
          'pt-BR': 'Quando alguém percebe e pergunta',
          en: 'When someone notices and asks',
          es: 'Cuando alguien lo nota y pregunta',
        },
      },
    ],
  },
  {
    id: 'trust.what_shakes_trust',
    audience: 'general',
    text: {
      'pt-BR': 'O que mais abalaria a sua confiança em alguém?',
      en: 'What would shake your trust in someone the most?',
      es: '¿Qué haría tambalear más tu confianza en alguien?',
    },
    options: [
      {
        id: 'mocking_what_matters',
        text: {
          'pt-BR': 'Fazer piada do que é importante para mim',
          en: 'Mocking something that matters to me',
          es: 'Burlarse de algo que me importa',
        },
      },
      {
        id: 'broken_confidence',
        text: {
          'pt-BR': 'Espalhar algo que contei em segredo',
          en: 'Spreading something I said in confidence',
          es: 'Divulgar algo que conté en confianza',
        },
      },
      {
        id: 'two_faces',
        text: {
          'pt-BR': 'Ser uma pessoa comigo e outra com os outros',
          en: 'Being one person with me, another with others',
          es: 'Ser de una forma conmigo y otra con los demás',
        },
      },
    ],
  },
  {
    id: 'trust.feeling_closest',
    audience: 'general',
    text: {
      'pt-BR': 'Em que momento você se sente mais perto de alguém?',
      en: 'When do you feel closest to someone?',
      es: '¿En qué momento te sientes más cerca de alguien?',
    },
    options: [
      {
        id: 'long_conversation',
        text: {
          'pt-BR': 'Numa conversa longa e sem pressa',
          en: 'In a long, unhurried conversation',
          es: 'En una charla larga y sin prisa',
        },
      },
      {
        id: 'laughing_together',
        text: {
          'pt-BR': 'Rindo junto de alguma bobagem',
          en: 'Laughing together at something silly',
          es: 'Riéndonos de alguna tontería',
        },
      },
      {
        id: 'through_hard_times',
        text: {
          'pt-BR': 'Passando por algo difícil lado a lado',
          en: 'Getting through something hard together',
          es: 'Atravesando algo difícil lado a lado',
        },
      },
      {
        id: 'comfortable_silence',
        text: {
          'pt-BR': 'Num silêncio gostoso, cada um na sua',
          en: 'In a cosy silence, each doing our own thing',
          es: 'En un silencio cómodo, cada quien en lo suyo',
        },
      },
    ],
  },
  {
    id: 'trust.peace_of_mind',
    audience: 'general',
    insight: 'trust.consistency',
    text: {
      'pt-BR': 'O que te dá mais tranquilidade numa relação?',
      en: 'What gives you the most peace of mind in a relationship?',
      es: '¿Qué te da más tranquilidad en una relación?',
    },
    options: [
      {
        id: 'knowing_feelings',
        text: {
          'pt-BR': 'Saber com clareza o que a pessoa sente',
          en: 'Knowing clearly how the other person feels',
          es: 'Saber con claridad qué siente la otra persona',
        },
      },
      {
        id: 'words_match_actions',
        text: {
          'pt-BR': 'Palavras e atitudes que combinam',
          en: 'Words and actions that match',
          es: 'Palabras y acciones que coinciden',
        },
      },
      {
        id: 'freedom_without_pressure',
        text: {
          'pt-BR': 'Liberdade, sem cobrança o tempo todo',
          en: 'Freedom, without constant checking up',
          es: 'Libertad, sin reclamos todo el tiempo',
        },
      },
    ],
  },
] satisfies QuizQuestion[]
