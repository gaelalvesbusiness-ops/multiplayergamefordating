# Guia de testes do aplicativo (versão 1.0-test.9, atualizado em 24 de dezembro, à noite)

Este guia explica, passo a passo, como instalar e testar a versão de teste do aplicativo em celulares Android. Não é preciso nenhum conhecimento técnico.

> **O que mudou nesta atualização (24 de dezembro, 18h11, horário de Brasília)**
>
> - **Ligadas para Ana_Teste, Ben_Test e Carla_Prueba:** as **fotos de visualização única** no Verdade ou Desafio, a **câmera do app** e as **fotos opcionais nas Cartas da Sedução**. Valem **até 27 de dezembro, às 18h11** (horário de Brasília).
> - **Aberta para as mesmas três contas:** a **área 18+**, com os níveis mais altos da roleta e o Provocante das cartas. Vale **até 25 de dezembro, às 18h12** (horário de Brasília). É um prazo separado e mais curto.
> - **Minha curiosidade** e o **Pular pergunta** continuam **desligados**. Eles esperam você confirmar a versão do app em cada celular (veja "As funções liberadas só para as contas de teste").
> - **Davi_Basico** continua sem essas funções, de propósito. Nenhuma outra conta as recebe.

> **Novidades da test.9**
>
> - **Minha curiosidade**: no Entre Nós, cada jogador pode criar perguntas suas, que aparecem no próximo quiz com a outra pessoa, sem mostrar quem escreveu.
> - **Câmera do app**: a foto é tirada dentro do próprio aplicativo, e nada fica salvo no celular.
> - **Fotos de visualização única** no Verdade ou Desafio: a foto abre uma vez só.
> - **Fotos opcionais nas Cartas da Sedução**: algumas cartas sugerem uma foto, que nunca vale pontos.
> - **Flerte**: em telas grandes (tablet, ou o site no computador), a mensagem mais nova agora fica sempre à vista. No celular, a correção já vinha da test.8.
> - **Respostas escritas à distância**, no Verdade ou Desafio e nas Cartas da Sedução: continuam ligadas.
> - **Intensidade e dificuldade** em cada desafio para casais do Modo Casal.
> - **Pular pergunta** no Entre Nós: o botão só aparece quando os dois jogadores do quiz podem pular.
>
> **Pronto não quer dizer ligado para todos.** As quatro primeiras novidades estão no aplicativo e no servidor de testes, mas são ligadas **só para as contas de teste Ana_Teste, Ben_Test e Carla_Prueba**. A câmera e as duas funções de fotos **já estão ligadas** para essas três contas. Minha curiosidade **ainda não**: espera a confirmação da versão do app. Para as outras contas, nada disso aparece, e isso não é erro.

## Antes de tudo: o que já dá para testar

O aplicativo de teste usa um **servidor de testes**, separado do servidor de verdade. Nada do que você fizer nos testes aparece para jogadores reais.

Os símbolos da tabela:

- ✅ **Ligado** para todas as contas: pode testar agora.
- 👥 **Ligado só para Ana_Teste, Ben_Test e Carla_Prueba**, até a data indicada. Nas coisas feitas a dois, as duas contas precisam ser dessas três.
- 🔑 **Pronto, mas ainda desligado**: espera a confirmação da versão do app em cada celular.
- ⏳ **Ainda não está no aplicativo.**

| O que testar                                                                     | Situação em 24 de dezembro, à noite                     |
| -------------------------------------------------------------------------------- | ------------------------------------------------------- |
| O visual (mais maduro, sem corações animados)                                    | ✅ Ligado                                               |
| Cadastro, perfil, idiomas, Descobrir, matches, Conversa                          | ✅ Ligado                                               |
| Convites de conversa e de flerte que esperam 48 horas                            | ✅ Ligado                                               |
| **Flerte** (os 10 flertes)                                                       | ✅ Ligado                                               |
| Convites por link, Amigos, Jogo da Velha, jogo de cartas Clássico                | ✅ Ligado                                               |
| **Entre Nós** (o quiz para dois)                                                 | ✅ Ligado                                               |
| **Verdade ou Desafio** (a roleta), até o nível Divertido                         | ✅ Ligado                                               |
| **Respostas escritas** (jogar de lugares diferentes)                             | ✅ Ligado                                               |
| **Cartas da Sedução**, até o nível Flertante                                     | ✅ Ligado                                               |
| **Modo Casal** e os desafios para casais, com intensidade e dificuldade          | ✅ Ligado (as marcações são novas)                      |
| **Fotos de visualização única** no Verdade ou Desafio                            | 👥 Até 27 de dezembro, 18h11 (Brasília)                 |
| **A câmera do app**                                                              | 👥 Até 27 de dezembro, 18h11 (Brasília)                 |
| **Fotos opcionais nas Cartas da Sedução**                                        | 👥 Até 27 de dezembro, 18h11 (Brasília)                 |
| A **área 18+**, os níveis Provocante e Íntimo da roleta, o Provocante das cartas | 👥 Até 25 de dezembro, 18h12 (Brasília)                 |
| **Minha curiosidade** (perguntas suas no Entre Nós) e **Pular pergunta**         | 🔑 Pronto, espera a confirmação da versão (veja abaixo) |
| Kama Sutra ilustrado, avatares novos, versão para iPhone                         | ⏳ Ainda não feitos                                     |

Se algo com ✅ ou 👥 não funcionar dentro do prazo, isso é um problema: avise o desenvolvedor. O que tem 🔑 ou ⏳ ainda não aparece, e isso não é erro. Depois do prazo, as funções 👥 desligam sozinhas.

**O que foi conferido, e onde.** O desenvolvedor testou tudo com contas de teste, em navegadores do computador, em tamanhos de tela de celular, em português, inglês e espanhol, usando os mesmos arquivos que estão dentro do aplicativo. Em 24 de dezembro, à noite, depois de ligar as funções 👥, ele repetiu os testes **no servidor de testes de verdade**, com as contas Ana, Ben, Carla e Davi:

