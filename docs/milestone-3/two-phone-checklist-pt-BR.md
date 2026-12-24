# Lista de testes com dois celulares Android (versão 1.0-test.9, atualizada em 24 de dezembro, à noite)

Uma lista prática para testar o aplicativo com **dois celulares Android**, passo a passo. Para cada linha, faça o passo, compare com o resultado esperado e marque **PASSOU** ou **FALHOU**. Se falhar, escreva o que aconteceu em **Observações**, com o horário, e tire uma captura de tela.

**Antes de começar**

- Celular 1: conta **Carla_Prueba**. Celular 2: conta **Ben_Test**. Para o Modo Casal, use **Ana_Teste** no celular 1 no lugar da Carla. Para ver a diferença de uma conta sem as funções liberadas, use **Davi_Basico** no celular 2 no lugar do Ben.
- As senhas vêm separadas, do desenvolvedor. Nunca escreva senhas nesta lista.
- Use só textos e fotos de teste, sem nada pessoal. Nas fotos, só objetos: nunca pessoas, rostos, corpos ou documentos.
- Os dois celulares precisam da **test.9** (ou, pelo menos, da test.8: veja a seção 3).
- **Os prazos** (horário de Brasília):
  - as **seções 3B e 3C** (fotos, câmera e fotos nas cartas) estão ligadas para Ana, Ben e Carla **até 27 de dezembro, às 18h11**;
  - os **níveis mais altos** (Provocante e Íntimo da roleta, Provocante das cartas) ficam abertos para as três **até 25 de dezembro, às 18h12**: faça antes as linhas que usam esses níveis;
  - as **seções 3D e 3E** (Minha curiosidade e Pular pergunta) só valem **depois** que o desenvolvedor avisar que foram ligadas. Até lá, faça a seção 3A.
- Anote o modelo e a versão do Android de cada celular, e a versão do app:
  - Celular 1 (modelo, Android, versão do app):
  - Celular 2 (modelo, Android, versão do app):

## 1. Instalação e atualização

| #   | Passo                                                                           | Resultado esperado                                                                                                                          | PASSOU / FALHOU | Observações |
| --- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | --------------- | ----------- |
| 1.1 | No celular que já tem a test.8 (ou outra versão TEST), abra o arquivo da test.9 | O Android oferece **Atualizar**, sem pedir para desinstalar                                                                                 |                 |             |
| 1.2 | Toque em **Atualizar** e abra o app                                             | O app abre já com a conta que estava entrada, sem pedir login de novo                                                                       |                 |             |
| 1.3 | No celular sem o app, instale a test.9                                          | O Android pede permissão para instalar de fora da Play Store; depois de permitir, instala. O Play Protect fica ligado                       |                 |             |
| 1.4 | Em **Configurações > Apps > TEST · Multiplayergame for dating**, veja a versão  | Aparece **1.0-test.9**. Mande ao desenvolvedor a versão de **cada** celular e a conta usada nele: é necessária para ligar Minha curiosidade |                 |             |
| 1.6 | Algum outro celular ainda tem uma versão antiga com Ana, Ben ou Carla entrada?  | Atualize para a test.9, ou saia da conta nele (**Perfil > Sair**). Avise o desenvolvedor                                                    |                 |             |
| 1.5 | Veja o ícone e o nome                                                           | Ícone verde-azulado, nome com **TEST**                                                                                                      |                 |             |

## 2. Contas independentes

| #   | Passo                                               | Resultado esperado                                              | PASSOU / FALHOU | Observações |
| --- | --------------------------------------------------- | --------------------------------------------------------------- | --------------- | ----------- |
| 2.1 | Entre com Carla no celular 1 e com Ben no celular 2 | Cada celular mostra a sua conta, com o nome certo no **Perfil** |                 |             |
| 2.2 | Em **Matches**, nos dois celulares                  | Carla vê Ana e Ben; Ben vê Carla e Davi                         |                 |             |
| 2.3 | Saia da conta num celular e entre de novo           | Entra de novo sem perder nada                                   |                 |             |
| 2.4 | Senha errada uma vez                                | Aparece uma mensagem de erro clara, sem travar                  |                 |             |

