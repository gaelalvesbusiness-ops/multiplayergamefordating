# Resumo das funções (versão 1.0-test.9, 24 de dezembro, à noite)

O que o aplicativo de teste já faz, em poucas linhas. Como testar cada item está no `GUIA-DE-TESTES.md`. O que ainda falta está no `EM-DESENVOLVIMENTO.md`.

O app de teste, **TEST · Multiplayergame for dating**, usa só o servidor de testes. Nada do que acontece nos testes aparece para jogadores reais.

**Pronto não quer dizer ligado.** Este resumo separa o que está **ligado para todos**, o que está **ligado só para três contas de teste**, por um tempo limitado, e o que está **pronto, mas ainda desligado**.

## Ligado para todas as contas no servidor de testes

Tudo nesta parte foi conferido pelo desenvolvedor no servidor de testes, com contas de teste, em navegadores do computador, usando os mesmos arquivos que estão dentro do aplicativo. **Ainda não foi testado num celular de verdade.**

### Para todos

- **Visual maduro**: tons de rubi, bordô e vinho, sem corações animados.
- **Três idiomas**: português, inglês e espanhol. A escolha fica guardada na conta, e cada jogador vê tudo no seu idioma.
- **Conta e perfil**: cadastro, login, perfil com avatar, país, idiomas que a pessoa fala e disponibilidade.
- **Descobrir e matches**: curtir os cartões de outros jogadores; quando os dois curtem, é match.
- **Conversa**: com mensagens prontas, que chegam a cada um no seu idioma.
- **Flerte**: 10 flertes (piscadinha, beijo, olhar provocante, elogio…), sempre à vista acima da barra do app, mesmo com um histórico longo. **Na test.9**, isso vale também em telas grandes, como as de tablet. Cada flerte chega ao outro na hora.
- **Convites de conversa e de flerte que esperam 48 horas** pela resposta.
- **Amigos e convites por link**: quem entra numa sala pelo seu link vira seu amigo. Quem recebe um link no celular cola no próprio app, em **Recebeu um link?**.
- **Jogo de cartas** (baralho Clássico) e **Jogo da Velha**, em salas privadas.
- **Segurança**: denunciar e bloquear um jogador a qualquer momento. Quem é bloqueado não é avisado.

### Para dois

- **Entre Nós**: um quiz para dois, com 100 perguntas originais em 10 temas. A resposta do outro chega sozinha, e no fim aparecem as respostas lado a lado com uma dica sobre relacionamento.
- **Verdade ou Desafio**: uma roleta que para no mesmo lugar nas duas telas. Cada um escolhe o nível em segredo e o jogo usa o mais baixo.
- **Cartas da Sedução**: o segundo baralho do jogo de cartas, com 60 cartas originais. Cada carta tem duas opções, **A ou B**, que valem de +1 a +3 pontos, em três níveis (Leve, Flertante e Provocante), e há 5 cartas especiais. Pular nunca tira pontos.
- **Respostas escritas, para jogar de lugares diferentes**: no Verdade ou Desafio e nas Cartas da Sedução, cada um escreve a resposta no próprio app, até 300 caracteres, e ela chega ao outro na hora. É uma resposta por rodada, não um chat. Os pontos não mudam por causa das respostas.

### Para casais

- **Modo Casal**: um painel só do casal, com o histórico do que fizeram juntos. Uma pessoa só pode estar em um Modo Casal de cada vez.
- **Desafios para casais**: atividades originais, uma de cada vez, sem nada explícito, para quando os dois estão juntos. **Novo na test.9:** cada atividade mostra a **intensidade** (Suave, Próximo ou Íntimo) e a **dificuldade** (Fácil, Médio ou Desafiador). As dificuldades são uma proposta do desenvolvedor, para você revisar.
- **Cartas para casais**: nas Cartas da Sedução, aparecem só para quem está junto no Modo Casal.

### A verificação de idade

