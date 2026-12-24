# Fotos e câmera: instruções de segurança para o teste (versão 1.0-test.9)

As fotos de visualização única e a câmera do app são a parte mais sensível do teste. Leia esta página **antes** de testar fotos, e combine estas regras com a pessoa do outro celular.

## Quem pode testar, e até quando

- As fotos e a câmera estão ligadas **só no servidor de testes**, e **só para três contas de teste**: **Ana_Teste**, **Ben_Test** e **Carla_Prueba**.
- Elas valem **até 27 de dezembro, às 18h11** (horário de Brasília). Depois disso, desligam sozinhas para as três contas. **Não são renovadas automaticamente.**
- **Davi_Basico** e qualquer outra conta **não têm** fotos nem câmera. Para elas, os quadros das fotos não aparecem, e isso não é erro.
- O app que as pessoas baixarem um dia das lojas **não tem** nada disso ligado.

## Antes de mandar qualquer foto

1. **Combine com a pessoa do outro celular** que vocês vão testar fotos, e o que cada um vai fotografar.
2. **Fotografe só objetos**: uma parede, uma xícara, um livro fechado, uma planta.
3. **Nunca fotografe**: pessoas, rostos, corpos, crianças, documentos, cartões, telas com dados pessoais, placas de carro, a fachada ou o endereço de uma casa.
4. **Cada um concorda no próprio celular**, em cada jogo. Ninguém concorda pelo outro. As fotos só entram no jogo quando **os dois** concordaram.

## O que o app faz com cada foto

| Situação                        | O que acontece                                                                            |
| ------------------------------- | ----------------------------------------------------------------------------------------- |
| Foto mandada e ainda não aberta | Fica no servidor de testes. Se ninguém abrir, **some sozinha em 24 horas**.               |
| Foto aberta                     | Abre **uma vez só**. Ao fechar, some da tela e não dá para abrir de novo.                 |
| Depois de aberta                | Há **10 minutos** para denunciar. Depois disso, a imagem é **apagada** em poucos minutos. |
| Foto denunciada                 | Fica guardada, **sem ninguém ver**, até a denúncia ser analisada.                         |
| Quem mandou                     | **Não consegue abrir** a foto depois de mandar.                                           |
| Galeria do celular              | A foto **nunca** vai para a galeria de nenhum dos dois celulares.                         |
| Limite                          | No máximo **20 fotos por dia** por conta, de até 1 MB cada.                               |

**Importante:** o app **não consegue impedir** uma captura de tela, nem uma foto da tela tirada com outro aparelho. Por isso a regra de fotografar só objetos vale sempre.

## A câmera

- O Android pede permissão para a câmera **uma vez**. Você pode negar: o app explica e oferece escolher uma foto do celular em vez disso.
- A câmera **só liga** quando você toca em **Abrir a câmera**. Ao sair do app, ou ao apertar o botão de início, a câmera **desliga** e a luz dela apaga.
- O **Teste da câmera** (em **Perfil**) só mostra a câmera e tira uma foto que fica naquela tela: **nada é enviado nem salvo**.
- Não é preciso mudar nenhuma configuração de segurança do celular para testar.

## Se algo der errado

- **Chegou uma foto que não foi combinada**, ou que parece errada: toque em **Recusar** ou em **Denunciar a foto**. Não tire captura de tela dela. Avise o desenvolvedor pela Workana.
- **Quer parar de receber fotos num jogo:** toque em **Não quero mais fotos**. As fotos saem do jogo na hora, para os dois.
- **Quer parar tudo:** peça ao desenvolvedor pela Workana para desligar as fotos e a câmera. Ele desliga **na hora**, para todas as contas.

## Ao contar um problema

- Mande uma **captura de tela da tela do app**, com o problema, **nunca de uma foto de visualização única**.
- Diga qual conta estava em cada celular, a hora aproximada e o que você fez antes.

## Fotos e denúncias que já existem no servidor de testes

Durante os testes automáticos do desenvolvedor, a conta **Ben_Test** mandou algumas fotos de teste para **Carla_Prueba** (fotos geradas pelo computador, sem nada pessoal), e algumas foram denunciadas pela Carla de propósito, para testar a denúncia. Por isso:

- em **Suas denúncias**, no perfil de Carla_Prueba, aparece **uma denúncia sobre Ben_Test**, com essas fotos;
- isso é do teste do desenvolvedor, **não é** um problema de verdade, e não muda o match nem os jogos dos dois.