## 3. Funções liberadas só para as contas de teste

As fotos de visualização única, a câmera do app e as fotos nas Cartas da Sedução estão **ligadas só para Ana, Ben e Carla, até 27 de dezembro, às 18h11**. Minha curiosidade e Pular pergunta estão no aplicativo, mas **desligados para todos** até a confirmação da versão de cada celular. **Davi_Basico fica de fora de propósito.** Nas coisas feitas a dois, as duas contas precisam ter a função.

### 3A. O que ainda não aparece

| #    | Passo                                                                                                  | Resultado esperado                                                      | PASSOU / FALHOU | Observações |
| ---- | ------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------- | --------------- | ----------- |
| 3A.1 | Comece um Verdade ou Desafio entre **Ben e Davi_Basico**                                               | **Não aparece** o botão **Concordar com as fotos** para nenhum dos dois |                 |             |
| 3A.2 | Gire a roleta algumas vezes nesse jogo                                                                 | A roleta **não tem** a **Foto de visualização única**                   |                 |             |
| 3A.3 | Jogue algumas Cartas da Sedução entre Ben e Davi_Basico                                                | **Não aparece** "Foto opcional"                                         |                 |             |
| 3A.4 | Com Carla, Ben ou Ana, abra **Jogar > Entre Nós** (antes do aviso de que Minha curiosidade foi ligada) | **Não aparece** o quadro **Minha curiosidade**                          |                 |             |
| 3A.5 | Num Entre Nós, veja uma pergunta                                                                       | **Não aparece** **Pular pergunta**                                      |                 |             |

### 3B. Fotos e câmera no Verdade ou Desafio (Carla e Ben, até 27/12, 18h11)

Combinem antes que vão testar fotos. Só fotos sem nada pessoal: uma parede, uma xícara, um objeto. Veja "Como testar as fotos e a câmera com segurança" no guia. O aviso de foto nova pode levar alguns segundos a mais que o resto: anote se passar de 15 segundos.

| #      | Passo                                                                                          | Resultado esperado                                                                       | PASSOU / FALHOU | Observações |
| ------ | ---------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | --------------- | ----------- |
| 3B.1   | Em **Perfil**, abra **Teste da câmera (versão de teste)**                                      | A câmera liga, troca entre frontal e traseira e tira uma foto que fica só na tela        |                 |             |
| 3B.2   | Na primeira vez, **negue** a câmera; depois permita nas configurações do celular               | Ao negar, o app explica e oferece escolher uma foto; depois de permitir, a câmera liga   |                 |             |
| 3B.3   | Comece um Verdade ou Desafio entre Carla e Ben                                                 | Aparece o quadro **Fotos de visualização única**, com os avisos                          |                 |             |
| 3B.4   | Só Carla marca que leu e toca em **Concordar com as fotos**                                    | Aparece "Esperando Ben_Test concordar." A roleta ainda **não tem** a foto                |                 |             |
| 3B.5   | Ben também concorda                                                                            | Aparece "As fotos estão na roleta deste jogo." nos dois celulares                        |                 |             |
| 3B.6   | Quando a roleta parar na **Foto de visualização única**, quem girou toca em **Abrir a câmera** | A câmera do app abre dentro do jogo                                                      |                 |             |
| 3B.7   | Tire a foto e toque em **Mandar a foto**                                                       | O outro celular mostra que chegou uma foto                                               |                 |             |
| 3B.8   | No outro celular, **Ver a foto, uma vez**, e feche                                             | A foto abre uma vez só; ao fechar, some e não abre de novo                               |                 |             |
| 3B.9   | Abra a galeria dos dois celulares                                                              | A foto **não está** em nenhuma das duas                                                  |                 |             |
| 3B.9a  | Quem mandou a foto tenta abri-la                                                               | Não consegue: a foto só abre para quem recebeu                                           |                 |             |
| 3B.10  | Com a câmera ligada, aperte o botão de início                                                  | A **luz da câmera apaga**                                                                |                 |             |
| 3B.11  | Mande outra foto e, no outro celular, toque em **Recusar**                                     | A foto aparece como recusada para os dois                                                |                 |             |
| 3B.11a | Mande outra foto; no outro celular, abra e toque em **Denunciar**, sem marcar o bloqueio       | Aparece "Você denunciou esta foto. A equipe de moderação vai analisar." O match continua |                 |             |
| 3B.12  | Toque em **Não quero mais fotos**                                                              | A foto sai da roleta na hora, para os dois                                               |                 |             |
| 3B.13  | Repita 3B.3 entre **Ben e Davi_Basico**                                                        | **Não aparece** o quadro das fotos para nenhum dos dois                                  |                 |             |

