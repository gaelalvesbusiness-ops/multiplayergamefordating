# Catálogo Kama Sutra: revisão de conteúdo

25 de dezembro de 2026. **Tudo o que é novo neste documento é RASCUNHO e aguarda a sua revisão. Nada aqui foi aprovado por você.** Nada foi enviado a ninguém nem publicado.

## Em resumo

- O catálogo de atividades do Modo Casal agora pode ser **navegado**: lista com filtros (coleção, tema, intensidade, dificuldade e o que o casal já fez), uma página por atividade com passos, tempo estimado, o que é preciso, de onde vem e anterior/próxima.
- As 48 atividades que já existiam ganharam **tempo estimado** e **o que é preciso**. São **propostas** para você revisar, como as dificuldades propostas em 24 de dezembro.
- Foi escrita uma **coleção nova em rascunho, "Kama Sutra", com 12 atividades**, inspirada nas partes não sexuais do Kama Sutra (as 64 artes, a corte, os abraços com nomes de plantas, as brigas e as pazes). **Nenhuma posição sexual e nada explícito.** Duas por tema, intensidades 1 e 2.
- Foram desenhadas **12 ilustrações em rascunho**, originais, em vinho, rubi e dourado, com motivos simbólicos (luas, ramos, um pente, uma guirlanda, duas taças). **Nenhum corpo é desenhado.** Cada uma traz escrito "RASCUNHO · AGUARDA APROVAÇÃO DO CLIENTE". **Não são as ilustrações realistas que você pediu:** mostram o formato e o estilo até você aprovar imagens ou contratar um ilustrador.

## Onde o rascunho aparece, e onde não aparece

| Versão                                    | Coleção e ilustrações em rascunho |
| ----------------------------------------- | --------------------------------- |
| App de TESTE (test.10, servidor de TESTE) | Aparece, marcada como rascunho    |
| Site publicado e apps das lojas           | **Ausente dos arquivos**          |
| Sessões de desafios (sorteio)             | **Nunca sorteada**                |

No app de TESTE, cada atividade da coleção mostra o selo "Rascunho" e o aviso "Rascunho: atividade nova, ainda não revisada nem aprovada. Só aparece nas versões de teste e não é sorteada nas sessões.". Cada ilustração mostra "Ilustração em rascunho, ainda não aprovada".

## O que precisamos que você decida

Para cada uma das 12 atividades em rascunho (lista completa abaixo):

1. **Manter**, **mudar** (diga o quê) ou **retirar**.
2. Tema, intensidade, dificuldade e tempo: estão certos?

Para as ilustrações:

3. O estilo (simbólico, vinho e dourado, sem corpos) serve como está, ou você prefere ilustrações realistas encomendadas a um ilustrador? (Ilustrações realistas precisam de um ilustrador ou de uma ferramenta de imagem com licença comercial; não foram feitas.)
4. Se o estilo serve: aprovar cada uma das 12, ou pedir mudanças. Depois da aprovação, o selo "rascunho" sai da imagem.

Para as 48 atividades existentes:

5. Os **tempos** e o **que é preciso** propostos (tabela abaixo), e as **dificuldades** propostas em 24 de dezembro.

E as perguntas que continuam em aberto desde 24 de dezembro:

6. O catálogo "Kama Sutra" é **(a)** atividades de intimidade ilustradas e não explícitas no app principal, ou **(b)** posições sexuais? Só (a) é aceito nas lojas (Google Play não permite conteúdo sexual; a Apple não publica apps com conteúdo explícito). (b) pertence à experiência web separada, que você deixou para avaliar à parte e que não foi feita. **Nada foi adiado sem a sua concordância.**
7. A intensidade 3 (o pacote "Íntimo", desligado e fora dos apps das lojas) poderá um dia entrar nos apps? Depende da opinião do advogado e das regras de cada loja.

## Depois da sua aprovação

