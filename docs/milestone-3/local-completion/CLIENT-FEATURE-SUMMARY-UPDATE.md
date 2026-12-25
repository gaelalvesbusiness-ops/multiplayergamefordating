# Resumo das funções: atualização de 25 de dezembro

25 de dezembro de 2026. O que mudou desde a test.9, e em que situação está cada parte. A lista completa das funções do app continua no `RESUMO-DAS-FUNCOES.md`, na pasta da test.10.

**Nada aqui foi aprovado por você**: não há aprovação sua por escrito para nenhum destes itens. Nada foi enviado a ninguém, publicado ou ligado no app real.

## Como ler a situação

| Situação                         | Quer dizer                                                                                                 |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| **Concluído**                    | Feito e conferido onde dava para conferir                                                                  |
| **Implementado, não verificado** | Está no código e passou nos testes neste computador, mas ainda não num servidor de verdade nem num celular |
| **Rascunho**                     | Feito para você revisar. Não é a versão final e não está ligado para jogadores                             |
| **Bloqueado**                    | Pronto até onde dava. O próximo passo depende de você (uma decisão, uma conta ou uma aprovação)            |
| **Não implementado**             | Não foi feito                                                                                              |

## O que mudou

| O quê                                                                                 | Situação                                     | Detalhes                                                                                                                                                                                                                                                                                                                                                          |
| ------------------------------------------------------------------------------------- | -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Foto mais rápida no Verdade ou Desafio**                                            | Implementado, não verificado                 | O aviso de uma foto nova chega com uma leitura a menos no servidor. No computador: de 222 para 99 milissegundos; com o servidor lento, de 2,3 para 1,3 segundo. Não medido num celular. Está na test.10                                                                                                                                                           |
| **Catálogo de atividades do Modo Casal**: lista com filtros, uma página por atividade | Implementado, não verificado                 | Testado no computador. Está na test.10. `KAMA-SUTRA-CONTENT-REVIEW.md`                                                                                                                                                                                                                                                                                            |
| "O que fizeram" no catálogo (o que o casal já fez)                                    | Bloqueado                                    | Precisa de uma mudança no servidor (migração 50), que não foi aplicada em nenhum servidor. Espera aprovação                                                                                                                                                                                                                                                       |
| Tempo estimado e "o que é preciso" das 48 atividades existentes                       | Rascunho                                     | São propostas, para você revisar                                                                                                                                                                                                                                                                                                                                  |
| **Coleção Kama Sutra: 12 atividades e 12 ilustrações simbólicas**                     | Rascunho                                     | Sem posições sexuais e sem corpos desenhados. Só nas versões de teste, marcadas **Rascunho**, nunca sorteadas. Desligadas no banco. `KAMA-SUTRA-CONTENT-REVIEW.md`                                                                                                                                                                                                |
| Ilustrações **realistas** do Kama Sutra                                               | Não implementado                             | Precisam de um ilustrador ou de uma ferramenta de imagem com licença comercial. **Não estão adiadas**, a não ser que você concorde                                                                                                                                                                                                                                |
| **Avatares: 12 conceitos novos**                                                      | Rascunho                                     | Desenhos de conceito, fora do app, marcados "RASCUNHO". O app continua com os avatares atuais. `AVATAR-CONCEPT-REVIEW.md`                                                                                                                                                                                                                                         |
| **Minha curiosidade** para testadores                                                 | Bloqueado                                    | A função existe desde a test.8 e passou nos testes no computador. Liberada para ninguém: precisa da versão de cada celular e da sua aprovação. `MINHA-CURIOSIDADE-GUIDE.md`                                                                                                                                                                                       |
| **Rubi, a companhia com IA**                                                          | Implementado, não verificado (provedor real) | Conferida de ponta a ponta **só com o provedor de teste**: no servidor de testes (14 e 15 de dezembro) e neste computador (25 de dezembro). O provedor real nunca foi testado: não há conta nem chave. No servidor de testes, ficou ligada com o provedor de teste de 15 a 25 de dezembro; **desligada lá desde 25 de dezembro**. `AI-COMPANION-CONFIGURATION.md` |
| **Console de moderação**                                                              | Implementado, não verificado                 | Testado só no computador. Não está em nenhuma versão do app, nem na test.10. A migração 51 não foi aplicada em nenhum servidor. Espera a decisão de quem modera. `MODERATION-ADMIN-GUIDE.md`                                                                                                                                                                      |
| **iPhone**                                                                            | Bloqueado                                    | O projeto foi conferido no Windows, sem compilar. **Nunca foi compilado** nem testado num iPhone. Precisa da conta Apple Developer, do repositório e da compilação na nuvem. `IOS-SETUP-GUIDE.md`                                                                                                                                                                 |
| **APK de teste 1.0-test.10**                                                          | Implementado, não verificado                 | Construído e conferido neste computador (assinatura, só o servidor de testes, sem segredos). **Não testado num celular nem no servidor de testes.** `ANDROID-TESTING-INSTRUCTIONS.md`                                                                                                                                                                             |

## O que foi testado neste computador

- **667 testes automáticos** do código e **12 testes no navegador**: todos passaram.
- A verificação de tipos, de estilo e de formatação do código: passou.
- Os roteiros completos com dois jogadores, num servidor montado no computador (sem nada da internet), inclusive com os arquivos de dentro da test.10: todos passaram no fim. Os resultados estão no `RELATORIO-DE-TESTES.md`, na pasta da test.10.
- Os arquivos que vão para as lojas foram conferidos: **não têm** os rascunhos, as fotos, a câmera, o pacote íntimo nem o console de moderação.

## O que **não** foi testado

- Nada num celular de verdade.
- A test.10 no servidor de testes de verdade foi conferida em 25 de dezembro só com navegadores do computador (6 roteiros, 215 verificações, todas aprovadas), não com celulares. O "O que fizeram" do catálogo não foi conferido lá: a mudança do servidor não foi aplicada.
- Nada no app real (produção). Ele não foi tocado.
- Nenhum provedor real de IA.
- Nenhuma compilação para iPhone.

## O que continua igual à test.9

Todo o resto: Flerte, Entre Nós, Verdade ou Desafio, Cartas da Sedução, Modo Casal, respostas escritas, fotos de visualização única e a câmera (para Ana, Ben e Carla, até 27 de dezembro às 18h11, horário de Brasília). As permissões das contas de teste não mudaram.

## O que depende de você

Veja `REMAINING-CLIENT-DECISIONS.md`. O mais importante é **testar a test.10 em dois celulares Android** (`ANDROID-TESTING-INSTRUCTIONS.md`).