### 3C. Fotos nas Cartas da Sedução (Carla e Ben, até 27/12, 18h11)

| #     | Passo                                                                               | Resultado esperado                                                                  | PASSOU / FALHOU | Observações |
| ----- | ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | --------------- | ----------- |
| 3C.1  | Numa partida de Cartas da Sedução entre Carla e Ben, os dois concordam com as fotos | Aparece "As fotos estão ligadas neste jogo."                                        |                 |             |
| 3C.2  | Numa carta que sugere uma foto, quem faz a carta                                    | Aparece **Foto opcional** e **Mandar uma foto**; a foto não vale pontos             |                 |             |
| 3C.3  | Mande a foto, e abra no outro celular                                               | Abre uma vez só, como no Verdade ou Desafio                                         |                 |             |
| 3C.3a | Depois de mandar a foto, quem faz a carta toca em **Feito**                         | A vez continua até o **Feito**; o placar soma só os pontos da opção, nada pela foto |                 |             |
| 3C.4  | Uma partida entre Ben e Davi_Basico                                                 | **Não aparece** "Foto opcional"                                                     |                 |             |

### 3D. Minha curiosidade (só depois do aviso de que foi ligada; só com a test.8 ou a test.9)

| #    | Passo                                                                                   | Resultado esperado                                                                                     | PASSOU / FALHOU | Observações |
| ---- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | --------------- | ----------- |
| 3D.1 | No celular 1 (Carla), **Jogar > Entre Nós**                                             | Aparece o quadro **Minha curiosidade**, com o aviso de que isso não garante anonimato                  |                 |             |
| 3D.2 | **Criar uma pergunta** para Ben, com 3 opções, e **Salvar pergunta**                    | A pergunta aparece em **Esperando o próximo quiz**; o app diz quantas ainda dá para criar hoje (até 2) |                 |             |
| 3D.3 | Carla convida Ben para um Entre Nós; Ben aceita                                         | A pergunta da Carla aparece **uma vez**, misturada às outras, **sem nome**                             |                 |             |
| 3D.4 | Tente criar uma terceira pergunta no mesmo dia                                          | O app diz que o limite de hoje foi atingido                                                            |                 |             |
| 3D.5 | No celular 2 (Ben), desligue **Quero perguntas criadas por jogadores nos meus quizzes** | Nos próximos quizzes, Ben não recebe perguntas de jogadores                                            |                 |             |
| 3D.6 | Com Davi_Basico, abra **Jogar > Entre Nós**                                             | **Não aparece** o quadro Minha curiosidade                                                             |                 |             |

### 3E. Pular pergunta (só depois do aviso de que Minha curiosidade foi ligada)

| #    | Passo                                                                     | Resultado esperado                                                                                                      | PASSOU / FALHOU | Observações |
| ---- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | --------------- | ----------- |
| 3E.1 | Num Entre Nós entre Carla e Ben, toque em **Pular pergunta**              | Aparece "Pergunta pulada, sem problema nenhum. Vamos para a próxima."                                                   |                 |             |
| 3E.2 | Num Entre Nós entre **Ben e Davi_Basico**, com a **test.9**               | **Pular pergunta não aparece** para nenhum dos dois                                                                     |                 |             |
| 3E.3 | (Só se um celular ainda tiver a **test.8**) o mesmo quiz entre Ben e Davi | O botão aparece para Ben, mas o pulo é recusado com uma mensagem de erro, e a pergunta continua. É o esperado na test.8 |                 |             |

