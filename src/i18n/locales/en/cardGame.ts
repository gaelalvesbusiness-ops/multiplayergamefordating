export default {
  room: {
    title: 'Private room',
    somethingWentWrong: 'Something went wrong.',
    openFailed: 'We couldn’t open your room. {reason}',
    loadFailed: 'We couldn’t load your game. {reason}',
    backToPlay: 'Back to Play',
    closed: {
      title: 'This room has been closed',
      closedAt: 'It was closed on {date}. To play again, send a new invitation.',
      description: 'To play again, send a new invitation.',
      invite: 'Invite someone',
    },
    notFound: {
      title: 'You don’t have a seat in this room',
      description: 'This room doesn’t exist, or it’s private to other people.',
    },
  },
  players: {
    you: 'You',
    partner: 'Your partner',
  },
  presence: {
    connecting: 'Checking…',
    unavailable: 'Can’t tell',
    away: 'Away',
    notHereYet: 'Not here yet',
    here: 'Here now',
  },
  connectionProblem: 'We’re having connection problems. Your game is safe, and we’ll keep trying.',
  gettingReady: {
    description: {
      connecting: 'Taking your seat…',
      unavailable: 'Waiting for your partner.',
      away: 'Waiting for your partner to arrive.',
      here: 'You’re both in the room.',
    },
    partnerWantsToPlay: 'Your partner wants to play.',
    waitingForPartner: 'Waiting for your partner to confirm.',
    button: {
      ready: 'I want to play',
      notReady: 'I don’t want to play yet',
    },
    badge: {
      ready: 'Wants to play',
      notReady: 'Not yet',
    },
  },
  howToPlay: {
    title: 'Questions and challenges',
    rules:
      'On your turn, draw a card: you’ll both see it at the same time. Answer the question or take on the challenge, then mark the card done to pass the turn.',
    noPressure: 'No card is compulsory. If one isn’t for you, mark it done and move on.',
  },
  table: {
    yourTurn: 'It’s your turn',
    partnersTurn: 'It’s your partner’s turn',
    describe: {
      draw: 'Draw a card.',
      partnerDraws: 'Your partner is about to draw a card.',
      question: 'Answer the question.',
      partnerQuestion: 'Your partner is answering.',
      challenge: 'Take on the challenge.',
      partnerChallenge: 'Your partner is taking on the challenge.',
    },
    draw: 'Draw a card',
    done: 'Done',
    waitingFor: 'Waiting for {name}',
    waitingForPartner: 'Waiting for your partner',
  },
  cardsLeft: { one: '{count} card left', other: '{count} cards left' },
  categories: {
    question: 'Question',
    challenge: 'Challenge',
  },
  progress: {
    turn: 'Turn {turn} of {total}',
    completed: { one: '{count} done', other: '{count} done' },
    label: 'Turns completed',
  },
  gameOver: {
    title: 'Game over',
    wholeDeck: 'That was the whole deck. You played every card.',
    thanks: 'Thanks for playing!',
    chemistry: 'Such chemistry!',
    turnsCompleted: { one: 'turn completed', other: 'turns completed' },
    playAgainPrompt:
      'Another game? The deck is shuffled again, and the game starts over whenever you both want.',
    playAgain: 'Play again',
  },
  roomCard: {
    startedAt: 'Started on {date}',
    openedAt: 'Opened on {date}',
    status: {
      playing: 'Playing',
      ended: 'Game ended',
      open: 'Room open',
    },
    keepPlaying: 'Keep playing',
    end: {
      label: 'End game',
      question: 'End this game for you and your partner?',
      confirm: 'Yes, end it',
    },
    restart: {
      label: 'Restart game',
      question: 'Start again for you and your partner? This game’s progress will be lost.',
      confirm: 'Yes, restart',
    },
    close: {
      label: 'Close room',
      question: 'Close this room for you and your partner? It can’t be reopened.',
      confirm: 'Yes, close it',
      keep: 'Keep it open',
    },
  },
}
