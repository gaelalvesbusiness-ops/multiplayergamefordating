import { act, ask, texts } from '../build.ts'
import type { StandardCard } from '../types.ts'

/** Flirting: charm, compliments and chemistry. Flertante (+2), some with a Leve (+1) option. */
export default [
  {
    id: 'flirt.pickup_line',
    category: 'flirt',
    options: {
      a: ask(
        1,
        'Qual é a pior cantada que você já ouviu?',
        'What’s the worst pick-up line you’ve ever heard?',
        '¿Cuál es la peor frase para ligar que has oído?',
      ),
      b: act(
        2,
        'Use a sua melhor cantada no seu par, com toda a confiança.',
        'Try your best pick-up line on your partner, with total confidence.',
        'Prueba tu mejor frase para ligar con tu pareja, con total confianza.',
      ),
    },
  },
  {
    id: 'flirt.most_attractive',
    category: 'flirt',
    options: {
      a: ask(
        2,
        'O que é mais atraente para você: inteligência, bom humor ou mistério?',
        'What’s more attractive to you: intelligence, humour or mystery?',
        '¿Qué te atrae más: la inteligencia, el humor o el misterio?',
      ),
      b: ask(
        2,
        'Que detalhe em alguém faz você perder o fio da meada?',
        'What detail about someone makes you lose your train of thought?',
        '¿Qué detalle de alguien te hace perder el hilo?',
      ),
    },
  },
  {
    id: 'flirt.charming_voice',
    category: 'flirt',
    options: {
      a: ask(
        1,
        'Que tipo de voz você acha charmosa?',
        'What kind of voice do you find charming?',
        '¿Qué tipo de voz te parece encantadora?',
      ),
      b: act(
        2,
        'Diga uma frase charmosa ao seu par, no seu tom de voz mais sedutor.',
        'Say something charming to your partner in your most seductive voice.',
        'Dile algo encantador a tu pareja con tu voz más seductora.',
      ),
    },
  },
  {
    id: 'flirt.without_words',
    category: 'flirt',
    options: {
      a: ask(
        2,
        'Como você mostra interesse em alguém sem dizer uma palavra?',
        'How do you show someone you’re interested without saying a word?',
        '¿Cómo muestras interés por alguien sin decir una palabra?',
      ),
      b: ask(
        2,
        'Qual foi o sinal de interesse mais óbvio que você já deixou passar?',
        'What’s the most obvious sign of interest you’ve ever missed?',
        '¿Cuál es la señal de interés más obvia que has pasado por alto?',
      ),
    },
  },
  {
    id: 'flirt.wink',
    category: 'flirt',
    options: {
      a: act(
        1,
        'Pisque para o seu par do jeito mais charmoso que conseguir.',
        'Wink at your partner as charmingly as you can.',
        'Guíñale un ojo a tu pareja de la forma más encantadora que puedas.',
      ),
      b: act(
        2,
        'Faça o seu par rir em 30 segundos, só com charme.',
        'Make your partner laugh within 30 seconds, using only charm.',
        'Haz reír a tu pareja en 30 segundos, solo con encanto.',
      ),
    },
    photo: texts('A sua careta mais engraçada.', 'Your funniest face.', 'Tu cara más graciosa.'),
  },
  {
    id: 'flirt.crush',
    category: 'flirt',
    options: {
      a: ask(
        2,
        'Qual foi a sua paixão platônica mais marcante?',
        'Who was your most memorable crush?',
        '¿Cuál fue tu amor platónico más memorable?',
      ),
      b: ask(
        2,
        'Você já se apaixonou à primeira vista? Como foi?',
        'Have you ever fallen for someone at first sight? What happened?',
        '¿Alguna vez te enamoraste a primera vista? ¿Cómo fue?',
      ),
    },
  },
  {
    id: 'flirt.unforgettable_compliment',
    category: 'flirt',
    options: {
      a: ask(
        1,
        'Que elogio você nunca esqueceu?',
        'Which compliment have you never forgotten?',
        '¿Qué cumplido nunca has olvidado?',
      ),
      b: act(
        2,
        'Elogie o seu par de um jeito que ninguém nunca fez.',
        'Compliment your partner in a way nobody ever has.',
        'Hazle un cumplido a tu pareja como nadie se lo ha hecho nunca.',
      ),
    },
  },
  {
    id: 'flirt.first_message',
    category: 'flirt',
    options: {
      a: ask(
        2,
        'Qual seria a mensagem perfeita para puxar conversa com alguém irresistível?',
        'What would be the perfect message to start chatting with someone irresistible?',
        '¿Cuál sería el mensaje perfecto para empezar a hablar con alguien irresistible?',
      ),
      b: ask(
        2,
        'O que faz uma conversa passar de simpática para cheia de clima?',
        'What turns a friendly chat into one full of chemistry?',
        '¿Qué hace que una conversación pase de simpática a llena de química?',
      ),
    },
  },
  {
    id: 'flirt.dance_floor',
    category: 'flirt',
    options: {
      a: ask(
        1,
        'Você prefere dançar bem perto de alguém ou se soltar na pista?',
        'Would you rather dance close to someone or let loose on the dance floor?',
        '¿Prefieres bailar muy cerca de alguien o soltarte en la pista?',
      ),
      b: act(
        2,
        'Mostre ao seu par o seu passo de dança mais sedutor.',
        'Show your partner your most seductive dance move.',
        'Muéstrale a tu pareja tu paso de baile más seductor.',
      ),
    },
    photo: texts(
      'A capa da música que você dançaria agora.',
      'The cover of the song you’d dance to right now.',
      'La portada de la canción que bailarías ahora.',
    ),
  },
  {
    id: 'flirt.keep_the_mystery',
    category: 'flirt',
    options: {
      a: ask(
        2,
        'O que você deixaria em mistério num primeiro encontro?',
        'What would you keep a mystery on a first date?',
        '¿Qué dejarías en misterio en una primera cita?',
      ),
      b: ask(
        2,
        'Qual é o seu maior trunfo na hora de conquistar alguém?',
        'What’s your secret weapon when you want to win someone over?',
        '¿Cuál es tu mejor arma para conquistar a alguien?',
      ),
    },
  },
  {
    id: 'flirt.bold_move',
    category: 'flirt',
    options: {
      a: ask(
        2,
        'Um pouco de ciúme é charmoso ou é sinal de alerta?',
        'Is a little jealousy charming or a red flag?',
        '¿Un poco de celos es encantador o una señal de alarma?',
      ),
      b: ask(
        2,
        'Qual foi a coisa mais ousada que você já fez para chamar a atenção de alguém?',
        'What’s the boldest thing you’ve ever done to get someone’s attention?',
        '¿Qué es lo más atrevido que has hecho para llamar la atención de alguien?',
      ),
    },
  },
  {
    id: 'flirt.hold_the_gaze',
    category: 'flirt',
    options: {
      a: act(
        1,
        'Encare o seu par por 20 segundos sem rir.',
        'Hold your partner’s gaze for 20 seconds without laughing.',
        'Sostén la mirada de tu pareja durante 20 segundos sin reírte.',
      ),
      b: act(
        2,
        'Descreva, com charme, o que você mais gosta na aparência do seu par.',
        'Describe, charmingly, what you like most about your partner’s looks.',
        'Describe con encanto lo que más te gusta del aspecto de tu pareja.',
      ),
    },
  },
  {
    id: 'flirt.smiling_at_the_screen',
    category: 'flirt',
    options: {
      a: ask(
        2,
        'Que tipo de mensagem deixa você sorrindo para a tela?',
        'What kind of message leaves you smiling at your screen?',
        '¿Qué tipo de mensaje te deja sonriendo a la pantalla?',
      ),
      b: ask(
        2,
        'Emoji de foguinho ou de coração: qual diz mais?',
        'Flame emoji or heart emoji: which says more?',
        'Emoji de fueguito o de corazón: ¿cuál dice más?',
      ),
    },
    photo: texts(
      'O que você está vendo agora.',
      'What you can see right now.',
      'Lo que estás viendo ahora.',
    ),
  },
  {
    id: 'flirt.first_move',
    category: 'flirt',
    options: {
      a: ask(
        1,
        'Na conquista, você prefere tomar a iniciativa ou esperar a outra pessoa?',
        'When flirting, do you prefer to make the first move or wait for the other person?',
        'Al conquistar, ¿prefieres dar el primer paso o esperar a la otra persona?',
      ),
      b: act(
        2,
        'Tome a iniciativa agora: convide o seu par para um encontro imaginário, com todos os detalhes.',
        'Make the first move now: ask your partner out on an imaginary date, with every detail.',
        'Da el primer paso ahora: invita a tu pareja a una cita imaginaria, con todos los detalles.',
      ),
    },
  },
  {
    id: 'flirt.chemistry',
    category: 'flirt',
    options: {
      a: ask(
        2,
        'Como você percebe que existe química com alguém?',
        'How can you tell there’s chemistry with someone?',
        '¿Cómo te das cuenta de que hay química con alguien?',
      ),
      b: act(
        2,
        'Diga ao seu par, de 1 a 10, quanta química você sente agora, e por quê.',
        'Tell your partner how much chemistry you feel right now, from 1 to 10, and why.',
        'Dile a tu pareja cuánta química sientes ahora, del 1 al 10, y por qué.',
      ),
    },
  },
] satisfies StandardCard[]