- as fotos de visualização única e a câmera no Verdade ou Desafio, no nível Íntimo;
- as fotos nas Cartas da Sedução, a denúncia de uma foto e as respostas escritas;
- o Entre Nós, inclusive uma resposta dada sem internet;
- o que acontece com Davi, que não tem as funções.

**O aplicativo funcionou em tudo o que foi testado no servidor de testes.** Quatro verificações do próprio roteiro de testes do desenvolvedor estavam escritas errado (nenhuma era um erro do app); foram corrigidas, e os testes foram repetidos **inteiros**, e passaram. Isso inclui os pontos do **Feito** numa carta depois de mandar uma foto (a foto não vale pontos). Depois, todas as telas do app foram abertas uma a uma, com a conta Davi_Basico: nenhuma deu erro.

Duas observações:

- **O aviso de foto nova é rápido nas Cartas da Sedução, e mais lento no Verdade ou Desafio.** Nas cartas, apareceu na tela de quem recebe em menos de 1 segundo. No Verdade ou Desafio, levou cerca de **10 a 12 segundos** nas duas vezes em que foi medido. Nesses momentos, o servidor de testes respondia devagar (alguns pedidos levaram de 3 a 7 segundos, quando o normal é menos de meio segundo), e o Verdade ou Desafio busca a foto em dois passos, um depois do outro. A foto sempre chegou, sem recarregar. Uma melhoria para isso está anotada para a próxima versão. **Se no celular passar de 15 segundos com frequência, anote o horário e avise.**
- **A câmera foi testada com a câmera de mentira do navegador do computador**, que mostra uma imagem de teste, e não com a câmera de um celular. **Ainda ninguém testou a test.9 num celular de verdade.** A sua rodada é a primeira num celular.

O que um jogador faz aparece na tela do outro **sozinho, sem recarregar**, normalmente em menos de um segundo e meio. **Se alguma coisa demorar mais de 5 segundos para aparecer na tela do outro, anote o horário e avise o desenvolvedor.** A exceção é o aviso de foto nova, que pode levar alguns segundos a mais: avise se passar de 15 segundos.

Duas regras que parecem erro, mas não são:

- Se alguém **recusar** um convite para o Entre Nós ou para o Verdade ou Desafio, quem convidou espera **1 hora** para convidar a mesma pessoa de novo. Se o convite for **cancelado** por quem convidou, não há espera.
- No Modo Casal, depois de uma recusa, a espera para convidar a mesma pessoa é de **1 dia**.

## As funções liberadas só para as contas de teste

Minha curiosidade, a câmera, as fotos de visualização única e as fotos nas cartas são funções sensíveis. Por isso, elas **não foram ligadas para todo mundo**: são ligadas **só para três contas de teste**, durante o teste combinado.

| Conta            | Fotos no Verdade ou Desafio | Câmera do app | Fotos nas cartas | Minha curiosidade e Pular pergunta | Área 18+ e níveis mais altos  |
| ---------------- | --------------------------- | ------------- | ---------------- | ---------------------------------- | ----------------------------- |
| **Ana_Teste**    | ✅ até 27/12, 18h11         | ✅ até 27/12  | ✅ até 27/12     | 🔑 espera a confirmação da versão  | ✅ até 25/12, 18h12           |
| **Ben_Test**     | ✅ até 27/12, 18h11         | ✅ até 27/12  | ✅ até 27/12     | 🔑 espera a confirmação da versão  | ✅ até 25/12, 18h12           |
| **Carla_Prueba** | ✅ até 27/12, 18h11         | ✅ até 27/12  | ✅ até 27/12     | 🔑 espera a confirmação da versão  | ✅ até 25/12, 18h12           |
| **Davi_Basico**  | Não, de propósito           | Não           | Não              | Não                                | Não (só a verificação básica) |

Todos os horários são de Brasília.

- **Por quanto tempo:** as fotos, a câmera e as fotos nas cartas foram ligadas em **24 de dezembro, às 18h11**, por **72 horas**: valem **até 27 de dezembro, às 18h11**. Depois disso, desligam sozinhas. Para continuar, o desenvolvedor precisa de uma nova aprovação.
- **A área 18+ tem outro prazo, mais curto:** a verificação forte de idade das três contas foi renovada em **24 de dezembro, às 18h12**, e vale **24 horas**, até **25 de dezembro, às 18h12** (veja "A verificação de idade"). As fotos não dependem dela: continuam até o dia 27.
- **Davi_Basico fica de fora de propósito**, para mostrar o que vê quem não tem essas funções. Nenhuma outra conta recebe, nem as contas novas.
- **Nas coisas feitas a dois, os dois precisam ter a função.** Entre Carla e Ben, as fotos aparecem. Entre Ben e Davi, não aparecem para nenhum dos dois.
- **As regras de sempre continuam valendo:** os dois concordarem com as fotos em cada jogo, a verificação de idade, o bloqueio, a denúncia e a suspensão de contas. Ninguém concordou por você: cada um concorda no próprio celular.
- **O desenvolvedor pode desligar tudo na hora**, a qualquer momento, se algo der errado. É só avisar.

### Para ligar Minha curiosidade: confirme a versão do app

Minha curiosidade só é ligada para uma conta quando **todos os celulares** onde ela entra têm a **test.8** ou a **test.9**. As versões mais antigas não sabem mostrar uma pergunta escrita por um jogador.

O servidor mostra que **Ana, Ben e Carla já entraram em celulares Android em 23 de dezembro**, quando só existiam versões mais antigas (test.4 e test.5). Esses celulares ainda estão conectados nessas contas. Por isso, o desenvolvedor **não ligou Minha curiosidade** para ninguém.

Para ligar:

