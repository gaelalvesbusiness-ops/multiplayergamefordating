// Cartas da Sedução: the card game's deck with two options on every card. The cards' own texts
// are in src/content/seductionCards; these are the screens around them.
export default {
  name: 'Cartas da Sedução',
  deck: {
    heading: 'Qual baralho?',
    classic: {
      name: 'Clássico',
      description: 'Perguntas e desafios para se conhecerem, uma carta por vez.',
    },
    seduction: {
      name: 'Cartas da Sedução',
      description: 'Duas opções em cada carta, pontos e cartas especiais, do romance à provocação.',
    },
    partnerChose: 'Seu par escolheu {deck}. Escolha o mesmo para começar.',
    unavailable: 'Este baralho não está disponível agora.',
  },
  level: {
    heading: 'Até onde o jogo pode ir?',
    hint: 'Só você vê a sua escolha. O jogo fica no nível mais baixo dos dois.',
    needsArea: 'Provocante precisa da área 18+, com a verificação de idade.',
    partnerChose: 'Seu par já escolheu.',
    partnerChoosing: 'Seu par ainda vai escolher.',
    current: 'Nível do jogo',
    lower: 'Baixar o nível',
    lowerTo: 'Baixar para {level}',
    lowerHint:
      'Vale na hora, só com o seu toque, e ninguém perde pontos. Para subir, comecem um novo jogo.',
    cancel: 'Manter',
  },
  points: { one: '+{count} ponto', other: '+{count} pontos' },
  flames: { one: '{count} chama', other: '{count} chamas' },
  table: {
    yourTurn: 'É a sua vez',
    partnersTurn: 'É a vez do seu par',
    draw: 'Tirar uma carta',
    describe: {
      draw: 'Tire uma carta. Vocês dois veem a mesma, ao mesmo tempo.',
      partnerDraws: 'Seu par vai tirar uma carta.',
      choose: 'Escolha uma das duas opções.',
      chooseForPartner: 'Escolha o que o seu par vai fazer.',
      chooseForYourself: 'Seu par passou a vez para você: escolha uma opção.',
      partnerChooses: 'Seu par está escolhendo uma opção.',
      partnerChoosesForYou: 'Seu par está escolhendo o que você vai fazer.',
      doIt: 'Agora é com você. Quando terminar, toque em Feito.',
      partnerDoes: 'Agora é com o seu par.',
      bothDo: 'Vocês dois fazem esta. Qualquer um pode tocar em Feito.',
    },
    or: 'OU',
    option: 'Opção {letter}',
    chosen: 'Escolhida',
    kinds: {
      question: 'Pergunta',
      challenge: 'Desafio',
    },
    done: 'Feito · {points}',
    skip: 'Pular esta carta',
    skipHint: 'Pular nunca tira pontos de ninguém.',
    waitingFor: 'Esperando o seu par',
    cardsLeft: { one: 'Resta {count} carta', other: 'Restam {count} cartas' },
    score: 'Pontos',
    turnBadge: 'Vez',
    unknownCard: 'Esta carta não está nesta versão do app. Pulem para a próxima.',
  },
  last: {
    youScored: 'Você fez {points}.',
    partnerScored: 'Seu par fez {points}.',
    bothScored: 'Vocês dois fizeram {points}.',
    skipped: 'Carta pulada. Ninguém perde nada.',
    removed: 'A carta saiu com a mudança de nível. A vez continua com quem estava.',
  },
  special: {
    badge: 'Carta especial',
    next: 'Vale para a carta abaixo',
  },
  photo: {
    consentIntro:
      'Algumas cartas sugerem uma foto opcional: quem faz a carta pode mandar, e a outra pessoa vê uma vez só. Só vale neste jogo se vocês dois concordarem, e foto nunca vale pontos.',
    consentOn: 'As fotos estão ligadas neste jogo.',
    consentAgeCheck:
      'As fotos precisam de uma verificação de idade, que ainda não está disponível para você. Até lá, as cartas são jogadas sem fotos.',
    title: 'Foto opcional',
    hint: 'Se quiser, mande uma foto de visualização única: {prompt}',
    noPoints: 'Não vale pontos, e a rodada é a mesma sem ela.',
    offer: 'Mandar uma foto',
    close: 'Agora não',
    preview: 'É assim que {username} vai ver a foto, uma vez só.',
    send: 'Mandar a foto',
    sent: 'Foto enviada. A rodada continua.',
    forCard: 'Para a carta: {card}',
  },
  results: {
    title: 'Fim de jogo',
    youWon: 'Você fez mais pontos.',
    partnerWon: 'Seu par fez mais pontos.',
    tie: 'Empate. Química dos dois lados.',
    noPoints: 'Nenhuma carta foi concluída desta vez.',
    done: { one: '{count} carta feita', other: '{count} cartas feitas' },
    skipped: { one: '{count} pulada', other: '{count} puladas' },
    wholeDeck: 'Vocês jogaram todas as cartas.',
    stopped: 'Vocês encerraram o jogo.',
    playAgain: 'Jogar de novo',
    playAgainPrompt:
      'Mais uma partida? Dá para mudar o nível antes de começar, e as cartas são outras.',
    history: 'Rodada a rodada',
    turn: 'Rodada {number}',
    outcomes: {
      done: 'Feita',
      skipped: 'Pulada',
      removed: 'Saiu com o nível',
    },
  },
  howToPlay: {
    title: 'Como jogar',
    rules:
      'Na sua vez, tire uma carta: ela aparece para vocês dois. Cada carta tem duas opções, A e B, com pontos de +1 a +3. Escolha uma, faça e toque em Feito para ganhar os pontos.',
    specials:
      'As cartas pretas são especiais: trocam a vez, deixam seu par escolher, sorteiam a opção, dobram os pontos ou valem para os dois.',
    noPressure:
      'Pular nunca tira pontos, e qualquer um pode baixar o nível a qualquer momento. Fotos são sempre opcionais e não valem pontos.',
  },
}
