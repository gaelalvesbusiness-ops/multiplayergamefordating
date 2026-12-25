export default {
  title: 'Tienda',
  description:
    'Premium, diseños de cartas y paquetes para tu avatar. Opcionales: toda la app funciona sin ellos.',
  link: {
    title: 'Tienda',
    description: 'Premium, diseños de cartas y paquetes de avatar.',
  },
  unavailable: 'La tienda no está disponible ahora.',
  loadFailed: 'No pudimos abrir la tienda. {reason}',
  checkout: {
    test: 'Compras de prueba: no se cobra nada. Solo las cuentas de prueba pueden hacerlas, en el proyecto de prueba.',
    web: 'Las compras se hacen en las apps para Android e iOS. Lo que compres allí también vale aquí.',
  },
  sections: {
    premium: {
      title: 'Premium',
      description: 'Todos los diseños de cartas y paquetes de avatar mientras dure tu suscripción.',
    },
    cards: {
      title: 'Diseños de cartas',
      description:
        'El reverso de las cartas en los juegos de cartas. Solo tú ves tu diseño, en tu pantalla.',
    },
    avatars: {
      title: 'Paquetes de avatar',
      description: 'Ropa y accesorios para el avatar personalizado.',
    },
    themes: {
      title: 'Paquetes de temas',
      description: 'Temas extra del área 18+. Basta con que uno de los dos tenga el paquete.',
    },
  },
  item: {
    buy: 'Comprar por {price}',
    buyNoPrice: 'Comprar',
    testBuy: 'Compra de prueba',
    notInStore: 'Aún no está a la venta en esta tienda.',
    noPrice: 'La tienda aún no ha dado el precio.',
    owned: 'Es tuyo',
    ownedUntil: 'Es tuyo hasta el {date}',
    fromPremium: 'Incluido en tu Premium, hasta el {date}',
    includedInPremium: 'Incluido en Premium',
  },
  testConfirm: {
    question: '¿Hacer una compra de prueba de {name}?',
    warning: 'No se cobra nada. Solo las cuentas de prueba pueden hacer compras de prueba.',
    confirm: 'Hacer compra de prueba',
    keep: 'Ahora no',
  },
  cards: {
    use: 'Usar',
    inUse: 'En uso',
    usual: 'Reverso habitual',
    usualDescription: 'El reverso de siempre, en rubí y dorado.',
    preview: 'Vista previa de {name}',
    changed: 'Listo: tus cartas usan {name}.',
    changedUsual: 'Listo: tus cartas usan el reverso habitual.',
  },
  bought: '{name} es tuyo.',
  ended: 'La tienda dice que esta compra terminó.',
  restore: {
    button: 'Restaurar compras',
    done: {
      zero: 'No se encontraron compras de esta cuenta en este dispositivo.',
      one: '{count} compra comprobada con la tienda.',
      other: '{count} compras comprobadas con la tienda.',
    },
  },
  manage: 'Gestionar suscripciones',
  purchases: {
    title: 'Tus compras',
    empty: 'Aún no has comprado nada.',
    row: '{date} · {store}',
    until: 'hasta el {date}',
    renews: 'se renueva sola',
    status: {
      active: 'Activa',
      pending: 'Esperando el pago',
      expired: 'Terminó',
      refunded: 'Reembolsada',
      revoked: 'Cancelada',
    },
    store: {
      google: 'Google Play',
      apple: 'App Store',
      test: 'Tienda de prueba',
    },
  },
  notes: {
    renewal:
      'Las suscripciones se renuevan solas hasta que las canceles en Google Play o en la App Store. Los precios son los de la tienda, en tu moneda.',
    deletion: 'Eliminar tu cuenta no cancela una suscripción: cancélala en la tienda.',
    safety:
      'La seguridad, los límites y el consentimiento son iguales para todos. Nada en la tienda da acceso a otros jugadores.',
  },
}