1. Em **cada celular** onde Ana, Ben ou Carla entram, instale a **test.9** por cima da versão antiga (veja "Atualizar a versão que você já tem"). Se um celular não for mais usado, saia da conta nele (**Perfil > Sair**) ou desinstale o app.
2. Em cada celular, veja a versão: **Configurações > Apps > TEST · Multiplayergame for dating**, no fim da página. Deve aparecer **1.0-test.9** (ou 1.0-test.8). O passo a passo, e o que mandar ao desenvolvedor, está em `COMO-VER-A-VERSAO.md`.
3. Mande ao desenvolvedor, para cada conta, a versão de cada celular em que ela entra. Por exemplo: "Carla: celular 1, 1.0-test.9. Ben: celular 2, 1.0-test.9."
4. O desenvolvedor liga Minha curiosidade só para as contas confirmadas e avisa até quando vale. Como é uma coisa feita a dois, as duas contas do quiz precisam estar confirmadas.

As fotos e a câmera funcionam na **test.8** e na **test.9**. A test.9 traz também as melhorias de flerte em telas grandes, a intensidade e a dificuldade dos desafios para casais, e o **Pular pergunta** só quando funciona (veja o item 15). Para o teste, use a **test.9** nos dois celulares.

## O aplicativo

| Arquivo                                       | Nome no celular                       | Para que serve                            |
| --------------------------------------------- | ------------------------------------- | ----------------------------------------- |
| `TEST-multiplayergame-1.0-test.9-release.apk` | **TEST · Multiplayergame for dating** | O aplicativo de teste. Use este para tudo |

O aplicativo de teste tem o ícone **verde-azulado** e a palavra **TEST** no nome. A câmera e as fotos fazem parte dele: o **CAMERA TEST** das versões antigas não é necessário.

Os outros arquivos da pasta:

| Arquivo                       | O que tem                                                                    |
| ----------------------------- | ---------------------------------------------------------------------------- |
| `GUIA-DE-TESTES.md`           | Este guia                                                                    |
| `COMO-VER-A-VERSAO.md`        | Como ver qual versão do app está instalada em cada celular, e o que mandar   |
| `SEGURANCA-DAS-FOTOS.md`      | As regras para testar as fotos e a câmera com segurança. Leia antes          |
| `CHECKLIST-DOIS-CELULARES.md` | A lista para o teste com dois celulares                                      |
| `RESUMO-DAS-FUNCOES.md`       | O que o app já tem, função por função                                        |
| `REVISAO-DAS-FUNCOES.xlsx`    | A planilha para você aprovar ou comentar cada função                         |
| `EM-DESENVOLVIMENTO.md`       | O que ainda falta e os limites desta versão                                  |
| `RELATORIO-DE-TESTES.md`      | O resumo dos testes feitos pelo desenvolvedor, e o que ainda não foi testado |
| `REVISAO-DE-CONTEUDO`         | As planilhas e o PDF da revisão do conteúdo (veja "Revisão do conteúdo")     |
| `SHA256SUMS.txt`              | Os códigos para conferir que nenhum arquivo foi alterado no caminho          |

## Como instalar

Precisa de um celular **Android 8 ou mais novo**. Ainda não há versão de teste para iPhone.

1. Abra no celular o arquivo `.apk` que o desenvolvedor enviou.
2. O Android vai avisar que o app não vem da Play Store e pedir sua permissão para instalar. **É normal** em versões de teste. Permita só para o aplicativo que você está usando para abrir o arquivo (por exemplo, o Drive ou o navegador). Depois do teste, dá para tirar essa permissão em **Configurações > Apps > Acesso especial > Instalar apps desconhecidos**.
3. Toque em **Instalar**.
4. Se o **Google Play Protect** mostrar um aviso, **não desligue o Play Protect**. Leia o aviso e, se tiver qualquer dúvida, pare e fale com o desenvolvedor.
5. Abra o app **TEST · Multiplayergame for dating**.

### Atualizar a versão que você já tem

- **Se você já tem uma versão de teste anterior** (test.3 a test.8): instale a test.9 **por cima**, sem desinstalar. O Android deve mostrar **Atualizar**. Suas contas continuam as mesmas, porque elas ficam no servidor. (A atualização por cima ainda não foi feita num celular de verdade: se der problema, avise.)
- **Se o Android disser que não consegue instalar** (por exemplo, "conflito com um pacote existente"): desinstale o app TEST antigo e instale de novo. Você não perde as contas, só precisa entrar de novo.
- Para conferir se o arquivo chegou inteiro, o `SHA256SUMS.txt` tem o código de cada arquivo.
- Para saber qual versão está instalada: **Configurações > Apps > TEST · Multiplayergame for dating**, no fim da página. Deve aparecer **1.0-test.9**.

**Os dois celulares precisam estar na test.8 ou na test.9.** Uma versão mais antiga não mostra o campo das respostas escritas nem o novo baralho. Para ver as melhorias da test.9, os dois precisam da test.9.

## As contas de teste

| Nome no app      | E-mail para entrar         | Idioma da conta    | Fotos, câmera e fotos nas cartas (👥) | Área 18+ (👥)                                     | Para que usar                                                |
| ---------------- | -------------------------- | ------------------ | ------------------------------------- | ------------------------------------------------- | ------------------------------------------------------------ |
| **Carla_Prueba** | `carla.prueba@example.com` | Inglês             | Sim, até 27/12, 18h11                 | Aberta até 25/12, 18h12                           | **A sua conta**, no celular 1                                |
| **Ben_Test**     | `ben.test@example.com`     | O do celular       | Sim, até 27/12, 18h11                 | Aberta até 25/12, 18h12                           | O outro jogador, no celular 2                                |
| **Ana_Teste**    | `ana.teste@example.com`    | Português (Brasil) | Sim, até 27/12, 18h11                 | Aberta até 25/12, 18h12                           | Uma terceira pessoa (por exemplo, para o Modo Casal com Ben) |
| **Davi_Basico**  | `davi.basico@example.com`  | O do celular       | **Não**, de propósito                 | **Nunca** (só a verificação básica, de propósito) | Ver o que acontece com quem não tem essas funções            |

- **As senhas não estão neste guia.** Cada conta tem a sua senha, enviada **separadamente** pelo desenvolvedor. Use sempre as que ele mandou por último. Se uma senha não funcionar, não tente várias vezes: fale com ele. Não use a sua senha pessoal de nenhum outro serviço.
- As contas não têm e-mail de verdade: os endereços terminados em `@example.com` são inventados.
- As quatro contas já se conhecem:
  - **matches:** Ana e Carla, Ben e Carla, Ben e Davi;
  - **amigos:** Ana, Ben e Carla, entre si.