- Uma nova migração liga a coleção no banco (hoje ela entra desligada).
- O selo de rascunho sai do app, e as ilustrações aprovadas passam para a pasta das imagens aprovadas.
- Só então a coleção pode entrar no site e nos apps das lojas.

## Arquivos

- As 12 ilustrações em rascunho: pasta `KAMA-SUTRA-ILLUSTRATIONS` (PNG para ver, SVG editável), e no código em `src/assets/couple-activities-drafts/kama_sutra/`.
- O inventário completo em formato de dados: `KAMA-SUTRA-CONTENT/activity-inventory.json`.
- Só conteúdo: nenhum dado de jogador, nenhuma resposta, nenhuma conta.

## Inventário: as 60 atividades

Intensidade: 1 Suave, 2 Próximo, 3 Íntimo. Dificuldade: 1 Fácil, 2 Médio, 3 Desafiador. "Min." é o tempo estimado, em minutos. Tempos, necessidades e dificuldades são **propostas**.

### Essenciais (`essentials`): 36 atividades, aberto

| #   | Id                     | Foco      | Intensidade | Dificuldade  | Min. | Precisa de                                                | Título                     |
| --- | ---------------------- | --------- | ----------- | ------------ | ---- | --------------------------------------------------------- | -------------------------- |
| 1   | `three_good_things`    | Conexão   | 1 Suave     | 1 Fácil      | 10   | —                                                         | Três coisas boas           |
| 2   | `eye_contact_minute`   | Conexão   | 1 Suave     | 2 Médio      | 3    | —                                                         | Um minuto de olhar         |
| 3   | `first_impressions`    | Conexão   | 1 Suave     | 1 Fácil      | 10   | —                                                         | Primeira impressão         |
| 4   | `breathing_together`   | Conexão   | 2 Próximo   | 2 Médio      | 5    | —                                                         | Respirar juntos            |
| 5   | `soundtrack_for_two`   | Conexão   | 2 Próximo   | 2 Médio      | 15   | Uma música para tocar                                     | Trilha a dois              |
| 6   | `map_of_us`            | Conexão   | 2 Próximo   | 2 Médio      | 15   | Papel e caneta                                            | O mapa de vocês            |
| 7   | `long_hug`             | Carinho   | 1 Suave     | 1 Fácil      | 2    | —                                                         | Abraço demorado            |
| 8   | `compliment_exchange`  | Carinho   | 1 Suave     | 1 Fácil      | 5    | —                                                         | Troca de elogios           |
| 9   | `hand_lines`           | Carinho   | 1 Suave     | 1 Fácil      | 5    | —                                                         | As linhas da mão           |
| 10  | `forehead_to_forehead` | Carinho   | 2 Próximo   | 1 Fácil      | 2    | —                                                         | Testa com testa            |
| 11  | `head_in_your_lap`     | Carinho   | 2 Próximo   | 1 Fácil      | 10   | Um sofá, almofadas ou uma manta                           | Cafuné                     |
| 12  | `kitchen_slow_dance`   | Carinho   | 2 Próximo   | 1 Fácil      | 5    | Uma música para tocar, Espaço para ficar de pé e se mover | Dança na cozinha           |
| 13  | `best_and_hardest`     | Conversa  | 1 Suave     | 2 Médio      | 15   | —                                                         | O melhor e o mais difícil  |
| 14  | `mirror_listening`     | Conversa  | 1 Suave     | 2 Médio      | 10   | —                                                         | Escuta espelho             |
| 15  | `one_wish_this_week`   | Conversa  | 1 Suave     | 1 Fácil      | 5    | Combinar algo para os próximos dias                       | Um pedido da semana        |
| 16  | `feeling_loved`        | Conversa  | 2 Próximo   | 2 Médio      | 15   | —                                                         | Como você se sente amado   |
| 17  | `note_read_aloud`      | Conversa  | 2 Próximo   | 3 Desafiador | 15   | Papel e caneta                                            | Bilhete em voz alta        |
| 18  | `zero_to_ten`          | Conversa  | 2 Próximo   | 3 Desafiador | 10   | —                                                         | De zero a dez              |
| 19  | `guided_walk`          | Confiança | 1 Suave     | 2 Médio      | 10   | Espaço para ficar de pé e se mover                        | Passeio guiado             |
| 20  | `few_people_know`      | Confiança | 1 Suave     | 2 Médio      | 10   | —                                                         | Pouca gente sabe           |
| 21  | `small_promise`        | Confiança | 1 Suave     | 2 Médio      | 5    | Combinar algo para os próximos dias                       | Uma pequena promessa       |
| 22  | `lean_back`            | Confiança | 2 Próximo   | 3 Desafiador | 5    | Espaço para ficar de pé e se mover                        | Pode se apoiar             |
| 23  | `share_a_worry`        | Confiança | 2 Próximo   | 3 Desafiador | 15   | Um lugar reservado, só os dois                            | Uma preocupação            |
| 24  | `felt_safe`            | Confiança | 2 Próximo   | 2 Médio      | 10   | —                                                         | Quando me senti seguro     |
| 25  | `cosy_corner`          | Conforto  | 1 Suave     | 2 Médio      | 15   | Um sofá, almofadas ou uma manta                           | Cantinho aconchegante      |
| 26  | `drink_just_right`     | Conforto  | 1 Suave     | 1 Fácil      | 10   | Algo para beber                                           | Do jeitinho que gosta      |
| 27  | `comfort_signal`       | Conforto  | 1 Suave     | 1 Fácil      | 5    | —                                                         | O sinal de vocês           |
| 28  | `hand_massage`         | Conforto  | 2 Próximo   | 1 Fácil      | 10   | Um creme, se quiserem                                     | Massagem nas mãos          |
| 29  | `feet_in_your_lap`     | Conforto  | 2 Próximo   | 1 Fácil      | 10   | Um sofá, almofadas ou uma manta, Um creme, se quiserem    | Pés no colo                |
| 30  | `quiet_together`       | Conforto  | 2 Próximo   | 1 Fácil      | 3    | Um sofá, almofadas ou uma manta                           | Silêncio a dois            |
| 31  | `first_date_again`     | Romance   | 1 Suave     | 3 Desafiador | 20   | Combinar algo para os próximos dias                       | Primeiro encontro, de novo |
| 32  | `toast_to_us`          | Romance   | 1 Suave     | 1 Fácil      | 3    | Algo para beber                                           | Um brinde a nós            |
| 33  | `photo_with_a_story`   | Romance   | 1 Suave     | 1 Fácil      | 10   | Uma foto dos dois                                         | Foto com história          |
| 34  | `by_candlelight`       | Romance   | 2 Próximo   | 2 Médio      | 15   | Uma vela ou luz suave                                     | À luz de velas             |
| 35  | `hidden_love_note`     | Romance   | 2 Próximo   | 2 Médio      | 10   | Papel e caneta, Combinar algo para os próximos dias       | Bilhete escondido          |
| 36  | `kiss_on_the_hand`     | Romance   | 2 Próximo   | 1 Fácil      | 2    | —                                                         | Beijo na mão               |

