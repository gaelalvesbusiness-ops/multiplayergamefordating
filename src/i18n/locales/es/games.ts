export default {
  inviteSomeone: 'Invitar a alguien',
  received: {
    title: 'Recibiste una invitación',
    description: 'Alguien quiere jugar cartas contigo.',
  },
  play: {
    description: 'Abre una sala y reparte la primera carta.',
    gameHeading: 'El juego',
    gameDescription: 'Un mazo solo para ustedes.',
  },
  rooms: {
    heading: 'Tus salas',
    description: 'Salas privadas, cada una con una persona.',
    loadFailed: 'No pudimos cargar tus salas. {reason}',
    empty: 'Todavía no hay salas abiertas. Se abre una en cuanto alguien acepte tu invitación.',
    privateRoom: 'Sala privada',
    ticTacToeRoom: 'Sala de Tres en raya',
    openedAt: 'Abierta el {date}',
  },
  invitations: {
    title: 'Invitaciones',
    description: 'Invita a alguien a una partida para dos.',
    loadFailed: 'No pudimos cargar tus invitaciones. {reason}',
    created: 'Tu invitación está lista. Envía el enlace a una persona.',
    cancelled: 'La invitación se canceló.',
    pendingHeading: 'Pendientes',
    pendingEmpty: 'Aquí aparecen las invitaciones que esperan respuesta.',
    pastHeading: 'Anteriores',
  },
  create: {
    description:
      'Recibes un enlace privado para enviar. Funciona una sola vez y dura 24 horas. Cuando la otra persona acepte, se abre una sala solo para ustedes.',
    creating: 'Creando invitación…',
    create: 'Crear invitación',
  },
  badge: {
    pending: 'Pendiente',
    accepted: 'Aceptada',
    declined: 'Rechazada',
    cancelled: 'Cancelada',
    expired: 'Vencida',
  },
  pending: {
    expires: 'Vence <strong>{timeLeft}</strong> ({date})',
    linkHidden:
      'Para que tu invitación siga siendo privada, el enlace solo aparece en la pestaña donde la creaste. Si perdiste el enlace, cancela esta invitación y crea otra.',
    cancel: 'Cancelar invitación',
    cancelQuestion: '¿Cancelar esta invitación? El enlace dejará de funcionar.',
    confirmCancel: 'Sí, cancelar',
    keep: 'Mantener',
  },
  past: {
    created: 'Creada el {date}',
    createdRoomClosed: 'Creada el {date}. Sala cerrada.',
    openRoom: 'Abrir sala',
  },
  share: {
    linkLabel: 'Enlace de la invitación',
    message: '¡Ven a jugar conmigo en {app}!',
    shareLink: 'Compartir enlace',
    copyLink: 'Copiar enlace',
    copied: 'Copiado',
    copiedStatus: 'Enlace copiado.',
    copyFailed: 'No pudimos copiar el enlace. Está seleccionado, así que puedes copiarlo tú.',
  },
  invite: {
    welcome:
      'Crea una cuenta o entra para responder. Mientras tanto, tu invitación queda guardada aquí.',
    createAccount: 'Crear una cuenta',
    logIn: 'Entrar',
    incompleteTitle: 'Abre el enlace de tu invitación',
    incompleteDescription:
      'No encontramos una invitación aquí. Abre el enlace completo que recibiste o pide uno nuevo a quien te invitó.',
    backHome: 'Volver al Inicio',
  },
  offer: {
    loadFailed: 'No pudimos abrir tu invitación. {reason}',
    seeInvitations: 'Ver tus invitaciones',
    goToPlay: 'Ir a Jugar',
    intro: 'Acepta para abrir una sala privada. Solo ustedes pueden entrar.',
    expires: 'Esta invitación vence {timeLeft}.',
    opening: 'Abriendo tu sala…',
    accept: 'Aceptar',
    declining: 'Rechazando…',
    decline: 'Rechazar',
    endings: {
      youDeclined: {
        title: 'Invitación rechazada',
        description: 'No hay problema. Esa persona puede volver a invitarte cuando quiera.',
      },
      own: {
        title: 'Esta invitación es tuya',
        description:
          'Tú creaste esta invitación, así que no puedes aceptarla. Envía el enlace a alguien.',
      },
      missing: {
        title: 'No encontramos esa invitación',
        description: 'Revisa si abriste el enlace completo o pide uno nuevo a quien te invitó.',
      },
      accepted: {
        title: 'Esta invitación ya se usó',
        description: 'Cada enlace funciona una sola vez. Pide uno nuevo a quien te invitó.',
      },
      declined: {
        title: 'Esta invitación fue rechazada',
        description: '¿Cambiaste de opinión? Pide otra invitación a quien te invitó.',
      },
      cancelled: {
        title: 'Esta invitación fue cancelada',
        description: 'La persona que te invitó canceló la invitación. Pídele otra.',
      },
      expired: {
        title: 'Esta invitación venció',
        description: 'Los enlaces duran 24 horas. Pide uno nuevo a quien te invitó.',
      },
    },
  },
  roomNotice: {
    accepted: 'Tu invitación fue aceptada.',
    goToRoom: 'Ir a la sala',
    notNow: 'Ahora no',
  },
  friends: {
    description: 'Las personas con quienes juegas.',
    invitationsDescription: 'Invita a alguien a jugar y mira quién ya respondió.',
    yourInvitations: 'Tus invitaciones',
    pendingCount: { one: '{count} pendiente', other: '{count} pendientes' },
    sendLink: 'Envía un enlace privado',
    yourFriends: 'Tus amigos',
    yourFriendsDescription: 'Todas las personas que agregues aparecerán aquí.',
  },
}