- Para mudar o idioma, use o menu de idioma no alto da tela: a escolha fica guardada na conta.
- **Algumas coisas abertas antes continuam abertas**, do seu teste no celular de 23 de dezembro: um Entre Nós entre Ben e Carla, um Verdade ou Desafio e duas salas (cartas e Jogo da Velha) entre Ana e Carla, e um Modo Casal da Carla com outra conta de teste. Pode continuar ou encerrar esses jogos. Enquanto a Carla estiver nesse Modo Casal, ela não pode entrar em outro: para testar o Modo Casal, use **Ana e Ben**.
- **Os jogos de teste do desenvolvedor de 24 de dezembro já foram encerrados.** Nos históricos, podem aparecer jogos terminados entre Ana, Ben, Carla e Davi: são esses testes.
- No perfil de **Carla_Prueba**, em **Suas denúncias**, aparece **uma denúncia sobre Ben_Test**: é do teste de denúncia do desenvolvedor. O match e os jogos dos dois continuam normais. Se a Carla denunciar uma foto do Ben, essa denúncia entra junto com a que já existe.
- **No Descobrir**, as quatro contas já se viram. Podem aparecer contas inventadas pelo desenvolvedor, com nomes como **Eva\_…**: são contas de teste que ninguém usa, e curtir uma delas não dá match. Para testar um match novo, crie uma conta nova (item 2).
- No perfil de **Davi_Basico**, em **Jogadores bloqueados**, aparecem duas contas Eva\_…: foi o teste de bloqueio do desenvolvedor. Não é erro.

## A verificação de idade

O app ainda **não tem um serviço de verificação de idade de verdade** (é um serviço pago, ainda não escolhido). Por isso, de propósito, **ninguém consegue confirmar a própria idade dentro do app**. No servidor de testes, o desenvolvedor marca as contas de teste à mão.

Existem dois tipos de verificação, e cada um abre coisas diferentes:

| A conta tem                                                      | O que abre                                                                                                                                                                                                                       |
| ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Nenhuma verificação (toda conta nova)                            | O **Descobrir não abre**: aparece "Só para adultos verificados". Isso não é erro                                                                                                                                                 |
| **Verificação básica** (não vence)                               | **O Descobrir, os matches e os jogos comuns**: Conversa, Flerte, Entre Nós, Verdade ou Desafio até o nível **Divertido**, Cartas da Sedução até **Flertante**, Modo Casal, Amigos. Também as **fotos** e a câmera, nas contas 👥 |
| **Verificação forte válida** **e** as regras da área 18+ aceitas | Também a **área 18+**, os níveis **Provocante** e **Íntimo** da roleta e o nível **Provocante** das cartas                                                                                                                       |

- **A verificação básica não vence.** As quatro contas de teste têm uma verificação que não vence, então o Descobrir e os jogos comuns funcionam a qualquer hora.
- **A verificação forte vale por 24 horas.** A de Ana, Ben e Carla foi renovada em **24 de dezembro, às 18h12**, e vale **até 25 de dezembro, às 18h12** (horário de Brasília). Até lá, as três contas entram na área 18+ e nos níveis mais altos. As regras da área 18+ já tinham sido aceitas por elas.
- **Teste os níveis mais altos primeiro**, antes de 25 de dezembro às 18h12. Depois desse horário, **só** a área 18+ e os níveis mais altos fecham de novo, até uma nova renovação, com a aprovação do responsável. **Todo o resto continua funcionando**, inclusive as fotos, a câmera e as fotos nas cartas até 27 de dezembro (elas pedem só a verificação básica).
- **As funções 👥 não abrem a área 18+.** São coisas separadas, com prazos separados.
- Para uma conta que ainda não aceitou, é preciso **aceitar as regras** da área 18+ uma vez, em **Matches > Área 18+**.
- Davi_Basico tem só a verificação básica, de propósito: com ele, os níveis mais altos aparecem **trancados**, com o motivo.
- **Para uma conta nova**, avise o desenvolvedor do nome de usuário e do e-mail inventado, e diga se quer só o Descobrir (básica) ou também a área 18+ (forte). Uma conta nova **não recebe** as funções 👥 nem 🔑.

## Testar com dois celulares

Use dois celulares: **celular 1 com Carla_Prueba** e **celular 2 com Ben_Test**. Escolha **Português (Brasil)** num e **English** no outro: assim dá para ver que cada um recebe tudo no seu idioma.

Para testar **como se estivessem em lugares diferentes**, deixe os celulares em cômodos diferentes, ou peça para outra pessoa segurar o segundo, e combinem só pelo próprio app. Os dois celulares podem usar Wi-Fi ou dados móveis, não precisam estar na mesma rede.

Para ver a diferença entre uma conta liberada e uma não liberada, entre com **Davi_Basico** num dos celulares, em vez de Ben.

A lista `CHECKLIST-DOIS-CELULARES.md` tem cada passo, o que deve acontecer e uma coluna para marcar **PASSOU** ou **FALHOU**.

## Sequência recomendada

**Primeiro, até 25 de dezembro às 18h12 (enquanto a área 18+ está aberta):**

1. **Instalar ou atualizar e entrar** nos dois celulares, com a **test.9** (Carla no celular 1, Ben no celular 2).
2. **Verdade ou Desafio jogando à distância**, nos níveis **Provocante** e **Íntimo** (itens 6 e 7).
3. **Fotos de visualização única e a câmera** nesse mesmo jogo (item 12), entre Carla e Ben. Leia antes "Como testar as fotos e a câmera com segurança".
4. **Cartas da Sedução no nível Provocante, com respostas escritas e fotos opcionais** (itens 9, 10 e 13).

**Depois, até 27 de dezembro às 18h11 (as fotos continuam ligadas para as três contas):**