### Íntimo (`intimate`): 12 atividades, restrito (desligado, fora dos apps das lojas)

| #   | Id                      | Foco      | Intensidade | Dificuldade  | Min. | Precisa de                                                                                | Título              |
| --- | ----------------------- | --------- | ----------- | ------------ | ---- | ----------------------------------------------------------------------------------------- | ------------------- |
| 1   | `just_the_two_of_us`    | Conexão   | 3 Íntimo    | 2 Médio      | 15   | Um lugar reservado, só os dois, Um sofá, almofadas ou uma manta                           | Só nós dois         |
| 2   | `breath_close`          | Conexão   | 3 Íntimo    | 1 Fácil      | 3    | Um lugar reservado, só os dois                                                            | Respiração de perto |
| 3   | `kisses_by_invitation`  | Carinho   | 3 Íntimo    | 2 Médio      | 10   | Um lugar reservado, só os dois                                                            | Beijos a convite    |
| 4   | `written_on_your_back`  | Carinho   | 3 Íntimo    | 1 Fácil      | 5    | Um lugar reservado, só os dois                                                            | Escrito nas costas  |
| 5   | `yes_no_maybe`          | Conversa  | 3 Íntimo    | 3 Desafiador | 15   | Um lugar reservado, só os dois                                                            | Sim, não, talvez    |
| 6   | `desire_in_three_words` | Conversa  | 3 Íntimo    | 2 Médio      | 10   | Um lugar reservado, só os dois                                                            | Em três palavras    |
| 7   | `eyes_closed_guide`     | Confiança | 3 Íntimo    | 3 Desafiador | 10   | Um lugar reservado, só os dois, Um lenço macio                                            | De olhos vendados   |
| 8   | `pause_word`            | Confiança | 3 Íntimo    | 1 Fácil      | 5    | —                                                                                         | A palavra de pausa  |
| 9   | `shoulder_massage`      | Conforto  | 3 Íntimo    | 1 Fácil      | 15   | Um lugar reservado, só os dois, Um creme, se quiserem                                     | Massagem nos ombros |
| 10  | `warm_bath_ritual`      | Conforto  | 3 Íntimo    | 3 Desafiador | 30   | Um lugar reservado, só os dois, Banheira ou chuveiro, e uma toalha, Uma música para tocar | Ritual do banho     |
| 11  | `close_slow_dance`      | Romance   | 3 Íntimo    | 1 Fácil      | 5    | Um lugar reservado, só os dois, Uma música para tocar                                     | Dança colada        |
| 12  | `first_kiss_again`      | Romance   | 3 Íntimo    | 2 Médio      | 10   | Um lugar reservado, só os dois                                                            | O primeiro beijo    |

