// Logging in, signing up, password resets, deleting an account and the "unavailable" screen.
export default {
  email: 'E-mail',
  password: 'Senha',
  passwordMissing: 'Digite sua senha.',
  checkEmail: 'Confira seu e-mail',
  haveAccount: 'Já tem uma conta? <link>Entrar</link>',
  login: {
    title: 'Entrar',
    description: 'Que bom te ver de novo. Seu lugar ainda está quentinho.',
    accountDeleted: 'Sua conta foi excluída.',
    accountGone: 'Esta conta foi excluída, então você saiu dela neste dispositivo.',
    newHere: 'Primeira vez aqui? <link>Criar uma conta</link>',
    linkFailed:
      'Esse link de confirmação expirou ou já foi usado. Tente entrar. Se o seu e-mail ainda precisar de confirmação, você pode pedir um novo link aqui.',
    forgotPassword: 'Esqueceu sua senha?',
    submit: 'Entrar',
    submitting: 'Entrando…',
  },
  register: {
    documentTitle: 'Criar conta',
    title: 'Crie sua conta',
    description: 'Para jogar, você precisa ter {age} anos ou mais.',
    confirmation: 'Confirmação de senha',
    dateOfBirth: 'Data de nascimento',
    dateOfBirthHint:
      'Usamos isso só para uma verificação de idade autodeclarada. Não é uma verificação de identidade, e não guardamos sua data de nascimento.',
    ageConfirmed: 'Confirmo que tenho pelo menos {age} anos.',
    ageNotConfirmed: 'Confirme que você tem pelo menos {age} anos para criar uma conta.',
    submit: 'Criar conta',
    submitting: 'Criando conta…',
  },
  // After registering, while the player confirms their email.
  confirmationSent: {
    description: 'Só falta um passo para você jogar.',
    openLink:
      'Procure o e-mail que enviamos para <email>{email}</email> e abra o link dele para terminar de criar sua conta.',
    notFound:
      'Se não encontrar, olhe na pasta de spam. Se você já tem uma conta com esse e-mail, não enviamos nada: entre ou redefina sua senha.',
    invitationWaiting:
      'Seu convite vai ficar esperando nesta aba. Se ele se perder, abra o link do convite de novo depois de entrar.',
    resetPassword: 'Redefinir senha',
  },
  resendConfirmation: {
    sent: 'Se o seu e-mail ainda precisar de confirmação, um novo link está a caminho. Só o mais recente funciona.',
    send: 'Enviar um novo link',
    wait: {
      one: 'Você pode pedir outro em {count} segundo.',
      other: 'Você pode pedir outro em {count} segundos.',
    },
  },
  forgotPassword: {
    documentTitle: 'Esqueci minha senha',
    title: 'Esqueceu sua senha?',
    description: 'Digite seu e-mail e enviaremos um link para você escolher uma nova.',
    submit: 'Enviar link',
    submitting: 'Enviando…',
    backToLogin: 'Voltar para entrar',
    sentDescription: 'O link para criar uma nova senha está a caminho.',
    sent: 'Se existir uma conta com <email>{email}</email>, enviamos um link para escolher uma nova senha. Se não encontrar, olhe na pasta de spam.',
  },
  resetPassword: {
    documentTitle: 'Redefinir senha',
    title: 'Escolha uma nova senha',
    description: 'Você vai usá-la na próxima vez que entrar.',
    newPassword: 'Nova senha',
    confirmation: 'Confirmação da nova senha',
    submit: 'Salvar nova senha',
    cancel: 'Cancelar e sair',
    changed: {
      title: 'Senha alterada',
      description: 'Tudo certo.',
      body: 'Sua nova senha foi salva, e você já entrou na sua conta.',
      goToPlay: 'Ir para Jogar',
    },
    linkFailed: {
      title: 'Este link não funciona',
      description: 'Sua senha não foi alterada. Você pode pedir um novo link.',
      explanation:
        'Os links para redefinir a senha expiram depois de um tempo e só funcionam uma vez. Abra o mais recente que enviamos ou peça outro.',
      otherAccount: 'Se o link for de outra conta, saia antes de abri-lo.',
      requestNew: 'Pedir um novo link',
    },
  },
  deleteAccount: {
    delete: 'Excluir conta',
    deleting: 'Excluindo…',
    keep: 'Manter conta',
    title: 'Excluir sua conta?',
    warning:
      'Isso apaga de vez seu perfil, seus convites, suas salas e seus jogos. As pessoas com quem você joga perdem as salas que têm com você.',
    password: 'Sua senha',
    passwordHint: 'Para sabermos que é você.',
    wrongPassword: 'Essa senha não está certa. Tente de novo.',
  },
  // Shown instead of the whole app when it can't connect to Supabase.
  setupNeeded: {
    documentTitle: 'Indisponível',
    devTitle: 'Configuração necessária',
    title: 'Já voltamos',
    description: 'O jogo não está disponível no momento. Tente de novo mais tarde.',
  },
}