5. **O visual** (item 1) e o **Flerte** (item 4).
6. **Entre Nós** (item 5). No meio do quiz, desligue a internet de um celular, responda, e ligue de novo: a resposta é enviada sozinha.
7. **Modo Casal** com Ana e Ben (item 11), com a intensidade e a dificuldade de cada desafio (item 16).
8. **Convites por link, Amigos, Jogo da Velha** (item 8).
9. **A diferença com Davi_Basico**: repita um pedaço dos itens 12 e 13 entre Ben e Davi. Para nenhum dos dois aparecem fotos nem a câmera.
10. **Cadastro, Descobrir e um match novo** (item 2), com a ajuda do desenvolvedor para a verificação.
11. **Bloquear e denunciar** (item 17), só com contas inventadas.

**Quando o desenvolvedor avisar que Minha curiosidade foi ligada** (depois da confirmação da versão de cada celular):

12. **Minha curiosidade** (item 14) e **Pular pergunta** (item 15).

Não precisa fazer tudo num dia só. Os passos 2 e 4 dependem do prazo da área 18+, e os passos 3, 4 e 9 do prazo das fotos.

## O que testar

Marque cada item: ✅ funcionou, ❌ não funcionou, ou ❓ fiquei em dúvida.

### 1. O visual

- [ ] As telas têm o visual maduro: tons de rubi, bordô e vinho, letras elegantes.
- [ ] **Não há corações animados** em nenhuma tela.
- [ ] O texto cabe na tela, sem nada cortado nem saindo pelos lados, em pé e deitado.

### 2. Cadastro, Descobrir e match

- [ ] Crie uma conta nova com um e-mail inventado terminado em `@example.com` (por exemplo, `maria.teste1@example.com`). O app entra sozinho.
- [ ] No **Perfil**, escolha um nome e um avatar, e salve. Troque o idioma no menu do alto: a tela muda na hora.
- [ ] Peça ao desenvolvedor a verificação básica. Depois, no **Descobrir**, curta um jogador; quando os dois curtem, aparece **É recíproco!** e o match aparece em **Matches** nos dois celulares.

### 3. Conversa e convites de 48 horas

- [ ] No match, toque em **Convidar para conversar**. O outro recebe o convite sem fechar e abrir o app, e vê até quando pode responder (**48 horas**).
- [ ] As mensagens prontas chegam para o outro na hora, cada um no seu idioma.

### 4. Flerte

- [ ] No match, toque em **Convidar para flertar**; o outro aceita.
- [ ] Os 10 flertes aparecem nesta ordem: **Piscadinha, Mandar um beijo, Olhar provocante, Sorriso especial, Fazer um elogio, Demonstrar interesse, Mandar uma indireta, Surpreender, Convidar para um desafio, Revelar uma curiosidade**, e no fim **Convidar para jogar**.
- [ ] Cada flerte chega ao outro **na hora**, nos dois sentidos.
- [ ] Mesmo com muitas mensagens, os flertes ficam **acima da barra do app**, sem precisar rolar, e a mensagem mais nova aparece embaixo do histórico.
- [ ] **Novo na test.9:** num **tablet** de tela grande, a mensagem mais nova também fica à vista, sem rolar a página. (Se não tiver um tablet, pule esta linha: no celular, isso já funcionava na test.8.)
- [ ] **Convidar para jogar** leva aos convites para jogar, logo abaixo, na mesma tela.
- [ ] Desligue a internet: aparece "Verifique sua conexão." Ligue de novo: o que o outro mandou nesse meio tempo aparece sozinho.
- [ ] ❓ **Os nomes, a ordem e as mensagens estão como você queria?**

### 5. Entre Nós, o quiz para dois

- [ ] Em **Jogar > Entre Nós**, comece um quiz com o seu match ou amigo. O outro aceita, e a tela de quem convidou passa para as perguntas sozinha.
- [ ] Cada um responde no seu tempo. Quem responde depois vê a resposta do outro; quem respondeu antes recebe a do outro sozinho.
- [ ] Feche o app no meio e abra de novo: o quiz continua da pergunta certa.
- [ ] No fim, as respostas lado a lado e uma **dica sobre relacionamento**.
- [ ] Enquanto Minha curiosidade estiver desligada, **não aparece** o botão **Pular pergunta**. É o esperado.

### 6. Verdade ou Desafio

- [ ] Em **Jogar > Verdade ou Desafio**, convide o seu match ou amigo (6, 10 ou 20 rodadas).
- [ ] Cada jogador escolhe o nível **em segredo**; o jogo usa o **mais baixo**. Com Davi_Basico, Provocante e Íntimo aparecem trancados para ele. Depois de 25 de dezembro às 18h12, quando a verificação forte vence, aparecem trancados para todos.
- [ ] **Pedir para subir** o nível: o outro escolhe **Sim, vamos** ou **Agora não**. **Baixar** acontece na hora.
- [ ] A roleta para no **mesmo** lugar nas duas telas. Quem não está na vez não consegue girar.
- [ ] **Feito**, **Pular** e **Esse não** funcionam. Pular nunca conta contra ninguém.

### 7. Jogar à distância: as respostas escritas

Use os dois celulares **como se estivessem em lugares diferentes**.

- [ ] No começo do jogo, aparece: "Joguem de onde estiverem! Enviem suas respostas diretamente aqui e acompanhem as respostas um do outro em tempo real."
- [ ] Em **Onde vocês estão?**, o jogo começa em **À distância**. Se um dos dois escolher **À distância**, o jogo fica à distância.
- [ ] Quando a pergunta pede uma resposta, escreva em **Sua resposta** e toque em **Enviar resposta**. No outro celular, ela aparece **na hora**, com **Entregue** para quem enviou.
- [ ] O contador vai até **300 caracteres**. Passando disso, o app pede para encurtar e não envia.
- [ ] Tocar duas vezes seguidas em **Enviar resposta** manda **uma** resposta só.
- [ ] Nas perguntas para os dois, cada resposta aparece assim que é enviada. A exceção são **5 atividades feitas ao mesmo tempo** (por exemplo, dizer juntos uma palavra para o clima do momento, ou pedra-papel-tesoura): nelas, a primeira resposta fica escondida até a segunda chegar.
- [ ] Nas perguntas de escolher, toque numa opção e envie.
- [ ] **Sem internet**: escreva e envie. Aparece que a resposta fica guardada. Ligue a internet de novo: ela é enviada **uma vez**, sozinha.
- [ ] Feche o app com uma resposta escrita e ainda não enviada, e abra de novo: o texto continua lá.
- [ ] **Apagar** a própria resposta faz ela sumir para os dois. **Denunciar** a resposta do outro esconde ela para você.
- [ ] **Próxima rodada**, **Pular desafio** e **Esse não** funcionam, sem penalidade. A pontuação não muda por causa das respostas.
- [ ] O teclado não cobre o campo nem o botão.
- [ ] Em **No mesmo lugar** (os dois confirmam), não há campo: vocês respondem em voz alta.

