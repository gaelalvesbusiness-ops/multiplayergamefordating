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
    amber: 'Cabelo acobreado ondulado e longo, olhos verdes, sardas e brincos com rubi',
    basil: 'Cabelo escuro curto, barba aparada e camisa preta',
    cleo: 'Cabelo castanho-escuro longo e ondulado e argolas douradas',
    dune: 'Turbante preto com broche dourado e brincos dourados longos',
    ember: 'Cabeça raspada, barba preta cheia e blusa vinho de gola alta',
    frost: 'Cabelo grisalho penteado para trás, bigode e óculos redondos dourados',
    grove: 'Cabelo preto liso e comprido, franja e uma joia dourada na orelha',
    haze: 'Cabelo preto alinhado, rosto sem barba e paletó de veludo rubi',
    indie: 'Cabelo acobreado despenteado e barba acobreada',
    jet: 'Cabelo preto comprido preso e cavanhaque',
    koa: 'Dreads longos com anéis dourados e brincos dourados geométricos',
    luna: 'Cabelo prateado em coque baixo, óculos gatinho vermelhos e pérolas',
  },
}
