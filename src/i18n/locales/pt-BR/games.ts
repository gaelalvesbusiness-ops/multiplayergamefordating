// Invitations, rooms and friends: the Play, Invitations, Invite and Friends screens.
export default {
  inviteSomeone: 'Convidar alguém',
  received: {
    title: 'Você recebeu um convite',
    description: 'Alguém quer jogar cartas com você.',
  },
  play: {
    description: 'Abra uma sala e distribua a primeira carta.',
    gameHeading: 'O jogo',
    gameDescription: 'Um baralho só para vocês.',
  },
  rooms: {
    heading: 'Suas salas',
    description: 'Salas privadas, cada uma com uma pessoa.',
    loadFailed: 'Não conseguimos carregar suas salas. {reason}',
    empty: 'Nenhuma sala aberta ainda. Uma sala se abre assim que alguém aceitar seu convite.',
    privateRoom: 'Sala privada',
    ticTacToeRoom: 'Sala do Jogo da Velha',
    openedAt: 'Aberta em {date}',
  },
  invitations: {
    title: 'Convites',
    description: 'Chame alguém para uma partida a dois.',
    loadFailed: 'Não conseguimos carregar seus convites. {reason}',
    created: 'Seu convite está pronto. Envie o link para uma pessoa.',
    cancelled: 'O convite foi cancelado.',
    pendingHeading: 'Pendentes',
    pendingEmpty: 'Os convites que estão esperando resposta aparecem aqui.',
    pastHeading: 'Anteriores',
  },
  create: {
    description:
      'Você recebe um link privado para enviar. Ele funciona uma vez e vale por 24 horas. Quando a pessoa aceitar, uma sala se abre só para vocês.',
    creating: 'Criando convite…',
    create: 'Criar convite',
  },
  badge: {
    pending: 'Pendente',
    accepted: 'Aceito',
    declined: 'Recusado',
    cancelled: 'Cancelado',
    expired: 'Expirado',
  },
  pending: {
    expires: 'Expira <strong>{timeLeft}</strong> ({date})',
    linkHidden:
      'Para manter seu convite privado, o link só aparece na aba em que você o criou. Se você perdeu o link, cancele este convite e crie outro.',
    cancel: 'Cancelar convite',
    cancelQuestion: 'Cancelar este convite? O link vai parar de funcionar.',
    confirmCancel: 'Sim, cancelar',
    keep: 'Manter',
  },
  past: {
    created: 'Criado em {date}',
    createdRoomClosed: 'Criado em {date}. Sala fechada.',
    openRoom: 'Abrir sala',
  },
  share: {
    linkLabel: 'Link do convite',
    message: 'Vem jogar comigo no {app}!',
    shareLink: 'Compartilhar link',
    copyLink: 'Copiar link',
    copied: 'Copiado',
    copiedStatus: 'Link copiado.',
    copyFailed: 'Não conseguimos copiar o link. Ele está selecionado, então você pode copiá-lo.',
    // In the Android and iOS apps, where a link can't open the app from a chat or a browser.
    pasteHint: {
      friends: 'No outro celular: abra o app, vá em Amigos e cole o link em “Recebeu um link?”.',
      couples:
        'No outro celular: abra o app, vá em Jogar, depois em Modo Casal, e cole o link em “Recebeu um link do seu par?”.',
    },
  },
  // Where a player pastes an invitation link they were sent (Friends).
  paste: {
    title: 'Recebeu um link?',
    text: 'Se alguém te mandou um link de convite, cole aqui para abrir.',
    label: 'Link do convite',
    open: 'Abrir o convite',
    notALink: 'Isso não parece um link de convite. Copie o link inteiro e cole de novo.',
  },
  invite: {
    welcome:
      'Crie uma conta ou entre para responder. Seu convite fica guardado aqui enquanto isso.',
    createAccount: 'Criar conta',
    logIn: 'Entrar',
    incompleteTitle: 'Abra o link do seu convite',
    incompleteDescription:
      'Não encontramos um convite aqui. Abra o link inteiro que você recebeu ou peça um novo a quem convidou você.',
    backHome: 'Voltar ao Início',
  },
  offer: {
    loadFailed: 'Não conseguimos abrir seu convite. {reason}',
    seeInvitations: 'Ver seus convites',
    goToPlay: 'Ir para Jogar',
    intro: 'Aceite para abrir uma sala privada. Só vocês podem entrar.',
    expires: 'Este convite expira {timeLeft}.',
    opening: 'Abrindo sua sala…',
    accept: 'Aceitar',
    declining: 'Recusando…',
    decline: 'Recusar',
    endings: {
      youDeclined: {
        title: 'Convite recusado',
        description: 'Sem problema. A pessoa pode convidar você de novo quando quiser.',
      },
      own: {
        title: 'Este convite é seu',
        description:
          'Foi você quem criou este convite, então não dá para aceitá-lo. Envie o link para alguém.',
      },
      missing: {
        title: 'Não encontramos esse convite',
        description: 'Confira se você abriu o link inteiro ou peça um novo a quem convidou você.',
      },
      accepted: {
        title: 'Este convite já foi usado',
        description: 'Cada link só funciona uma vez. Peça um novo a quem convidou você.',
      },
      declined: {
        title: 'Este convite foi recusado',
        description: 'Mudou de ideia? Peça um novo a quem convidou você.',
      },
      cancelled: {
        title: 'Este convite foi cancelado',
        description: 'A pessoa que convidou você cancelou o convite. Peça um novo a ela.',
      },
      expired: {
        title: 'Este convite expirou',
        description: 'Os links valem por 24 horas. Peça um novo a quem convidou você.',
      },
    },
  },
  roomNotice: {
    accepted: 'Seu convite foi aceito.',
    goToRoom: 'Ir para a sala',
    notNow: 'Agora não',
  },
  friends: {
    description: 'As pessoas com quem você joga.',
    invitationsDescription: 'Chame alguém para jogar e veja quem já respondeu.',
    yourInvitations: 'Seus convites',
    pendingCount: { one: '{count} pendente', other: '{count} pendentes' },
    sendLink: 'Envie um link privado',
    yourFriends: 'Seus amigos',
    yourFriendsDescription: 'Todo mundo que você adicionar vai aparecer aqui.',
    listDescription:
      'Quando alguém aceita seu convite, ou você aceita o de alguém, vocês viram amigos.',
    loadFailed: 'Não foi possível carregar seus amigos. {reason}',
    empty: {
      title: 'Nenhum amigo ainda',
      text: 'Envie um link privado para alguém. Quando a pessoa aceitar, vocês viram amigos e ela aparece aqui.',
    },
    lastPlayed: 'Jogaram juntos pela última vez em {date}',
    since: 'Amigos desde {date}',
    openRoom: 'Abrir sala',
    openRoomName: 'Abrir sala com {username}',
    inviteAgain: 'Convidar de novo',
    inviteAgainName: 'Convidar de novo: {username}',
    options: 'Opções',
    optionsName: 'Opções para {username}',
    remove: {
      label: 'Remover amigo',
      question:
        'Remover {username} dos seus amigos? Você também sai da lista da pessoa. As salas em comum continuam abertas.',
      confirm: 'Remover',
      keep: 'Manter',
      done: '{username} não está mais na sua lista de amigos.',
    },
    block: {
      label: 'Bloquear',
      question:
        'Bloquear {username}? Vocês deixam de ser amigos, as salas em comum fecham e nenhum dos dois vê mais o outro. A pessoa não é avisada.',
      confirm: 'Bloquear',
      keep: 'Cancelar',
      done: 'Você bloqueou {username}.',
    },
    report: 'Denunciar',
  },
}