**Escreva só respostas de teste**, nada pessoal.

### 8. Convites por link, Amigos, jogo de cartas e Jogo da Velha

- [ ] Em **Amigos**, toque em **Convidar alguém** e depois em **Criar convite**, e compartilhe o link. No outro celular, abra **Amigos**, cole o link em **Recebeu um link?** e toque em **Abrir o convite**.
- [ ] Ao aceitar, abre uma sala para os dois. Quem convidou e estava na tela de convites **entra na sala sozinho**. Os dois passam a ser amigos.
- [ ] Um texto que não é convite mostra a mensagem de que não parece um link de convite, sem abrir nada.
- [ ] O **jogo de cartas** com o baralho **Clássico** e o **Jogo da Velha** funcionam. A jogada de um aparece para o outro sozinha.
- [ ] O link de convite vale **uma vez**, por **24 horas** (os convites de conversa e de flerte é que esperam 48 horas).

### 9. Cartas da Sedução

Numa sala do jogo de cartas (por um convite por link, ou pelo **Convidar para jogar** do match):

- [ ] Os dois veem os dois baralhos: **Clássico** e **Cartas da Sedução**. Os dois escolhem **Cartas da Sedução** e o nível: **Leve**, **Flertante** ou **Provocante**. Cada um escolhe em segredo; o jogo fica no **mais baixo**.
- [ ] Os dois tocam em **Quero jogar**.
- [ ] Na sua vez, **Tirar uma carta**: a **mesma carta** aparece nos dois celulares.
- [ ] Só quem deve escolher vê os botões **A** e **B**; o outro vê a escolha na hora.
- [ ] **Feito** dá os pontos da opção (+1, +2 ou +3), uma vez só, mesmo tocando duas vezes. O placar muda nos dois celulares.
- [ ] **Pular esta carta** não dá nem tira pontos, e aparece "Carta pulada. Ninguém perde nada." Qualquer um dos dois pode pular.
- [ ] As cartas especiais: **Troca de vez** (o outro escolhe e faz), **Escolha do parceiro** (o outro escolhe, você faz), **Pergunta surpresa** (o app escolhe a opção), **Carta coringa** (vale o dobro) e **Desafio em dupla** (os dois ganham os pontos).
- [ ] **Baixar o nível** no meio do jogo funciona na hora, para os dois, e as cartas mais fortes saem do baralho.
- [ ] Com Davi_Basico, **Provocante** aparece trancado, com o motivo.
- [ ] As **cartas para casais** só aparecem quando os dois estão juntos no **Modo Casal** (item 11).
- [ ] "Foto opcional" só aparece depois que **os dois** concordam com as fotos (item 13). Com Davi_Basico, nunca aparece. É o esperado.
- [ ] No fim: o placar, quem ganhou, as rodadas e **Jogar de novo**.
- [ ] ❓ **As cartas estão como você queria?** Use a planilha `REVISAO-CARTAS-DA-SEDUCAO.xlsx` (veja "Revisão do conteúdo").

### 10. Respostas escritas nas Cartas da Sedução

- [ ] Quando a carta pede para dizer ou escrever algo, **quem faz a carta** vê o campo **Sua resposta**. O outro vê que a resposta vai aparecer ali.
- [ ] A resposta chega ao outro **na hora**. Os pontos não mudam por causa da resposta: continuam vindo do **Feito**.
- [ ] 4 opções são feitas, não ditas (piscar, um passo de dança, encarar por 20 segundos e imitar um hábito): nelas não há campo, só **Feito**.
- [ ] No fim do jogo, as respostas aparecem nas rodadas.

### 11. Modo Casal (com Ana e Ben)

- [ ] Em **Jogar > Modo Casal**, convide o seu par por um amigo, pelo match ou por um **link privado**. No outro celular, cole o link em **Recebeu um link do seu par?**.
- [ ] Os dois confirmam (**Quero participar**) e o painel do casal abre nos dois celulares, sozinho.
- [ ] Uma pessoa só pode estar em **um** Modo Casal de cada vez.
- [ ] No painel, **Novo quiz** começa um Entre Nós com o par.
- [ ] Os **desafios para casais**: os dois confirmam que estão juntos, e a mesma atividade aparece nos dois celulares, cada um no seu idioma.
- [ ] **Cartas da Sedução no Modo Casal**: abram uma sala (por um convite por link) e joguem. Agora também aparecem **cartas para casais**.
- [ ] **Sair** e **Desfazer o vínculo** funcionam a qualquer momento, e o outro é avisado na hora.

### 12. Fotos de visualização única e a câmera, no Verdade ou Desafio (👥 até 27/12, 18h11)

Teste entre **Carla e Ben** (as duas contas liberadas). Leia antes "Como testar as fotos e a câmera com segurança", logo depois do item 13. **Use só fotos sem nada pessoal**: uma parede, uma xícara, um objeto. O app não consegue impedir capturas de tela.

