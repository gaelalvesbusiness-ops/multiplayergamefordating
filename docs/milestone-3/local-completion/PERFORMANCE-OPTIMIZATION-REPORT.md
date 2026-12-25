# Foto no Verdade ou Desafio: por que demorava e o que mudou

25 de dezembro de 2026.

## Situação

| Parte                             | Situação                                                                   |
| --------------------------------- | -------------------------------------------------------------------------- |
| Causa                             | **Encontrada**                                                             |
| Correção no app                   | **Feita e verificada neste computador**                                    |
| Medição antes e depois            | **Feita neste computador**, com atraso simulado                            |
| No projeto de TESTE e num celular | **Não medido ainda.** A correção vai no APK 1.0-test.10; o test.9 não tem  |
| Segurança das fotos               | **Sem mudança**: as mesmas funções do servidor, com as mesmas verificações |

## O problema relatado

No Verdade ou Desafio, o aviso de uma foto nova levava **cerca de 10 segundos** para aparecer na tela do outro jogador. Nas Cartas da Sedução, menos de 1 segundo.

## A diferença entre os dois jogos

|                   | Cartas da Sedução                                  | Verdade ou Desafio (antes)                                                                                                |
| ----------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Como a foto chega | Junto com o estado do jogo, **numa única leitura** | Em **duas leituras, uma depois da outra**: primeiro os jogos; só quando essa terminava, as fotos e a autorização de fotos |
| Aviso ao vivo     | Imediato                                           | Imediato (cerca de 0,2 s): não era a causa                                                                                |

Quando o servidor responde rápido, a diferença é pequena. Quando ele demora, **a espera dobra**: cada leitura espera a anterior. No momento do teste, o projeto de TESTE estava lento, com algumas leituras levando segundos. Com duas leituras em fila, o aviso chegava a cerca de 10 segundos.

## O que foi verificado

| Possível causa                   | Conclusão                                                                    |
| -------------------------------- | ---------------------------------------------------------------------------- |
| Leituras em duas etapas, em fila | **A causa.** Corrigida                                                       |
| Pedidos repetidos                | Não. A correção mantém o mesmo número de pedidos                             |
| Aviso ao vivo (tempo real)       | Funciona: chega em cerca de 0,2 s                                            |
| Consulta automática periódica    | É só uma reserva, para o que o aviso ao vivo perder. Não é o que traz a foto |
| Busca da imagem                  | Só acontece quando o jogador abre a foto. O aviso não depende dela           |
| Consultas no banco               | Sem mudança: as mesmas funções                                               |
| Lentidão da rede ou do servidor  | Não depende do app; a correção faz a espera contar uma vez só, não duas      |

## O que mudou

As fotos do jogo e a autorização de fotos agora são lidas **ao mesmo tempo** que a lista de jogos, e não depois dela. Só a resposta mais nova é mostrada.

- **Igual a antes:**
  - o número de pedidos;
  - as funções do servidor e as verificações de acesso;
  - a foto vista uma única vez;
  - a autorização e a retirada dela;
  - a denúncia;
  - a expiração;
  - quem pode enviar.
- **Arquivos:** 4 arquivos do app (registro `7b230ac`).

## Medição (neste computador)

O mesmo roteiro, no mesmo servidor local, com a versão antiga e a nova do app. Dois jogadores fictícios e 6 fotos em cada rodada. Foi medido o tempo do envio até o aviso aparecer na tela de quem recebe.

| Situação                                    | Antes (mediana) | Depois (mediana) | Ganho |
| ------------------------------------------- | --------------- | ---------------- | ----- |
| Servidor rápido (sem atraso)                | 222 ms          | **99 ms**        | −55%  |
| Servidor lento (1 s a mais em cada leitura) | 2.328 ms        | **1.305 ms**     | −44%  |

Com o servidor lento, o tempo caiu de **duas esperas** (cerca de 2,3 s) para **uma** (cerca de 1,3 s). Pela mesma conta, uma demora como a do teste de 24 de dezembro deve cair mais ou menos à metade. **Isso é uma estimativa:** não foi medido no projeto de TESTE nem num celular.

Depois da mudança, o percurso completo de fotos e câmera, feito neste computador com a câmera simulada do Chrome, passou: **40 de 40 verificações**, inclusive visualização única, denúncia, retirada da autorização e bloqueio.

As provas estão em `EVIDENCE/benchmarks/photo-notice/`: as quatro rodadas, o roteiro e o percurso completo.

## O que falta

1. **Testar no celular** com o APK **1.0-test.10**, que tem a correção. O test.9 não tem.
2. Se o projeto de TESTE continuar lento, as Cartas da Sedução continuam mais rápidas: elas fazem uma leitura só, e o Verdade ou Desafio agora faz duas ao mesmo tempo. Igualar de vez exigiria mudar o servidor (uma migração nova). Isso não foi feito.
