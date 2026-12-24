// Fotos de una sola vista, en la ruleta de Verdade ou Desafio, y la cámara privada.
export default {
  consent: {
    title: 'Fotos de una sola vista',
    intro:
      'La ruleta puede pedir una foto: quien giró la toma y la manda, y la otra persona la ve una sola vez. Solo entra en la ruleta de este juego si los dos aceptan.',
    points: {
      once: 'La foto se abre una sola vez, y no queda guardada en el dispositivo de nadie.',
      kept: 'Una vez abierta, se guarda 10 minutos, oculta para los dos, para que se pueda denunciar. Después se borra.',
      unopened: 'Si nadie la abre, se borra a las 24 horas.',
      reports:
        'Una foto denunciada se guarda para el equipo de moderación hasta que se revise la denuncia.',
      screenshots:
        'Nadie puede impedir una captura de pantalla ni la cámara de otro dispositivo. Manda solo lo que no te importaría que alguien guardara.',
      ordinary: 'Solo fotos comunes: nada íntimo, y nadie más en la foto sin su permiso.',
      withdraw:
        'Puedes cambiar de opinión en cualquier momento: las fotos que sigan esperando se borran.',
    },
    checkbox: 'Leí y acepto mandar y recibir fotos de una sola vista en este juego.',
    agree: 'Aceptar las fotos',
    withdraw: 'No quiero más fotos',
    on: 'Las fotos están en la ruleta de este juego.',
    youAgreed: 'Aceptaste las fotos.',
    partnerAgreed: '{username} aceptó las fotos.',
    waitingPartner: 'Esperando a que {username} acepte.',
    ageCheck:
      'Las fotos piden una verificación de edad, que todavía no está disponible para ti. Hasta entonces, quedan fuera de la ruleta.',
  },
  turn: {
    waiting: '{username} está tomando una foto para ti.',
    openCamera: 'Abrir la cámara',
    choose: 'Elegir una foto',
    private:
      'La cámara es de la app: nada se guarda en tu dispositivo, y nada sale de él hasta que la mandes.',
    metadata:
      'Antes de salir, la foto se convierte en una imagen nueva, sin ubicación, fecha ni datos de la cámara.',
    preview: 'Así la verá {username}, una sola vez.',
    previewAlt: 'La foto que vas a mandar',
    send: 'Mandar la foto',
    retake: 'Tomar otra',
    chooseAnother: 'Elegir otra',
    cancel: 'Cancelar',
    cameraLost: 'La cámara se detuvo. Ábrela de nuevo, o elige una foto.',
    noCamera:
      'La cámara de la app no se abre aquí. Puedes elegir una foto, o tomar una con la cámara del dispositivo.',
    cameraDenied:
      'La app no recibió permiso para usar la cámara. Puedes permitirlo en la configuración del navegador o del teléfono, o elegir una foto.',
    unreadable: 'No pudimos leer esa foto. Intenta con otra.',
    tooLarge: 'Esa foto es demasiado grande. Intenta con otra.',
  },
  camera: {
    label: 'La cámara de la app',
    on: 'Cámara encendida',
    starting: 'Encendiendo la cámara…',
    take: 'Tomar la foto',
    switch: 'Cambiar de cámara',
    close: 'Cerrar la cámara',
  },
  list: {
    heading: 'Fotos de este juego',
    fromThem: '{username} mandó una foto',
    fromYou: 'Tu foto para {username}',
    statuses: {
      waiting: 'Esperando a que se abra',
      opened: 'Abierta',
      declined: 'Rechazada',
      expired: 'Caducó',
      removed: 'Borrada',
    },
    until: 'Se puede abrir hasta {date}',
    open: 'Ver la foto, una vez',
    openHint: 'Se abre una sola vez. Si sales de la pantalla o de la app, se cierra para siempre.',
    decline: 'Rechazar',
    unsend: 'Borrar la foto',
    report: 'Denunciar la foto',
    reported: 'Denunciaste esta foto. El equipo de moderación la revisará.',
    alreadyOpened: 'Esa foto ya se abrió.',
  },
  viewer: {
    title: 'Foto de {username}',
    alt: 'Foto de una sola vista de {username}',
    once: 'Esta es la única vez. Al cerrarla, desaparece.',
    screenshots: 'Las capturas de pantalla no se pueden impedir. Respeta a quien la mandó.',
    close: 'Cerrar la foto',
    report: 'Denunciar',
  },
  // The camera check screen, in the development server and the camera test build only.
  check: {
    title: 'Prueba de la cámara',
    intro:
      'Solo en las versiones de prueba. La foto se queda en esta pantalla: no se envía ni se guarda nada.',
    link: 'Prueba de la cámara (versión de prueba)',
    where: 'Funcionando en: {platform}',
    platforms: { web: 'navegador', android: 'app Android', ios: 'app iOS' },
    allowed: 'Cámara permitida en esta página: {answer}',
    yes: 'sí',
    no: 'no',
    log: 'Qué pasó',
    on: 'Cámara encendida ({facing}). Cámaras en el dispositivo: {count}.',
    off: 'Cámara apagada.',
    facings: { user: 'frontal', environment: 'trasera' },
    previewNote: 'Nadie verá esta foto: la prueba solo revisa lo que se enviaría.',
    send: 'Revisar, sin enviar',
    result: 'Lista para enviar: {width} × {height}, {size} KB, sin metadatos. No se envió nada.',
    failed: 'Esta foto no pasaría la revisión del servidor.',
  },
  leftOut: {
    turn: 'Las fotos de una sola vista no están en esta app. Salta este turno.',
  },
}
