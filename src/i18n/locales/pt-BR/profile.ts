// The profile screen, the profile form and the account card.
export default {
  title: 'Perfil',
  description: 'Como as outras pessoas veem você.',
  loadFailed: 'Não conseguimos carregar seu perfil. {reason}',
  saved: 'Seu perfil foi salvo.',
  edit: 'Editar perfil',
  changeAvatar: 'Trocar avatar',
  usernamePlaceholder: 'Seu nome de usuário',
  gate: {
    title: 'Só mais um passo',
    description: 'Termine seu perfil e a gente continua de onde você parou.',
  },
  form: {
    setup: {
      title: 'Termine seu perfil',
      description:
        'Escolha o nome de usuário e o avatar com que você vai jogar. Dá para mudar depois.',
    },
    profile: {
      title: 'Editar perfil',
      description: 'Sua carta muda enquanto você edita. Nada é alterado até você salvar.',
    },
    avatar: {
      title: 'Trocar avatar',
      description: 'Experimente alguns. Nada é alterado até você salvar.',
    },
    username: 'Nome de usuário',
    currentUsername: 'Este é o seu nome de usuário atual.',
    usernameLooksGood: 'Parece bom. Vamos ver se está livre quando você salvar.',
    avatarLabel: 'Avatar',
    saveProfile: 'Salvar perfil',
    saveChanges: 'Salvar alterações',
  },
  failures: {
    usernameTaken: 'Esse nome de usuário já está em uso. Tente outro.',
    avatarUnavailable: 'Esse avatar não está disponível. Escolha outro.',
    usernameNotAllowed: 'Esse nome de usuário não é permitido. Tente outro.',
  },
  account: {
    title: 'Conta',
    description: 'Só você vê isto.',
    email: 'E-mail',
    memberSince: 'Membro desde',
    logOut: 'Sair',
  },
  // What each avatar shows, for players who can't see it.
  avatars: {
    amber: 'Cabelo ruivo ondulado e suéter verde',
    basil: 'Cabelo escuro curto, barba por fazer e jaqueta jeans',
    cleo: 'Black power arredondado, argolas douradas e blusa coral',
    dune: 'Lenço azul-petróleo na cabeça e blusa cor de ameixa',
    ember: 'Cabeça raspada, barba cheia e blusa creme de gola alta',
    frost: 'Cabelo grisalho, bigode, óculos redondos e cardigã azul-marinho',
    grove: 'Cabelo preto comprido, franja e capa de chuva amarela',
    haze: 'Cabelo curtinho rosa, fones de ouvido e moletom violeta',
    indie: 'Gorro vermelho de pompom, barba ruiva e camisa xadrez',
    jet: 'Cabelo escuro preso em coque, cavanhaque e camisa azul-petróleo',
    koa: 'Dreads, faixa amarela e moletom laranja',
    luna: 'Coque grisalho, óculos vermelhos, pérolas e blusa vermelha',
  },
}
