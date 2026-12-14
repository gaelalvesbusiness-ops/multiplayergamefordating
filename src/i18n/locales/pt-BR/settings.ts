// The settings on the profile screen.
export default {
  title: 'Configurações',
  description: 'Só você vê estas escolhas.',
  loadFailed: 'Não conseguimos carregar suas configurações. {reason}',
  notReady: 'Ainda não dá para salvar estas configurações. Tente de novo mais tarde.',
  saved: 'Salvo.',
  language: {
    label: 'Idioma',
    hint: 'Vale para este aparelho e para os outros em que você entrar.',
    automatic: 'Automático: {language}',
  },
  country: {
    label: 'País',
    hint: 'Opcional. Só o país, nunca a cidade ou onde você está.',
    search: 'Buscar país',
    none: 'Nenhum',
    clear: 'Remover país',
    noResults: 'Nenhum país encontrado.',
    results: { one: '{count} país encontrado.', other: '{count} países encontrados.' },
    show: 'Mostrar meu país no perfil',
    showHint: 'Quem encontra você na descoberta e seus matches veem o país.',
  },
  availability: {
    label: 'Disponibilidade',
    hint: 'Vale para a descoberta e para seus matches.',
    available: {
      label: 'Disponível',
      description: 'Apareço na descoberta e quero conhecer pessoas.',
    },
    busy: { label: 'Em pausa', description: 'Não apareço na descoberta por agora.' },
    hidden: {
      label: 'Invisível',
      description:
        'Escondo meu perfil: não apareço na descoberta, e meus matches não veem minha disponibilidade.',
    },
  },
  discovery: {
    title: 'Descoberta',
    description: 'Se outros jogadores podem encontrar você, e o que eles veem.',
    appear: 'Aparecer na descoberta',
    appearHint: 'Desligue para esconder seu perfil de quem procura jogadores.',
    showOnline: 'Mostrar quando estou online',
    showOnlineHint: 'Quem encontra você e seus matches veem “Online” enquanto você usa o app.',
    status: {
      profile_incomplete: 'Termine seu perfil para usar a descoberta.',
      closed: 'A descoberta ainda não abriu. Suas escolhas ficam guardadas para quando abrir.',
      restricted: 'Sua conta não pode usar a descoberta agora.',
      unverified:
        'Suas escolhas ficam guardadas. Você aparece depois que sua idade for verificada.',
      not_opted_in: 'Você não aparece na descoberta.',
      ready: 'Você aparece na descoberta.',
    },
    notListed: 'Com a disponibilidade “{availability}”, ninguém encontra você na descoberta.',
  },
  connection: {
    label: 'Conexão',
    online: 'Online',
    offline: 'Offline',
    hint: 'Muda sozinha, conforme sua conexão com o jogo. É diferente da sua disponibilidade.',
  },
}
