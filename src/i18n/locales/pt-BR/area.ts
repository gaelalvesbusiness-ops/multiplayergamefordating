// A área 18+ e suas experiências temáticas. As regras e o texto de consentimento são rascunhos,
// a revisar antes de a área ser ligada (docs/milestone-2/step-6).
export default {
  title: 'Área 18+',
  tagline: 'Experiências temáticas privadas para adultos verificados',
  intro:
    'Escolha um tema e convide um match para um espaço privado só de vocês dois. Nada explícito: só um ambiente mais agradável para se conhecerem. Toda experiência precisa do sim de vocês dois.',
  link: {
    title: 'Área 18+',
    description: 'Experiências temáticas privadas com seus matches.',
    waiting: { one: '{count} convite para você', other: '{count} convites para você' },
  },
  back: 'Voltar para os matches',
  loadFailed: 'Não conseguimos carregar a área 18+. {reason}',
  status: {
    profile_incomplete: {
      title: 'Termine seu perfil primeiro',
      text: 'Escolha um nome de usuário e um avatar, e depois volte aqui.',
      action: 'Terminar o perfil',
    },
    unavailable: {
      title: 'Fechada no momento',
      text: 'A área 18+ não está disponível agora. Todo o resto do jogo funciona normalmente.',
    },
    restricted: {
      title: 'Indisponível na sua conta',
      text: 'Sua conta não pode usar a área 18+ agora.',
    },
    verification_needed: {
      title: 'Sua idade precisa ser confirmada',
      text: 'Para entrar, um serviço confiável de verificação de idade precisa confirmar que você tem 18 anos ou mais, com uma verificação forte. A data de nascimento que você informou, ou um CPF válido sozinho, não basta, e ninguém pode confirmar a própria idade.',
      notYet:
        'A verificação de idade ainda não está disponível no app. Quando estiver, você poderá começá-la aqui.',
      lapsed: 'Uma confirmação vale por um tempo limitado, então pode ser preciso renová-la.',
    },
    agreement_needed: {
      title: 'Leia as regras',
      text: 'Sua idade está confirmada. Leia as regras e aceite segui-las para entrar.',
      renew: 'As regras mudaram desde que você aceitou. Leia de novo para continuar.',
      withdrawn: 'Você saiu da área 18+. Pode voltar aceitando as regras de novo.',
    },
  },
  eligibility: {
    title: 'Quem pode entrar',
    items: {
      adult: 'Adultos com a idade confirmada por um serviço confiável, com uma verificação forte',
      agreed: 'Que aceitaram as regras',
      standing: 'Com a conta sem suspensão',
    },
  },
  verified: {
    until: 'Idade confirmada até {date}',
    always: 'Idade confirmada',
  },
  guidelines: {
    title: 'Regras',
    items: {
      adults:
        'Todo mundo aqui é adulto e escolheu estar aqui. Se alguém parecer ter menos de 18 anos, denuncie na hora.',
      consent:
        'Cada experiência precisa do sim de vocês dois, todas as vezes. Um match, ou um sim de antes, não é um sim agora.',
      stop: 'Qualquer um pode parar quando quiser, sem dar motivo. Parar encerra para os dois na hora.',
      kind: 'Seja gentil e nada explícito. As mensagens vêm de uma lista pronta, e nada explícito é permitido.',
      pressure: 'Nunca pressione ninguém, e não insista depois de um não.',
      report: 'Denuncie qualquer coisa que preocupe você. As denúncias são privadas.',
    },
    version: 'Versão {version}',
    agree: 'Li as regras e aceito segui-las.',
    agreeNeeded: 'Aceite as regras para entrar.',
    enter: 'Entrar na área 18+',
  },
  privacy: {
    title: 'Sua privacidade',
    items: {
      preferences:
        'Suas preferências são privadas. Um match só vê um tema quando os dois o escolheram e podem entrar.',
      ageCheck:
        'O app guarda o resultado de uma verificação de idade (quem fez, como e até quando), nunca seus documentos.',
      consent: 'Em cada experiência, o app guarda só quem aceitou, qual versão do aviso e quando.',
      retention:
        'As experiências e suas mensagens são apagadas 90 dias depois de terminarem, a não ser que façam parte de uma denúncia.',
      leaving: 'Sair da área encerra suas experiências na hora e apaga suas preferências.',
    },
  },
  preferences: {
    title: 'Suas preferências',
    description: 'Só você vê isto.',
    open: 'Aceito receber convites para experiências',
    openHint: 'Matches que também estão na área podem convidar você para os temas que escolher.',
    themes: 'Temas de que você gostaria',
    save: 'Salvar preferências',
    saved: 'Suas preferências foram salvas.',
    noThemes: 'Escolha pelo menos um tema, ou desligue os convites.',
  },
  themes: {
    title: 'Temas',
    activities: {
      conversation: 'Conversa',
      gestures: 'Flerte',
      cards: 'Jogo de cartas',
      tic_tac_toe: 'Jogo da Velha',
    },
    off: 'Não é mais oferecido',
  },
  experiences: {
    title: 'Suas experiências',
    none: 'Nenhuma experiência ainda. Quando um match convidar você, ou você convidar alguém, ela aparece aqui.',
    with: '{theme} com {username}',
    open: 'Abrir',
    unknownPlayer: 'Um match',
    unknownTheme: 'Experiência',
    loadFailed: 'Não conseguimos carregar suas experiências. {reason}',
  },
  howItWorks: {
    title: 'Como funciona',
    steps: {
      choose: {
        title: 'Escolha seus temas',
        text: 'Em “Suas preferências”, marque “Aceito receber convites para experiências”, escolha os temas de que você gostaria e salve. Só você vê suas escolhas.',
      },
      invite: {
        title: 'Convide um match',
        text: 'Os matches que também estão na área, e escolheram um dos seus temas, aparecem em “Matches que você pode convidar”.',
      },
      agree: {
        title: 'Comecem juntos',
        text: 'Quando vocês dois aceitarem, um espaço privado se abre para os dois. Os convites para você aparecem em “Suas experiências”.',
      },
    },
  },
  invites: {
    title: 'Matches que você pode convidar',
    description: 'Cada um com os temas que vocês dois escolheram.',
    themes: 'Temas que vocês dois escolheram',
    invite: 'Convidar',
    checking: 'Verificando seus matches…',
    checkAgain: 'Verificar de novo',
    noMatches:
      'Você ainda não tem matches. Quando der match com alguém, vai poder convidar a pessoa por aqui.',
    notOpen:
      'Primeiro salve suas preferências: marque “Aceito receber convites para experiências” e escolha pelo menos um tema. Depois, os matches que você pode convidar aparecem aqui.',
    none: 'Nenhum dos seus matches pode ser convidado agora. Um match aparece aqui quando também está na área 18+, aceita convites e escolheu um dos seus temas.',
    more: 'Só os seus {count} matches mais recentes são verificados aqui. Para convidar outra pessoa, abra a página dela nos seus matches.',
    loadFailed: 'Não conseguimos carregar seus matches. {reason}',
    checkFailed: 'Não conseguimos verificar todos os matches. {reason}',
  },
  leave: {
    label: 'Sair da área 18+',
    question:
      'Sair da área 18+? Suas experiências terminam agora, os convites são retirados e suas preferências são apagadas. Você pode voltar depois.',
    confirm: 'Sair',
    keep: 'Ficar',
    done: 'Você saiu da área 18+.',
  },
  option: {
    name: 'Experiência temática',
    description:
      'Um espaço privado para vocês dois na área 18+, com um tema que os dois escolheram.',
    choose: 'Escolha um tema',
    none: 'Não há nenhum tema para convidar {username} agora. Vocês dois precisam aceitar convites e ter escolhido o mesmo tema.',
    consentTitle: 'Antes de aceitar',
    consent: {
      only: 'Você está aceitando só esta experiência, com {username}.',
      both: '{username} também precisa aceitar. Nada começa até os dois aceitarem.',
      leave:
        'Qualquer um pode sair quando quiser, sem dar motivo. Sair encerra para os dois na hora.',
      report:
        'As mensagens vêm de uma lista pronta. Denuncie qualquer coisa que deixe você desconfortável.',
    },
    agree: 'Aceito esta experiência com {username}.',
    agreeNeeded: 'Marque a caixa para aceitar primeiro.',
    invite: 'Convidar {username}',
    waiting: 'Esperando {username} responder. O convite expira {time}.',
    withdrawRequest: 'Retirar convite',
    incoming: '{username} convidou você para “{theme}”.',
    accept: 'Aceitar e começar',
    decline: 'Agora não',
    started: 'Sua experiência “{theme}” começou.',
    enter: 'Abrir a experiência',
    leave: 'Sair da experiência',
    leaveQuestion:
      'Sair desta experiência? Ela termina para os dois na hora. Você não precisa dar motivo.',
    confirmLeave: 'Sair',
    keep: 'Ficar',
  },
  experience: {
    title: '{theme} com {username}',
    back: 'Voltar para a área 18+',
    you: 'Você',
    pending: 'Esperando {username} aceitar.',
    incoming: '{username} convidou você. Leia abaixo e aceite para começar.',
    on: 'Vocês dois estão aqui. Qualquer um pode sair quando quiser.',
    over: 'Esta experiência terminou.',
    gone: 'Não encontramos esta experiência. Ela pode ter terminado há mais de um dia.',
    unavailable: 'A área 18+ não está disponível na sua conta agora.',
    play: 'Jogar juntos',
    safety: 'Segurança',
    left: 'Você saiu da experiência. Ela terminou para os dois.',
  },
}
