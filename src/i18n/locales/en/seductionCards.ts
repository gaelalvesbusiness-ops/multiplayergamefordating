import type { Messages } from '../../types.ts'

export default {
  name: 'Seduction Cards',
  deck: {
    heading: 'Which deck?',
    classic: {
      name: 'Classic',
      description: 'Questions and challenges to get to know each other, one card at a time.',
    },
    seduction: {
      name: 'Seduction Cards',
      description: 'Two options on every card, points and special cards, from romance to teasing.',
    },
    partnerChose: 'Your partner chose {deck}. Choose the same to start.',
    unavailable: 'This deck isn’t available right now.',
  },
  level: {
    heading: 'How far can the game go?',
    hint: 'Only you see your choice. The game stays at the lower of the two.',
    needsArea: 'Provocative needs the 18+ area, with the age check.',
    partnerChose: 'Your partner has chosen.',
    partnerChoosing: 'Your partner hasn’t chosen yet.',
    current: 'Game level',
    lower: 'Lower the level',
    lowerTo: 'Lower to {level}',
    lowerHint:
      'It applies at once, with just your tap, and nobody loses points. To go higher, start a new game.',
    cancel: 'Keep it',
  },
  points: { one: '+{count} point', other: '+{count} points' },
  flames: { one: '{count} flame', other: '{count} flames' },
  table: {
    yourTurn: 'It’s your turn',
    partnersTurn: 'It’s your partner’s turn',
    draw: 'Draw a card',
    describe: {
      draw: 'Draw a card. You both see the same one, at the same time.',
      partnerDraws: 'Your partner is about to draw a card.',
      choose: 'Choose one of the two options.',
      chooseForPartner: 'Choose what your partner will do.',
      chooseForYourself: 'Your partner handed the turn to you: choose an option.',
      partnerChooses: 'Your partner is choosing an option.',
      partnerChoosesForYou: 'Your partner is choosing what you’ll do.',
      doIt: 'Over to you. When you’re done, tap Done.',
      partnerDoes: 'Over to your partner.',
      bothDo: 'You both do this one. Either of you can tap Done.',
    },
    or: 'OR',
    option: 'Option {letter}',
    chosen: 'Chosen',
    kinds: {
      question: 'Question',
      challenge: 'Challenge',
    },
    done: 'Done · {points}',
    skip: 'Skip this card',
    skipHint: 'Skipping never costs anyone points.',
    waitingFor: 'Waiting for your partner',
    cardsLeft: { one: '{count} card left', other: '{count} cards left' },
    score: 'Points',
    turnBadge: 'Turn',
    unknownCard: 'This card isn’t in this version of the app. Skip to the next one.',
  },
  last: {
    youScored: 'You scored {points}.',
    partnerScored: 'Your partner scored {points}.',
    bothScored: 'You both scored {points}.',
    skipped: 'Card skipped. Nobody loses anything.',
    removed: 'The card went with the change of level. The turn stays with the same player.',
  },
  special: {
    badge: 'Special card',
    next: 'Applies to the card below',
  },
  photo: {
    consentIntro:
      'Some cards suggest an optional photo: the player doing the card can send one, and the other sees it once. It’s only on in this game if you both agree, and a photo never earns points.',
    consentOn: 'Photos are on in this game.',
    consentAgeCheck:
      'Photos need an age check, which isn’t available to you yet. Until then, the cards are played without photos.',
    title: 'Optional photo',
    hint: 'If you like, send a view-once photo: {prompt}',
    noPoints: 'It earns no points, and the turn is the same without it.',
    offer: 'Send a photo',
    close: 'Not now',
    preview: 'This is how {username} will see the photo, just once.',
    send: 'Send the photo',
    sent: 'Photo sent. The turn goes on.',
    forCard: 'For the card: {card}',
  },
  results: {
    title: 'Game over',
    youWon: 'You scored more points.',
    partnerWon: 'Your partner scored more points.',
    tie: 'A tie. Chemistry on both sides.',
    noPoints: 'No card was done this time.',
    done: { one: '{count} card done', other: '{count} cards done' },
    skipped: { one: '{count} skipped', other: '{count} skipped' },
    wholeDeck: 'You played every card.',
    stopped: 'You ended the game.',
    playAgain: 'Play again',
    playAgainPrompt:
      'Another game? You can change the level before it starts, and the cards will be different.',
    history: 'Turn by turn',
    turn: 'Turn {number}',
    outcomes: {
      done: 'Done',
      skipped: 'Skipped',
      removed: 'Left with the level',
    },
  },
  howToPlay: {
    title: 'How to play',
    rules:
      'On your turn, draw a card: you both see it. Every card has two options, A and B, worth +1 to +3 points. Choose one, do it, and tap Done to score.',
    specials:
      'The black cards are special: they swap the turn, let your partner choose, draw the option at random, double the points, or count for both of you.',
    noPressure:
      'Skipping never costs points, and either of you can lower the level at any time. Photos are always optional and earn no points.',
  },
} satisfies Messages['seductionCards']