## 4. Segundo plano e volta ao app

| #   | Passo                                                                                    | Resultado esperado                                            | PASSOU / FALHOU | Observações |
| --- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------- | --------------- | ----------- |
| 4.1 | No meio de um Entre Nós, deixe o celular 2 no início por 1 minuto, enquanto o 1 responde | Ao voltar, a resposta do celular 1 já aparece, sem recarregar |                 |             |
| 4.2 | Bloqueie a tela do celular 2 por 1 minuto no meio de um jogo e desbloqueie               | O jogo está na rodada certa                                   |                 |             |
| 4.3 | Feche o app de vez (tire da lista de apps abertos) e abra de novo                        | Continua com a conta entrada e no mesmo jogo                  |                 |             |

## 5. Teclado

| #   | Passo                                                              | Resultado esperado                                                          | PASSOU / FALHOU | Observações |
| --- | ------------------------------------------------------------------ | --------------------------------------------------------------------------- | --------------- | ----------- |
| 5.1 | Toque no campo **Sua resposta** num Verdade ou Desafio à distância | O teclado abre e **não cobre** o campo nem o botão **Enviar resposta**      |                 |             |
| 5.2 | Escreva um texto longo, até o contador chegar a 300                | O contador acompanha; passando de 300, o app pede para encurtar e não envia |                 |             |
| 5.3 | Escreva com emojis                                                 | Cada emoji conta como um caractere                                          |                 |             |
| 5.4 | Feche o teclado com o botão voltar                                 | O texto continua no campo                                                   |                 |             |

## 6. Flerte

| #   | Passo                                                        | Resultado esperado                                                                                       | PASSOU / FALHOU | Observações |
| --- | ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- | --------------- | ----------- |
| 6.1 | No match Carla–Ben, um convida para flertar e o outro aceita | Quem convidou é avisado na hora                                                                          |                 |             |
| 6.2 | Mande os 10 flertes do celular 1                             | Cada um chega ao celular 2 em até 2 segundos, na ordem                                                   |                 |             |
| 6.3 | Mande os 10 flertes do celular 2                             | Cada um chega ao celular 1 em até 2 segundos                                                             |                 |             |
| 6.4 | Com o histórico cheio, olhe a tela sem rolar                 | Os botões de flerte ficam **acima da barra do app**, e a mensagem mais nova aparece embaixo do histórico |                 |             |
| 6.5 | Toque em **Convidar para jogar**                             | A tela desce até os convites para jogar                                                                  |                 |             |
| 6.6 | Mande vários flertes muito rápido                            | Se for rápido demais, aparece um aviso para esperar alguns segundos, sem travar                          |                 |             |
| 6.7 | (Só se tiver um tablet) repita 6.4 no tablet                 | A mensagem mais nova fica à vista, sem rolar a página                                                    |                 |             |

## 7. Respostas escritas (jogar à distância)

| #   | Passo                                                                                | Resultado esperado                                                               | PASSOU / FALHOU | Observações |
| --- | ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------- | --------------- | ----------- |
| 7.1 | Comece um Verdade ou Desafio entre Carla e Ben                                       | Aparece "Joguem de onde estiverem!", e **À distância** já vem escolhido          |                 |             |
| 7.2 | Numa pergunta de resposta escrita, escreva e toque em **Enviar resposta**            | O outro celular mostra a resposta em até 2 segundos; quem enviou vê **Entregue** |                 |             |
| 7.3 | Toque duas vezes seguidas em **Enviar resposta**                                     | Fica **uma** resposta só                                                         |                 |             |
| 7.4 | Numa pergunta para os dois que revela junto, um responde primeiro                    | O outro vê que a resposta já veio, mas **não o texto**, até responder também     |                 |             |
| 7.5 | Toque em **Apagar** na sua resposta                                                  | Ela some nos dois celulares                                                      |                 |             |
| 7.6 | Toque em **Denunciar** na resposta do outro                                          | A resposta some para quem denunciou                                              |                 |             |
| 7.7 | Nas Cartas da Sedução, numa carta que pede para dizer algo, quem faz a carta escreve | A resposta chega ao outro; os pontos vêm do **Feito**, não da resposta           |                 |             |

