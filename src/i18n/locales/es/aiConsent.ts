// El aviso de consentimiento de la compañía de IA. TEXTO PROVISIONAL: debe aprobarlo el abogado del
// proyecto antes de activar un proveedor de IA real (docs/milestone-2/step-5/ai-consent.md).
//
// Su versión es AI_CONSENT_VERSION (src/services/companion.ts). Cuando cambie el texto, cámbialo en
// los tres idiomas, dale una nueva versión allí, publica la app y luego pon la misma versión en
// private.ai_settings.consent_version: se vuelve a preguntar a todos los jugadores.
export default {
  title: 'Antes de hablar con Rubi',
  intro: 'Lee cómo funciona hablar con Rubi. Nada de lo que escribas se envía hasta que aceptes.',
  renew: 'Algo ha cambiado desde que aceptaste. Vuelve a leerlo, por favor.',
  withdrawn: 'Retiraste tu consentimiento. Para volver a hablar con Rubi, léelo y acepta.',
  sections: {
    ai: {
      heading: 'Rubi es una IA',
      text: 'Rubi es inteligencia artificial, no una persona ni un jugador. Sus respuestas las escribe una computadora y pueden contener errores.',
    },
    provider: {
      heading: 'Quién escribe las respuestas',
      anthropic:
        'Tus mensajes se envían a Anthropic, PBC, una empresa de Estados Unidos, cuya IA, Claude, escribe las respuestas de Rubi. Anthropic no los usa para entrenar sus modelos. Los guarda hasta 30 días, o hasta 2 años si se marcan por incumplir sus normas.',
      mock: 'Entorno de prueba: las respuestas son respuestas de prueba fijas, escritas por esta app. No se envía nada a un servicio de IA, y aceptar aquí solo cuenta para pruebas.',
    },
    sent: {
      heading: 'Qué se envía',
      text: 'Cada mensaje que escribes, con hasta los 12 últimos mensajes de la misma conversación, y las instrucciones de Rubi. Nunca tu nombre, nombre de usuario, correo, edad, país, perfil ni cuenta. Los mensajes con datos personales se detienen antes de enviarse.',
    },
    kept: {
      heading: 'Qué se guarda',
      text: 'Tus conversaciones se guardan en esta app para que puedas releerlas: hasta 20, y cada una se borra un año después de su último mensaje. Si denuncias una respuesta, una copia queda para nuestros moderadores.',
    },
    deleting: {
      heading: 'Borrar',
      text: 'Puedes borrar una conversación, o todas, cuando quieras, en esta página. Eliminar tu cuenta también las borra.',
    },
    rules: {
      heading: 'Reglas',
      text: 'Solo para mayores de 18 años. Hasta {perMinute} mensajes por minuto y {perDay} al día, de hasta {length} caracteres cada uno. Nada sexual, ni datos personales, ni intentos de cambiar las instrucciones de Rubi. Rubi no puede ayudar en una emergencia y no da consejos médicos, legales, financieros ni de salud mental.',
    },
    withdraw: {
      heading: 'Si cambias de opinión',
      text: 'Puedes retirar tu consentimiento cuando quieras, en esta página. Entonces no se envía nada más, y aún puedes releer y borrar tus conversaciones.',
    },
  },
  toProvider: {
    anthropic: 'a Anthropic',
    mock: 'al proveedor de prueba',
  },
  statement:
    'Al pulsar «Acepto», aceptas que tus mensajes se envíen {toProvider} para escribir las respuestas de Rubi, como se describe arriba.',
  agree: 'Acepto',
  notNow: 'Ahora no',
  outdatedApp:
    'Esta versión de la app no puede mostrar las condiciones actuales para hablar con Rubi. Actualiza la app para continuar.',
  withdrawAction: {
    label: 'Retirar mi consentimiento',
    question:
      '¿Dejar de enviar tus mensajes {toProvider}? Aún puedes releer y borrar tus conversaciones.',
    confirm: 'Retirar',
    done: 'Consentimiento retirado. No se envía nada más.',
  },
}