- [ ] Em **Perfil**, abra **Teste da câmera (versão de teste)**. A câmera liga, troca entre frontal e traseira, e tira uma foto que fica só nessa tela: nada é enviado nem salvo.
- [ ] O Android pergunta pela câmera uma vez. Teste **negar** e depois **permitir** nas configurações do celular: ao negar, o app explica e oferece escolher uma foto.
- [ ] Num Verdade ou Desafio entre Carla e Ben, aparece o quadro **Fotos de visualização única**, com os avisos. Os dois marcam que leram e tocam em **Concordar com as fotos**. Só depois que **os dois** concordam aparece "As fotos estão na roleta deste jogo."
- [ ] Quando a roleta parar na **Foto de visualização única**, quem girou toca em **Abrir a câmera**, tira a foto, vê a prévia e toca em **Mandar a foto**.
- [ ] No outro celular, aparece que chegou uma foto. Toque em **Ver a foto, uma vez**: ela abre **uma vez só**. Ao fechar, some, e não dá para abrir de novo.
- [ ] Quem mandou a foto **não consegue abri-la** depois de mandar.
- [ ] A foto **não aparece na galeria** de nenhum dos dois celulares.
- [ ] Ao sair do app ou apertar o botão de início com a câmera ligada, a **luz da câmera apaga**.
- [ ] **Não quero mais fotos** tira as fotos da roleta na hora, para os dois.
- [ ] **Recusar** e **Denunciar a foto** funcionam.
- [ ] **Com Davi_Basico** (não liberado): num Verdade ou Desafio entre Ben e Davi, **não aparece** o quadro das fotos para nenhum dos dois, e a roleta não tem a foto.

### 13. Fotos opcionais nas Cartas da Sedução (👥 até 27/12, 18h11)

- [ ] Numa partida de Cartas da Sedução entre Carla e Ben, aparece o quadro das fotos, com os avisos. Os dois concordam.
- [ ] Numa carta que sugere uma foto, quem faz a carta vê **Foto opcional** e **Mandar uma foto**. A foto **nunca vale pontos**, e a rodada é a mesma sem ela.
- [ ] Mandar a foto **não termina a vez**: depois, quem faz a carta ainda toca em **Feito** (ou pula a carta), como sempre.
- [ ] A foto abre **uma vez só** no outro celular, como no Verdade ou Desafio.
- [ ] Com a câmera liberada, dá para tirar a foto com a câmera do app.
- [ ] Se só um dos dois concordar, as fotos não aparecem.
- [ ] **Com Davi_Basico**: numa partida entre Ben e Davi, não aparece "Foto opcional".

### Como testar as fotos e a câmera com segurança

As fotos e a câmera são a parte mais sensível do teste. Por isso, teste assim:

- **Combine antes com a pessoa do outro celular** que vocês vão testar fotos, e o que cada um vai fotografar.
- **Fotografe só objetos**: uma parede, uma xícara, um livro fechado. **Nunca** pessoas, rostos, corpos, documentos, telas com dados pessoais, placas de carro ou a fachada de uma casa.
- **As fotos ficam no servidor de testes**, e nunca na galeria dos celulares. Mesmo assim, o app **não consegue impedir** uma captura de tela, nem uma foto da tela tirada com outro aparelho.
- **Cada um concorda no próprio celular**, em cada jogo. Ninguém concorda pelo outro. Qualquer um dos dois pode tocar em **Não quero mais fotos** a qualquer momento.
- **As fotos não dependem do nível do jogo.** As sugestões de foto são sempre leves, mesmo nos níveis mais altos, e as fotos continuam até 27 de dezembro mesmo depois que a área 18+ fechar.
- **O que acontece com cada foto** (no Verdade ou Desafio e nas cartas):
  - uma foto que ninguém abriu some sozinha em **24 horas**;
  - depois de aberta, há **10 minutos** para denunciar; depois disso, a imagem é apagada do servidor em poucos minutos;
  - uma foto **denunciada** fica guardada, sem ninguém ver, até a denúncia ser analisada.
- **Se chegar uma foto que não foi combinada**, ou que pareça errada: toque em **Recusar** ou **Denunciar a foto**, e avise o desenvolvedor.
- **Para parar tudo**, peça ao desenvolvedor para desligar as fotos e a câmera: ele desliga na hora, para todas as contas.

### 14. Minha curiosidade (🔑 espera a confirmação da versão)

Só depois que o desenvolvedor avisar que Minha curiosidade foi ligada, para as contas cuja versão do app foi confirmada (veja "Para ligar Minha curiosidade: confirme a versão do app"). Até lá, o quadro Minha curiosidade não aparece, e isso não é erro.

- [ ] Em **Jogar > Entre Nós**, aparece o quadro **Minha curiosidade**, com o aviso de que as perguntas aparecem sem mostrar quem escreveu, **mas isso não garante anonimato**. Toque em **Criar uma pergunta**.
- [ ] Escolha **para quem** (por exemplo, Ben), escreva a pergunta e de 3 a 4 opções de resposta. Use **Ver como vai aparecer** e depois **Salvar pergunta**.
- [ ] O app mostra quantas perguntas ainda dá para criar hoje (até **2 por dia**).
- [ ] Comece um Entre Nós com Ben: a sua pergunta aparece **uma vez**, misturada às outras, **sem o seu nome**.
- [ ] Atenção: entre duas pessoas, quem não escreveu pode deduzir que foi o outro, mesmo sem o app mostrar o nome. ❓ **Isso está aceitável para você?**
- [ ] Enquanto a pergunta espera, dá para **Mudar** ou **Apagar** em **Minha curiosidade**.
- [ ] Com Minha curiosidade ligada, **toda** pergunta do quiz tem **Denunciar pergunta**, escrita por um jogador ou não. É de propósito: assim o botão não mostra qual pergunta foi escrita por alguém.
- [ ] Desligue **Quero perguntas criadas por jogadores nos meus quizzes**: a partir daí, você não recebe perguntas de jogadores.
- [ ] **Com Davi_Basico**: o quadro Minha curiosidade não aparece para ele. Uma pergunta escrita para Davi **espera** e não aparece nos quizzes com ele.

### 15. Pular pergunta no Entre Nós (melhorado na test.9; 🔑 espera a confirmação da versão)

