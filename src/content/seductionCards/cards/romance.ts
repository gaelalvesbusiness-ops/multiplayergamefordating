import { act, ask, texts } from '../build.ts'
import type { StandardCard } from '../types.ts'

/**
 * Romance: getting to know each other, sweetly. Mostly Leve (+1), a few Flertante (+2) options.
 * Written for anyone: the other player is 'seu par', 'your partner', 'tu pareja'.
 */
export default [
  {
    id: 'romance.first_impression',
    category: 'romance',
    options: {
      a: ask(
        1,
        'Qual foi a primeira coisa que chamou sua atenção no seu par?',
        'What was the first thing that caught your eye about your partner?',
        '¿Qué fue lo primero que te llamó la atención de tu pareja?',
      ),
      b: ask(
        2,
        'Que tipo de flerte mais desperta o seu interesse?',
        'What kind of flirting gets your attention the most?',
        '¿Qué tipo de coqueteo despierta más tu interés?',
      ),
    },
  },
  {
    id: 'romance.perfect_date',
    category: 'romance',
    options: {
      a: ask(
        1,
        'Como seria o encontro perfeito para vocês dois, do começo ao fim?',
        'What would a perfect date for the two of you look like, from start to finish?',
        '¿Cómo sería la cita perfecta para ustedes dos, de principio a fin?',
      ),
      b: ask(
        1,
        'Que lugar do mundo você gostaria de conhecer com seu par?',
        'Which place in the world would you like to discover with your partner?',
        '¿Qué lugar del mundo te gustaría conocer con tu pareja?',
      ),
    },
    photo: texts(
      'Um lugar perto de você que seria bom para um encontro.',
      'A place near you that would be nice for a date.',
      'Un lugar cerca de ti que sería bueno para una cita.',
    ),
  },
  {
    id: 'romance.song_for_you',
    category: 'romance',
    options: {
      a: act(
        1,
        'Diga qual música combina com o seu par e explique por quê.',
        'Name a song that suits your partner and explain why.',
        'Di qué canción va con tu pareja y explica por qué.',
      ),
      b: ask(
        1,
        'Que música faz você pensar em romance na hora?',
        'Which song makes you think of romance straight away?',
        '¿Qué canción te hace pensar en romance al instante?',
      ),
    },
  },
  {
    id: 'romance.little_gestures',
    category: 'romance',
    options: {
      a: ask(
        1,
        'Que gesto pequeno faz você se sentir especial?',
        'What small gesture makes you feel special?',
        '¿Qué gesto pequeño te hace sentir especial?',
      ),
      b: ask(
        1,
        'Qual foi a coisa mais carinhosa que alguém já fez por você?',
        'What’s the sweetest thing anyone has ever done for you?',
        '¿Qué es lo más tierno que alguien ha hecho por ti?',
      ),
    },
  },
  {
    id: 'romance.three_words',
    category: 'romance',
    options: {
      a: act(
        1,
        'Descreva o seu par em três palavras, sem pensar muito.',
        'Describe your partner in three words, without thinking too hard.',
        'Describe a tu pareja en tres palabras, sin pensarlo mucho.',
      ),
      b: act(
        1,
        'Diga três coisas que você admira no jeito do seu par.',
        'Name three things you admire about the way your partner is.',
        'Di tres cosas que admiras de la forma de ser de tu pareja.',
      ),
    },
  },
  {
    id: 'romance.ideal_sunday',
    category: 'romance',
    options: {
      a: ask(
        1,
        'Como seria um domingo ideal ao lado do seu par?',
        'What would an ideal Sunday with your partner be like?',
        '¿Cómo sería un domingo ideal junto a tu pareja?',
      ),
      b: ask(
        1,
        'Café da manhã sem pressa ou jantar à luz de velas? Por quê?',
        'A slow breakfast or a candlelit dinner? Why?',
        '¿Un desayuno sin prisa o una cena a la luz de las velas? ¿Por qué?',
      ),
    },
    photo: texts(
      'O seu cantinho preferido para relaxar.',
      'Your favourite spot to relax.',
      'Tu rincón favorito para relajarte.',
    ),
  },
  {
    id: 'romance.love_language',
    category: 'romance',
    options: {
      a: ask(
        1,
        'Como você mais gosta de receber carinho: palavras, presentes, tempo junto ou pequenos favores?',
        'How do you most like to receive affection: words, gifts, time together or small favours?',
        '¿Cómo prefieres recibir cariño: palabras, regalos, tiempo compartido o pequeños favores?',
      ),
      b: ask(
        1,
        'Qual é a sua forma favorita de mostrar que gosta de alguém?',
        'What’s your favourite way of showing someone you like them?',
        '¿Cuál es tu forma favorita de demostrar que alguien te gusta?',
      ),
    },
  },
  {
    id: 'romance.romantic_memory',
    category: 'romance',
    options: {
      a: ask(
        1,
        'Qual é a lembrança romântica mais bonita que você guarda?',
        'What’s the most beautiful romantic memory you hold on to?',
        '¿Cuál es el recuerdo romántico más bonito que guardas?',
      ),
      b: ask(
        1,
        'Qual é a surpresa mais romântica que você já viu ou viveu?',
        'What’s the most romantic surprise you’ve ever seen or experienced?',
        '¿Cuál es la sorpresa más romántica que has visto o vivido?',
      ),
    },
  },
  {
    id: 'romance.love_story_film',
    category: 'romance',
    options: {
      a: ask(
        1,
        'Que filme romântico você assistiria de novo com seu par?',
        'Which romantic film would you happily watch again with your partner?',
        '¿Qué película romántica volverías a ver con tu pareja?',
      ),
      b: ask(
        1,
        'Se a sua vida amorosa fosse um filme, qual seria o título?',
        'If your love life were a film, what would it be called?',
        'Si tu vida amorosa fuera una película, ¿cómo se llamaría?',
      ),
    },
  },
  {
    id: 'romance.noticed_something',
    category: 'romance',
    options: {
      a: act(
        1,
        'Conte ao seu par algo que você já reparou e ainda não tinha dito.',
        'Tell your partner something you’ve noticed and never mentioned.',
        'Cuéntale a tu pareja algo que has notado y aún no le habías dicho.',
      ),
      b: act(
        1,
        'Diga ao seu par o que mais faz você sorrir nesta conversa.',
        'Tell your partner what makes you smile most about this conversation.',
        'Dile a tu pareja qué es lo que más te hace sonreír de esta conversación.',
      ),
    },
  },
  {
    id: 'romance.getaway',
    category: 'romance',
    options: {
      a: ask(
        1,
        'Viagem de última hora ou tudo planejado? Como seria a de vocês?',
        'Last-minute trip or everything planned? What would yours be like?',
        '¿Viaje de último minuto o todo planeado? ¿Cómo sería el suyo?',
      ),
      b: ask(
        1,
        'Praia, montanha ou cidade grande para um fim de semana a dois?',
        'Beach, mountains or a big city for a weekend for two?',
        '¿Playa, montaña o gran ciudad para un fin de semana para dos?',
      ),
    },
  },
  {
    id: 'romance.cook_to_impress',
    category: 'romance',
    options: {
      a: ask(
        1,
        'Que prato você prepararia para impressionar seu par?',
        'What dish would you cook to impress your partner?',
        '¿Qué plato prepararías para impresionar a tu pareja?',
      ),
      b: ask(
        1,
        'Qual é a sua ideia de um jantar romântico perfeito?',
        'What’s your idea of a perfect romantic dinner?',
        '¿Cuál es tu idea de una cena romántica perfecta?',
      ),
    },
    photo: texts(
      'Algo gostoso que você tem por perto.',
      'Something tasty you have nearby.',
      'Algo rico que tengas cerca.',
    ),
  },
  {
    id: 'romance.pet_name',
    category: 'romance',
    options: {
      a: act(
        1,
        'Invente um apelido carinhoso para o seu par e explique a escolha.',
        'Come up with an affectionate nickname for your partner and explain it.',
        'Inventa un apodo cariñoso para tu pareja y explica por qué.',
      ),
      b: ask(
        2,
        'Que apelido carinhoso você adoraria ouvir de alguém especial?',
        'What pet name would you love to hear from someone special?',
        '¿Qué apodo cariñoso te encantaría oír de alguien especial?',
      ),
    },
  },
  {
    id: 'romance.what_you_see',
    category: 'romance',
    options: {
      a: ask(
        1,
        'O que você acha mais bonito em um sorriso?',
        'What do you find most beautiful in a smile?',
        '¿Qué te parece más bonito de una sonrisa?',
      ),
      b: act(
        2,
        'Olhe nos olhos do seu par e diga o que você vê.',
        'Look your partner in the eye and say what you see.',
        'Mira a tu pareja a los ojos y di lo que ves.',
      ),
    },
  },
  {
    id: 'romance.love_letter',
    category: 'romance',
    options: {
      a: act(
        1,
        'Comece em voz alta uma carta de amor imaginária para o seu par, com duas frases.',
        'Start an imaginary love letter to your partner, out loud, in two sentences.',
        'Empieza en voz alta una carta de amor imaginaria para tu pareja, en dos frases.',
      ),
      b: ask(
        2,
        'Qual é a coisa mais romântica que você faria se ninguém estivesse olhando?',
        'What’s the most romantic thing you’d do if nobody were watching?',
        '¿Qué es lo más romántico que harías si nadie estuviera mirando?',
      ),
    },
  },
] satisfies StandardCard[]
