# O que ainda depende de você

25 de dezembro de 2026. Tudo o que dava para fazer neste computador foi feito. O que está abaixo **só anda com uma decisão, uma conta, um teste ou uma aprovação sua**. Nada aqui foi considerado aprovado: não há aprovação sua por escrito para nenhum destes itens.

Legenda: **Decisão** (escolher), **Teste** (você testar), **Conta** (abrir uma conta ou pagar algo, só você pode), **Aprovação** (autorizar um passo preparado).

## 1. Testes nos celulares (o mais importante)

| O quê                                                                                | Tipo  | Por quê                                                                                                                |
| ------------------------------------------------------------------------------------ | ----- | ---------------------------------------------------------------------------------------------------------------------- |
| Instalar o APK **1.0-test.10** em dois celulares Android e fazer o roteiro de testes | Teste | Nenhum recurso foi testado num celular de verdade. Tudo foi testado neste computador, com celulares e câmera simulados |
| Câmera real, galeria, câmera ao sair e voltar para o app, duas redes diferentes      | Teste | Só dá para conferir num celular                                                                                        |
| A foto do Verdade ou Desafio aparecendo rápido para o outro jogador                  | Teste | A correção está no test.10; o test.9 não tem                                                                           |
| Informar a **versão instalada em cada celular** (Configurações → Apps)               | Teste | Sem isso, Minha curiosidade não pode ser liberada para ninguém                                                         |

As instruções estão em `ANDROID-TESTING-INSTRUCTIONS.md`.

## 2. Acessos temporários no projeto de TESTE

| O quê                                                                         | Tipo                | Situação                                                                                                                                                    |
| ----------------------------------------------------------------------------- | ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Verificação forte de idade de Ana, Ben e Carla (área 18+ e níveis mais altos) | Aprovação           | **Vence em 25 de dezembro, às 18h12 (Brasília).** Não é renovada automaticamente                                                                            |
| Fotos, câmera e fotos nas cartas para Ana, Ben e Carla                        | Aprovação           | **Vence em 27 de dezembro, às 18h11 (Brasília).** Não é renovado automaticamente                                                                            |
| Minha curiosidade para testadores                                             | Decisão + Aprovação | Liberado para ninguém. Precisa da versão de cada celular, dos nomes das contas e da janela (até 72 horas). Comandos prontos em `MINHA-CURIOSIDADE-GUIDE.md` |

## 3. Conteúdo para revisar

| O quê                                                                                   | Tipo    | Onde                                                                                                                                                 |
| --------------------------------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| As 12 atividades novas do Kama Sutra (texto) e as 12 ilustrações simbólicas             | Decisão | `KAMA-SUTRA-CONTENT-REVIEW.md`                                                                                                                       |
| Ilustrações **realistas** do Kama Sutra                                                 | Decisão | Não foram feitas: precisam de um ilustrador ou de uma ferramenta de imagem com licença comercial. **Não estão adiadas**, a não ser que você concorde |
| Tempos, necessidades e dificuldades das 48 atividades existentes                        | Decisão | `KAMA-SUTRA-CONTENT-REVIEW.md`                                                                                                                       |
| Avatares: a direção, cada um dos 12, continuidade ou elenco novo, quem faz a arte final | Decisão | `AVATAR-CONCEPT-REVIEW.md`                                                                                                                           |
| Perguntas do Entre Nós, desafios do Verdade ou Desafio e cartas                         | Decisão | A planilha de revisão de conteúdo e o PDF, na pasta do test.10                                                                                       |
| As cinco regras de Minha curiosidade                                                    | Decisão | `MINHA-CURIOSIDADE-GUIDE.md`                                                                                                                         |

## 4. Recursos que esperam uma escolha ou uma conta

| O quê                                                                                              | Tipo                | Onde                                                                                                                      |
| -------------------------------------------------------------------------------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Companheira Rubi: provedor de IA, modelo, limites, conta paga, chave e limite de gasto             | Decisão + Conta     | `AI-COMPANION-CONFIGURATION.md`. Desligada também no servidor de testes desde 25 de dezembro: hoje não responde a ninguém |
| Moderação: quem modera, se o console entra em alguma versão, se moderadores veem fotos denunciadas | Decisão + Aprovação | `MODERATION-ADMIN-GUIDE.md`. Hoje só existe no computador de quem programa                                                |
| iPhone: assinatura do Apple Developer Program, repositório e conta no Codemagic                    | Conta               | `IOS-SETUP-GUIDE.md`                                                                                                      |
| iPhone: ter ou não um app de teste separado ligado ao projeto de TESTE                             | Decisão             | `IOS-SETUP-GUIDE.md`                                                                                                      |

## 5. Antes de qualquer usuário real (produção)

**Nada deste marco está em produção.** O banco de produção não recebeu nenhuma migração nova, e nada foi publicado. Antes disso, são necessários:

| O quê                                                                                                     | Tipo            |
| --------------------------------------------------------------------------------------------------------- | --------------- |
| Terminar os testes nos celulares e aprovar o conteúdo                                                     | Teste + Decisão |
| Verificação de idade real (serviço externo) para a área 18+ e as fotos                                    | Decisão + Conta |
| Moderação real (pessoas e, para fotos, moderação automática de imagens)                                   | Decisão + Conta |
| Revisão por um advogado: termos, privacidade (LGPD) e consentimentos                                      | Decisão         |
| Autorizar as migrações no banco de produção e a publicação                                                | Aprovação       |
| Registro do app Android no Google (exigência para instalar no Brasil fora da loja) e a rota de publicação | Conta + Decisão |

## 6. Itens que não foram feitos

- Avatar 3D, personalização e animação: é o **próximo marco**, que não foi iniciado.
- Personalização anatômica íntima: fora do escopo.
- Tradução automática de respostas escritas: não ativada, por decisão de privacidade.
