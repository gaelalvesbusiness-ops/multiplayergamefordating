// O aviso de consentimento da companhia de IA. TEXTO PROVISÓRIO: precisa da aprovação do advogado
// do projeto antes de um provedor de IA real ser ligado (docs/milestone-2/step-5/ai-consent.md).
//
// A versão dele é AI_CONSENT_VERSION (src/services/companion.ts). Quando o texto mudar, mude-o nos
// três idiomas, dê a ele uma nova versão lá, publique o app e então coloque a mesma versão em
// private.ai_settings.consent_version: todos os jogadores são consultados de novo.
export default {
  title: 'Antes de conversar com a Rubi',
  intro:
    'Leia como funciona a conversa com a Rubi. Nada do que você escrever é enviado antes de você concordar.',
  renew: 'Algo mudou desde que você concordou. Leia de novo, por favor.',
  withdrawn: 'Você retirou seu consentimento. Para conversar com a Rubi de novo, leia e concorde.',
  sections: {
    ai: {
      heading: 'A Rubi é uma IA',
      text: 'A Rubi é inteligência artificial, não uma pessoa nem um jogador. As respostas são escritas por um computador e podem conter erros.',
    },
    provider: {
      heading: 'Quem escreve as respostas',
      anthropic:
        'Suas mensagens são enviadas à Anthropic, PBC, uma empresa dos Estados Unidos, cuja IA, o Claude, escreve as respostas da Rubi. A Anthropic não as usa para treinar seus modelos. Ela as guarda por até 30 dias, ou até 2 anos se forem sinalizadas por violar as regras dela.',
      mock: 'Ambiente de teste: as respostas são respostas de teste fixas, escritas por este app. Nada é enviado a um serviço de IA, e concordar aqui vale só para testes.',
    },
    sent: {
      heading: 'O que é enviado',
      text: 'Cada mensagem que você escreve, com até as 12 últimas mensagens da mesma conversa, e as instruções da Rubi. Nunca seu nome, nome de usuário, e-mail, idade, país, perfil ou conta. Mensagens com dados pessoais são barradas antes de serem enviadas.',
    },
    kept: {
      heading: 'O que fica guardado',
      text: 'Suas conversas ficam guardadas neste app para você reler: até 20, e cada uma é apagada um ano depois da última mensagem. Se você denunciar uma resposta, uma cópia dela fica com nossos moderadores.',
    },
    deleting: {
      heading: 'Apagar',
      text: 'Você pode apagar uma conversa, ou todas, quando quiser, nesta página. Excluir sua conta também as apaga.',
    },
    rules: {
      heading: 'Regras',
      text: 'Só para maiores de 18 anos. Até {perMinute} mensagens por minuto e {perDay} por dia, de até {length} caracteres cada. Nada de conteúdo sexual, dados pessoais ou tentativas de mudar as instruções da Rubi. A Rubi não ajuda em emergências e não dá conselhos médicos, jurídicos, financeiros ou de saúde mental.',
    },
    withdraw: {
      heading: 'Se você mudar de ideia',
      text: 'Você pode retirar seu consentimento quando quiser, nesta página. Aí nada mais é enviado, e você ainda pode reler e apagar suas conversas.',
    },
  },
  toProvider: {
    anthropic: 'à Anthropic',
    mock: 'ao provedor de teste',
  },
  statement:
    'Ao tocar em “Concordo”, você concorda que suas mensagens sejam enviadas {toProvider} para escrever as respostas da Rubi, como descrito acima.',
  agree: 'Concordo',
  notNow: 'Agora não',
  outdatedApp:
    'Esta versão do app não consegue mostrar os termos atuais da conversa com a Rubi. Atualize o app para continuar.',
  withdrawAction: {
    label: 'Retirar meu consentimento',
    question:
      'Parar de enviar suas mensagens {toProvider}? Você ainda pode reler e apagar suas conversas.',
    confirm: 'Retirar',
    done: 'Consentimento retirado. Nada mais é enviado.',
  },
}
