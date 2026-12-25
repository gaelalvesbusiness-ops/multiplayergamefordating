export default {
  title: 'Notificaciones',
  description:
    'En el teléfono, cuando haya un nuevo match, invitación o mensaje. Nunca dicen quién ni qué: solo que hay algo nuevo.',
  loadFailed: 'No pudimos cargar tus notificaciones. {reason}',
  phone: {
    web: 'Las notificaciones llegan en las apps para Android y iPhone. Las opciones de abajo son para ellas.',
    notInThisBuild: 'Esta versión de la app todavía no recibe notificaciones.',
    checking: 'Comprobando este teléfono…',
    on: 'Activadas en este teléfono.',
    off: 'Desactivadas en este teléfono.',
    blocked:
      'Las notificaciones de esta app están bloqueadas en los ajustes del teléfono. Para recibirlas, permite allí las notificaciones de la app.',
    turnOn: 'Activar en este teléfono',
    turningOn: 'Activando…',
    turnOff: 'Desactivar en este teléfono',
    turningOff: 'Desactivando…',
    failed: 'No pudimos activar las notificaciones en este teléfono. Inténtalo de nuevo.',
    devices: {
      zero: 'Ningún teléfono recibe tus notificaciones.',
      one: '{count} teléfono recibe tus notificaciones.',
      other: '{count} teléfonos reciben tus notificaciones.',
    },
  },
  kinds: {
    label: 'De qué avisarte',
    hint: 'Para todos los teléfonos en los que las activaste.',
    matches: 'Nuevos matches',
    invitations: 'Invitaciones: interacciones, juegos y Modo Casal',
    messages: 'Mensajes',
  },
}
