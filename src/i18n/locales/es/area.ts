// El área +18 y sus experiencias temáticas. Las normas y el texto de consentimiento son
// borradores, a revisar antes de activar el área (docs/milestone-2/step-6).
export default {
  title: 'Área +18',
  tagline: 'Experiencias temáticas privadas para adultos verificados',
  intro:
    'Elige un tema e invita a un match a un espacio privado solo para los dos. Nada explícito: solo un ambiente más agradable para conocerse. Cada experiencia necesita el sí de los dos.',
  link: {
    title: 'Área +18',
    description: 'Experiencias temáticas privadas con tus matches.',
    waiting: { one: '{count} invitación para ti', other: '{count} invitaciones para ti' },
  },
  back: 'Volver a los matches',
  loadFailed: 'No pudimos cargar el área +18. {reason}',
  status: {
    profile_incomplete: {
      title: 'Primero termina tu perfil',
      text: 'Elige un nombre de usuario y un avatar, y luego vuelve.',
      action: 'Terminar el perfil',
    },
    unavailable: {
      title: 'Cerrada por ahora',
      text: 'El área +18 no está disponible en este momento. Todo lo demás del juego funciona como siempre.',
    },
    restricted: {
      title: 'No disponible en tu cuenta',
      text: 'Tu cuenta no puede usar el área +18 ahora mismo.',
    },
    verification_needed: {
      title: 'Hay que confirmar tu edad',
      text: 'Para entrar, un servicio de verificación de edad de confianza debe confirmar que tienes 18 años o más, con una verificación sólida. La fecha de nacimiento que diste, o un CPF válido por sí solo, no basta, y nadie puede confirmar su propia edad.',
      notYet:
        'La verificación de edad aún no está disponible en la app. Cuando lo esté, podrás empezarla aquí.',
      lapsed: 'Una confirmación vale por un tiempo limitado, así que puede que haya que renovarla.',
    },
    agreement_needed: {
      title: 'Lee las normas',
      text: 'Tu edad está confirmada. Lee las normas y acepta seguirlas para entrar.',
      renew: 'Las normas han cambiado desde que las aceptaste. Vuelve a leerlas para continuar.',
      withdrawn: 'Saliste del área +18. Puedes volver aceptando las normas otra vez.',
    },
  },
  eligibility: {
    title: 'Quién puede entrar',
    items: {
      adult:
        'Adultos con la edad confirmada por un servicio de confianza, con una verificación sólida',
      agreed: 'Que han aceptado las normas',
      standing: 'Con la cuenta sin suspensión',
    },
  },
  verified: {
    until: 'Edad confirmada hasta el {date}',
    always: 'Edad confirmada',
  },
  guidelines: {
    title: 'Normas',
    items: {
      adults:
        'Todos aquí son adultos y eligieron estar aquí. Si alguien parece tener menos de 18 años, denúncialo enseguida.',
      consent:
        'Cada experiencia necesita el sí de los dos, cada vez. Un match, o un sí de antes, no es un sí ahora.',
      stop: 'Cualquiera puede parar cuando quiera, sin dar motivos. Parar la termina para los dos enseguida.',
      kind: 'Sé amable y nada explícito. Los mensajes vienen de una lista fija, y no se permite nada explícito.',
      pressure: 'Nunca presiones a nadie, y no insistas después de un no.',
      report: 'Denuncia cualquier cosa que te preocupe. Las denuncias son privadas.',
    },
    version: 'Versión {version}',
    agree: 'He leído las normas y acepto seguirlas.',
    agreeNeeded: 'Acepta las normas para entrar.',
    enter: 'Entrar al área +18',
  },
  privacy: {
    title: 'Tu privacidad',
    items: {
      preferences:
        'Tus preferencias son privadas. Un match solo ve un tema cuando los dos lo eligieron y pueden entrar.',
      ageCheck:
        'La app guarda el resultado de una verificación de edad (quién la hizo, cómo y hasta cuándo), nunca tus documentos.',
      consent:
        'En cada experiencia, la app guarda solo quién aceptó, qué versión del aviso y cuándo.',
      retention:
        'Las experiencias y sus mensajes se borran 90 días después de terminar, salvo que formen parte de una denuncia.',
      leaving: 'Salir del área termina tus experiencias enseguida y borra tus preferencias.',
    },
  },
  preferences: {
    title: 'Tus preferencias',
    description: 'Solo tú ves esto.',
    open: 'Acepto invitaciones a experiencias',
    openHint: 'Los matches que también están en el área pueden invitarte a los temas que elijas.',
    themes: 'Temas que te gustarían',
    save: 'Guardar preferencias',
    saved: 'Tus preferencias se guardaron.',
    noThemes: 'Elige al menos un tema, o desactiva las invitaciones.',
  },
  themes: {
    title: 'Temas',
    activities: {
      conversation: 'Conversación',
      gestures: 'Coqueteo',
      cards: 'Juego de cartas',
      tic_tac_toe: 'Tres en raya',
    },
    off: 'Ya no se ofrece',
  },
  experiences: {
    title: 'Tus experiencias',
    none: 'Aún no hay experiencias. Cuando un match te invite, o invites a alguien, aparecerá aquí.',
    with: '{theme} con {username}',
    open: 'Abrir',
    unknownPlayer: 'Un match',
    unknownTheme: 'Experiencia',
    loadFailed: 'No pudimos cargar tus experiencias. {reason}',
  },
  howItWorks: {
    title: 'Cómo funciona',
    steps: {
      choose: {
        title: 'Elige tus temas',
        text: 'En “Tus preferencias”, marca “Acepto invitaciones a experiencias”, elige los temas que te gustarían y guarda. Solo tú ves tu elección.',
      },
      invite: {
        title: 'Invita a un match',
        text: 'Los matches que también están en el área, y eligieron uno de tus temas, aparecen en “Matches que puedes invitar”.',
      },
      agree: {
        title: 'Empiecen juntos',
        text: 'Cuando los dos acepten, se abre un espacio privado para los dos. Las invitaciones que recibas aparecen en “Tus experiencias”.',
      },
    },
  },
  invites: {
    title: 'Matches que puedes invitar',
    description: 'Cada uno con los temas que los dos eligieron.',
    themes: 'Temas que los dos eligieron',
    invite: 'Invitar',
    checking: 'Revisando tus matches…',
    checkAgain: 'Revisar de nuevo',
    noMatches:
      'Aún no tienes matches. Cuando hagas match con alguien, podrás invitarle desde aquí.',
    notOpen:
      'Primero guarda tus preferencias: marca “Acepto invitaciones a experiencias” y elige al menos un tema. Después, los matches que puedes invitar aparecen aquí.',
    none: 'Ninguno de tus matches puede recibir una invitación ahora. Un match aparece aquí cuando también está en el área +18, acepta invitaciones y eligió uno de tus temas.',
    more: 'Aquí solo se revisan tus {count} matches más recientes. Para invitar a otra persona, abre su página desde tus matches.',
    loadFailed: 'No pudimos cargar tus matches. {reason}',
    checkFailed: 'No pudimos revisar todos los matches. {reason}',
  },
  leave: {
    label: 'Salir del área +18',
    question:
      '¿Salir del área +18? Tus experiencias terminan ahora, las invitaciones se retiran y tus preferencias se borran. Puedes volver más tarde.',
    confirm: 'Salir',
    keep: 'Quedarme',
    done: 'Saliste del área +18.',
  },
  option: {
    name: 'Experiencia temática',
    description: 'Un espacio privado para los dos en el área +18, con un tema que ambos eligieron.',
    choose: 'Elige un tema',
    none: 'No hay ningún tema al que puedas invitar a {username} ahora. Los dos tienen que aceptar invitaciones y haber elegido el mismo tema.',
    consentTitle: 'Antes de aceptar',
    consent: {
      only: 'Aceptas solo esta experiencia, con {username}.',
      both: '{username} también tiene que aceptar. Nada empieza hasta que los dos acepten.',
      leave:
        'Cualquiera puede salir cuando quiera, sin dar motivos. Salir la termina para los dos enseguida.',
      report: 'Los mensajes vienen de una lista fija. Denuncia cualquier cosa que te incomode.',
    },
    agree: 'Acepto esta experiencia con {username}.',
    agreeNeeded: 'Marca la casilla para aceptar primero.',
    invite: 'Invitar a {username}',
    waiting: 'Esperando a que {username} responda. La invitación caduca {time}.',
    withdrawRequest: 'Retirar invitación',
    incoming: '{username} te invitó a «{theme}».',
    accept: 'Aceptar y empezar',
    decline: 'Ahora no',
    started: 'Tu experiencia «{theme}» ha empezado.',
    enter: 'Abrir la experiencia',
    leave: 'Salir de la experiencia',
    leaveQuestion:
      '¿Salir de esta experiencia? Termina para los dos enseguida. No necesitas dar motivos.',
    confirmLeave: 'Salir',
    keep: 'Quedarme',
  },
  experience: {
    title: '{theme} con {username}',
    back: 'Volver al área +18',
    you: 'Tú',
    pending: 'Esperando a que {username} acepte.',
    incoming: '{username} te invitó. Lee abajo y acepta para empezar.',
    on: 'Los dos están aquí. Cualquiera puede salir cuando quiera.',
    over: 'Esta experiencia ha terminado.',
    gone: 'No encontramos esta experiencia. Puede que haya terminado hace más de un día.',
    unavailable: 'El área +18 no está disponible en tu cuenta ahora mismo.',
    play: 'Jugar juntos',
    safety: 'Seguridad',
    left: 'Saliste de la experiencia. Ha terminado para los dos.',
  },
}
