// La compañía de IA, Rubi: una IA con quien hablar cuando no hay nadie nuevo a quien conocer.
// Nunca una persona.
export default {
  title: 'Habla con Rubi',
  description:
    'Una compañía de IA para charlar amigablemente mientras no hay nadie nuevo a quien conocer.',
  aiBadge: 'IA',
  aiLabel: 'Compañía de IA',
  avatar: 'Rubi, la compañía de IA',
  disclosure: {
    title: 'Rubi es una IA, no una persona',
    text: 'Las respuestas las escribe una inteligencia artificial y pueden tener errores. Rubi no ve a otros jugadores ni tu cuenta, y nunca se hace pasar por nadie.',
    privacy:
      'Lo que escribes se envía a un servicio de IA, que escribe las respuestas de Rubi. No compartas datos personales, como tu correo, tu teléfono o tus documentos. Tus conversaciones se guardan para que puedas volver a leerlas, y puedes borrarlas cuando quieras.',
  },
  offer: {
    title: '¿Charlas con Rubi mientras esperas?',
    text: 'Rubi es una compañía de IA, no una persona real. Habla de juegos, películas o cualquier tema ligero, y vuelve aquí cuando quieras para conocer gente.',
    accept: 'Hablar con Rubi',
    dismiss: 'Ahora no',
  },
  starters: {
    heading: 'Ideas para empezar',
    funFact: 'Cuéntame una curiosidad',
    opener: 'Dame una buena idea para iniciar una conversación',
    ticTacToe: '¿Cómo puedo jugar mejor al Tres en raya?',
    film: 'Recomiéndame una película ligera',
    hobby: 'Sugiéreme un pasatiempo nuevo',
  },
  composer: {
    label: 'Tu mensaje para Rubi',
    placeholder: 'Escribe un mensaje…',
    send: 'Enviar',
    counter: '{count}/{max}',
    hint: 'Enter envía. Mayúsculas y Enter empiezan una línea nueva.',
  },
  history: {
    heading: 'Conversación con Rubi',
    empty: 'Saluda, o elige una de las ideas de abajo.',
    loadFailed: 'No pudimos cargar la conversación. {reason}',
    earlier: 'Mostrar mensajes anteriores',
    you: 'Tú',
    writing: 'Rubi está escribiendo…',
    withheld: 'Nuestros controles de seguridad retuvieron esta respuesta.',
    blocked: 'No enviado: no pasó nuestros controles de seguridad.',
    noReply: 'No llegó la respuesta. {reason}',
    retry: 'Reintentar',
    testReply: 'Respuesta de prueba',
  },
  usage: {
    left: {
      one: 'Te queda {count} mensaje hoy',
      other: 'Te quedan {count} mensajes hoy',
    },
    reached: 'Ya usaste los mensajes de hoy con Rubi. Vuelve mañana.',
  },
  breakReminder: {
    text: 'Llevas unos {minutes} minutos hablando con Rubi. ¿Qué tal una pausa? Estírate, toma agua o habla con gente que conoces.',
    dismiss: 'Vale',
  },
  stopped: {
    ai_personal_info:
      'Ese mensaje no se envió: parece tener datos personales. Guárdate cosas como correos, teléfonos y documentos.',
    ai_prompt_injection: 'Ese mensaje no se envió: las instrucciones de Rubi no se pueden cambiar.',
    ai_unsafe_input: 'Ese mensaje no se envió: Rubi solo habla de temas ligeros y seguros.',
    unknown: 'Ese mensaje no se envió: no pasó nuestros controles de seguridad.',
  },
  support: {
    title: 'No tienes que pasar por esto a solas',
    text: 'Parece que podrías estar pasando por algo difícil. Rubi es una IA y no puede ayudarte con esto, pero hay personas que sí pueden, ahora mismo.',
    brazil: 'En Brasil, llama al CVV al 188, gratis y a cualquier hora, o chatea en cvv.org.br.',
    elsewhere: 'En otros países, contacta con una línea local de ayuda en crisis.',
    emergency:
      'Si estás en peligro ahora, llama al número de emergencias de tu país (192 o 190 en Brasil).',
  },
  actions: {
    newConversation: 'Nueva conversación',
    keep: 'Seguir hablando',
    end: {
      label: 'Terminar esta conversación',
      question: '¿Terminar esta conversación? Seguirá en tu historial.',
      confirm: 'Terminar',
    },
    deleteConversation: {
      label: 'Borrar esta conversación',
      question: '¿Borrar esta conversación para siempre?',
      confirm: 'Borrar',
    },
    deleteHistory: {
      label: 'Borrar todas mis conversaciones con Rubi',
      question: '¿Borrar todas las conversaciones con Rubi, para siempre?',
      confirm: 'Borrar todo',
      done: 'Se borraron tus conversaciones con Rubi.',
    },
    backToDiscovery: 'Volver a Descubrir',
  },
  past: {
    heading: 'Tus conversaciones',
    empty: 'Tus conversaciones con Rubi aparecen aquí.',
    open: 'Abrir',
    current: 'Actual',
    ended: 'Terminada',
    messages: { one: '{count} mensaje', other: '{count} mensajes' },
    noPreview: 'Sin mensajes',
    endedNotice: 'Esta conversación terminó. Empieza una nueva para seguir hablando.',
  },
  report: {
    button: 'Denunciar',
    title: 'Denunciar esta respuesta',
    reason: '¿Qué tiene de malo?',
    reasons: {
      unsafe: 'Peligrosa o dañina',
      inappropriate: 'Inapropiada',
      inaccurate: 'Incorrecta o engañosa',
      something_else: 'Otro motivo',
    },
    details: '¿Algo más? (opcional)',
    send: 'Enviar denuncia',
    sent: 'Gracias. Nuestros moderadores la revisarán.',
    already: 'Ya denunciaste esta respuesta.',
  },
  unavailable: {
    title: 'Rubi no está disponible',
    text: 'La compañía de IA no está disponible en tu cuenta ahora. Inténtalo más tarde.',
  },
  loadFailed: 'No pudimos cargar la compañía de IA. {reason}',
}
