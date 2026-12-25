# Rubi, a companhia com IA: configuração

25 de dezembro de 2026.

## Situação

| Parte                                                             | Situação                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Função no servidor, limites, segurança, privacidade, três idiomas | **Implementado** (Milestone 2, Step 5) e coberto por testes automáticos                                                                                                                                                                                                                                                                                                                                                                                            |
| Provedor de teste ("Resposta de teste")                           | **Implementado e verificado neste computador, de ponta a ponta**, em 25 de dezembro (abaixo)                                                                                                                                                                                                                                                                                                                                                                       |
| Provedor real (Anthropic, Claude)                                 | **Implementado, nunca verificado com um provedor real**: não há assinatura nem chave, e nenhuma foi comprada ou inventada                                                                                                                                                                                                                                                                                                                                          |
| No projeto de TESTE                                               | A função foi publicada lá em **14 de dezembro** (Milestone 2, Step 5) e testada com o provedor de teste e contas inventadas. A Rubi ficou **ligada para as contas de teste**, com o provedor de teste (sem IA de verdade), de 15 de dezembro até **25 de dezembro, às 04h08 UTC (01h08 de Brasília)**, quando foi **desligada** a pedido do responsável. A configuração do provedor de teste foi **mantida** para uso futuro e **não será religada sem aprovação** |
| Ligado para jogadores reais                                       | **Não.** Os interruptores `ai_companion` e `ai_provider` continuam desligados no projeto de produção, e a função não foi publicada lá                                                                                                                                                                                                                                                                                                                              |
| Texto do consentimento                                            | **Rascunho**: precisa da aprovação do advogado antes de um provedor real ser ligado                                                                                                                                                                                                                                                                                                                                                                                |

## Como funciona

- **Tudo no servidor.** O app manda a mensagem para a função `ai-companion` no Supabase. A chave do provedor fica só nos segredos do Supabase, **nunca no app** nem num ajuste `VITE_`.
- **Independente do provedor.** A função fala com qualquer provedor por uma interface única (`supabase/functions/_shared/ai/types.ts`), com os mesmos tipos de falha para todos: sem resposta a tempo, provedor fora do ar, limite do provedor, recusa por segurança, resposta inutilizável, configuração errada. Hoje há dois: o de **teste** e o da **Anthropic**. Outro provedor é um arquivo novo que segue a mesma interface, depois que você escolher qual contratar.
- **O provedor de teste é sempre identificado.** Toda resposta dele começa com "[Resposta de teste]" (ou "[Test reply]", "[Respuesta de prueba]"), o app mostra o selo "Resposta de teste", e o banco marca cada uma (`is_mock`). O banco recusa respostas de teste onde `allow_mock_replies` estiver desligado, como em produção. Só contas com e-mail terminado no sufixo de teste recebem respostas de teste. Nada cai no provedor de teste por engano.
- **Validação e limites** (no banco, em `private.ai_settings`): 6 mensagens por minuto e 50 por dia por jogador, 500 caracteres por mensagem, uma mensagem por vez por jogador, orçamento diário e mensal em dólares, custo máximo por mensagem.
- **Tempo limite**: 20 segundos por chamada (`AI_TIMEOUT_MS`), sem nova tentativa escondida (que poderia ser cobrada duas vezes). O jogador pode tentar de novo.
- **Segurança**: dados pessoais (e-mail, telefone, CPF…) e tentativas de mudar as instruções são barrados antes de sair do servidor; com um provedor real, ele também classifica cada mensagem e resposta; respostas impróprias são retidas.
- **Idiomas**: a Rubi responde no idioma do app (português, inglês ou espanhol).
- **Privacidade**: o provedor recebe a mensagem, até as 12 anteriores da mesma conversa e as instruções da Rubi. **Nunca** nome, usuário, e-mail, idade, país ou perfil.
- **Registros sem conteúdo**: os registros da função guardam só o evento e números (por exemplo `{"event":"answered","withheld":false,"input":675,"output":19}`), nunca o texto. A tabela de pedidos ao provedor (`private.ai_requests`) guarda estado, custo e tokens, nunca o texto.

## Verificação de 25 de dezembro (neste computador)

O backend local agora pode servir a função com o **mesmo código** que roda no Supabase (`supabase/functions/_shared/ai`), **só com o provedor de teste**, sem chave e sem enviar nada para fora do computador. Só a "cola" do Supabase (o arquivo `index.ts`, que roda em Deno) é substituída por uma equivalente em Node.

Percurso no navegador com contas sintéticas: **16 de 16 verificações aprovadas**.

