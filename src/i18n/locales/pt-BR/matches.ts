// Matches: two players who liked each other.
export default {
  title: 'Matches',
  description: 'Jogadores que você curtiu e que curtiram você também.',
  loadFailed: 'Não conseguimos carregar seus matches. {reason}',
  unavailable: {
    title: 'Os matches vêm com a descoberta',
    text: 'Você vê seus matches enquanto puder usar a descoberta.',
    action: 'Ver a descoberta',
  },
  empty: {
    title: 'Nenhum match ainda',
    text: 'Quando alguém que você curtiu curtir você também, a pessoa aparece aqui.',
    action: 'Descobrir jogadores',
  },
  new: 'Novo',
  since: 'Match em {date}',
  open: 'Ver',
  openName: 'Ver {username}',
  back: 'Todos os matches',
  notFound: {
    title: 'Este match não está mais disponível',
    text: 'Ele pode ter sido desfeito.',
  },
  remove: {
    label: 'Desfazer match',
    question: 'Desfazer este match? Vocês não vão mais aparecer um para o outro.',
    confirm: 'Desfazer',
    keep: 'Manter',
    done: 'Match desfeito.',
  },
  block: {
    label: 'Bloquear',
    question:
      'Bloquear {username}? O match termina, as salas em comum fecham e nenhum dos dois vê mais o outro. A pessoa não é avisada.',
    confirm: 'Bloquear',
    keep: 'Cancelar',
    done: 'Você bloqueou {username}.',
  },
  report: 'Denunciar',
  history: {
    title: 'Jogos juntos',
    empty: 'Os jogos que vocês terminarem juntos aparecem aqui.',
    loadFailed: 'Não conseguimos carregar os jogos de vocês. {reason}',
    ticTacToe: 'Jogo da Velha',
    ticTacToeRound: 'Jogo da Velha, rodada {round}',
    cards: 'Jogo de cartas',
    won: 'Você ganhou',
    lost: '{username} ganhou',
    draw: 'Empate',
    completed: 'Jogado até o fim',
    ended: 'Terminou antes',
  },
  celebration: {
    title: 'É recíproco!',
    text: 'Você e {username} se curtiram.',
    view: 'Ver match',
    close: 'Agora não',
    more: {
      one: 'E mais {count} match novo esperando por você.',
      other: 'E mais {count} matches novos esperando por você.',
    },
  },
}
