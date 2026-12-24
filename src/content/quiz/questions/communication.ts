import type { QuizQuestion } from '../types.ts'

/** Communication. */
export default [
  {
    id: 'communication.voicing_disagreement',
    audience: 'general',
    insight: 'respect.different_opinions',
    text: {
      'pt-BR': 'Quando você discorda do seu par, como costuma dizer isso?',
      en: 'When you disagree with your partner, how do you usually say so?',
      es: 'Cuando no estás de acuerdo con tu pareja, ¿cómo sueles decirlo?',
    },
    options: [
      {
        id: 'straight_talk',
        text: { 'pt-BR': 'Sem rodeios', en: 'Straight to the point', es: 'Sin rodeos' },
      },
      {
        id: 'careful_words',
        text: {
          'pt-BR': 'Com cuidado, escolhendo as palavras',
          en: 'Carefully, choosing my words',
          es: 'Con cuidado, eligiendo las palabras',
        },
      },
      {
        id: 'questions_first',
        text: {
          'pt-BR': 'Com perguntas, para entender o outro lado',
          en: 'With questions, to understand their side',
          es: 'Con preguntas, para entender su lado',
        },
      },
      {
        id: 'later_calmly',
        text: {
          'pt-BR': 'Depois, quando o clima estiver calmo',
          en: 'Later, once things have calmed down',
          es: 'Después, cuando el ambiente esté tranquilo',
        },
      },
    ],
  },
  {
    id: 'communication.time_after_argument',
    audience: 'general',
    insight: 'communication.timing_matters',
    text: {
      'pt-BR':
        'Depois de uma discussão, quanto tempo você costuma precisar para conversar de novo?',
      en: 'After an argument, how long do you usually need before talking again?',
      es: 'Después de una discusión, ¿cuánto tiempo sueles necesitar para volver a hablar?',
    },
    options: [
      {
        id: 'right_away',
        text: {
          'pt-BR': 'Nenhum, prefiro conversar logo',
          en: 'None, I’d rather talk straight away',
          es: 'Nada, prefiero hablar enseguida',
        },
      },
      {
        id: 'few_minutes',
        text: { 'pt-BR': 'Alguns minutos', en: 'A few minutes', es: 'Unos minutos' },
      },
      {
        id: 'few_hours',
        text: { 'pt-BR': 'Algumas horas', en: 'A few hours', es: 'Unas horas' },
      },
      {
        id: 'night_of_sleep',
        text: {
          'pt-BR': 'Uma noite de sono',
          en: 'A good night’s sleep',
          es: 'Una noche de sueño',
        },
      },
    ],
  },
  {
    id: 'communication.apology_that_works',
    audience: 'general',
    insight: 'trust.repair_after_mistakes',
    text: {
      'pt-BR': 'Que tipo de pedido de desculpas funciona melhor com você?',
      en: 'What kind of apology works best for you?',
      es: '¿Qué tipo de disculpa funciona mejor contigo?',
    },
    options: [
      {
        id: 'specific_words',
        text: {
          'pt-BR': 'Palavras sinceras e específicas',
          en: 'Sincere, specific words',
          es: 'Palabras sinceras y concretas',
        },
      },
      {
        id: 'changed_behaviour',
        text: {
          'pt-BR': 'Ver a atitude mudar',
          en: 'Seeing the behaviour change',
          es: 'Ver un cambio de actitud',
        },
      },
      {
        id: 'caring_gesture',
        text: {
          'pt-BR': 'Um gesto de carinho',
          en: 'A caring gesture',
          es: 'Un gesto de cariño',
        },
      },
      {
        id: 'talk_it_through',
        text: {
          'pt-BR': 'Uma conversa sobre o que houve',
          en: 'A talk about what happened',
          es: 'Una charla sobre lo que pasó',
        },
      },
    ],
  },
  {
    id: 'communication.important_talk_channel',
    audience: 'general',
    text: {
      'pt-BR': 'Para uma conversa importante, qual meio você prefere?',
      en: 'For an important conversation, which way do you prefer?',
      es: 'Para una conversación importante, ¿qué medio prefieres?',
    },
    options: [
      {
        id: 'in_person',
        text: { 'pt-BR': 'Pessoalmente', en: 'In person', es: 'En persona' },
      },
      {
        id: 'phone_call',
        text: { 'pt-BR': 'Numa ligação', en: 'On a phone call', es: 'En una llamada' },
      },
      {
        id: 'text_message',
        text: {
          'pt-BR': 'Por mensagem, com calma',
          en: 'By text, taking my time',
          es: 'Por mensaje, con calma',
        },
      },
    ],
  },
  {
    id: 'communication.receiving_feedback',
    audience: 'general',
    text: {
      'pt-BR': 'Se o seu par quiser apontar algo que incomoda, como você prefere ouvir?',
      en: 'If your partner wants to point out something that bothers them, how would you like to hear it?',
      es: 'Si tu pareja quiere señalarte algo que le molesta, ¿cómo prefieres escucharlo?',
    },
    options: [
      {
        id: 'on_the_spot',
        text: {
          'pt-BR': 'Na hora, para não acumular',
          en: 'Straight away, so it doesn’t build up',
          es: 'En el momento, para que no se acumule',
        },
      },
      {
        id: 'quiet_moment',
        text: {
          'pt-BR': 'Depois, num momento tranquilo',
          en: 'Later, at a quiet moment',
          es: 'Después, en un momento tranquilo',
        },
      },
      {
        id: 'with_examples',
        text: {
          'pt-BR': 'Com exemplos e uma sugestão',
          en: 'With examples and a suggestion',
          es: 'Con ejemplos y una sugerencia',
        },
      },
    ],
  },
  {
    id: 'communication.joke_in_argument',
    audience: 'general',
    insight: 'respect.kind_humor',
    text: {
      'pt-BR': 'Para você, uma piada no meio de uma discussão…',
      en: 'For you, a joke in the middle of an argument…',
      es: 'Para ti, una broma en medio de una discusión…',
    },
    options: [
      {
        id: 'lightens_mood',
        text: {
          'pt-BR': 'Ajuda a aliviar o clima',
          en: 'Helps lighten the mood',
          es: 'Ayuda a aliviar el ambiente',
        },
      },
      {
        id: 'only_if_gentle',
        text: {
          'pt-BR': 'Só funciona se for leve',
          en: 'Only works if it’s gentle',
          es: 'Solo funciona si es ligera',
        },
      },
      {
        id: 'save_for_later',
        text: {
          'pt-BR': 'Fica melhor guardada para depois',
          en: 'Is best saved for later',
          es: 'Queda mejor para después',
        },
      },
    ],
  },
  {
    id: 'communication.when_venting',
    audience: 'general',
    insight: 'communication.listen_to_understand',
    text: {
      'pt-BR': 'Quando você desabafa, o que espera de quem escuta?',
      en: 'When you vent, what do you hope for from the person listening?',
      es: 'Cuando te desahogas, ¿qué esperas de quien te escucha?',
    },
    options: [
      {
        id: 'just_listen',
        text: {
          'pt-BR': 'Só que me escute',
          en: 'Just to be listened to',
          es: 'Solo que me escuche',
        },
      },
      {
        id: 'practical_advice',
        text: {
          'pt-BR': 'Conselhos práticos',
          en: 'Practical advice',
          es: 'Consejos prácticos',
        },
      },
      {
        id: 'helpful_questions',
        text: {
          'pt-BR': 'Perguntas que me ajudem a pensar',
          en: 'Questions that help me think',
          es: 'Preguntas que me ayuden a pensar',
        },
      },
    ],
  },
  {
    id: 'communication.deep_conversations',
    audience: 'general',
    text: {
      'pt-BR': 'Com que frequência você gosta de ter conversas profundas?',
      en: 'How often do you enjoy having deep conversations?',
      es: '¿Con qué frecuencia te gusta tener conversaciones profundas?',
    },
    options: [
      {
        id: 'almost_daily',
        text: { 'pt-BR': 'Quase todo dia', en: 'Almost every day', es: 'Casi todos los días' },
      },
      {
        id: 'now_and_then',
        text: {
          'pt-BR': 'De vez em quando, sem forçar',
          en: 'Now and then, without forcing it',
          es: 'De vez en cuando, sin forzar',
        },
      },
      {
        id: 'light_talk',
        text: {
          'pt-BR': 'Prefiro conversas leves',
          en: 'I prefer lighter conversations',
          es: 'Prefiero conversaciones ligeras',
        },
      },
    ],
  },
  {
    id: 'communication.texting_style',
    audience: 'general',
    text: {
      'pt-BR': 'Como são as suas mensagens de texto?',
      en: 'What are your text messages like?',
      es: '¿Cómo son tus mensajes de texto?',
    },
    options: [
      {
        id: 'short_and_direct',
        text: {
          'pt-BR': 'Curtas e diretas',
          en: 'Short and to the point',
          es: 'Cortos y directos',
        },
      },
      {
        id: 'long_letters',
        text: {
          'pt-BR': 'Longas, parecem cartas',
          en: 'Long, almost like letters',
          es: 'Largos, parecen cartas',
        },
      },
      {
        id: 'emoji_heavy',
        text: {
          'pt-BR': 'Cheias de emojis e figurinhas',
          en: 'Full of emojis and stickers',
          es: 'Llenos de emojis y stickers',
        },
      },
      {
        id: 'voice_notes',
        text: {
          'pt-BR': 'Prefiro mandar áudio',
          en: 'I’d rather send voice notes',
          es: 'Prefiero mandar audios',
        },
      },
    ],
  },
  {
    id: 'communication.asking_for_what_you_need',
    audience: 'general',
    insight: 'communication.say_what_you_need',
    text: {
      'pt-BR': 'Quando você precisa de algo do seu par, como costuma pedir?',
      en: 'When you need something from your partner, how do you usually ask?',
      es: 'Cuando necesitas algo de tu pareja, ¿cómo sueles pedirlo?',
    },
    options: [
      {
        id: 'ask_directly',
        text: {
          'pt-BR': 'Peço com todas as letras',
          en: 'I ask clearly and directly',
          es: 'Lo pido de forma directa',
        },
      },
      {
        id: 'drop_hints',
        text: {
          'pt-BR': 'Dou umas indiretas',
          en: 'I drop a few hints',
          es: 'Lanzo algunas indirectas',
        },
      },
      {
        id: 'wait_to_be_noticed',
        text: {
          'pt-BR': 'Espero que a pessoa perceba',
          en: 'I wait for them to notice',
          es: 'Espero a que se dé cuenta',
        },
      },
      {
        id: 'handle_it_myself',
        text: {
          'pt-BR': 'Acabo resolvendo por conta própria',
          en: 'I end up handling it myself',
          es: 'Termino resolviéndolo por mi cuenta',
        },
      },
    ],
  },
] satisfies QuizQuestion[]