- Com a **verificação básica**, que não vence: o Descobrir, os matches e os jogos comuns.
- Com a **verificação forte válida e as regras aceitas**: também a área 18+, os níveis Provocante e Íntimo da roleta e o nível Provocante das cartas. A verificação forte de Ana_Teste, Ben_Test e Carla_Prueba foi **renovada em 24 de dezembro, às 18h12**, e vale **24 horas, até 25 de dezembro, às 18h12** (horário de Brasília). Depois disso, esses níveis fecham de novo até uma nova renovação, com a aprovação do responsável. Davi_Basico tem só a verificação básica, de propósito.
- Nos testes, quem marca as contas é o desenvolvedor: o app ainda não tem um serviço de verificação de idade de verdade.

## Ligado só para Ana_Teste, Ben_Test e Carla_Prueba, até 27 de dezembro às 18h11

Estas funções foram ligadas em **24 de dezembro, às 18h11** (horário de Brasília), por **72 horas**, **só para Ana_Teste, Ben_Test e Carla_Prueba**. Valem **até 27 de dezembro, às 18h11** e depois desligam sozinhas. O desenvolvedor pode desligar na hora, se algo der errado. Davi_Basico fica de fora de propósito, e nenhuma outra conta recebe, nem as contas novas. Nas coisas feitas a dois, **as duas contas precisam estar liberadas**. A concordância dos dois, a verificação de idade, o bloqueio e a denúncia continuam valendo.

- **Fotos de visualização única**, no Verdade ou Desafio: quando os dois concordam, a roleta pode pedir uma foto. Quem girou tira e manda, e o outro vê **uma vez só**. A foto não vai para a galeria, e pode ser recusada ou denunciada. Uma foto não aberta some em 24 horas; depois de aberta, há 10 minutos para denunciar, e então ela é apagada. O app não consegue impedir capturas de tela.
- **A câmera do app**: a foto é tirada dentro do aplicativo, e nada fica salvo no celular nem sai dele até a pessoa mandar. Antes de sair, a foto vira uma imagem nova, sem localização nem dados da câmera.
- **Fotos opcionais nas Cartas da Sedução**: algumas cartas sugerem uma foto, que funciona como no Verdade ou Desafio. Foto **nunca vale pontos**.

Em 24 de dezembro, à noite, o desenvolvedor conferiu essas funções **no servidor de testes de verdade**, depois de ligá-las, com as contas Ana, Ben, Carla e Davi, em navegadores do computador e com os mesmos arquivos que estão dentro do aplicativo. Funcionaram, e Davi não conseguiu usá-las. **A câmera foi usada só com uma câmera simulada no computador. A test.9 ainda não foi testada num celular de verdade.**

## Pronto, mas ainda desligado: espera a confirmação da versão do app

Estas funções **já estão no aplicativo e no servidor de testes**, mas **continuam desligadas para todos**. Os celulares onde Ana, Ben e Carla entraram em 23 de dezembro tinham versões mais antigas, que não sabem mostrar uma pergunta escrita por um jogador. Por isso, só serão ligadas para cada conta depois que você confirmar que **todos os celulares** dela têm a **test.8 ou a test.9** (veja o `GUIA-DE-TESTES.md`).

- **Minha curiosidade**: no Entre Nós, cada jogador pode escrever até 2 perguntas por dia para alguém com quem joga. A pergunta aparece uma vez no próximo quiz dos dois, misturada às outras, **sem mostrar quem escreveu**. Isso não garante anonimato: entre duas pessoas, quem não escreveu pode deduzir quem foi.
- **Pular pergunta**, no Entre Nós: com Minha curiosidade, qualquer pergunta pode ser pulada, sem penalidade. **Melhorado na test.9:** o botão só aparece quando os dois jogadores do quiz podem pular.

Estas duas foram conferidas num servidor de testes no computador do desenvolvedor, igual ao de verdade, inclusive a liberação só para algumas contas. No servidor de testes de verdade, até agora só foi conferido que estão desligadas para todos.