## 8. Sincronização da roleta

| #   | Passo                                                       | Resultado esperado                                         | PASSOU / FALHOU | Observações |
| --- | ----------------------------------------------------------- | ---------------------------------------------------------- | --------------- | ----------- |
| 8.1 | Quem está na vez gira a roleta                              | A roleta gira nos dois celulares e para **no mesmo lugar** |                 |             |
| 8.2 | Quem não está na vez tenta girar                            | Não consegue                                               |                 |             |
| 8.3 | Um pede para subir o nível; o outro responde **Sim, vamos** | O nível sobe para os dois                                  |                 |             |
| 8.4 | Um baixa o nível                                            | Baixa na hora, para os dois, sem perguntar                 |                 |             |

## 9. Animações das cartas e pontuação

| #   | Passo                                                               | Resultado esperado                                                          | PASSOU / FALHOU | Observações |
| --- | ------------------------------------------------------------------- | --------------------------------------------------------------------------- | --------------- | ----------- |
| 9.1 | Numa sala, os dois escolhem **Cartas da Sedução** e **Quero jogar** | As cartas são distribuídas com animação, e as chamas indicam o nível        |                 |             |
| 9.2 | **Tirar uma carta**                                                 | A carta vira com animação, a **mesma** nos dois celulares                   |                 |             |
| 9.3 | Quem escolhe toca em **A** ou **B**                                 | O outro vê a escolha na hora; só quem deve escolher tem os botões           |                 |             |
| 9.4 | **Feito**                                                           | O placar soma os pontos da opção nos dois celulares                         |                 |             |
| 9.5 | Toque duas vezes seguidas em **Feito**                              | Os pontos contam **uma vez**                                                |                 |             |
| 9.6 | **Pular esta carta**                                                | Ninguém ganha nem perde pontos; aparece "Carta pulada. Ninguém perde nada." |                 |             |
| 9.7 | Uma **Carta coringa** antes de uma carta                            | A carta seguinte vale o dobro                                               |                 |             |
| 9.8 | Termine o baralho                                                   | Os dois veem o placar final e quem ganhou                                   |                 |             |
| 9.9 | ❓ As animações estão suaves e no tom que você queria?              | Sua opinião                                                                 |                 |             |

## 10. Convites por link

| #    | Passo                                                                               | Resultado esperado                                                             | PASSOU / FALHOU | Observações |
| ---- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | --------------- | ----------- |
| 10.1 | No celular 1, **Amigos > Convidar alguém > Criar convite**, e compartilhe o link    | O Android abre o menu de compartilhar (WhatsApp, mensagens…)                   |                 |             |
| 10.2 | No celular 2, **Amigos**, cole o link em **Recebeu um link?** e **Abrir o convite** | Aparece o convite                                                              |                 |             |
| 10.3 | Cole um texto qualquer no lugar do link                                             | Aparece que não parece um link de convite                                      |                 |             |
| 10.4 | Aceite o convite                                                                    | Os dois entram na mesma sala; o celular 1 entra sozinho se estava nos convites |                 |             |
| 10.5 | Tente usar o mesmo link de novo                                                     | O app diz que o convite já foi usado                                           |                 |             |

## 11. Reconexão

| #    | Passo                                                              | Resultado esperado                                 | PASSOU / FALHOU | Observações |
| ---- | ------------------------------------------------------------------ | -------------------------------------------------- | --------------- | ----------- |
| 11.1 | Ligue o **modo avião** no celular 2 e mande um flerte do celular 1 | Nada chega ao celular 2 enquanto está sem internet |                 |             |
| 11.2 | Desligue o modo avião                                              | O flerte aparece sozinho em poucos segundos        |                 |             |
| 11.3 | Sem internet, escreva e envie uma resposta no Verdade ou Desafio   | O app avisa que a resposta fica guardada           |                 |             |
| 11.4 | Volte a internet                                                   | A resposta é enviada **uma vez**, sozinha          |                 |             |
| 11.5 | Troque do Wi-Fi para os dados móveis no meio de um jogo de cartas  | O jogo continua na mesma rodada                    |                 |             |

