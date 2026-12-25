# Console de moderação: guia

25 de dezembro de 2026. **Situação: implementado e testado só neste computador (não verificado em nenhum servidor remoto).** A migração 51 não foi aplicada a nenhum projeto, e o console não está em nenhuma versão do app, nem no test.10. Nada foi ligado.

## O que é

Uma tela para a equipe de moderação ver e tratar as denúncias feitas pelos jogadores, sem usar o editor SQL. Hoje as denúncias só podem ser vistas pelo editor SQL do Supabase, e isso continua funcionando como antes.

## Por que ainda não está disponível

Escolher quem modera é uma decisão sua. Até lá, o console fica atrás de três travas, todas fechadas:

1. **A tela só existe no servidor de desenvolvimento** (no computador de quem programa), no endereço `/dev/moderation`. O site, os apps das lojas e o app de TESTE não têm a tela. Isso foi conferido nos arquivos de cada versão.
2. **O interruptor `moderation_console` está desligado.**
3. **A lista de moderadores está vazia.** Só o dono do projeto pode incluir alguém, pelo editor SQL.

## O que um moderador pode fazer

- **Ver as denúncias**, das mais novas para as mais antigas, 25 por vez ("Carregar mais"), com filtros por estado, motivo e onde a denúncia foi feita.
- **Abrir uma denúncia**: o que a pessoa escreveu, quem denunciou quem, quantas denúncias há sobre o jogador, as provas guardadas e as suspensões dele. **Abrir fica registrado no histórico.**
- **Mudar o estado**: Aberta → Em análise → Procedente ou Improcedente. Para **fechar** (procedente ou improcedente) é **obrigatório escrever uma nota**, que vira a nota da decisão. Uma denúncia fechada pode ser reaberta para análise.
- **Registrar uma nota** no histórico, sem mudar nada.
- **Suspender** o jogador denunciado por 1 a 365 dias, ou **banir** até ser retirado. Começa na hora e fecha as salas abertas do jogador, como qualquer suspensão. Pede confirmação.
- **Retirar** uma suspensão ou banimento em vigor, com uma nota.
- **Ver o histórico** de cada denúncia: quem abriu, mudou ou anotou, e quando.

Um moderador não pode agir sobre a própria conta nem sobre outro moderador. Um moderador suspenso não consegue usar o console.

## Regras importantes

- **Nada é apagado pelo console.** Não existe botão nem função para apagar denúncias ou provas.
- **O tempo de guarda não muda.** Uma denúncia fechada é apagada pela limpeza automática dois anos depois de fechada, como já era; o histórico dela vai junto.
- **Fechar uma denúncia libera as provas para a limpeza automática.** Enquanto está aberta ou em análise, a foto denunciada e as conversas entre os dois ficam guardadas. Depois de fechada, a limpeza programada pode apagá-las. **Registre a decisão antes de fechar.** Reabrir não traz de volta o que já foi apagado.
- **A foto denunciada não é mostrada no console.** Ele mostra se a imagem ainda está guardada, o tamanho e quando foi enviada e aberta. Mostrar fotos a moderadores é uma decisão separada (abaixo).
- **Respostas e perguntas denunciadas são mostradas**: foram guardadas justamente para a moderação.
- **Nada é gravado em registros do app.** O histórico guarda quem fez o quê, não o conteúdo das provas.

## O que você precisa decidir

1. **Quem vai moderar**, e em qual projeto (primeiro o de TESTE).
2. **Se o console entra em alguma versão** (por exemplo, no app de TESTE ou num site só para a equipe). Hoje ele só existe no servidor de desenvolvimento.
3. **Se os moderadores poderão ver as fotos denunciadas.** Hoje não podem. Se sim, isso precisa de uma função própria, registrada no histórico.
4. **Aplicar a migração 51 no projeto de TESTE**, depois de um backup, como nas migrações anteriores.

## Como incluir um moderador (só depois da sua aprovação)

Comandos para o dono do projeto, no editor SQL do projeto de **TESTE**, depois de aplicada a migração 51. **Não foram executados em lugar nenhum.**

```sql
-- 1. A conta, pelo e-mail (uma conta de teste).
select id from auth.users where lower(email) = lower('<e-mail do moderador>');

-- 2. Incluir.
insert into private.moderators (user_id, added_by, why)
values ('<id do passo 1>', '<seu nome>', '<motivo: por exemplo, teste de moderação>');

-- 3. Ligar o console (só no TESTE).
update private.feature_switches set enabled = true, updated_at = now()
where name = 'moderation_console';

-- Para retirar um moderador (o registro fica):
update private.moderators set removed_at = now() where user_id = '<id>';
-- Para desligar o console:
update private.feature_switches set enabled = false, updated_at = now()
where name = 'moderation_console';
```

## Como foi testado

- **8 testes automáticos do banco**, com denúncias sintéticas (inventadas): quem é recusado, filtros e páginas, mudanças de estado com nota, suspensão e retirada, foto denunciada guardada e não enviada ao console, nada apagado, limpeza de dois anos igual a antes.
- **Um percurso no navegador**, num servidor local (neste computador, sem nenhum projeto remoto), com contas e denúncias sintéticas: **20 de 20 verificações aprovadas**, em português, em telas de 390 e 1280 px.
- **Não foi testado** em celular, no projeto de TESTE nem no projeto de produção.
