export default {
  room: {
    title: 'Sala privada',
    somethingWentWrong: 'Algo salió mal.',
    openFailed: 'No pudimos abrir tu sala. {reason}',
    loadFailed: 'No pudimos cargar tu juego. {reason}',
    backToPlay: 'Ir a Jugar',
    closed: {
      title: 'Esta sala se cerró',
      closedAt: 'Se cerró el {date}. Para volver a jugar, envía una nueva invitación.',
      description: 'Para volver a jugar, envía una nueva invitación.',
      invite: 'Invitar a alguien',
    },
    notFound: {
      title: 'No tienes lugar en esta sala',
      description: 'Esta sala no existe o es privada de otras personas.',
    },
  },
  players: {
    you: 'Tú',
    partner: 'Tu pareja',
  },
  presence: {
    connecting: 'Verificando…',
    unavailable: 'No se sabe',
    away: 'Ausente',
    notHereYet: 'Aún no llega',
    here: 'Está aquí',
  },
  connectionProblem:
    'Tenemos problemas de conexión. Tu juego está a salvo y seguiremos intentándolo.',
  gettingReady: {
    description: {
      connecting: 'Ocupando tu lugar…',
      unavailable: 'Esperando a tu pareja.',
      away: 'Esperando a que llegue tu pareja.',
      here: 'Ustedes ya están en la sala.',
    },
    partnerWantsToPlay: 'Tu pareja quiere jugar.',
    waitingForPartner: 'Esperando a que tu pareja confirme.',
    button: {
      ready: 'Quiero jugar',
      notReady: 'Todavía no quiero jugar',
    },
    badge: {
      ready: 'Quiere jugar',
      notReady: 'Todavía no',
    },
  },
  howToPlay: {
    title: 'Preguntas y retos',
    rules:
      'En tu turno, saca una carta: ustedes la ven al mismo tiempo. Responde la pregunta o enfrenta el reto, y marca la carta como hecha para pasar el turno.',
    noPressure:
      'Ninguna carta es obligatoria. Si una no es para ti, márcala como hecha y sigue adelante.',
  },
  table: {
    yourTurn: 'Es tu turno',
    partnersTurn: 'Es el turno de tu pareja',
    describe: {
      draw: 'Saca una carta.',
      partnerDraws: 'Tu pareja va a sacar una carta.',
      question: 'Responde la pregunta.',
      partnerQuestion: 'Tu pareja está respondiendo.',
      challenge: 'Enfrenta el reto.',
      partnerChallenge: 'Tu pareja está enfrentando el reto.',
    },
    draw: 'Sacar carta',
    done: 'Hecho',
    waitingFor: 'Esperando a {name}',
    waitingForPartner: 'Esperando a tu pareja',
  },
  cardsLeft: { one: 'Queda {count} carta', other: 'Quedan {count} cartas' },
  categories: {
    question: 'Pregunta',
    challenge: 'Reto',
  },
  progress: {
    turn: 'Turno {turn} de {total}',
    completed: { one: '{count} completado', other: '{count} completados' },
    label: 'Turnos completados',
  },
  gameOver: {
    title: 'Fin del juego',
    wholeDeck: 'Ese era todo el mazo. Jugaron todas las cartas.',
    thanks: '¡Gracias por jugar!',
    chemistry: '¡Qué química!',
    turnsCompleted: { one: 'turno completado', other: 'turnos completados' },
    playAgainPrompt:
      '¿Otra partida? El mazo se vuelve a barajar y el juego empieza de nuevo cuando ustedes quieran.',
    playAgain: 'Jugar de nuevo',
  },
  roomCard: {
    startedAt: 'Empezó el {date}',
    openedAt: 'Abierta el {date}',
    status: {
      playing: 'En juego',
      ended: 'Juego terminado',
      open: 'Sala abierta',
    },
    keepPlaying: 'Seguir jugando',
    end: {
      label: 'Terminar juego',
      question: '¿Terminar este juego para ti y tu pareja?',
      confirm: 'Sí, terminar',
    },
    restart: {
      label: 'Reiniciar juego',
      question: '¿Empezar de nuevo para ti y tu pareja? Se perderá el progreso de este juego.',
      confirm: 'Sí, reiniciar',
    },
    close: {
      label: 'Cerrar sala',
      question: '¿Cerrar esta sala para ti y tu pareja? No se podrá volver a abrir.',
      confirm: 'Sí, cerrar',
      keep: 'Mantenerla abierta',
    },
  },
}
