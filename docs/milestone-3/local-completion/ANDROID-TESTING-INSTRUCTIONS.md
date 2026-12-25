# Teste no Android: versão 1.0-test.10

25 de dezembro de 2026.

## Situação

| Parte                                                    | Situação                                                                                                                                                                                                                                                                              |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| O arquivo `TEST-multiplayergame-1.0-test.10-release.apk` | **Construído e conferido neste computador**: assinado com a chave do projeto, aponta só para o servidor de testes, não tem senhas nem chaves privilegiadas                                                                                                                            |
| As funções da test.10, no servidor montado no computador | **Testadas neste computador**, com celulares e câmera simulados no navegador                                                                                                                                                                                                          |
| A test.10 no servidor de testes de verdade               | **Verificada em 25 de dezembro**, com a aprovação do responsável, com os arquivos de dentro da test.10 e navegadores do computador (não celulares): 6 roteiros, 215 verificações, todas aprovadas. Sem a mudança do servidor para o "O que fizeram" do catálogo, que não foi aplicada |
| A test.10 num celular de verdade                         | **Não testada.** Não havia celular disponível para o desenvolvedor. O seu teste será o primeiro                                                                                                                                                                                       |
| Instalar a test.10 por cima de uma versão anterior       | **Não testado** num celular                                                                                                                                                                                                                                                           |

Por isso, a test.10 **ainda não está pronta para ser considerada aprovada**: ela precisa do seu teste nos celulares.

## Do que você precisa

- **Dois celulares Android 8 ou mais novos.** Ainda não há versão de teste para iPhone (veja `IOS-SETUP-GUIDE.md`).
- O arquivo `TEST-multiplayergame-1.0-test.10-release.apk`, na pasta da test.10.
- As contas de teste. **Os nomes e senhas não estão neste documento**: são passados separadamente pelo desenvolvedor.
- Internet nos dois celulares. Se puder, faça uma parte do teste com os celulares em redes diferentes (um no Wi-Fi e outro nos dados móveis).

## O que é o app de teste

- O nome no celular é **TEST · Multiplayergame for dating**, com o ícone **verde-azulado**.
- Ele se conecta **só ao servidor de testes**. Nada do que você fizer nele chega ao app real nem aos jogadores reais.
- Ele pede só uma permissão: a **câmera**, na hora de tirar uma foto.
- Fotos e câmera fazem parte dele. O antigo **CAMERA TEST** não é mais necessário.

## Instalar

1. Abra no celular o arquivo `.apk`.
2. O Android avisa que o app não vem da Play Store e pede permissão para instalar. **É normal** em versões de teste. Permita **só para o aplicativo que abriu o arquivo** (por exemplo, o Drive ou o navegador). Depois do teste, dá para tirar essa permissão em **Configurações > Apps > Acesso especial > Instalar apps desconhecidos**.
3. Toque em **Instalar** (ou **Atualizar**, se já tiver uma versão anterior).
4. Se o **Google Play Protect** mostrar um aviso, **não desligue o Play Protect**. Leia o aviso e, se tiver qualquer dúvida, pare e fale com o desenvolvedor.

**Se você já tem uma versão de teste anterior** (test.3 a test.9), instale a test.10 **por cima**, sem desinstalar. As contas ficam no servidor, então continuam as mesmas. Se o Android disser que não consegue instalar, desinstale o app TEST antigo e instale de novo: você só precisa entrar de novo na conta.

Para conferir que o arquivo chegou inteiro, o `SHA256SUMS.txt` da pasta tem o código dele.

## Conferir a versão (importante)

Em cada celular: **Configurações > Apps > TEST · Multiplayergame for dating**, no fim da página. Deve aparecer **1.0-test.10**.

Mande ao desenvolvedor a versão de cada celular e a conta que entra nele. Por exemplo: "Carla: celular 1, 1.0-test.10. Ben: celular 2, 1.0-test.10." **Entrar numa conta não mostra qual versão está instalada**: só essa tela mostra. Sem essa informação, Minha curiosidade não pode ser liberada para ninguém. O passo a passo está em `COMO-VER-A-VERSAO.md`.

## Prazos das contas de teste

| Acesso                                                 | Vale até (horário de Brasília) |
| ------------------------------------------------------ | ------------------------------ |
| Área 18+ e níveis mais altos para Ana, Ben e Carla     | **25 de dezembro, às 18h12**   |
| Fotos, câmera e fotos nas cartas para Ana, Ben e Carla | **27 de dezembro, às 18h11**   |
| Minha curiosidade                                      | Liberada para ninguém          |

Depois do prazo, o acesso **só volta com uma nova renovação**, aprovada pelo responsável. Nada é renovado automaticamente. Se for testar as partes 18+, faça isso primeiro.

## O que testar

Siga o `GUIA-DE-TESTES.md` e marque o `CHECKLIST-DOIS-CELULARES.md`. Antes de testar as fotos, leia o `SEGURANCA-DAS-FOTOS.md`: **use só fotos sem nada pessoal** (um objeto, uma parede, uma planta), nunca o rosto, documentos ou o corpo.

O que é novo na test.10, e merece mais atenção:

1. **A foto no Verdade ou Desafio** (item 12 do guia, seção 16 da lista). Com os dois celulares num jogo com fotos, mande uma foto e **anote quantos segundos** o aviso leva para aparecer no outro celular. No computador, com o servidor de testes lento, o tempo caiu quase pela metade (de cerca de 2,3 para 1,3 segundo). Na test.9, num servidor lento, chegou a levar cerca de 10 segundos. **Num celular, ainda não foi medido.**
2. **O catálogo de atividades** (item 18 do guia). Em **Jogar > Modo Casal**, nos desafios para casais, toque em **Ver o catálogo de atividades**. Teste os filtros, abra atividades e confira as **12 atividades do Kama Sutra marcadas Rascunho**. Elas aparecem só nas versões de teste e **não são sorteadas** nas sessões. A parte **"O que fizeram"** ainda não funciona no servidor de testes: falta uma mudança no servidor, que espera aprovação.

E o que só um celular de verdade mostra:

- A **câmera real** e a **galeria**, e o que acontece ao sair do app com a câmera aberta e voltar.
- Os **avisos ao vivo** entre os dois celulares, inclusive em redes diferentes.
- O **teclado** cobrindo ou não os campos de texto.
- O **botão Voltar** do Android em cada tela.
- O app depois de ficar um tempo **em segundo plano**.

## O que mandar ao desenvolvedor

- A **versão** de cada celular e a conta de cada um.
- O **modelo** de cada celular e a versão do Android.
- A lista `CHECKLIST-DOIS-CELULARES.md` preenchida, com **PASSOU** ou **FALHOU** em cada linha.
- Para cada problema: o que você fez, o que esperava, o que aconteceu, a hora aproximada e, se puder, um print da tela (sem nada pessoal).
- Os **segundos** que a foto levou para aparecer (item 1 acima).

Mande pelo canal combinado do projeto. **Não mande senhas** em mensagens.

## O que ainda não foi feito

- Nenhum teste num celular de verdade.
- O "O que fizeram" do catálogo no servidor de testes de verdade: a mudança do servidor não foi aplicada.
- Nenhuma versão para iPhone.
- Nenhuma versão para a Play Store: a test.10 é só para teste e não pode ser enviada à loja.
