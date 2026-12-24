import type { Messages } from '../../types.ts'

export default {
  name: 'Cartas de Seducción',
  deck: {
    heading: '¿Qué baraja?',
    classic: {
      name: 'Clásica',
      description: 'Preguntas y retos para conocerse, una carta a la vez.',
    },
    seduction: {
      name: 'Cartas de Seducción',
      description:
        'Dos opciones en cada carta, puntos y cartas especiales, del romance a la provocación.',
    },
    partnerChose: 'Tu pareja eligió {deck}. Elige la misma para empezar.',
    unavailable: 'Esta baraja no está disponible ahora.',
  },
  level: {
    heading: '¿Hasta dónde puede llegar el juego?',
    hint: 'Solo tú ves tu elección. El juego se queda en el nivel más bajo de los dos.',
    needsArea: 'Provocador necesita el área 18+, con la verificación de edad.',
    partnerChose: 'Tu pareja ya eligió.',
    partnerChoosing: 'Tu pareja todavía no eligió.',
    current: 'Nivel del juego',
    lower: 'Bajar el nivel',
    lowerTo: 'Bajar a {level}',
    lowerHint:
      'Se aplica al instante, solo con tu toque, y nadie pierde puntos. Para subir, empiecen un juego nuevo.',
    cancel: 'Mantener',
  },
  points: { one: '+{count} punto', other: '+{count} puntos' },
  flames: { one: '{count} llama', other: '{count} llamas' },
  table: {
    yourTurn: 'Es tu turno',
    partnersTurn: 'Es el turno de tu pareja',
    draw: 'Sacar una carta',
    describe: {
      draw: 'Saca una carta. Los dos ven la misma, al mismo tiempo.',
      partnerDraws: 'Tu pareja va a sacar una carta.',
      choose: 'Elige una de las dos opciones.',
      chooseForPartner: 'Elige lo que va a hacer tu pareja.',
      chooseForYourself: 'Tu pareja te pasó el turno: elige una opción.',
      partnerChooses: 'Tu pareja está eligiendo una opción.',
      partnerChoosesForYou: 'Tu pareja está eligiendo lo que vas a hacer.',
      doIt: 'Te toca. Cuando termines, toca Hecho.',
      partnerDoes: 'Le toca a tu pareja.',
      bothDo: 'Esta la hacen los dos. Cualquiera puede tocar Hecho.',
    },
    or: 'O',
    option: 'Opción {letter}',
    chosen: 'Elegida',
    kinds: {
      question: 'Pregunta',
      challenge: 'Reto',
    },
    done: 'Hecho · {points}',
    skip: 'Saltar esta carta',
    skipHint: 'Saltar nunca le quita puntos a nadie.',
    waitingFor: 'Esperando a tu pareja',
    cardsLeft: { one: 'Queda {count} carta', other: 'Quedan {count} cartas' },
    score: 'Puntos',
    turnBadge: 'Turno',
    unknownCard: 'Esta carta no está en esta versión de la app. Salten a la siguiente.',
  },
  last: {
    youScored: 'Hiciste {points}.',
    partnerScored: 'Tu pareja hizo {points}.',
    bothScored: 'Los dos hicieron {points}.',
    skipped: 'Carta saltada. Nadie pierde nada.',
    removed: 'La carta salió con el cambio de nivel. El turno sigue con quien lo tenía.',
  },
  special: {
    badge: 'Carta especial',
    next: 'Vale para la carta de abajo',
  },
  photo: {
    consentIntro:
      'Algunas cartas sugieren una foto opcional: quien hace la carta puede enviarla, y la otra persona la ve una sola vez. Solo vale en este juego si los dos están de acuerdo, y una foto nunca vale puntos.',
    consentOn: 'Las fotos están activadas en este juego.',
    consentAgeCheck:
      'Las fotos necesitan una verificación de edad, que todavía no está disponible para ti. Hasta entonces, las cartas se juegan sin fotos.',
    title: 'Foto opcional',
    hint: 'Si quieres, envía una foto de visualización única: {prompt}',
    noPoints: 'No vale puntos, y el turno es el mismo sin ella.',
    offer: 'Enviar una foto',
    close: 'Ahora no',
    preview: 'Así es como {username} va a ver la foto, una sola vez.',
    send: 'Enviar la foto',
    sent: 'Foto enviada. El turno sigue.',
    forCard: 'Para la carta: {card}',
  },
  results: {
    title: 'Fin del juego',
    youWon: 'Hiciste más puntos.',
    partnerWon: 'Tu pareja hizo más puntos.',
    tie: 'Empate. Química por los dos lados.',
    noPoints: 'Esta vez no se hizo ninguna carta.',
    done: { one: '{count} carta hecha', other: '{count} cartas hechas' },
    skipped: { one: '{count} saltada', other: '{count} saltadas' },
    wholeDeck: 'Jugaron todas las cartas.',
    stopped: 'Terminaron el juego.',
    playAgain: 'Jugar de nuevo',
    playAgainPrompt:
      '¿Otra partida? Pueden cambiar el nivel antes de empezar, y las cartas serán otras.',
    history: 'Turno a turno',
    turn: 'Turno {number}',
    outcomes: {
      done: 'Hecha',
      skipped: 'Saltada',
      removed: 'Salió con el nivel',
    },
  },
  howToPlay: {
    title: 'Cómo jugar',
    rules:
      'En tu turno, saca una carta: los dos la ven. Cada carta tiene dos opciones, A y B, que valen de +1 a +3 puntos. Elige una, hazla y toca Hecho para sumar.',
    specials:
      'Las cartas negras son especiales: cambian el turno, dejan elegir a tu pareja, sortean la opción, duplican los puntos o valen para los dos.',
    noPressure:
      'Saltar nunca quita puntos, y cualquiera de los dos puede bajar el nivel en cualquier momento. Las fotos son siempre opcionales y no valen puntos.',
  },
} satisfies Messages['seductionCards']
