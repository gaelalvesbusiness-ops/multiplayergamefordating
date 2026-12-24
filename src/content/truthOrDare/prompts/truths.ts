import type { Prompt } from '../types.ts'

/** Truths: questions the player whose turn it is answers, out loud and honestly. Never explicit. */
export default [
  // 1. Leve
  {
    id: 'truth.laughed_until_you_cried',
    level: 1,
    text: {
      'pt-BR': 'Quando foi a última vez que você riu até chorar? Do quê?',
      en: 'When did you last laugh until you cried? What about?',
      es: '¿Cuándo fue la última vez que te reíste hasta llorar? ¿De qué?',
    },
  },
  {
    id: 'truth.smell_that_feels_like_home',
    level: 1,
    text: {
      'pt-BR': 'Que cheiro faz você se sentir em casa?',
      en: 'Which smell makes you feel at home?',
      es: '¿Qué olor te hace sentir en casa?',
    },
  },
  {
    id: 'truth.place_you_would_return_to',
    level: 1,
    text: {
      'pt-BR': 'De todos os lugares que você já conheceu, para qual voltaria amanhã?',
      en: 'Of all the places you’ve been, which would you go back to tomorrow?',
      es: 'De todos los lugares que conoces, ¿a cuál volverías mañana?',
    },
  },
  {
    id: 'truth.first_live_show',
    level: 1,
    text: {
      'pt-BR': 'Qual foi o primeiro show ou espetáculo que você viu ao vivo?',
      en: 'What was the first gig or show you ever saw live?',
      es: '¿Cuál fue el primer concierto o espectáculo que viste en vivo?',
    },
  },
  {
    id: 'truth.speciality_in_the_kitchen',
    level: 1,
    text: {
      'pt-BR': 'Qual é a sua especialidade na cozinha, nem que seja um ovo mexido caprichado?',
      en: 'What’s your speciality in the kitchen, even if it’s just very good scrambled eggs?',
      es: '¿Cuál es tu especialidad en la cocina, aunque sean unos huevos revueltos bien hechos?',
    },
  },
  {
    id: 'truth.advice_you_still_follow',
    level: 1,
    text: {
      'pt-BR': 'Que conselho você recebeu um dia e leva para a vida até hoje?',
      en: 'What piece of advice were you once given that you still follow today?',
      es: '¿Qué consejo te dieron alguna vez que sigues aplicando hoy?',
    },
  },
  {
    id: 'truth.last_first_time',
    level: 1,
    text: {
      'pt-BR': 'Qual foi a última coisa que você fez pela primeira vez?',
      en: 'What’s the last thing you did for the first time?',
      es: '¿Cuál fue la última cosa que hiciste por primera vez?',
    },
  },
  {
    id: 'truth.film_or_series_for_everyone',
    level: 1,
    text: {
      'pt-BR': 'Se você pudesse fazer todo mundo assistir a um filme ou série, qual seria?',
      en: 'If you could make everyone watch one film or series, which would it be?',
      es: 'Si pudieras hacer que todo el mundo viera una película o serie, ¿cuál sería?',
    },
  },
  {
    id: 'truth.small_win_this_week',
    level: 1,
    text: {
      'pt-BR': 'Que pequena vitória você teve nesta semana, por menor que pareça?',
      en: 'What small win did you have this week, however tiny it seems?',
      es: '¿Qué pequeña victoria tuviste esta semana, por mínima que parezca?',
    },
  },
  {
    id: 'truth.most_used_emoji',
    level: 1,
    text: {
      'pt-BR': 'Qual emoji você mais usa, e o que essa escolha revela sobre você?',
      en: 'Which emoji do you use most, and what does it give away about you?',
      es: '¿Qué emoji usas más y qué revela de ti?',
    },
  },

  // 2. Divertido
  {
    id: 'truth.embarrassing_moment_now_funny',
    level: 2,
    text: {
      'pt-BR': 'Que mico você já pagou e hoje conta dando risada?',
      en: 'Which embarrassing moment of yours can you now tell as a funny story?',
      es: '¿Qué momento vergonzoso tuyo hoy puedes contar entre risas?',
    },
  },
  {
    id: 'truth.cheesy_song_you_know_by_heart',
    level: 2,
    text: {
      'pt-BR': 'Que música brega você sabe cantar do começo ao fim sem errar uma palavra?',
      en: 'Which cheesy song can you sing from start to finish without missing a word?',
      es: '¿Qué canción cursi te sabes de principio a fin sin equivocarte en una palabra?',
    },
  },
  {
    id: 'truth.swap_lives_with_someone_famous',
    level: 2,
    text: {
      'pt-BR': 'Se pudesse trocar de vida com uma pessoa famosa por um dia, quem você escolheria?',
      en: 'If you could swap lives with someone famous for a day, who would you choose?',
      es: 'Si pudieras cambiar de vida con una persona famosa por un día, ¿a quién elegirías?',
    },
  },
  {
    id: 'truth.odd_food_combination',
    level: 2,
    text: {
      'pt-BR': 'Que combinação esquisita de comida você defende com unhas e dentes?',
      en: 'Which odd food combination will you defend to the bitter end?',
      es: '¿Qué combinación rara de comida defiendes a capa y espada?',
    },
  },
  {
    id: 'truth.most_random_online_search',
    level: 2,
    text: {
      'pt-BR': 'Qual foi a coisa mais aleatória que você já pesquisou na internet?',
      en: 'What’s the most random thing you’ve ever looked up online?',
      es: '¿Qué es lo más extraño que has buscado en internet?',
    },
  },
  {
    id: 'truth.most_useless_talent',
    level: 2,
    text: {
      'pt-BR': 'Qual é o seu talento mais inútil, e como você descobriu que tinha esse dom?',
      en: 'What’s your most useless talent, and how did you find out you had it?',
      es: '¿Cuál es tu talento más inútil y cómo descubriste que lo tenías?',
    },
  },
  {
    id: 'truth.pretended_to_be_an_expert',
    level: 2,
    text: {
      'pt-BR': 'Sobre que assunto você já fingiu saber muito mais do que sabia?',
      en: 'Which subject have you pretended to know far more about than you really did?',
      es: '¿De qué tema has fingido saber mucho más de lo que sabías?',
    },
  },
  {
    id: 'truth.role_in_a_zombie_apocalypse',
    level: 2,
    text: {
      'pt-BR': 'Num apocalipse zumbi, qual seria o seu papel no grupo?',
      en: 'In a zombie apocalypse, what would your role in the group be?',
      es: 'En un apocalipsis zombi, ¿cuál sería tu papel en el grupo?',
    },
  },
  {
    id: 'truth.message_to_the_wrong_person',
    level: 2,
    text: {
      'pt-BR': 'Você já mandou uma mensagem para a pessoa errada? O que aconteceu depois?',
      en: 'Have you ever sent a message to the wrong person? What happened next?',
      es: '¿Alguna vez le mandaste un mensaje a la persona equivocada? ¿Qué pasó después?',
    },
  },
  {
    id: 'truth.biggest_fuss_over_nothing',
    level: 2,
    text: {
      'pt-BR': 'Por qual bobagem você já fez o maior drama?',
      en: 'What’s the silliest thing you’ve ever made a huge fuss about?',
      es: '¿Cuál es la tontería por la que has armado más drama?',
    },
  },

  // 3. Provocante
  {
    id: 'truth.most_creative_chat_up_line',
    level: 3,
    text: {
      'pt-BR': 'Qual foi a cantada mais criativa que já usaram com você? Funcionou?',
      en: 'What’s the most creative chat-up line anyone’s ever tried on you? Did it work?',
      es: '¿Cuál es la frase de conquista más creativa que te han dicho? ¿Funcionó?',
    },
  },
  {
    id: 'truth.secret_flirting_weapon',
    level: 3,
    text: {
      'pt-BR': 'Na hora de flertar, qual é a sua arma secreta?',
      en: 'When it comes to flirting, what’s your secret weapon?',
      es: 'A la hora de coquetear, ¿cuál es tu arma secreta?',
    },
  },
  {
    id: 'truth.outfit_that_boosts_confidence',
    level: 3,
    text: {
      'pt-BR': 'Que roupa faz você se sentir mais confiante num encontro?',
      en: 'Which outfit makes you feel most confident on a date?',
      es: '¿Qué ropa te hace sentir con más confianza en una cita?',
    },
  },
  {
    id: 'truth.fictional_character_crush',
    level: 3,
    text: {
      'pt-BR': 'Que personagem de filme ou série já fez seu coração bater mais forte?',
      en: 'Which character from a film or series has made your heart beat faster?',
      es: '¿Qué personaje de película o serie te ha acelerado el corazón?',
    },
  },
  {
    id: 'truth.flirting_by_message_or_in_person',
    level: 3,
    text: {
      'pt-BR': 'Você flerta melhor por mensagem ou cara a cara? Por quê?',
      en: 'Are you better at flirting by message or face to face? Why?',
      es: '¿Coqueteas mejor por mensaje o cara a cara? ¿Por qué?',
    },
  },
  {
    id: 'truth.secret_crush_kept_for_ages',
    level: 3,
    text: {
      'pt-BR': 'Você já guardou uma paixonite em segredo por muito tempo? Chegou a se declarar?',
      en: 'Have you ever kept a crush secret for ages? Did you ever tell them?',
      es: '¿Alguna vez te gustó alguien en secreto durante mucho tiempo? ¿Llegaste a decírselo?',
    },
  },
  {
    id: 'truth.most_romantic_thing_you_did',
    level: 3,
    text: {
      'pt-BR': 'Qual foi a coisa mais romântica que você já fez por alguém?',
      en: 'What’s the most romantic thing you’ve ever done for someone?',
      es: '¿Qué es lo más romántico que has hecho por alguien?',
    },
  },
  {
    id: 'truth.what_makes_you_blush',
    level: 3,
    text: {
      'pt-BR': 'O que é capaz de fazer você corar na mesma hora?',
      en: 'What’s guaranteed to make you blush on the spot?',
      es: '¿Qué es capaz de sonrojarte al instante?',
    },
  },
  {
    id: 'truth.flirting_noticed_much_later',
    level: 3,
    text: {
      'pt-BR': 'Alguém já flertou com você e você só percebeu muito tempo depois?',
      en: 'Has anyone ever flirted with you and you only realised much later?',
      es: '¿Alguna vez alguien coqueteó contigo y te diste cuenta mucho después?',
    },
  },
  {
    id: 'truth.perfect_first_kiss_setting',
    level: 3,
    text: {
      'pt-BR':
        'Debaixo de chuva, ao pôr do sol ou numa noite estrelada: qual é o cenário perfeito para um primeiro beijo?',
      en: 'In the rain, at sunset or on a starry night: what’s the perfect setting for a first kiss?',
      es: 'Bajo la lluvia, al atardecer o en una noche estrellada: ¿cuál es el escenario perfecto para un primer beso?',
    },
  },

  // 4. Íntimo
  {
    id: 'truth.gesture_that_makes_you_feel_wanted',
    level: 4,
    text: {
      'pt-BR': 'Vindo de alguém especial, que gesto faz você se sentir desejável de verdade?',
      en: 'What gesture from someone special makes you feel truly wanted?',
      es: '¿Qué gesto de alguien especial te hace sentir deseable de verdad?',
    },
  },
  {
    id: 'truth.hug_that_disarms_you',
    level: 4,
    text: {
      'pt-BR': 'Que tipo de abraço te desarma por completo?',
      en: 'What kind of hug completely disarms you?',
      es: '¿Qué tipo de abrazo te desarma por completo?',
    },
  },
  {
    id: 'truth.tender_words_you_keep_to_yourself',
    level: 4,
    text: {
      'pt-BR': 'Que coisa carinhosa você sente vontade de dizer, mas costuma guardar só para você?',
      en: 'What tender thing do you often feel like saying but usually keep to yourself?',
      es: '¿Qué cosa cariñosa te dan ganas de decir, pero sueles guardarte?',
    },
  },
  {
    id: 'truth.understood_without_explaining',
    level: 4,
    text: {
      'pt-BR':
        'Você se lembra da última vez que alguém te entendeu sem você precisar explicar nada?',
      en: 'Do you remember the last time someone understood you without you having to explain a thing?',
      es: '¿Recuerdas la última vez que alguien te entendió sin que tuvieras que explicar nada?',
    },
  },
  {
    id: 'truth.side_shown_only_with_trust',
    level: 4,
    text: {
      'pt-BR': 'O que você só mostra para quem já conquistou a sua confiança?',
      en: 'What side of you do you only show to people who’ve earned your trust?',
      es: '¿Qué lado tuyo solo le muestras a quien se ha ganado tu confianza?',
    },
  },
  {
    id: 'truth.beauty_of_someone_opening_up',
    level: 4,
    text: {
      'pt-BR': 'O que você acha mais bonito quando alguém se abre com você?',
      en: 'What do you find most beautiful when someone opens up to you?',
      es: '¿Qué te parece más bonito cuando alguien se abre contigo?',
    },
  },
  {
    id: 'truth.how_you_know_you_are_falling',
    level: 4,
    text: {
      'pt-BR': 'Como você percebe que está começando a se apaixonar?',
      en: 'How do you know you’re starting to fall for someone?',
      es: '¿Cómo te das cuenta de que te estás empezando a enamorar?',
    },
  },
  {
    id: 'truth.words_that_would_melt_you',
    level: 4,
    text: {
      'pt-BR': 'Que frase, dita baixinho, te derreteria na hora?',
      en: 'What could someone say softly that would melt you?',
      es: '¿Qué frase, dicha en voz baja, te derretiría?',
    },
  },
  {
    id: 'truth.kiss_that_says_the_most',
    level: 4,
    text: {
      'pt-BR': 'Beijo na testa, no rosto ou na mão: qual deles diz mais para você?',
      en: 'A kiss on the forehead, the cheek or the hand: which says the most to you?',
      es: 'Un beso en la frente, en la mejilla o en la mano: ¿cuál te dice más?',
    },
  },
  {
    id: 'truth.showing_you_miss_someone',
    level: 4,
    text: {
      'pt-BR': 'Quando bate a saudade de alguém especial, como você demonstra?',
      en: 'When you miss someone special, how do you let them know?',
      es: 'Cuando extrañas a alguien especial, ¿cómo se lo demuestras?',
    },
  },
] satisfies Prompt[]
