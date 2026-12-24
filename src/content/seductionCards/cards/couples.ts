import { act, ask, texts } from '../build.ts'
import type { StandardCard } from '../types.ts'

/**
 * Couples challenges: dealt only to two players who are in Modo Casal together. Every option can
 * be done in person or on a call, and none needs touching. Those with a Provocante (+3) option are
 * dealt only in level 3 games.
 */
export default [
  {
    id: 'couples.how_we_met',
    category: 'couples',
    options: {
      a: ask(
        1,
        'Como vocês dois se conheceram, do seu ponto de vista?',
        'How did the two of you meet, from your point of view?',
        '¿Cómo se conocieron ustedes dos, desde tu punto de vista?',
      ),
      b: act(
        2,
        'Reencene com o seu par, em um minuto, a primeira conversa de vocês.',
        'Act out your first conversation with your partner, in one minute.',
        'Representa con tu pareja, en un minuto, su primera conversación.',
      ),
    },
  },
  {
    id: 'couples.secret_name',
    category: 'couples',
    options: {
      a: act(
        1,
        'Invente um apelido secreto para o seu par e explique de onde ele veio.',
        'Make up a secret nickname for your partner and explain where it came from.',
        'Inventa un apodo secreto para tu pareja y explica de dónde viene.',
      ),
      b: ask(
        2,
        'Que apelido do seu par você gostaria de ouvir só quando estiverem a sós?',
        'Which nickname would you like your partner to use only when you’re alone?',
        '¿Qué apodo te gustaría que tu pareja usara solo cuando estén a solas?',
      ),
    },
  },
  {
    id: 'couples.thank_you',
    category: 'couples',
    options: {
      a: act(
        1,
        'Agradeça ao seu par por algo pequeno que ele fez e que você nunca comentou.',
        'Thank your partner for something small they did that you never mentioned.',
        'Agradece a tu pareja algo pequeño que hizo y que nunca mencionaste.',
      ),
      b: act(
        2,
        'Diga ao seu par três coisas que fazem você se sentir com sorte por estarem juntos.',
        'Tell your partner three things that make you feel lucky to be together.',
        'Dile a tu pareja tres cosas por las que sientes que tienen suerte de estar juntos.',
      ),
    },
  },
  {
    id: 'couples.future_dream',
    category: 'couples',
    options: {
      a: ask(
        1,
        'Que viagem vocês dois ainda precisam fazer juntos?',
        'Which trip do the two of you still need to take together?',
        '¿Qué viaje les falta hacer juntos?',
      ),
      b: act(
        2,
        'Descreva ao seu par um dia perfeito de vocês daqui a cinco anos.',
        'Describe to your partner a perfect day for the two of you five years from now.',
        'Describe a tu pareja un día perfecto para ustedes dentro de cinco años.',
      ),
    },
    photo: texts(
      'Um lugar que você quer conhecer com o seu par.',
      'A place you want to visit with your partner.',
      'Un lugar que quieres conocer con tu pareja.',
    ),
  },
  {
    id: 'couples.mirror_habit',
    category: 'couples',
    options: {
      a: act(
        2,
        'Imite, com carinho, um hábito do seu par que você acha irresistível.',
        'Lovingly imitate one of your partner’s habits that you find irresistible.',
        'Imita con cariño una costumbre de tu pareja que te parece irresistible.',
      ),
      b: ask(
        2,
        'Que gesto do seu par sempre desmonta você, mesmo numa discussão?',
        'Which of your partner’s gestures always wins you over, even in an argument?',
        '¿Qué gesto de tu pareja siempre te desarma, incluso en una discusión?',
      ),
    },
  },
  {
    id: 'couples.promises',
    category: 'couples',
    options: {
      a: act(
        2,
        'Faça ao seu par uma promessa divertida para a próxima semana.',
        'Make your partner a playful promise for next week.',
        'Hazle a tu pareja una promesa divertida para la próxima semana.',
      ),
      b: act(
        2,
        'Combine com o seu par um pequeno ritual só de vocês, e marquem quando começa.',
        'Agree on a little ritual of your own with your partner, and set when it starts.',
        'Acuerda con tu pareja un pequeño ritual solo de ustedes, y fijen cuándo empieza.',
      ),
    },
    photo: texts(
      'Um objeto que lembra o seu par.',
      'Something that reminds you of your partner.',
      'Un objeto que te recuerda a tu pareja.',
    ),
  },
  {
    id: 'couples.eyes_minute',
    category: 'couples',
    options: {
      a: act(
        2,
        'Olhem-se nos olhos por um minuto, em silêncio, e depois diga o que sentiu.',
        'Look into each other’s eyes for one minute in silence, then say how it felt.',
        'Mírense a los ojos durante un minuto en silencio y después di lo que sentiste.',
      ),
      b: ask(
        2,
        'Qual foi o momento em que você teve certeza do que sentia pelo seu par?',
        'When were you sure of how you felt about your partner?',
        '¿En qué momento tuviste claro lo que sentías por tu pareja?',
      ),
    },
  },
  {
    id: 'couples.date_night',
    category: 'couples',
    options: {
      a: act(
        2,
        'Planeje agora, com o seu par, o próximo encontro de vocês: lugar, roupa e música.',
        'Plan your next date with your partner right now: place, outfit and music.',
        'Planea ahora con tu pareja su próxima cita: lugar, ropa y música.',
      ),
      b: act(
        3,
        'Conte ao seu par como você gostaria que terminasse o próximo encontro de vocês.',
        'Tell your partner how you’d like your next date to end.',
        'Cuéntale a tu pareja cómo te gustaría que terminara su próxima cita.',
      ),
    },
  },
  {
    id: 'couples.surprise_plan',
    category: 'couples',
    options: {
      a: ask(
        2,
        'Que surpresa você adoraria receber do seu par?',
        'What surprise would you love to get from your partner?',
        '¿Qué sorpresa te encantaría recibir de tu pareja?',
      ),
      b: act(
        3,
        'Revele ao seu par uma surpresa ousada que você já pensou em fazer para ele.',
        'Reveal a daring surprise you’ve thought about doing for your partner.',
        'Revela a tu pareja una sorpresa atrevida que has pensado hacerle.',
      ),
    },
  },
  {
    id: 'couples.closer',
    category: 'couples',
    options: {
      a: ask(
        2,
        'O que faz você se sentir mais próximo do seu par quando estão longe?',
        'What makes you feel closest to your partner when you’re apart?',
        '¿Qué te hace sentir más cerca de tu pareja cuando están lejos?',
      ),
      b: act(
        3,
        'Diga ao seu par, olhando nos olhos, o que mais atrai você nele hoje.',
        'Looking your partner in the eye, tell them what attracts you to them most today.',
        'Dile a tu pareja, mirándola a los ojos, lo que más te atrae de ella hoy.',
      ),
    },
  },
] satisfies StandardCard[]