## 12. Telas pequenas e celular deitado

| #    | Passo                                                              | Resultado esperado                                      | PASSOU / FALHOU | Observações |
| ---- | ------------------------------------------------------------------ | ------------------------------------------------------- | --------------- | ----------- |
| 12.1 | No celular de tela menor, abra Flerte, Cartas e Verdade ou Desafio | Nada fica cortado nem sai pelos lados                   |                 |             |
| 12.2 | Aumente o tamanho da letra do Android (Configurações > Tela)       | O texto continua legível e os botões continuam tocáveis |                 |             |
| 12.3 | Gire o celular (deitado)                                           | A tela se ajusta, sem perder o que estava escrito       |                 |             |

## 13. Troca de idioma

| #    | Passo                                                        | Resultado esperado                  | PASSOU / FALHOU | Observações |
| ---- | ------------------------------------------------------------ | ----------------------------------- | --------------- | ----------- |
| 13.1 | No celular 1, escolha **Português (Brasil)** no menu do alto | A tela muda na hora, sem recarregar |                 |             |
| 13.2 | No celular 2, escolha **English**                            | A tela muda para inglês             |                 |             |
| 13.3 | Mande uma mensagem pronta de um para o outro                 | Cada um lê no seu idioma            |                 |             |
| 13.4 | Feche e abra o app                                           | O idioma escolhido continua         |                 |             |
| 13.5 | Teste **Español** num dos celulares                          | A tela muda para espanhol           |                 |             |

## 14. Modo Casal: intensidade e dificuldade (nova na test.9)

| #    | Passo                                                          | Resultado esperado                                                                                              | PASSOU / FALHOU | Observações |
| ---- | -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --------------- | ----------- |
| 14.1 | Com Ana e Ben no Modo Casal, abram os **desafios para casais** | Cada atividade mostra **Intensidade** (Suave, Próximo ou Íntimo) e **Dificuldade** (Fácil, Médio ou Desafiador) |                 |             |
| 14.2 | Troque o idioma de um dos celulares                            | As marcações aparecem no idioma de cada um                                                                      |                 |             |
| 14.3 | ❓ As dificuldades combinam com cada atividade?                | Sua opinião (são uma proposta do desenvolvedor)                                                                 |                 |             |

## 15. Avisos e erros

O app ainda **não manda notificações** com o app fechado. Os avisos aparecem com o app aberto.

| #    | Passo                                                        | Resultado esperado                                     | PASSOU / FALHOU | Observações |
| ---- | ------------------------------------------------------------ | ------------------------------------------------------ | --------------- | ----------- |
| 15.1 | Com o app aberto noutra tela, receba um flerte ou um convite | Aparece um aviso dentro do app, com o número na aba    |                 |             |
| 15.2 | Com o app fechado, receba um convite e abra o app depois     | O convite está lá, esperando                           |                 |             |
| 15.3 | Tente algo sem internet (por exemplo, criar um convite)      | Aparece uma mensagem clara sobre a conexão, sem travar |                 |             |
| 15.4 | Com Davi_Basico, tente escolher o nível mais alto            | Aparece trancado, com o motivo                         |                 |             |

## Resultado

- Total de linhas:
- PASSOU:
- FALHOU:
- Data do teste:
- Versão do app em cada celular:
- Devolva esta lista ao desenvolvedor, com as capturas de tela das linhas que falharam. Nunca mande senhas junto, nem capturas de tela de fotos de visualização única.
- **Se algo der errado com as fotos ou a câmera**, pare, toque em **Não quero mais fotos** e peça ao desenvolvedor para desligar as fotos na hora.
