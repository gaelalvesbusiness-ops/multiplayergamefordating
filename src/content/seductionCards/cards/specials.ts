import { texts } from '../build.ts'
import type { SpecialCard } from '../types.ts'

/**
 * The five special (black) cards. Each changes how the next card is played, in the same turn; the
 * server draws that card at once. A special card has no points of its own.
 */
export default [
  {
    id: 'special.swap_turn',
    effect: 'swap_turn',
    name: texts('Troca de vez', 'Turn swap', 'Cambio de turno'),
    text: texts(
      'Seu par escolhe uma das opções da próxima carta, faz e leva os pontos.',
      'Your partner picks an option on the next card, does it and takes the points.',
      'Tu pareja elige una opción de la próxima carta, la hace y se lleva los puntos.',
    ),
  },
  {
    id: 'special.partner_choice',
    effect: 'partner_choice',
    name: texts('Escolha do parceiro', 'Partner’s pick', 'Elección de la pareja'),
    text: texts(
      'Seu par escolhe qual opção da próxima carta você vai fazer.',
      'Your partner picks which option on the next card you will do.',
      'Tu pareja elige qué opción de la próxima carta vas a hacer.',
    ),
  },
  {
    id: 'special.surprise_question',
    effect: 'surprise_question',
    name: texts('Pergunta surpresa', 'Surprise question', 'Pregunta sorpresa'),
    text: texts(
      'O jogo sorteia uma das opções da próxima carta para você.',
      'The game draws one of the options on the next card for you.',
      'El juego sortea una de las opciones de la próxima carta para ti.',
    ),
  },
  {
    id: 'special.wild_card',
    effect: 'wild_card',
    name: texts('Carta coringa', 'Wild card', 'Comodín'),
    text: texts(
      'A opção que você escolher na próxima carta vale o dobro de pontos.',
      'The option you pick on the next card is worth double points.',
      'La opción que elijas en la próxima carta vale el doble de puntos.',
    ),
  },
  {
    id: 'special.pair_challenge',
    effect: 'pair_challenge',
    name: texts('Desafio em dupla', 'Pair challenge', 'Reto en pareja'),
    text: texts(
      'Vocês dois fazem a opção que você escolher na próxima carta, e os dois levam os pontos.',
      'You both do the option you pick on the next card, and you both take the points.',
      'Los dos hacen la opción que elijas en la próxima carta, y los dos se llevan los puntos.',
    ),
  },
] satisfies SpecialCard[]
