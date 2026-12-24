# Relatório final de testes (versão 1.0-test.9, 24 de dezembro, à noite)

Este relatório resume os testes que o desenvolvedor fez antes de entregar a versão de teste, o que deu certo, o que foi corrigido e **o que ainda não foi testado**. Não é preciso conhecimento técnico para ler.

## Em resumo

- **Todos os testes passaram**, depois das correções descritas abaixo. Nenhum erro do aplicativo foi encontrado.
- **Os testes foram feitos no computador**, no navegador Chrome, em tamanho de tela de celular, usando **os mesmos arquivos que estão dentro do aplicativo test.9**, e no servidor de testes de verdade, com as contas de teste.
- **Ainda ninguém testou a test.9 num celular de verdade.** Não havia celular disponível para o desenvolvedor. O seu teste será o primeiro num celular.
- **A câmera** foi testada com a câmera de mentira do Chrome, que mostra uma imagem de teste. **A câmera de um celular nunca foi testada.**

## O que foi testado

| O que                                                          | Como                                                                             | Resultado                                  |
| -------------------------------------------------------------- | -------------------------------------------------------------------------------- | ------------------------------------------ |
| Testes automáticos do app e do servidor                        | 650 testes, num servidor de testes montado no computador                         | ✅ 650 de 650                              |
| A câmera no navegador                                          | 12 testes, com a câmera de mentira do Chrome                                     | ✅ 12 de 12                                |
| Fotos e câmera no Verdade ou Desafio, no nível Íntimo          | Ana e Ben, no servidor de testes                                                 | ✅ 39 de 39                                |
| Fotos e respostas escritas nas Cartas da Sedução, e a denúncia | Ben e Carla, no servidor de testes                                               | ✅ 33 de 33 (duas vezes)                   |
| Uma conta de teste com outra que não tem as funções            | Ben e Davi: as fotos não aparecem, e cada tentativa de Davi de passar é recusada | ✅ 35 de 35                                |
| Entre Nós, inclusive uma resposta dada sem internet            | Ana e Carla, no servidor de testes                                               | ✅ 18 de 18                                |
| Todas as telas do app                                          | Com Davi_Basico, em português, tela por tela                                     | ✅ 36 de 36: nenhuma deu erro              |
| Minha curiosidade (desligada no servidor de testes)            | No servidor montado no computador, com os arquivos da test.9                     | ✅ 46 de 46, 27 de 27, 13 de 13 e 31 de 31 |
| A segurança do servidor de testes                              | 23 conferências: quem pode ver e mudar o quê, as fotos, as permissões de teste   | ✅ Tudo como esperado                      |
| O arquivo do aplicativo (APK)                                  | Nome, versão, assinatura, permissões, ícone, arquivos de dentro                  | ✅ Confere com o que foi construído        |

**O arquivo do aplicativo:** o nome no celular é **TEST · Multiplayergame for dating**, a versão é **1.0-test.9**, ele está assinado com a chave do projeto e pede só a permissão da **câmera** (e a de internet). Ele se conecta **só ao servidor de testes**: nunca ao servidor de verdade. Não tem senhas nem chaves privadas dentro.

## O que deu errado no começo, e foi corrigido

Nos primeiros testes, algumas verificações falharam. **Nenhuma era um erro do aplicativo**: eram erros do próprio roteiro de testes do desenvolvedor. Cada uma foi investigada, corrigida **sem deixar o teste mais fácil**, e o teste inteiro foi repetido.

| Teste                     | Primeiro resultado | O que era                                                                                     | Depois da correção |
| ------------------------- | ------------------ | --------------------------------------------------------------------------------------------- | ------------------ |
| Cartas da Sedução e fotos | 28 de 29           | O roteiro procurava os bloqueios com um nome errado                                           | ✅ 33 de 33        |
| Ben e Davi                | 33 de 35           | Duas coisas que o roteiro esperava de um jeito, e o servidor faz, corretamente, de outro      | ✅ 35 de 35        |
| Entre Nós                 | 17 de 18           | O roteiro procurava as perguntas puladas com um nome errado                                   | ✅ 18 de 18        |
| Todas as telas            | 23 de 36           | O roteiro abriu as telas rápido demais, e o servidor pediu para esperar (é uma proteção dele) | ✅ 36 de 36        |

No último caso, mesmo quando o servidor pediu para esperar, **nenhuma tela mostrou erro**.

## Observações

- **O aviso de foto nova:** nas Cartas da Sedução, apareceu na tela de quem recebe em **menos de 1 segundo**. No Verdade ou Desafio, levou cerca de **10 segundos**, nas duas vezes em que foi medido. Nesses momentos, o servidor de testes estava respondendo devagar, e o Verdade ou Desafio busca a foto em dois passos. **A foto sempre chegou, sem precisar recarregar.** Uma melhoria está anotada para a próxima versão. Se no celular passar de 15 segundos com frequência, avise.
- **Tirar uma carta no nível Provocante leva cerca de 1 segundo**, porque o servidor confere de novo a área 18+ dos dois jogadores a cada carta. Funciona; ficar mais rápido é uma melhoria para depois.

## O que ainda não foi testado

- **Num celular de verdade**: instalar, abrir, usar cada função, a câmera do celular (a pergunta de permissão, a luz que apaga ao sair do app, a galeria), o botão de voltar, girar a tela, o teclado.
- **Instalar a test.9 por cima** de uma versão anterior num celular.
- **Dois celulares em lugares diferentes**, com internet de verdade (Wi-Fi e dados móveis).
- **Uma foto que ninguém abriu sumindo depois de 24 horas**: não dá para observar numa noite de testes.
- **Minha curiosidade no servidor de testes**: continua desligada até você confirmar a versão do app em cada celular (veja `COMO-VER-A-VERSAO.md`).
- **iPhone**: ainda não existe versão de teste para iPhone.

## O que os testes deixaram no servidor de testes

Para você não confundir com um problema:

- **Jogos terminados** entre Ana, Ben, Carla e Davi, nos históricos: são os testes do desenvolvedor de 24 de dezembro. Todos foram encerrados.
- **Os jogos que continuam abertos** são os do seu teste no celular de 23 de dezembro (um Entre Nós entre Ben e Carla, um Verdade ou Desafio e duas salas entre Ana e Carla, e um Modo Casal da Carla com outra conta de teste).
- **No perfil de Carla_Prueba, em "Suas denúncias"**: uma denúncia sobre Ben_Test. É do teste de denúncia: inclui algumas fotos de teste que o Ben mandou e a Carla denunciou de propósito. São imagens geradas pelo computador, sem nada pessoal, e ficam guardadas sem ninguém ver.
- **No perfil de Davi_Basico, em "Jogadores bloqueados"**: duas contas Eva\_…, do teste de bloqueio.
- **No Descobrir**: contas inventadas com nomes como Eva\_…, que ninguém usa.

## Até quando valem as funções liberadas

| Função                                | Para quem                         | Até (horário de Brasília)       |
| ------------------------------------- | --------------------------------- | ------------------------------- |
| Fotos, câmera e fotos nas cartas      | Ana_Teste, Ben_Test, Carla_Prueba | 27 de dezembro, 18h11           |
| Área 18+ (níveis Provocante e Íntimo) | Ana_Teste, Ben_Test, Carla_Prueba | 25 de dezembro, 18h12           |
| Minha curiosidade e Pular pergunta    | Ninguém, por enquanto             | Depois da confirmação da versão |

Nada disso é renovado sozinho. Para renovar, peça ao desenvolvedor.
