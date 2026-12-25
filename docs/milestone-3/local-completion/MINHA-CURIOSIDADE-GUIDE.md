# Minha curiosidade: guia

25 de dezembro de 2026.

## Situação

| Parte                       | Situação                                                                                                    |
| --------------------------- | ----------------------------------------------------------------------------------------------------------- |
| O recurso no app e no banco | **Implementado** e verificado neste computador                                                              |
| Banco do projeto de TESTE   | A parte do banco está lá desde 24 de dezembro (migrações 48 e 49)                                           |
| Ligado no projeto de TESTE  | **Não.** O interruptor está desligado para todos, e **ninguém** recebeu o recurso como testador             |
| Por que ninguém recebeu     | Nenhum testador confirmou a versão do app instalada em cada celular (uma entrada no app não prova a versão) |
| Produção                    | Nada. O recurso não existe no banco de produção                                                             |

Nenhuma permissão foi dada e nada foi ligado nesta etapa.

## O que é

Em **Entre Nós**, cada jogador pode escrever perguntas para o parceiro, com 3 ou 4 opções. Uma delas aparece no próximo quiz dos dois, sorteada entre as perguntas normais, **igual às outras**: o parceiro não sabe quem escreveu. As respostas chegam sozinhas, como as das outras perguntas.

- Até **2 perguntas por dia** (o dia vira à meia-noite de São Paulo).
- Perguntas ainda não usadas podem ser mudadas ou apagadas.
- Quem recebe pode desligar "perguntas criadas por jogadores", pular qualquer pergunta e **denunciar** uma pergunta escrita.
- Uma pergunta escrita só é feita quando **os dois** jogadores do quiz têm o recurso.

## Como o testador usa (no app)

1. **Jogar** → **Entre Nós** → cartão **Minha curiosidade**.
2. Ler o aviso, escolher **para quem** é a pergunta, escrever a pergunta e as opções. "Ver como vai aparecer" mostra a prévia.
3. Convidar o parceiro para um quiz. A pergunta aparece numa das cinco, no mesmo lugar para os dois.
4. Cada um responde no seu tempo. O resultado compara as respostas.
5. Para desligar: em Minha curiosidade, desmarcar "Quero perguntas criadas por jogadores…".

## Verificação de 25 de dezembro (neste computador)

Num servidor local, com contas e textos sintéticos, no app atual:

| Percurso                                                                                           | Resultado |
| -------------------------------------------------------------------------------------------------- | --------- |
| Q: escrever, limite do dia, mudar e apagar, a pergunta no quiz, pular, denunciar, resultado        | 46 de 46  |
| Q2: o app de quem recebe nunca recebe quem escreveu; tabelas fechadas para jogadores               | 27 de 27  |
| Q3, **só com testadores** (interruptor desligado para todos): resposta sem conexão, enviada depois | 13 de 13  |
| T: testadores designados; o recurso só entre dois testadores; revogar                              | 30 de 30  |

Mais os testes automáticos (`tests/personalizedQuizQuestions.test.ts`, `tests/designatedTesters.test.ts`), que passam.

Os comandos preparados abaixo também foram experimentados num banco local com as mesmas contas fictícias: **14 de 14 verificações**, inclusive que **as outras permissões de teste não são prorrogadas**.

**Não foi verificado**: num celular, ou no projeto de TESTE com o recurso ligado.

## O que é preciso antes de ligar para testadores

1. **Cada testador confirma a versão** instalada em **cada** celular que vai usar: Configurações → Apps → TEST · Multiplayergame for dating → versão (por exemplo `1.0-test.10`). Versão 8 ou mais.
2. **Sua aprovação por escrito**, dizendo: projeto de TESTE, Minha curiosidade, quais contas (em pares: o recurso só funciona entre dois testadores) e até quando (no máximo 72 horas).
3. **As cinco decisões** abaixo, ou a sua decisão de testar com o que está.

### As cinco decisões (propostas, para você confirmar)

1. **"Parceiro"** é qualquer pessoa com quem o jogador pode jogar Entre Nós: match, amigo, alguém da mesma sala, o par do Modo Casal.
2. **Quem escreveu também responde** à própria pergunta, como em todo quiz.
3. **Receber perguntas vem ligado** por padrão, com uma opção clara para desligar.
4. **Pular vale para qualquer pergunta**, não só as escritas (senão "Pular" denunciaria qual foi escrita).
5. **O aviso geral** fica em Minha curiosidade e no cartão em Entre Nós, não em cada tela do quiz. O texto é uma proposta.

## Comandos preparados (não executados)

Na pasta de operações, um comando por vez, **só depois da sua aprovação**. O guarda (`guard.mjs`) recusa qualquer projeto que não seja o de TESTE.

1. Conferir o alvo: `node guard.mjs verify` (deve mostrar o projeto de TESTE).
2. Ler o estado antes: `node guard.mjs ro -f sql/designated-testers-state.sql`.
3. Fazer uma **cópia** de `sql/PREPARED-grant-minha-curiosidade-testers.sql` e preencher, na cópia:
   - as contas e a versão que cada uma confirmou, por exemplo `{"Ana_Teste": 10, "Ben_Test": 10}`;
   - o fim da janela aprovada (no máximo 72 horas);
   - a aprovação e a data.
4. Rodar a cópia: `node guard.mjs write -f sql/<a cópia>.sql grant-minha-curiosidade-testers`. O script recusa se faltar algo, se uma versão estiver vazia ou abaixo de 8, se incluir Davi_Basico ou tutra, ou se qualquer outra permissão ou interruptor mudar.
5. Ler o estado depois (mesmo comando do passo 2): só essas contas com o recurso; as outras permissões com o mesmo fim de antes.
6. Testar com duas contas fictícias, conforme `docs/milestone-3/personalized-questions-activation-procedure.md` (14 verificações).

**Para encerrar a qualquer momento**: preencher e rodar `sql/PREPARED-revoke-minha-curiosidade-testers.sql`. Nada é apagado: perguntas escritas continuam guardadas, sem uso.

**O que não fazer**: ligar o interruptor para todos (`enabled`), prorrogar as outras permissões de teste, dar o recurso a quem não confirmou a versão, ou fazer qualquer coisa no projeto de produção.