### Kama Sutra (`kama_sutra`): 12 atividades, aberto; RASCUNHO, aguarda revisão do cliente

| #   | Id                     | Foco      | Intensidade | Dificuldade  | Min. | Precisa de                                                          | Título                   |
| --- | ---------------------- | --------- | ----------- | ------------ | ---- | ------------------------------------------------------------------- | ------------------------ |
| 1   | `two_minute_portrait`  | Conexão   | 1 Suave     | 1 Fácil      | 10   | Papel e caneta                                                      | Retrato em dois minutos  |
| 2   | `milk_and_water`       | Conexão   | 2 Próximo   | 2 Médio      | 10   | Um sofá, almofadas ou uma manta                                     | Leite e água             |
| 3   | `twining_creeper`      | Carinho   | 2 Próximo   | 1 Fácil      | 3    | Espaço para ficar de pé e se mover                                  | Abraço da trepadeira     |
| 4   | `climbing_the_tree`    | Carinho   | 2 Próximo   | 2 Médio      | 3    | Espaço para ficar de pé e se mover                                  | Subir na árvore          |
| 5   | `completing_the_verse` | Conversa  | 1 Suave     | 2 Médio      | 10   | Papel e caneta                                                      | Completar o verso        |
| 6   | `mending_a_quarrel`    | Conversa  | 2 Próximo   | 3 Desafiador | 20   | Um lugar reservado, só os dois                                      | Fazer as pazes           |
| 7   | `scents_eyes_closed`   | Confiança | 1 Suave     | 1 Fácil      | 10   | Aromas da cozinha: café, canela, uma fruta                          | Aromas de olhos fechados |
| 8   | `three_evenings`       | Confiança | 2 Próximo   | 3 Desafiador | 20   | Combinar algo para os próximos dias, Um lugar reservado, só os dois | Confiança sem pressa     |
| 9   | `sesame_and_rice`      | Conforto  | 2 Próximo   | 1 Fácil      | 5    | Um sofá, almofadas ou uma manta                                     | Gergelim e arroz         |
| 10  | `combing_hair`         | Conforto  | 2 Próximo   | 2 Médio      | 10   | Um pente ou uma escova                                              | Pentear com calma        |
| 11  | `moon_and_stars`       | Romance   | 1 Suave     | 1 Fácil      | 15   | Uma janela ou um lugar com vista do céu                             | Lua e estrelas           |
| 12  | `garland_gift`         | Romance   | 1 Suave     | 2 Médio      | 20   | Flores, fitas ou papel colorido                                     | Guirlanda de presente    |

