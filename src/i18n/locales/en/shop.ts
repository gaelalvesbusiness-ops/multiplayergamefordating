export default {
  title: 'Shop',
  description:
    'Premium, card designs and packs for your avatar. All optional: the whole app works without them.',
  link: {
    title: 'Shop',
    description: 'Premium, card designs and avatar packs.',
  },
  unavailable: 'The shop isn’t available right now.',
  loadFailed: 'We couldn’t open the shop. {reason}',
  checkout: {
    test: 'Test purchases: nothing is charged. Only the test accounts can make them, on the test project.',
    web: 'Purchases are made in the Android and iOS apps. What you buy there is yours here too.',
  },
  sections: {
    premium: {
      title: 'Premium',
      description: 'Every card design and avatar pack while your subscription lasts.',
    },
    cards: {
      title: 'Card designs',
      description:
        'The back of the cards in the card games. Only you see your design, on your screen.',
    },
    avatars: {
      title: 'Avatar packs',
      description: 'Clothes and accessories for the custom avatar.',
    },
    themes: {
      title: 'Theme packs',
      description:
        'Extra themes for the 18+ area. One of the two of you having the pack is enough.',
    },
  },
  item: {
    buy: 'Buy for {price}',
    buyNoPrice: 'Buy',
    testBuy: 'Test purchase',
    notInStore: 'Not on sale in this store yet.',
    noPrice: 'The store hasn’t given a price yet.',
    owned: 'Yours',
    ownedUntil: 'Yours until {date}',
    fromPremium: 'Included in your Premium, until {date}',
    includedInPremium: 'Included in Premium',
  },
  testConfirm: {
    question: 'Make a test purchase of {name}?',
    warning: 'Nothing is charged. Only the test accounts can make test purchases.',
    confirm: 'Make test purchase',
    keep: 'Not now',
  },
  cards: {
    use: 'Use',
    inUse: 'In use',
    usual: 'Usual back',
    usualDescription: 'The back you know, in ruby and gold.',
    preview: 'Preview of {name}',
    changed: 'Done: your cards use {name}.',
    changedUsual: 'Done: your cards use the usual back.',
  },
  bought: '{name} is yours.',
  ended: 'The store says this purchase has ended.',
  restore: {
    button: 'Restore purchases',
    done: {
      zero: 'No purchases of this account were found on this device.',
      one: '{count} purchase checked with the store.',
      other: '{count} purchases checked with the store.',
    },
  },
  manage: 'Manage subscriptions',
  purchases: {
    title: 'Your purchases',
    empty: 'You haven’t bought anything yet.',
    row: '{date} · {store}',
    until: 'until {date}',
    renews: 'renews automatically',
    status: {
      active: 'Active',
      pending: 'Waiting for payment',
      expired: 'Ended',
      refunded: 'Refunded',
      revoked: 'Cancelled',
    },
    store: {
      google: 'Google Play',
      apple: 'App Store',
      test: 'Test store',
    },
  },
  notes: {
    renewal:
      'Subscriptions renew automatically until you cancel them in Google Play or the App Store. Prices are the store’s, in your currency.',
    deletion: 'Deleting your account doesn’t cancel a subscription: cancel it in the store.',
    safety:
      'Safety, limits and consent are the same for everyone. Nothing in the shop gives access to other players.',
  },
}
