export default {
  title: 'Loja',
  description:
    'Premium, designs de cartas e pacotes para o seu avatar. Opcionais: o app inteiro funciona sem eles.',
  link: {
    title: 'Loja',
    description: 'Premium, designs de cartas e pacotes de avatar.',
  },
  unavailable: 'A loja não está disponível agora.',
  loadFailed: 'Não conseguimos abrir a loja. {reason}',
  checkout: {
    test: 'Compras de teste: nada é cobrado. Só as contas de teste podem fazê-las, no projeto de teste.',
    web: 'As compras são feitas nos apps para Android e iOS. O que você comprar lá também vale aqui.',
  },
  sections: {
    premium: {
      title: 'Premium',
      description: 'Todos os designs de cartas e pacotes de avatar enquanto a assinatura durar.',
    },
    cards: {
      title: 'Designs de cartas',
      description: 'O verso das cartas nos jogos de cartas. Só você vê o seu design, na sua tela.',
    },
    avatars: {
      title: 'Pacotes de avatar',
      description: 'Roupas e acessórios para o avatar personalizado.',
    },
    themes: {
      title: 'Pacotes de temas',
      description: 'Temas extras da área 18+. Basta um dos dois ter o pacote.',
    },
  },
  item: {
    buy: 'Comprar por {price}',
    buyNoPrice: 'Comprar',
    testBuy: 'Compra de teste',
    notInStore: 'Ainda não está à venda nesta loja.',
    noPrice: 'A loja ainda não informou o preço.',
    owned: 'É seu',
    ownedUntil: 'É seu até {date}',
    fromPremium: 'Incluído no seu Premium, até {date}',
    includedInPremium: 'Incluído no Premium',
  },
  testConfirm: {
    question: 'Fazer uma compra de teste de {name}?',
    warning: 'Nada é cobrado. Só as contas de teste podem fazer compras de teste.',
    confirm: 'Fazer compra de teste',
    keep: 'Agora não',
  },
  cards: {
    use: 'Usar',
    inUse: 'Em uso',
    usual: 'Verso padrão',
    usualDescription: 'O verso de sempre, em rubi e dourado.',
    preview: 'Prévia de {name}',
    changed: 'Pronto: suas cartas usam {name}.',
    changedUsual: 'Pronto: suas cartas usam o verso padrão.',
  },
  bought: '{name} é seu.',
  ended: 'A loja informou que essa compra terminou.',
  restore: {
    button: 'Restaurar compras',
    done: {
      zero: 'Nenhuma compra desta conta foi encontrada neste aparelho.',
      one: '{count} compra conferida com a loja.',
      other: '{count} compras conferidas com a loja.',
    },
  },
  manage: 'Gerenciar assinaturas',
  purchases: {
    title: 'Suas compras',
    empty: 'Você ainda não comprou nada.',
    row: '{date} · {store}',
    until: 'até {date}',
    renews: 'renova sozinha',
    status: {
      active: 'Ativa',
      pending: 'Aguardando pagamento',
      expired: 'Terminou',
      refunded: 'Reembolsada',
      revoked: 'Cancelada',
    },
    store: {
      google: 'Google Play',
      apple: 'App Store',
      test: 'Loja de teste',
    },
  },
  notes: {
    renewal:
      'As assinaturas renovam sozinhas até você cancelar no Google Play ou na App Store. Os preços são os da loja, na sua moeda.',
    deletion: 'Excluir sua conta não cancela uma assinatura: cancele-a na loja.',
    safety:
      'Segurança, limites e consentimento são iguais para todos. Nada na loja dá acesso a outros jogadores.',
  },
}
