// A companhia de IA, Rubi: uma IA para conversar quando não há ninguém novo para conhecer. Nunca
// uma pessoa.
export default {
  title: 'Converse com a Rubi',
  description:
    'Uma companhia de IA para um papo amigável enquanto não há ninguém novo para conhecer.',
  aiBadge: 'IA',
  aiLabel: 'Companhia de IA',
  avatar: 'Rubi, a companhia de IA',
  disclosure: {
    title: 'A Rubi é uma IA, não uma pessoa',
    text: 'As respostas são escritas por inteligência artificial e podem conter erros. A Rubi não vê outros jogadores nem a sua conta, e nunca finge ser alguém.',
    privacy:
      'O que você escreve é enviado a um serviço de IA, que escreve as respostas da Rubi. Não compartilhe dados pessoais, como e-mail, telefone ou documentos. Suas conversas ficam guardadas para você reler, e você pode apagá-las quando quiser.',
  },
  offer: {
    title: 'Quer conversar com a Rubi enquanto espera?',
    text: 'A Rubi é uma companhia de IA, não uma pessoa de verdade. Fale de jogos, filmes ou qualquer assunto leve, e volte aqui quando quiser para conhecer pessoas.',
    accept: 'Conversar com a Rubi',
    dismiss: 'Agora não',
  },
  starters: {
    heading: 'Ideias para começar',
    funFact: 'Me conta uma curiosidade',
    opener: 'Me dá uma boa ideia para puxar assunto',
    ticTacToe: 'Como eu jogo melhor o Jogo da Velha?',
    film: 'Me indica um filme leve',
    hobby: 'Sugere um hobby novo para eu testar',
  },
  composer: {
    label: 'Sua mensagem para a Rubi',
    placeholder: 'Escreva uma mensagem…',
    send: 'Enviar',
    counter: '{count}/{max}',
    hint: 'Enter envia. Shift e Enter começam uma nova linha.',
  },
  history: {
    heading: 'Conversa com a Rubi',
    empty: 'Diga oi, ou escolha uma das ideias abaixo.',
    loadFailed: 'Não conseguimos carregar a conversa. {reason}',
    earlier: 'Mostrar mensagens anteriores',
    you: 'Você',
    writing: 'A Rubi está escrevendo…',
    withheld: 'Esta resposta foi retida pelas nossas verificações de segurança.',
    blocked: 'Não enviada: não passou pelas nossas verificações de segurança.',
    noReply: 'A resposta não chegou. {reason}',
    retry: 'Tentar de novo',
    testReply: 'Resposta de teste',
  },
  usage: {
    left: {
      one: 'Resta {count} mensagem hoje',
      other: 'Restam {count} mensagens hoje',
    },
    reached: 'Você usou as mensagens de hoje com a Rubi. Volte amanhã.',
  },
  breakReminder: {
    text: 'Você está conversando com a Rubi há uns {minutes} minutos. Que tal uma pausa? Alongue-se, beba uma água ou fale com pessoas que você conhece.',
    dismiss: 'OK',
  },
  stopped: {
    ai_personal_info:
      'Essa mensagem não foi enviada: parece ter dados pessoais. Guarde só para você coisas como e-mail, telefone e documentos.',
    ai_prompt_injection:
      'Essa mensagem não foi enviada: as instruções da Rubi não podem ser mudadas.',
    ai_unsafe_input:
      'Essa mensagem não foi enviada: a Rubi só conversa sobre assuntos leves e seguros.',
    unknown: 'Essa mensagem não foi enviada: não passou pelas nossas verificações de segurança.',
  },
  support: {
    title: 'Você não precisa enfrentar isso sem ajuda',
    text: 'Parece que você pode estar passando por algo difícil. A Rubi é uma IA e não pode ajudar com isso, mas pessoas podem, agora mesmo.',
    brazil:
      'No Brasil, ligue para o CVV no 188, de graça e a qualquer hora, ou converse pelo site cvv.org.br.',
    elsewhere: 'Em outros países, procure um serviço local de apoio emocional.',
    emergency: 'Se você está em perigo agora, ligue para o SAMU (192) ou a polícia (190).',
  },
  actions: {
    newConversation: 'Nova conversa',
    keep: 'Continuar conversando',
    end: {
      label: 'Encerrar esta conversa',
      question: 'Encerrar esta conversa? Ela continua no seu histórico.',
      confirm: 'Encerrar',
    },
    deleteConversation: {
      label: 'Apagar esta conversa',
      question: 'Apagar esta conversa para sempre?',
      confirm: 'Apagar',
    },
    deleteHistory: {
      label: 'Apagar todas as minhas conversas com a Rubi',
      question: 'Apagar todas as conversas com a Rubi, para sempre?',
      confirm: 'Apagar tudo',
      done: 'Suas conversas com a Rubi foram apagadas.',
    },
    backToDiscovery: 'Voltar para Descobrir',
  },
  past: {
    heading: 'Suas conversas',
    empty: 'Suas conversas com a Rubi aparecem aqui.',
    open: 'Abrir',
    current: 'Atual',
    ended: 'Encerrada',
    messages: { one: '{count} mensagem', other: '{count} mensagens' },
    noPreview: 'Sem mensagens',
    endedNotice: 'Esta conversa foi encerrada. Comece uma nova para continuar conversando.',
  },
  report: {
    button: 'Denunciar',
    title: 'Denunciar esta resposta',
    reason: 'Qual é o problema?',
    reasons: {
      unsafe: 'Perigosa ou prejudicial',
      inappropriate: 'Inadequada',
      inaccurate: 'Errada ou enganosa',
      something_else: 'Outro motivo',
    },
    details: 'Quer acrescentar algo? (opcional)',
    send: 'Enviar denúncia',
    sent: 'Obrigado. Nossa moderação vai analisar.',
    already: 'Você já denunciou esta resposta.',
  },
  unavailable: {
    title: 'A Rubi não está disponível',
    text: 'A companhia de IA não está disponível na sua conta agora. Tente de novo mais tarde.',
  },
  loadFailed: 'Não conseguimos carregar a companhia de IA. {reason}',
}
