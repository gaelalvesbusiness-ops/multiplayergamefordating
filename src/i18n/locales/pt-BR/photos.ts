// Foto de visualização única, on Verdade ou Desafio's wheel, and the private camera. The notice
// (consent.points) is version PHOTO_NOTICE_VERSION in src/services/photos.ts: changing what it
// says means a new version there and in the database (private.photo_settings).
export default {
  consent: {
    title: 'Fotos de visualização única',
    intro:
      'A roleta pode pedir uma foto: quem girou tira e manda, e a outra pessoa vê uma vez só. Ela só entra na roleta deste jogo se vocês dois concordarem.',
    points: {
      once: 'A foto abre uma vez só, e não fica salva no aparelho de ninguém.',
      kept: 'Depois de aberta, fica guardada por 10 minutos, escondida dos dois, para poder ser denunciada. Depois disso, é apagada.',
      unopened: 'Se ninguém abrir, ela é apagada em 24 horas.',
      reports:
        'Uma foto denunciada fica guardada para a equipe de moderação até a denúncia ser analisada.',
      screenshots:
        'Ninguém consegue impedir uma captura de tela ou a câmera de outro aparelho. Mande só o que você não se importaria de ver guardado.',
      ordinary: 'Só fotos comuns: nada íntimo, e ninguém mais na foto sem permissão.',
      withdraw:
        'Você pode mudar de ideia a qualquer momento: as fotos que ainda estiverem esperando são apagadas.',
    },
    checkbox: 'Li e concordo em mandar e receber fotos de visualização única neste jogo.',
    agree: 'Concordar com as fotos',
    withdraw: 'Não quero mais fotos',
    on: 'As fotos estão na roleta deste jogo.',
    youAgreed: 'Você concordou com as fotos.',
    partnerAgreed: '{username} concordou com as fotos.',
    waitingPartner: 'Esperando {username} concordar.',
    ageCheck:
      'As fotos pedem uma verificação de idade, que ainda não está disponível para você. Até lá, elas ficam fora da roleta.',
  },
  turn: {
    waiting: '{username} está tirando uma foto para você.',
    openCamera: 'Abrir a câmera',
    choose: 'Escolher uma foto',
    private: 'A câmera é do app: nada fica salvo no seu aparelho, e nada sai dele até você mandar.',
    metadata:
      'Antes de sair, a foto vira uma imagem nova, sem localização, data ou dados da câmera.',
    preview: 'É assim que {username} vai ver a foto, uma vez só.',
    previewAlt: 'A foto que você vai mandar',
    send: 'Mandar a foto',
    retake: 'Tirar outra',
    chooseAnother: 'Escolher outra',
    cancel: 'Cancelar',
    cameraLost: 'A câmera parou. Abra de novo, ou escolha uma foto.',
    noCamera:
      'A câmera do app não abre aqui. Você pode escolher uma foto, ou tirar uma com a câmera do aparelho.',
    cameraDenied:
      'O app não recebeu permissão para usar a câmera. Você pode permitir nas configurações do navegador ou do celular, ou escolher uma foto.',
    unreadable: 'Não deu para ler essa foto. Tente outra.',
    tooLarge: 'Essa foto é grande demais. Tente outra.',
  },
  camera: {
    label: 'Câmera do app',
    on: 'Câmera ligada',
    starting: 'Ligando a câmera…',
    take: 'Tirar a foto',
    switch: 'Trocar de câmera',
    close: 'Fechar a câmera',
  },
  list: {
    heading: 'Fotos deste jogo',
    fromThem: '{username} mandou uma foto',
    fromYou: 'Sua foto para {username}',
    statuses: {
      waiting: 'Esperando ser aberta',
      opened: 'Aberta',
      declined: 'Recusada',
      expired: 'Expirou',
      removed: 'Apagada',
    },
    until: 'Pode ser aberta até {date}',
    open: 'Ver a foto, uma vez',
    openHint: 'Ela abre uma vez só. Se você sair da tela ou do app, ela fecha de vez.',
    decline: 'Recusar',
    unsend: 'Apagar a foto',
    report: 'Denunciar a foto',
    reported: 'Você denunciou esta foto. A equipe de moderação vai analisar.',
    alreadyOpened: 'Essa foto já foi aberta.',
  },
  viewer: {
    title: 'Foto de {username}',
    alt: 'Foto de visualização única de {username}',
    once: 'Esta é a única vez. Ao fechar, ela some.',
    screenshots: 'Capturas de tela não podem ser impedidas. Respeite quem mandou.',
    close: 'Fechar a foto',
    report: 'Denunciar',
  },
  // The camera check screen, in the development server and the camera test build only.
  check: {
    title: 'Teste da câmera',
    intro: 'Só nas versões de teste. A foto fica nesta tela: nada é enviado nem salvo.',
    link: 'Teste da câmera (versão de teste)',
    where: 'Rodando em: {platform}',
    platforms: { web: 'navegador', android: 'app Android', ios: 'app iOS' },
    allowed: 'Câmera permitida nesta página: {answer}',
    yes: 'sim',
    no: 'não',
    log: 'O que aconteceu',
    on: 'Câmera ligada ({facing}). Câmeras no aparelho: {count}.',
    off: 'Câmera desligada.',
    facings: { user: 'frontal', environment: 'traseira' },
    previewNote: 'Ninguém vai ver esta foto: o teste só confere o que seria enviado.',
    send: 'Conferir, sem enviar',
    result: 'Pronta para enviar: {width} × {height}, {size} KB, sem metadados. Nada foi enviado.',
    failed: 'Esta foto não passaria na verificação do servidor.',
  },
  leftOut: {
    turn: 'As fotos de visualização única não estão neste app. Pule esta rodada.',
  },
}
