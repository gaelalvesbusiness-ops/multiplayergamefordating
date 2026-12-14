// The card game: the private room, getting ready, the table and its cards, and the end of a game.
export default {
  room: {
    title: 'Sala privada',
    somethingWentWrong: 'Algo deu errado.',
    openFailed: 'Não conseguimos abrir sua sala. {reason}',
    loadFailed: 'Não conseguimos carregar seu jogo. {reason}',
    backToPlay: 'Voltar para Jogar',
    closed: {
      title: 'Esta sala foi fechada',
      closedAt: 'Ela foi fechada em {date}. Para jogar de novo, envie um novo convite.',
      description: 'Para jogar de novo, envie um novo convite.',
      invite: 'Convidar alguém',
    },
    notFound: {
      title: 'Você não tem lugar nesta sala',
      description: 'Esta sala não existe ou é privada de outras pessoas.',
    },
  },
  players: {
    you: 'Você',
    partner: 'Seu par',
  },
  /** Whether the other player is in the room. */
  presence: {
    connecting: 'Verificando…',
    unavailable: 'Não dá para saber',
    away: 'Ausente',
    notHereYet: 'Ainda não chegou',
    here: 'Aqui agora',
  },
  connectionProblem:
    'Estamos com problemas de conexão. Seu jogo está seguro, e vamos continuar tentando.',
  gettingReady: {
    description: {
      connecting: 'Ocupando seu lugar…',
      unavailable: 'Esperando seu par.',
      away: 'Esperando seu par chegar.',
      here: 'Vocês já estão na sala.',
    },
    partnerWantsToPlay: 'Seu par quer jogar.',
    waitingForPartner: 'Esperando seu par confirmar.',
    button: {
      ready: 'Quero jogar',
      notReady: 'Ainda não quero jogar',
    },
    badge: {
      ready: 'Quer jogar',
      notReady: 'Ainda não',
    },
  },
  howToPlay: {
    title: 'Perguntas e desafios',
    rules:
      'Na sua vez, tire uma carta: ela aparece para vocês ao mesmo tempo. Responda à pergunta ou encare o desafio e conclua a carta para passar a vez.',
    noPressure: 'Nenhuma carta é obrigatória. Se uma não for para você, conclua e siga em frente.',
  },
  table: {
    yourTurn: 'É a sua vez',
    partnersTurn: 'É a vez do seu par',
    describe: {
      draw: 'Tire uma carta.',
      partnerDraws: 'Seu par vai tirar uma carta.',
      question: 'Responda à pergunta.',
      partnerQuestion: 'Seu par está respondendo.',
      challenge: 'Encare o desafio.',
      partnerChallenge: 'Seu par está encarando o desafio.',
    },
    draw: 'Tirar carta',
    done: 'Concluir carta',
    waitingFor: 'Esperando {name}',
    waitingForPartner: 'Esperando seu par',
  },
  cardsLeft: { one: 'Resta {count} carta', other: 'Restam {count} cartas' },
  categories: {
    question: 'Pergunta',
    challenge: 'Desafio',
  },
  progress: {
    turn: 'Rodada {turn} de {total}',
    completed: { one: '{count} concluída', other: '{count} concluídas' },
    label: 'Rodadas concluídas',
  },
  gameOver: {
    title: 'Fim de jogo',
    wholeDeck: 'Esse era o baralho inteiro. Vocês jogaram todas as cartas.',
    thanks: 'Valeu por jogar!',
    chemistry: 'Que química!',
    /** Below the number of turns, shown large. */
    turnsCompleted: { one: 'rodada concluída', other: 'rodadas concluídas' },
    playAgainPrompt:
      'Mais uma partida? O baralho é embaralhado de novo, e o jogo recomeça quando vocês quiserem.',
    playAgain: 'Jogar de novo',
  },
  roomCard: {
    startedAt: 'Começou em {date}',
    openedAt: 'Aberta em {date}',
    status: {
      playing: 'Em jogo',
      ended: 'Jogo encerrado',
      open: 'Sala aberta',
    },
    keepPlaying: 'Continuar jogando',
    end: {
      label: 'Encerrar jogo',
      question: 'Encerrar este jogo para você e seu par?',
      confirm: 'Sim, encerrar',
    },
    restart: {
      label: 'Reiniciar jogo',
      question: 'Recomeçar para você e seu par? O progresso deste jogo vai se perder.',
      confirm: 'Sim, reiniciar',
    },
    close: {
      label: 'Fechar sala',
      question: 'Fechar esta sala para você e seu par? Ela não pode ser reaberta.',
      confirm: 'Sim, fechar',
      keep: 'Manter aberta',
    },
  },
}
