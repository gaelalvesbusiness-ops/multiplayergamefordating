import type { ActivityPack } from '../types.ts'

/**
 * Restricted: the most intimate activities, at level 3. Sensual closeness, never explicit or
 * graphic, always with a way to stop.
 *
 * - Both partners must be verified adults: the 18+ area's checks (private.can_enter_area).
 * - Switched off in the database (couple_activity_packs.is_active) until the client, the lawyer
 *   and each store's rules have been reviewed. See docs/milestone-3/couples-mode.md.
 * - Left out of the Android and iOS builds altogether (nativeBuild.ts): a native build replaces
 *   this file with leftOut.ts, so none of its text is in the app.
 *
 * This is not the Kama Sutra content the client asked about. It's the first reviewed-style pack
 * the framework can carry; anything further needs its own review and its own pack.
 */
export default {
  id: 'intimate',
  restricted: true,
  name: { 'pt-BR': 'Íntimo', en: 'Intimate', es: 'Íntimo' },
  description: {
    'pt-BR': 'Proximidade sensual, sem nada explícito, para adultos verificados.',
    en: 'Sensual closeness, nothing explicit, for verified adults.',
    es: 'Cercanía sensual, sin nada explícito, para adultos verificados.',
  },
  activities: [
    {
      id: 'intimate.just_the_two_of_us',
      focus: 'connection',
      level: 3,
      difficulty: 2,
      minutes: 15,
      needs: ['privacy', 'cushions'],
      title: { 'pt-BR': 'Só nós dois', en: 'Just the two of us', es: 'Solo nosotros dos' },
      text: {
        'pt-BR':
          'Desliguem todas as telas e deitem de frente um para o outro, com pouca luz. Revezem-se dizendo, devagar, o que mais acham atraente no outro.',
        en: 'Switch off every screen and lie facing each other in low light. Take turns saying, slowly, what you find most attractive in the other.',
        es: 'Apaguen todas las pantallas y acuéstense frente a frente, con poca luz. Túrnense para decir, despacio, lo que más les atrae del otro.',
      },
    },
    {
      id: 'intimate.breath_close',
      focus: 'connection',
      level: 3,
      difficulty: 1,
      minutes: 3,
      needs: ['privacy'],
      title: {
        'pt-BR': 'Respiração de perto',
        en: 'Close enough to breathe',
        es: 'Respiración de cerca',
      },
      text: {
        'pt-BR':
          'Sentem-se de frente, perto o bastante para sentir a respiração um do outro, de olhos fechados, por dois minutos.',
        en: 'Sit facing each other, close enough to feel each other’s breath, eyes closed, for two minutes.',
        es: 'Siéntense frente a frente, lo bastante cerca para sentir la respiración del otro, con los ojos cerrados, durante dos minutos.',
      },
    },
    {
      id: 'intimate.kisses_by_invitation',
      focus: 'affection',
      level: 3,
      difficulty: 2,
      minutes: 10,
      needs: ['privacy'],
      title: {
        'pt-BR': 'Beijos a convite',
        en: 'Kisses by invitation',
        es: 'Besos por invitación',
      },
      text: {
        'pt-BR':
          'Um escolhe três lugares, como a bochecha, o pescoço, o ombro ou a mão, e o outro beija ali, devagar, um de cada vez. Depois, troquem.',
        en: 'One names three places, such as a cheek, the neck, a shoulder or a hand, and the other kisses them there, slowly, one at a time. Then switch.',
        es: 'Uno elige tres lugares, como la mejilla, el cuello, el hombro o la mano, y el otro lo besa ahí, despacio, uno a la vez. Después, cambien.',
      },
    },
    {
      id: 'intimate.written_on_your_back',
      focus: 'affection',
      level: 3,
      difficulty: 1,
      minutes: 5,
      needs: ['privacy'],
      title: {
        'pt-BR': 'Escrito nas costas',
        en: 'Written on your back',
        es: 'Escrito en la espalda',
      },
      text: {
        'pt-BR':
          'Com a ponta do dedo, escreva uma palavra de carinho nas costas do outro, que tenta adivinhar. Três palavras para cada um.',
        en: 'With a fingertip, write a word of affection on your partner’s back for them to guess. Three words each.',
        es: 'Con la punta del dedo, escribe una palabra cariñosa en la espalda del otro, que intenta adivinarla. Tres palabras cada uno.',
      },
    },
    {
      id: 'intimate.yes_no_maybe',
      focus: 'communication',
      level: 3,
      difficulty: 3,
      minutes: 15,
      needs: ['privacy'],
      title: { 'pt-BR': 'Sim, não, talvez', en: 'Yes, no, maybe', es: 'Sí, no, tal vez' },
      text: {
        'pt-BR':
          'Cada um conta um carinho que adora, um que prefere evitar e um que talvez queira experimentar um dia. Só escutem: ninguém precisa fazer nada agora.',
        en: 'Each name one touch you love, one you’d rather avoid and one you might like to try one day. Just listen: nobody has to do anything now.',
        es: 'Cada uno cuenta una caricia que le encanta, una que prefiere evitar y una que tal vez quiera probar algún día. Solo escuchen: nadie tiene que hacer nada ahora.',
      },
    },
    {
      id: 'intimate.desire_in_three_words',
      focus: 'communication',
      level: 3,
      difficulty: 2,
      minutes: 10,
      needs: ['privacy'],
      title: { 'pt-BR': 'Em três palavras', en: 'In three words', es: 'En tres palabras' },
      text: {
        'pt-BR':
          'Descreva em três palavras como o outro faz você se sentir quando estão bem perto. Depois, explique uma delas.',
        en: 'Describe in three words how your partner makes you feel when you’re very close. Then explain one of them.',
        es: 'Describe en tres palabras cómo te hace sentir el otro cuando están muy cerca. Después, explica una de ellas.',
      },
    },
    {
      id: 'intimate.eyes_closed_guide',
      focus: 'trust',
      level: 3,
      difficulty: 3,
      minutes: 10,
      needs: ['privacy', 'scarf'],
      title: { 'pt-BR': 'De olhos vendados', en: 'Blindfolded', es: 'Con los ojos vendados' },
      text: {
        'pt-BR':
          'Se o outro concordar, cubra os olhos do outro com um lenço macio e guie as mãos do outro até o seu rosto. Tirem o lenço assim que o outro pedir.',
        en: 'If your partner agrees, cover their eyes with a soft scarf and guide their hands to your face. Take it off the moment they ask.',
        es: 'Si el otro está de acuerdo, cúbrele los ojos con un pañuelo suave y guía sus manos hasta tu cara. Quítenlo en cuanto lo pida.',
      },
    },
    {
      id: 'intimate.pause_word',
      focus: 'trust',
      level: 3,
      difficulty: 1,
      minutes: 5,
      needs: [],
      title: { 'pt-BR': 'A palavra de pausa', en: 'The pause word', es: 'La palabra de pausa' },
      text: {
        'pt-BR':
          'Combinem uma palavra que pausa qualquer coisa, a qualquer momento, sem perguntas. Depois, cada um conta por que isso importa.',
        en: 'Agree on a word that pauses anything, at any moment, no questions asked. Then each say why that matters to you.',
        es: 'Acuerden una palabra que pause cualquier cosa, en cualquier momento, sin preguntas. Después, cada uno cuenta por qué le importa.',
      },
    },
    {
      id: 'intimate.shoulder_massage',
      focus: 'comfort',
      level: 3,
      difficulty: 1,
      minutes: 15,
      needs: ['privacy', 'lotion'],
      title: {
        'pt-BR': 'Massagem nos ombros',
        en: 'A shoulder massage',
        es: 'Masaje en los hombros',
      },
      text: {
        'pt-BR':
          'Faça uma massagem lenta nos ombros e no pescoço do outro, perguntando a cada minuto se a pressão e o ritmo estão bons. Depois, troquem.',
        en: 'Give your partner a slow shoulder and neck massage, asking every minute whether the pressure and pace feel right. Then switch.',
        es: 'Hazle al otro un masaje lento en los hombros y el cuello, preguntando cada minuto si la presión y el ritmo están bien. Después, cambien.',
      },
    },
    {
      id: 'intimate.warm_bath_ritual',
      focus: 'comfort',
      level: 3,
      difficulty: 3,
      minutes: 30,
      needs: ['privacy', 'bath', 'music'],
      title: { 'pt-BR': 'Ritual do banho', en: 'A warm bath ritual', es: 'Ritual del baño' },
      text: {
        'pt-BR':
          'Prepare um banho quentinho para o outro: toalha, perfume, música. Deixe o outro escolher se você fica ou se prefere um tempo só para si.',
        en: 'Prepare a warm bath for your partner: towel, scent, music. Let them choose whether you stay or they’d like some time alone.',
        es: 'Prepárale al otro un baño calentito: toalla, perfume, música. Deja que elija si te quedas o si prefiere un rato a solas.',
      },
    },
    {
      id: 'intimate.close_slow_dance',
      focus: 'romance',
      level: 3,
      difficulty: 1,
      minutes: 5,
      needs: ['privacy', 'music'],
      title: { 'pt-BR': 'Dança colada', en: 'Dancing close', es: 'Baile pegados' },
      text: {
        'pt-BR':
          'Coloquem uma música lenta, abracem-se bem juntinhos e dancem sem falar até a música acabar.',
        en: 'Put on a slow song, hold each other close and dance without talking until the song ends.',
        es: 'Pongan una canción lenta, abrácense bien juntitos y bailen sin hablar hasta que termine la canción.',
      },
    },
    {
      id: 'intimate.first_kiss_again',
      focus: 'romance',
      level: 3,
      difficulty: 2,
      minutes: 10,
      needs: ['privacy'],
      title: { 'pt-BR': 'O primeiro beijo', en: 'The first kiss', es: 'El primer beso' },
      text: {
        'pt-BR':
          'Contem o que cada um lembra do primeiro beijo de vocês. Depois, recriem esse beijo, ou melhorem.',
        en: 'Tell each other what you remember of your first kiss. Then recreate it, or improve on it.',
        es: 'Cuéntense lo que cada uno recuerda de su primer beso. Después, recréenlo, o mejórenlo.',
      },
    },
  ],
} satisfies ActivityPack