## Texto completo das 12 atividades em rascunho

### Retrato em dois minutos (`kama_sutra.two_minute_portrait`)

- **Foco:** Conexão · **Intensidade:** 1 Suave · **Dificuldade:** 1 Fácil · **Cerca de 10 min**
- **Descrição:** Desenhem o rosto um do outro em dois minutos, sem tirar a caneta do papel. Troquem os retratos e digam o que cada desenho captou de verdade.
- **Como fazer:**
  1. Sentem-se de frente, cada um com papel e caneta.
  2. Marquem dois minutos e desenhem sem tirar a caneta do papel, quase sem olhar para ele.
  3. Troquem os desenhos e digam um detalhe que o outro notou em vocês.
- **Precisa de:** Os dois juntos, no mesmo lugar; Papel e caneta
- **De onde vem:** Inspirado nas 64 artes do Kama Sutra, entre elas o desenho.
- **Ilustração (rascunho):** `src/assets/couple-activities-drafts/kama_sutra/kama_sutra.two_minute_portrait.webp`. Descrição para leitores de tela: Dois perfis em linha dourada, um de frente para o outro, desenhados num traço só.
- **Inglês:** Two-minute portrait. **Espanhol:** Retrato en dos minutos

### Leite e água (`kama_sutra.milk_and_water`)

- **Foco:** Conexão · **Intensidade:** 2 Próximo · **Dificuldade:** 2 Médio · **Cerca de 10 min**
- **Descrição:** Sentem-se bem juntos, num abraço tranquilo, e cada um conta algo que pegou do outro: um jeito, uma palavra, um gosto. Como leite e água, que se misturam.
- **Como fazer:**
  1. Escolham um lugar confortável e sentem-se lado a lado, bem perto.
  2. Abracem-se com calma e respirem juntos por um minuto.
  3. Cada um conta três coisas que pegou do outro desde que se conhecem.
- **Precisa de:** Os dois juntos, no mesmo lugar; Um sofá, almofadas ou uma manta
- **De onde vem:** Inspirado no abraço “leite e água” do capítulo sobre abraços do Kama Sutra, adaptado sem nada explícito.
- **Ilustração (rascunho):** `src/assets/couple-activities-drafts/kama_sutra/kama_sutra.milk_and_water.webp`. Descrição para leitores de tela: Duas correntes, uma marfim e uma rubi, girando juntas dentro de um círculo dourado.
- **Inglês:** Milk and water. **Espanhol:** Leche y agua

### Abraço da trepadeira (`kama_sutra.twining_creeper`)

- **Foco:** Carinho · **Intensidade:** 2 Próximo · **Dificuldade:** 1 Fácil · **Cerca de 3 min**
- **Descrição:** De pé, um envolve o outro como a trepadeira envolve a árvore, com os braços em volta dos ombros, e fica olhando nos olhos do outro. Depois, troquem.
- **Como fazer:**
  1. Fiquem de pé, de frente, bem perto um do outro.
  2. Quem é a trepadeira envolve o outro com os braços e encosta o rosto no peito ou no ombro.
  3. Depois de um minuto, levantem o olhar e fiquem assim, em silêncio. Troquem os papéis.
