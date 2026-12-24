import type { Prompt } from '../types.ts'

/** Special questions: both players answer, one after the other, the player whose turn it is first. */
export default [
  // 1. Leve
  {
    id: 'special.what_you_have_in_common',
    level: 1,
    text: {
      'pt-BR':
        'Cada um responde: o que você acha que vocês têm em comum, mesmo sem terem conversado sobre isso?',
      en: 'Both of you: what do you think you have in common, even if you’ve never talked about it?',
      es: 'Cada quien responde: ¿qué crees que tienen en común, aunque nunca lo hayan hablado?',
    },
  },
  {
    id: 'special.rare_thing_you_value_in_a_friendship',
    level: 1,
    text: {
      'pt-BR':
        'Cada um responde: o que você mais valoriza numa amizade e acha difícil de encontrar?',
      en: 'Both of you: what do you value most in a friendship, and find hardest to come by?',
      es: 'Cada quien responde: ¿qué es lo que más valoras en una amistad y te cuesta encontrar?',
    },
  },
  {
    id: 'special.what_to_know_about_you_from_the_start',
    level: 1,
    text: {
      'pt-BR':
        'Cada um responde: o que você gostaria que a outra pessoa soubesse sobre você logo de cara?',
      en: 'Both of you: what would you like the other person to know about you right from the start?',
      es: 'Cada quien responde: ¿qué te gustaría que la otra persona supiera de ti desde el principio?',
    },
  },

  // 2. Divertido
  {
    id: 'special.film_genre_of_your_duo',
    level: 2,
    text: {
      'pt-BR':
        'Cada um responde: se vocês fossem uma dupla de cinema, de que gênero seria o filme?',
      en: 'Both of you: if you two were the duo in a film, what genre would it be?',
      es: 'Cada quien responde: si ustedes fueran un dúo de película, ¿de qué género sería?',
    },
  },
  {
    id: 'special.guess_the_other_persons_habit',
    level: 2,
    text: {
      'pt-BR':
        'Cada um responde: que mania você acha que a outra pessoa tem? Quem chegou mais perto?',
      en: 'Both of you: which little habit do you think the other person has? Who got closest?',
      es: 'Cada quien responde: ¿qué manía crees que tiene la otra persona? ¿Quién se acercó más?',
    },
  },
  {
    id: 'special.who_would_get_lost_first',
    level: 2,
    text: {
      'pt-BR':
        'Cada um responde: se vocês viajassem para algum lugar, quem se perderia primeiro, e por quê?',
      en: 'Both of you: if you two went on a trip, who’d get lost first, and why?',
      es: 'Cada quien responde: si viajaran a algún lugar, ¿quién se perdería primero y por qué?',
    },
  },

  // 3. Provocante
  {
    id: 'special.one_word_for_the_other_persons_charm',
    level: 3,
    text: {
      'pt-BR': 'Cada um responde: que palavra resume o charme da outra pessoa?',
      en: 'Both of you: what one word sums up the other person’s charm?',
      es: 'Cada quien responde: ¿qué palabra resume el encanto de la otra persona?',
    },
  },
  {
    id: 'special.direct_subtle_or_playful_flirting',
    level: 3,
    text: {
      'pt-BR': 'Cada um responde: você gosta mais de flerte direto, sutil ou bem-humorado?',
      en: 'Both of you: do you like flirting best when it’s direct, subtle or playful?',
      es: 'Cada quien responde: ¿qué coqueteo te gusta más: directo, sutil o con humor?',
    },
  },
  {
    id: 'special.moment_in_this_game_that_made_you_smile',
    level: 3,
    text: {
      'pt-BR': 'Cada um responde: que momento desta partida te fez sorrir sem querer?',
      en: 'Both of you: which moment of this game made you smile without meaning to?',
      es: 'Cada quien responde: ¿qué momento de esta partida te sacó una sonrisa sin querer?',
    },
  },

  // 4. Íntimo
  {
    id: 'special.attraction_versus_connection',
    level: 4,
    text: {
      'pt-BR': 'Cada um responde: para você, qual é a diferença entre atração e conexão?',
      en: 'Both of you: for you, what’s the difference between attraction and connection?',
      es: 'Cada quien responde: para ti, ¿cuál es la diferencia entre atracción y conexión?',
    },
  },
  {
    id: 'special.simple_moment_over_grand_gestures',
    level: 4,
    text: {
      'pt-BR':
        'Cada um responde: que momento simples a dois você acha mais romântico do que qualquer grande gesto?',
      en: 'Both of you: which simple moment for two feels more romantic to you than any grand gesture?',
      es: 'Cada quien responde: ¿qué momento sencillo para dos te parece más romántico que cualquier gran gesto?',
    },
  },
  {
    id: 'special.taking_good_care_of_your_heart',
    level: 4,
    text: {
      'pt-BR': 'Cada um responde: o que alguém precisa saber para cuidar bem do seu coração?',
      en: 'Both of you: what does someone need to know to take good care of your heart?',
      es: 'Cada quien responde: ¿qué necesita saber alguien para cuidar bien de tu corazón?',
    },
  },
] satisfies Prompt[]
