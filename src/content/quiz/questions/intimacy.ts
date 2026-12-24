import type { QuizQuestion } from '../types.ts'

/** Intimacy and personal boundaries. Comfort, consent and respect; never explicit. */
export default [
  {
    id: 'intimacy.signs_of_wanting_closeness',
    audience: 'mature',
    insight: 'consent.ask_and_check',
    text: {
      'pt-BR': 'Como você gosta que alguém mostre que quer ficar mais perto de você?',
      en: 'How do you like someone to show they’d like to get closer to you?',
      es: '¿Cómo te gusta que alguien te muestre que quiere acercarse más?',
    },
    options: [
      {
        id: 'saying_it_plainly',
        text: {
          'pt-BR': 'Dizendo com palavras, sem rodeios',
          en: 'Saying it plainly, in words',
          es: 'Diciéndolo con palabras, sin rodeos',
        },
      },
      {
        id: 'small_gestures',
        text: {
          'pt-BR': 'Com pequenos gestos, aos poucos',
          en: 'Through small gestures, bit by bit',
          es: 'Con pequeños gestos, poco a poco',
        },
      },
      {
        id: 'more_time_alone',
        text: {
          'pt-BR': 'Propondo mais tempo a sós',
          en: 'Suggesting more time alone together',
          es: 'Proponiendo más tiempo a solas',
        },
      },
      {
        id: 'a_look_and_a_smile',
        text: {
          'pt-BR': 'Com um olhar e um sorriso primeiro',
          en: 'With a look and a smile first',
          es: 'Con una mirada y una sonrisa primero',
        },
      },
    ],
  },
  {
    id: 'intimacy.being_asked_first',
    audience: 'mature',
    insight: 'consent.silence_is_not_yes',
    text: {
      'pt-BR': 'Antes de um primeiro beijo ou de um carinho novo, como você gosta que perguntem?',
      en: 'Before a first kiss or a new kind of affection, how do you like to be asked?',
      es: 'Antes de un primer beso o un gesto de cariño nuevo, ¿cómo te gusta que te pregunten?',
    },
    options: [
      {
        id: 'directly',
        text: {
          'pt-BR': 'Direto: “posso?”',
          en: 'Directly: “May I?”',
          es: 'Directo: “¿puedo?”',
        },
      },
      {
        id: 'read_the_mood_and_ask',
        text: {
          'pt-BR': 'Sentindo o clima e perguntando mesmo assim',
          en: 'Reading the mood and asking anyway',
          es: 'Leyendo el ambiente y preguntando igual',
        },
      },
      {
        id: 'talk_beforehand',
        text: {
          'pt-BR': 'Numa conversa antes, com leveza',
          en: 'In a light chat beforehand',
          es: 'En una charla previa, con naturalidad',
        },
      },
      {
        id: 'i_take_the_lead',
        text: {
          'pt-BR': 'Prefiro tomar a iniciativa',
          en: 'I’d rather make the first move',
          es: 'Prefiero tomar la iniciativa',
        },
      },
    ],
  },
  {
    id: 'intimacy.pace_of_closeness',
    audience: 'mature',
    text: {
      'pt-BR': 'Em que ritmo você gosta que a intimidade cresça?',
      en: 'At what pace do you like closeness to grow?',
      es: '¿A qué ritmo te gusta que crezca la intimidad?',
    },
    options: [
      {
        id: 'slowly',
        text: {
          'pt-BR': 'Devagar, com tempo para confiar',
          en: 'Slowly, with time to build trust',
          es: 'Despacio, con tiempo para confiar',
        },
      },
      {
        id: 'naturally',
        text: {
          'pt-BR': 'No ritmo natural, sem planejar',
          en: 'Naturally, without planning it',
          es: 'A su ritmo natural, sin planearlo',
        },
      },
      {
        id: 'agreed_steps',
        text: {
          'pt-BR': 'Combinando cada passo numa conversa',
          en: 'Agreeing on each step by talking',
          es: 'Acordando cada paso al conversar',
        },
      },
    ],
  },
  {
    id: 'intimacy.when_you_say_not_now',
    audience: 'mature',
    insight: 'respect.no_pressure',
    text: {
      'pt-BR': 'Quando você diz “agora não” a um carinho, o que espera da outra pessoa?',
      en: 'When you say “not now” to affection, what do you hope the other person does?',
      es: 'Cuando dices “ahora no” a un gesto de cariño, ¿qué esperas de la otra persona?',
    },
    options: [
      {
        id: 'respect_without_explanation',
        text: {
          'pt-BR': 'Que respeite, sem pedir explicação',
          en: 'Respects it, no explanation needed',
          es: 'Que lo respete, sin pedir explicaciones',
        },
      },
      {
        id: 'stay_close_another_way',
        text: {
          'pt-BR': 'Que fique por perto de outro jeito',
          en: 'Stays close in another way',
          es: 'Que siga cerca de otra forma',
        },
      },
      {
        id: 'check_in_later',
        text: {
          'pt-BR': 'Que pergunte depois como estou',
          en: 'Checks in with me later',
          es: 'Que luego me pregunte cómo estoy',
        },
      },
      {
        id: 'not_take_it_personally',
        text: {
          'pt-BR': 'Que não leve para o lado pessoal',
          en: 'Doesn’t take it personally',
          es: 'Que no se lo tome como algo personal',
        },
      },
    ],
  },
  {
    id: 'intimacy.feeling_at_ease',
    audience: 'mature',
    insight: 'consent.any_time_stop',
    text: {
      'pt-BR': 'O que mais te deixa à vontade num momento íntimo a dois?',
      en: 'What helps you feel most at ease in an intimate moment for two?',
      es: '¿Qué te hace sentir más a gusto en un momento íntimo en pareja?',
    },
    options: [
      {
        id: 'calm_and_unhurried',
        text: {
          'pt-BR': 'Um ambiente calmo e sem pressa',
          en: 'A calm setting and no rush',
          es: 'Un ambiente tranquilo y sin prisa',
        },
      },
      {
        id: 'deep_trust',
        text: {
          'pt-BR': 'Já ter muita confiança na pessoa',
          en: 'Already trusting the other person deeply',
          es: 'Tener ya mucha confianza en la otra persona',
        },
      },
      {
        id: 'lightness_and_laughter',
        text: {
          'pt-BR': 'Leveza e algumas risadas',
          en: 'Lightness and a few laughs',
          es: 'Ligereza y algunas risas',
        },
      },
      {
        id: 'free_to_change_my_mind',
        text: {
          'pt-BR': 'Saber que posso mudar de ideia a qualquer hora',
          en: 'Knowing I can change my mind anytime',
          es: 'Saber que puedo cambiar de idea cuando quiera',
        },
      },
    ],
  },
  {
    id: 'intimacy.saying_something_feels_off',
    audience: 'mature',
    insight: 'boundaries.say_no_kindly',
    text: {
      'pt-BR': 'Se algo deixar você desconfortável num momento a dois, como prefere avisar?',
      en: 'If something makes you uncomfortable in a moment together, how would you rather say so?',
      es: 'Si algo te incomoda en un momento a solas, ¿cómo prefieres decirlo?',
    },
    options: [
      {
        id: 'say_it_right_away',
        text: {
          'pt-BR': 'Falo na hora, com calma',
          en: 'I say it right away, calmly',
          es: 'Lo digo en el momento, con calma',
        },
      },
      {
        id: 'agreed_signal',
        text: {
          'pt-BR': 'Com um sinal que combinamos antes',
          en: 'With a signal we agreed on',
          es: 'Con una señal que acordamos antes',
        },
      },
      {
        id: 'pause_and_talk_later',
        text: {
          'pt-BR': 'Peço uma pausa e conversamos depois',
          en: 'I ask for a pause and we talk later',
          es: 'Pido una pausa y lo hablamos después',
        },
      },
      {
        id: 'lighten_the_mood',
        text: {
          'pt-BR': 'Mudo o clima com uma brincadeira',
          en: 'I change the mood with a joke',
          es: 'Cambio el ambiente con una broma',
        },
      },
    ],
  },
  {
    id: 'intimacy.sharing_the_past',
    audience: 'general',
    insight: 'boundaries.healthy_limits',
    text: {
      'pt-BR': 'Sobre relacionamentos passados, quanto você gosta de contar?',
      en: 'How much do you like to share about past relationships?',
      es: '¿Cuánto te gusta contar sobre relaciones pasadas?',
    },
    options: [
      {
        id: 'tell_everything',
        text: {
          'pt-BR': 'Tudo, sem segredos',
          en: 'Everything, no secrets',
          es: 'Todo, sin secretos',
        },
      },
      {
        id: 'the_essentials',
        text: {
          'pt-BR': 'O essencial, quando surgir',
          en: 'The essentials, when it comes up',
          es: 'Lo esencial, cuando surja',
        },
      },
      {
        id: 'leave_it_behind',
        text: {
          'pt-BR': 'Prefiro deixar o passado para trás',
          en: 'I’d rather leave the past behind',
          es: 'Prefiero dejar el pasado atrás',
        },
      },
    ],
  },
  {
    id: 'intimacy.posting_about_us',
    audience: 'general',
    insight: 'boundaries.digital',
    text: {
      'pt-BR': 'O que você acha de postar sobre a relação nas redes sociais?',
      en: 'How do you feel about posting about your relationship on social media?',
      es: '¿Qué opinas de publicar sobre la relación en redes sociales?',
    },
    options: [
      {
        id: 'share_good_moments',
        text: {
          'pt-BR': 'Gosto de compartilhar os bons momentos',
          en: 'I like sharing the good moments',
          es: 'Me gusta compartir los buenos momentos',
        },
      },
      {
        id: 'agree_first',
        text: {
          'pt-BR': 'Tudo bem, desde que a gente combine antes',
          en: 'Fine, as long as we agree first',
          es: 'Bien, siempre que lo acordemos antes',
        },
      },
      {
        id: 'now_and_then',
        text: {
          'pt-BR': 'De vez em quando, algo bem discreto',
          en: 'Now and then, something low-key',
          es: 'De vez en cuando, algo discreto',
        },
      },
      {
        id: 'keep_it_offline',
        text: {
          'pt-BR': 'Prefiro manter fora das redes',
          en: 'I’d rather keep it offline',
          es: 'Prefiero dejarla fuera de las redes',
        },
      },
    ],
  },
  {
    id: 'intimacy.talking_about_limits',
    audience: 'general',
    insight: 'boundaries.boundaries_change',
    text: {
      'pt-BR': 'Como você prefere falar sobre os seus limites com alguém?',
      en: 'How would you rather talk about your limits with someone?',
      es: '¿Cómo prefieres hablar de tus límites con alguien?',
    },
    options: [
      {
        id: 'early_on',
        text: {
          'pt-BR': 'Logo no começo, para não ficar dúvida',
          en: 'Early on, so there’s no doubt',
          es: 'Desde el principio, para que no haya dudas',
        },
      },
      {
        id: 'as_things_come_up',
        text: {
          'pt-BR': 'Aos poucos, conforme as situações surgem',
          en: 'Bit by bit, as things come up',
          es: 'Poco a poco, según surjan las situaciones',
        },
      },
      {
        id: 'by_message',
        text: {
          'pt-BR': 'Por mensagem, com tempo para pensar',
          en: 'By message, with time to think',
          es: 'Por mensaje, con tiempo para pensar',
        },
      },
    ],
  },
  {
    id: 'intimacy.phone_privacy',
    audience: 'general',
    insight: 'trust.privacy_and_trust',
    text: {
      'pt-BR': 'Numa relação, como você vê a privacidade do celular?',
      en: 'In a relationship, how do you see phone privacy?',
      es: 'En una relación, ¿cómo ves la privacidad del celular?',
    },
    options: [
      {
        id: 'each_keeps_their_own',
        text: {
          'pt-BR': 'Cada um com o seu, sem espiar',
          en: 'Each keeps their own, no peeking',
          es: 'Cada quien con el suyo, sin espiar',
        },
      },
      {
        id: 'show_if_asked',
        text: {
          'pt-BR': 'Mostro se pedirem, sem problema',
          en: 'I’ll show mine if asked, no problem',
          es: 'Lo muestro si me lo piden, sin problema',
        },
      },
      {
        id: 'fully_shared',
        text: {
          'pt-BR': 'Senhas compartilhadas, nada a esconder',
          en: 'Shared passcodes, nothing to hide',
          es: 'Contraseñas compartidas, nada que ocultar',
        },
      },
    ],
  },
] satisfies QuizQuestion[]