- O aviso de consentimento aparece antes de qualquer envio e diz que é o provedor de teste.
- Respostas marcadas como "Resposta de teste" em **inglês, português e espanhol**.
- Dados pessoais e tentativa de mudar as instruções: **não enviados**, com o motivo.
- Sem resposta a tempo (3 s no teste), provedor fora do ar: o jogador é avisado e pode tentar de novo.
- Resposta imprópria: retida.
- Limite do dia: a mensagem é recusada e o jogador é avisado.
- **Nenhum texto de mensagem** nos registros da função nem em `private.ai_requests`.
- Telas de 390 e 1280 px.

Mais os testes automáticos de sempre (`tests/aiCompanion.test.ts`, `tests/aiHandler.test.ts`, `tests/aiProviders.test.ts`), que passam.

**No projeto de TESTE** (14 e 15 de dezembro, Milestone 2): a função publicada respondeu com o provedor de teste a contas inventadas, com o aviso de consentimento, as respostas marcadas e os dados pessoais barrados (detalhes em `docs/milestone-2/step-5/test-project-validation.md`). Desde 25 de dezembro ela está desligada lá.

**Não foi verificado**: num celular, com um provedor real, ou com a versão 1.0-test.10 do app com a Rubi ligada (os testes da test.10 no projeto de TESTE, em 25 de dezembro, foram feitos com ela desligada).

## O que você precisa decidir ou fazer

1. **Qual provedor e qual modelo** contratar, e os limites (por jogador, por dia, por mês). Atenção: a Anthropic proíbe conteúdo sexual, e a Rubi foi feita para conversas leves.
2. **Criar a conta no provedor**, gerar uma chave só para este projeto e **definir um limite de gasto mensal no próprio provedor**. Isso tem custo e só você pode fazer.
3. **Aprovar com o advogado** o texto do consentimento e o aviso de privacidade, que citam o provedor.
4. **Autorizar** cada passo abaixo.

## Passos

Os comandos usam `<projeto-de-teste>` no lugar do identificador. **Nunca** coloque a chave num arquivo ou num comando que fique guardado.

**Situação no projeto de TESTE em 25 de dezembro:** os passos 1 e 2 **já foram feitos lá** em 14 e 15 de dezembro (Milestone 2), e o banco continua com o provedor de teste (`provider = 'mock'`, respostas de teste permitidas). Só o interruptor `ai_companion` foi desligado, em 25 de dezembro. Os ajustes da função no Supabase (segredos) não foram lidos nem mudados nesta etapa. Para **religar no TESTE**, só com a sua aprovação: `update private.feature_switches set enabled = true, updated_at = now() where name = 'ai_companion';`, e conferir que ela responde com "Resposta de teste".

Para um **projeto novo**, ou para refazer, os passos são estes:

1. **Publicar a função sem provedor** (responde "indisponível" e não chama nada):

   ```powershell
   npx supabase@3 secrets set --remote=<projeto-de-teste> AI_PROVIDER=none AI_ALLOWED_ORIGINS=https://localhost,capacitor://localhost
   npx supabase@3 functions deploy ai-companion --remote=<projeto-de-teste> --no-verify-jwt --use-api
   ```

2. **Testar com o provedor de teste** (só contas de teste):

   ```powershell
   npx supabase@3 secrets set --remote=<projeto-de-teste> AI_PROVIDER=mock AI_MODERATION=rules_only AI_MOCK_ACCOUNT_SUFFIX=@<domínio das contas de teste>
   ```

   ```sql
   -- No editor SQL do projeto de TESTE.
   update private.ai_settings set provider = 'mock', allow_mock_replies = true;
   update private.feature_switches set enabled = true, updated_at = now() where name = 'ai_companion';
   ```

3. **Com um provedor real** (não executado; depois dos itens 1 a 3 de "O que você precisa decidir ou fazer"): a chave como segredo `ANTHROPIC_API_KEY`, colada diretamente na página de segredos das Edge Functions no painel do Supabase (assim ela não fica em nenhum arquivo nem no histórico de comandos), `AI_PROVIDER=anthropic`, `AI_MODERATION=classifier`, e no banco `provider = 'anthropic'`, `allow_mock_replies = false` e o interruptor `ai_provider` ligado. Conferir os custos em `private.ai_requests` com o painel do provedor.

4. **Para desligar na hora**: `update private.feature_switches set enabled = false, updated_at = now() where name in ('ai_companion', 'ai_provider');`

**Produção**: só depois de tudo isso aprovado e verificado no TESTE, e da verificação de idade estar funcionando (a Rubi é só para adultos verificados). Nada foi feito em produção.

## Onde está o detalhe (em inglês)

- `docs/milestone-2/step-5/ai-provider-integration.md`: provedores comparados, ajustes, publicação, como ligar.
- `docs/milestone-2/step-5/ai-safety-and-privacy.md`: segurança e privacidade.
- `docs/milestone-2/step-5/ai-consent.md`: o consentimento (rascunho).
- `docs/milestone-2/step-5/ai-cost-estimates.md`: estimativas de custo.
- `supabase/functions/.env.example`: os nomes dos ajustes, sem valores.