- **Precisa de:** Os dois juntos, no mesmo lugar; Espaço para ficar de pé e se mover
- **De onde vem:** Inspirado no abraço da trepadeira, um dos abraços de pé do Kama Sutra.
- **Ilustração (rascunho):** `src/assets/couple-activities-drafts/kama_sutra/kama_sutra.twining_creeper.webp`. Descrição para leitores de tela: Uma trepadeira rubi subindo em espiral por um tronco dourado, com folhas.
- **Inglês:** The twining creeper. **Espanhol:** El abrazo de la enredadera

### Subir na árvore (`kama_sutra.climbing_the_tree`)

- **Foco:** Carinho · **Intensidade:** 2 Próximo · **Dificuldade:** 2 Médio · **Cerca de 3 min**
- **Descrição:** De pé, um apoia um pé de leve sobre o pé do outro, fica na ponta do outro pé e se ergue num abraço, como quem sobe numa árvore para alcançar um beijo.
- **Como fazer:**
  1. Fiquem de pé, de frente, num chão firme e sem nada por perto.
  2. Quem sobe apoia um pé de leve sobre o pé do outro e segura nos ombros do outro com cuidado.
  3. Na ponta do pé, aproximem os rostos para um beijo no rosto ou na testa. Troquem, se os dois quiserem.
- **Precisa de:** Os dois juntos, no mesmo lugar; Espaço para ficar de pé e se mover
- **De onde vem:** Inspirado no abraço “subir na árvore” do capítulo sobre abraços do Kama Sutra.
- **Ilustração (rascunho):** `src/assets/couple-activities-drafts/kama_sutra/kama_sutra.climbing_the_tree.webp`. Descrição para leitores de tela: Uma árvore dourada cujos dois galhos se curvam e se encontram num abraço.
- **Inglês:** Climbing the tree. **Espanhol:** Subir al árbol

### Completar o verso (`kama_sutra.completing_the_verse`)

- **Foco:** Conversa · **Intensidade:** 1 Suave · **Dificuldade:** 2 Médio · **Cerca de 10 min**
- **Descrição:** Um começa um verso sobre o outro, uma linha só, e o outro completa com a segunda. Façam quatro versos, alternando quem começa, e leiam o poema no fim.
- **Como fazer:**
  1. Peguem papel e caneta, ou o bloco de notas do celular.
  2. Um escreve a primeira linha; o outro escreve a segunda, sem pensar demais.
  3. Depois de quatro versos, leiam o poema em voz alta, um verso cada.
- **Precisa de:** Os dois juntos, no mesmo lugar; Papel e caneta
- **De onde vem:** Inspirado nas 64 artes do Kama Sutra, entre elas completar versos começados por outra pessoa.
- **Ilustração (rascunho):** `src/assets/couple-activities-drafts/kama_sutra/kama_sutra.completing_the_verse.webp`. Descrição para leitores de tela: Um livro aberto com duas linhas, uma dourada e uma rubi, que se encontram no meio.
- **Inglês:** Finish the verse. **Espanhol:** Completar el verso

### Fazer as pazes (`kama_sutra.mending_a_quarrel`)

- **Foco:** Conversa · **Intensidade:** 2 Próximo · **Dificuldade:** 3 Desafiador · **Cerca de 20 min**
- **Descrição:** Lembrem uma briga pequena, já passada. Cada um diz o que sentiu e uma coisa que faria diferente, sem interromper. Terminem com um abraço, se os dois quiserem.
- **Como fazer:**
  1. Escolham juntos uma briga pequena, já resolvida, nada que ainda doa.
  2. Cada um fala por dois minutos enquanto o outro só escuta.
  3. Digam uma coisa que vão fazer da próxima vez. Se algo pesar, parem e deixem para outro dia.
- **Precisa de:** Os dois juntos, no mesmo lugar; Um lugar reservado, só os dois
- **De onde vem:** Inspirado no que o Kama Sutra diz sobre as brigas dos amantes e a reconciliação.
- **Ilustração (rascunho):** `src/assets/couple-activities-drafts/kama_sutra/kama_sutra.mending_a_quarrel.webp`. Descrição para leitores de tela: Um círculo rubi partido em duas metades, unidas de novo por uma linha de ouro.
- **Inglês:** Making up. **Espanhol:** Hacer las paces