- [ ] Depois que Minha curiosidade for ligada para os dois, num Entre Nós entre **Carla e Ben**, aparece **Pular pergunta**. Ao pular, aparece "Pergunta pulada, sem problema nenhum. Vamos para a próxima."
- [ ] Na **test.9**, num Entre Nós entre **Ben e Davi**, **Pular pergunta não aparece**: nesse quiz, não dá para pular.
- [ ] Na **test.8**, nesse mesmo quiz entre Ben e Davi, o botão ainda aparece para Ben, mas o pulo é recusado com uma mensagem de erro, e a pergunta continua lá. Por isso a test.9 é melhor para este item.

### 16. Intensidade e dificuldade dos desafios para casais (nova na test.9)

- [ ] Em **Jogar > Modo Casal**, nos **desafios para casais**, cada atividade mostra a **Intensidade** (Suave, Próximo ou Íntimo) e a **Dificuldade** (Fácil, Médio ou Desafiador).
- [ ] As marcações aparecem no idioma de cada um.
- [ ] No Verdade ou Desafio, o **Desafio para casais** da roleta continua como antes, sem as marcações.
- [ ] ❓ **As dificuldades são uma proposta do desenvolvedor.** Concorda com a dificuldade de cada desafio? Diga quais mudaria.

### 17. Bloquear e denunciar (só com contas inventadas)

**Não bloqueie umas às outras as quatro contas de teste** (Ana, Ben, Carla e Davi): o bloqueio desfaz o match e fecha as salas. Use uma conta nova, criada por você.

- [ ] No match com a conta nova, toque em **Denunciar**, escolha um motivo e envie. Aparece o agradecimento, e o match continua.
- [ ] Toque em **Bloquear** e confirme. O match acaba, as salas que vocês tinham fecham, e a outra conta **não é avisada**.
- [ ] Em **Perfil**, aparecem **Jogadores bloqueados** e **Suas denúncias**.

## Revisão do conteúdo

A pasta `REVISAO-DE-CONTEUDO` tem as planilhas para você marcar cada item como **Aprovado**, **Alterar**, **Remover**, **Substituir** ou **Revisar depois**, e escrever sugestões:

- `PERGUNTAS-E-DESAFIOS.xlsx` e `REVISAO-COMPLETA-ROLETA.pdf`: as 116 perguntas e desafios da roleta e os 48 desafios para casais, com os textos para jogar à distância. A pasta `IMAGENS-ROLETA` tem os ícones e capturas de tela, e o `LEIA-ME-ROLETA.txt` resume os totais.
- `REVISAO-CARTAS-DA-SEDUCAO.xlsx`: as 60 cartas (110 opções e 5 cartas especiais).
- `REVISAO-QUIZ-ENTRE-NOS.xlsx`: as 100 perguntas do Entre Nós e as 36 dicas.

O conteúdo destas planilhas não mudou desde a revisão anterior. A intensidade e a dificuldade dos desafios para casais aparecem no próprio app (item 16).

As perguntas criadas por jogadores e as respostas dos jogadores não estão nas planilhas: elas são privadas.

Como revisar:

1. Abra a planilha no Excel, no LibreOffice ou no Google Planilhas (no Google Drive, abra o arquivo e escolha **Abrir com > Planilhas Google**).
2. Em cada linha, clique na coluna **Decisão do cliente** e escolha uma opção da lista.
3. Se quiser outro texto, escreva-o em **Sugestão de alteração**. Na planilha da roleta, comentários livres vão em **Observações**.
4. Para ver só uma parte, use os filtros da primeira linha (por exemplo, só uma categoria ou um nível).
5. A aba **Legenda** explica cada coluna, e a aba **Totais** conta os itens.
6. Quando terminar, devolva as planilhas ao desenvolvedor. Não precisa revisar tudo de uma vez: o que ficar em branco continua como está.

Se preferir papel, o `REVISAO-COMPLETA-ROLETA.pdf` tem os mesmos itens da roleta, com quadrados para marcar.

## O que ainda não está incluído

A lista completa está em `EM-DESENVOLVIMENTO.md`. Em resumo:

- a **câmera**, as **fotos de visualização única** e as **fotos nas Cartas da Sedução** estão ligadas **só para Ana, Ben e Carla, até 27 de dezembro às 18h11**; para todas as outras contas, continuam desligadas;
- **Minha curiosidade** e o **Pular pergunta** estão prontos, mas **desligados para todos**, até a confirmação da versão do app em cada celular;
- a **área 18+** e os níveis mais altos estão abertos para Ana, Ben e Carla **até 25 de dezembro às 18h12**; depois, esperam uma nova renovação;
- **a test.9 ainda não foi testada num celular de verdade**: o seu teste é o primeiro, inclusive o da câmera;
- o conteúdo de **Kama Sutra ilustrado** não foi feito: o app já mostra a intensidade e a dificuldade dos desafios para casais e está preparado para receber ilustrações, mas **as ilustrações ainda não existem**;
- os **desenhos novos dos avatares** ainda não existem: os avatares atuais continuam até você escolher o estilo;
- ainda não há versão para **iPhone**;
- não há **notificações** fora do app: as novidades aparecem com o app aberto.

## Como avisar um problema

Para cada problema, mande ao desenvolvedor:

1. **O que você fez**, passo a passo, e **o que esperava**.
2. **O que aconteceu**, com uma **captura de tela** se possível (nunca de uma foto de visualização única).
3. **Dia e hora** aproximados, e **qual conta** estava usando.
4. **Modelo do celular**, versão do Android e **versão do app** (deve ser test.9).
5. Se o problema aconteceu nos dois celulares ou só num.

**Se o problema for com as fotos ou com a câmera** (uma foto que abre duas vezes, que aparece para quem não devia, que fica salva na galeria, ou a luz da câmera que não apaga): pare de usar as fotos, toque em **Não quero mais fotos** no jogo, e peça ao desenvolvedor para **desligar as fotos na hora**. Descreva o que aconteceu com palavras: **não mande a foto nem uma captura dela**.

Nunca mande senhas junto com o relato.

## Para desinstalar

Toque e segure o ícone do app e escolha **Desinstalar**, ou vá em **Configurações > Apps**.
