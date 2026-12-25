export default {
  title: 'Notificações',
  description:
    'No celular, quando houver um novo match, convite ou mensagem. Elas nunca dizem quem nem o quê: só que há algo novo.',
  loadFailed: 'Não foi possível carregar suas notificações. {reason}',
  phone: {
    web: 'As notificações chegam nos apps para Android e iPhone. As escolhas abaixo valem para eles.',
    notInThisBuild: 'Esta versão do app ainda não recebe notificações.',
    checking: 'Verificando este celular…',
    on: 'Ativadas neste celular.',
    off: 'Desativadas neste celular.',
    blocked:
      'As notificações deste app estão bloqueadas nas configurações do celular. Para recebê-las, permita as notificações do app lá.',
    turnOn: 'Ativar neste celular',
    turningOn: 'Ativando…',
    turnOff: 'Desativar neste celular',
    turningOff: 'Desativando…',
    failed: 'Não foi possível ativar as notificações neste celular. Tente de novo.',
    devices: {
      zero: 'Nenhum celular recebe suas notificações.',
      one: '{count} celular recebe suas notificações.',
      other: '{count} celulares recebem suas notificações.',
    },
  },
  kinds: {
    label: 'O que avisar',
    hint: 'Para todos os celulares em que você ativou.',
    matches: 'Novos matches',
    invitations: 'Convites: interações, jogos e Modo Casal',
    messages: 'Mensagens',
  },
}