### Aromas de olhos fechados (`kama_sutra.scents_eyes_closed`)

- **Foco:** Confiança · **Intensidade:** 1 Suave · **Dificuldade:** 1 Fácil · **Cerca de 10 min**
- **Descrição:** Um fecha os olhos; o outro oferece três aromas da cozinha, um de cada vez. Adivinhe cada um e conte a lembrança que ele traz. Depois, troquem.
- **Como fazer:**
  1. Quem oferece separa três aromas sem o outro ver: café, canela, uma fruta, uma erva.
  2. Aproxime cada um devagar, sem encostar no rosto, e espere o palpite.
  3. Contem a lembrança que cada aroma trouxe. Troquem os papéis.
- **Precisa de:** Os dois juntos, no mesmo lugar; Aromas da cozinha: café, canela, uma fruta
- **De onde vem:** Inspirado nas 64 artes do Kama Sutra, entre elas o preparo de perfumes.
- **Ilustração (rascunho):** `src/assets/couple-activities-drafts/kama_sutra/kama_sutra.scents_eyes_closed.webp`. Descrição para leitores de tela: Uma xícara de onde sobem três fios de aroma: dourado, rubi e marfim.
- **Inglês:** Scents, eyes closed. **Espanhol:** Aromas con los ojos cerrados

### Confiança sem pressa (`kama_sutra.three_evenings`)

- **Foco:** Confiança · **Intensidade:** 2 Próximo · **Dificuldade:** 3 Desafiador · **Cerca de 20 min**
- **Descrição:** Combinem três noites desta semana. Em cada uma, um pequeno passo de proximidade escolhido pelos dois: conversar, dar as mãos, um abraço longo. Qualquer um pode pausar.
- **Como fazer:**
  1. Escolham juntos as três noites e o passo de cada uma.
  2. Em cada noite, façam só o passo combinado, sem pressa.
  3. No fim de cada noite, digam um ao outro como foi. Mudar ou parar o plano é sempre possível.
- **Precisa de:** Os dois juntos, no mesmo lugar; Combinar algo para os próximos dias; Um lugar reservado, só os dois
- **De onde vem:** Inspirado nos conselhos do Kama Sutra sobre criar confiança aos poucos, sem pressa.
- **Ilustração (rascunho):** `src/assets/couple-activities-drafts/kama_sutra/kama_sutra.three_evenings.webp`. Descrição para leitores de tela: Três luas douradas, cada uma um pouco mais cheia, sobre um horizonte rubi.
- **Inglês:** Trust, unhurried. **Espanhol:** Confianza sin prisa

### Gergelim e arroz (`kama_sutra.sesame_and_rice`)

- **Foco:** Conforto · **Intensidade:** 2 Próximo · **Dificuldade:** 1 Fácil · **Cerca de 5 min**
- **Descrição:** Deitem-se lado a lado no sofá, de roupa e bem confortáveis, braços e pernas entrelaçados como gergelim misturado ao arroz. Fiquem assim cinco minutos, em silêncio.
- **Como fazer:**
  1. Ajeitem almofadas ou uma manta para os dois ficarem confortáveis.
  2. Entrelacem braços e pernas sem apertar: ninguém deve ficar desconfortável.
  3. Fiquem cinco minutos em silêncio. Se alguém quiser se mexer, tudo bem.
- **Precisa de:** Os dois juntos, no mesmo lugar; Um sofá, almofadas ou uma manta
- **De onde vem:** Inspirado no abraço “gergelim e arroz” do capítulo sobre abraços do Kama Sutra, adaptado sem nada explícito.
- **Ilustração (rascunho):** `src/assets/couple-activities-drafts/kama_sutra/kama_sutra.sesame_and_rice.webp`. Descrição para leitores de tela: Grãos de arroz marfim e sementes escuras de gergelim misturados em forma de coração.
- **Inglês:** Sesame and rice. **Espanhol:** Sésamo y arroz

