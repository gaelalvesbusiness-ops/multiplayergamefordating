export default {
  email: 'Correo',
  password: 'Contraseña',
  passwordMissing: 'Escribe tu contraseña.',
  checkEmail: 'Revisa tu correo',
  haveAccount: '¿Ya tienes una cuenta? <link>Entrar</link>',
  login: {
    title: 'Entrar',
    description: 'Qué bueno verte de nuevo. Tu lugar sigue calentito.',
    accountDeleted: 'Tu cuenta se eliminó.',
    accountGone: 'Esta cuenta se eliminó, así que se cerró la sesión en este dispositivo.',
    newHere: '¿Primera vez aquí? <link>Crear una cuenta</link>',
    linkFailed:
      'Ese enlace de confirmación venció o ya se usó. Intenta entrar. Si tu correo todavía necesita confirmación, puedes pedir un enlace nuevo aquí.',
    forgotPassword: '¿Olvidaste tu contraseña?',
    submit: 'Entrar',
    submitting: 'Entrando…',
  },
  register: {
    documentTitle: 'Crear cuenta',
    title: 'Crea tu cuenta',
    description: 'Para jugar, debes tener {age} años o más.',
    confirmation: 'Confirmación de contraseña',
    dateOfBirth: 'Fecha de nacimiento',
    dateOfBirthHint:
      'Solo la usamos para una verificación de edad autodeclarada. No es una verificación de identidad, y no guardamos tu fecha de nacimiento.',
    ageConfirmed: 'Confirmo que tengo al menos {age} años.',
    ageNotConfirmed: 'Confirma que tienes al menos {age} años para crear una cuenta.',
    submit: 'Crear cuenta',
    submitting: 'Creando cuenta…',
  },
  confirmationSent: {
    description: 'Solo falta un paso para que puedas jugar.',
    openLink:
      'Busca el correo que enviamos a <email>{email}</email> y abre su enlace para terminar de crear tu cuenta.',
    notFound:
      'Si no lo encuentras, revisa la carpeta de spam. Si ya tienes una cuenta con ese correo, no enviamos nada: entra o restablece tu contraseña.',
    invitationWaiting:
      'Tu invitación te esperará en esta pestaña. Si se pierde, abre otra vez el enlace de la invitación después de entrar.',
    resetPassword: 'Restablecer contraseña',
  },
  resendConfirmation: {
    sent: 'Si tu correo todavía necesita confirmación, va en camino un enlace nuevo. Solo funciona el más reciente.',
    send: 'Enviar un enlace nuevo',
    wait: {
      one: 'Puedes pedir otro en {count} segundo.',
      other: 'Puedes pedir otro en {count} segundos.',
    },
  },
  forgotPassword: {
    documentTitle: 'Olvidé mi contraseña',
    title: '¿Olvidaste tu contraseña?',
    description: 'Escribe tu correo y te enviaremos un enlace para que elijas una nueva.',
    submit: 'Enviar enlace',
    submitting: 'Enviando…',
    backToLogin: 'Volver al inicio de sesión',
    sentDescription: 'El enlace para crear una contraseña nueva va en camino.',
    sent: 'Si existe una cuenta con <email>{email}</email>, enviamos un enlace para elegir una contraseña nueva. Si no lo encuentras, revisa la carpeta de spam.',
  },
  resetPassword: {
    documentTitle: 'Restablecer contraseña',
    title: 'Elige una contraseña nueva',
    description: 'La usarás la próxima vez que entres.',
    newPassword: 'Contraseña nueva',
    confirmation: 'Confirmación de la contraseña nueva',
    submit: 'Guardar contraseña nueva',
    cancel: 'Cancelar y salir',
    changed: {
      title: 'Contraseña cambiada',
      description: 'Todo bien.',
      body: 'Tu contraseña nueva se guardó y ya entraste a tu cuenta.',
      goToPlay: 'Ir a Jugar',
    },
    linkFailed: {
      title: 'Este enlace no funciona',
      description: 'Tu contraseña no se cambió. Puedes pedir un enlace nuevo.',
      explanation:
        'Los enlaces para restablecer la contraseña vencen después de un tiempo y solo funcionan una vez. Abre el más reciente que te enviamos o pide otro.',
      otherAccount: 'Si el enlace es de otra cuenta, sal antes de abrirlo.',
      requestNew: 'Pedir un enlace nuevo',
    },
  },
  deleteAccount: {
    delete: 'Eliminar cuenta',
    deleting: 'Eliminando…',
    keep: 'Conservar cuenta',
    title: '¿Eliminar tu cuenta?',
    warning:
      'Esto borra para siempre tu perfil, tus invitaciones, tus salas y tus juegos. Las personas con quienes juegas pierden las salas que tienen contigo.',
    password: 'Tu contraseña',
    passwordHint: 'Para saber que eres tú.',
    wrongPassword: 'Esa contraseña no es correcta. Inténtalo de nuevo.',
  },
  setupNeeded: {
    documentTitle: 'No disponible',
    devTitle: 'Configuración necesaria',
    title: 'Volvemos enseguida',
    description: 'El juego no está disponible en este momento. Inténtalo de nuevo más tarde.',
  },
}