### Pentear com calma (`kama_sutra.combing_hair`)

- **Foco:** Conforto · **Intensidade:** 2 Próximo · **Dificuldade:** 2 Médio · **Cerca de 10 min**
- **Descrição:** Um se senta; o outro penteia ou acaricia o cabelo com calma, perguntando se está bom. Se quiserem, uma trança ou um penteado simples. Depois, troquem.
- **Como fazer:**
  1. Quem recebe se senta confortável; quem penteia fica atrás.
  2. Penteie devagar, das pontas para a raiz, perguntando sobre a força.
  3. Com cabelo curto, vale um carinho na cabeça. Troquem os papéis.
- **Precisa de:** Os dois juntos, no mesmo lugar; Um pente ou uma escova
- **De onde vem:** Inspirado nas 64 artes do Kama Sutra, entre elas cuidar do cabelo e enfeitá-lo.
- **Ilustração (rascunho):** `src/assets/couple-activities-drafts/kama_sutra/kama_sutra.combing_hair.webp`. Descrição para leitores de tela: Mechas de cabelo em linhas douradas e onduladas, com um pente rubi.
- **Inglês:** Slow hair brushing. **Espanhol:** Peinar con calma

### Lua e estrelas (`kama_sutra.moon_and_stars`)

- **Foco:** Romance · **Intensidade:** 1 Suave · **Dificuldade:** 1 Fácil · **Cerca de 15 min**
- **Descrição:** Olhem o céu juntos, de uma janela ou lá fora. Cada um aponta uma estrela, a lua ou uma nuvem e inventa uma pequena história sobre vocês dois a partir dela.
- **Como fazer:**
  1. Escolham um lugar com vista do céu e apaguem as luzes de perto, se puderem.
  2. Cada um escolhe algo no céu e dá um nome para ele.
  3. Contem a história que esse nome lembra: um sonho, uma viagem, um plano a dois.
- **Precisa de:** Os dois juntos, no mesmo lugar; Uma janela ou um lugar com vista do céu
- **De onde vem:** Inspirado no Kama Sutra, que descreve amantes olhando a lua juntos e conversando com carinho.
- **Ilustração (rascunho):** `src/assets/couple-activities-drafts/kama_sutra/kama_sutra.moon_and_stars.webp`. Descrição para leitores de tela: Uma lua crescente dourada e estrelas, vistas por uma janela em arco.
- **Inglês:** Moon and stars. **Espanhol:** Luna y estrellas

### Guirlanda de presente (`kama_sutra.garland_gift`)

- **Foco:** Romance · **Intensidade:** 1 Suave · **Dificuldade:** 2 Médio · **Cerca de 20 min**
- **Descrição:** Cada um faz para o outro um pequeno enfeite com o que tiver em casa: flores, fitas, papel dobrado. Entreguem juntos, cada um com uma frase sobre o que ele quer dizer.
- **Como fazer:**
  1. Combinem quinze minutos, cada um num canto da casa.
  2. Façam o enfeite com o que houver: não precisa ficar perfeito.
  3. Entreguem ao mesmo tempo e digam o que cada detalhe significa.
- **Precisa de:** Os dois juntos, no mesmo lugar; Flores, fitas ou papel colorido
- **De onde vem:** Inspirado nas 64 artes do Kama Sutra, entre elas fazer guirlandas de flores.
- **Ilustração (rascunho):** `src/assets/couple-activities-drafts/kama_sutra/kama_sutra.garland_gift.webp`. Descrição para leitores de tela: Uma guirlanda redonda de flores rubi e folhas douradas.
- **Inglês:** A garland gift. **Espanhol:** Una guirnalda de regalo
