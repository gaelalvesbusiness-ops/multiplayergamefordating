# Entre Nós: questions and insights

Every question (100) and insight (36) of Entre Nós, the quiz for two added in Milestone 3 Step 2, in Brazilian Portuguese, English and Spanish. All of it was written for this app: no question, answer or text comes from another app.

This list was generated from the content files on 22 December 2026, so it matches what the app shows. The files are the source: to change the content, change them first, then this list; see [Changing the content](#changing-the-content).

**Step 6 (23 December 2026).** Checked again: exactly 100 questions, 10 in each of the 10 categories, in all three languages (`quizContent.test.ts`), and the same 100 in the database once the migration has run (the deployment plan's checklist, row 10, on a local copy). Played end to end, with the insights, in journey B of [test-report.md](test-report.md). The wording still waits for the client's review.

## Contents

- [How the content works](#how-the-content-works)
- [Categories](#categories)
- [1. Attraction and first impressions](#1-attraction-and-first-impressions)
- [2. Personal preferences](#2-personal-preferences)
- [3. Relationship expectations](#3-relationship-expectations)
- [4. Romance and affection](#4-romance-and-affection)
- [5. Communication](#5-communication)
- [6. Trust and emotional connection](#6-trust-and-emotional-connection)
- [7. Curiosities and surprises](#7-curiosities-and-surprises)
- [8. Intimacy and personal boundaries](#8-intimacy-and-personal-boundaries)
- [9. Couples and shared experiences](#9-couples-and-shared-experiences)
- [10. Compatibility and the future](#10-compatibility-and-the-future)
- [Insights](#insights)
- [Changing the content](#changing-the-content)

## How the content works

- **Where it lives.** `src/content/quiz`: one file of ten questions for each category in `questions/`, the insights in `insights.ts`, the category names in `categories.ts`. The database keeps only ids, in a catalogue at the end of `supabase/migrations/20261223120000_add_quiz.sql`, so each player reads everything in their own language and the answers compare across languages.
- **Ids never change.** A question is `<category>.<words>`, an option is `<words>` within its question, an insight is `<topic>.<words>`. A saved answer is a question id and an option id, so changing the wording later never changes what someone answered.
- **Options.** Every question has three or four, shown in the order listed here.
- **Audience.** Every question is `general` except 6 in Intimacy and personal boundaries, which are `mature`: about closeness, comfort and consent, never explicit. A mature question only appears in a quiz of that category, which the player who invites picks and the other sees before accepting. "Surprise: a bit of everything" (a mix) never includes the Intimacy category.
- **Insights.** A question may have one, shown under it once it's answered. When a quiz ends, one more insight on the category's topics is shown with the result, chosen from the quiz's id so both players see the same one, and preferably one not already shown after a question. Insights speak about relationships in general terms: no statistics, studies, diagnoses or medical advice.
- **Drawing questions.** Each quiz takes five questions at random by default (ten if the player chooses; the default is a database setting, from 3 to 10). Questions the two have never been given come first, then those given longest ago, so a pair sees all ten of a category before any repeats. A mix spreads its questions over the nine general categories, one from each before a second from any.

## Categories

| #   | Id              | pt-BR                          | en                               | es                               | In the mix |
| --- | --------------- | ------------------------------ | -------------------------------- | -------------------------------- | ---------- |
| 1   | `attraction`    | Atração e primeiras impressões | Attraction and first impressions | Atracción y primeras impresiones | Yes        |
| 2   | `preferences`   | Preferências pessoais          | Personal preferences             | Preferencias personales          | Yes        |
| 3   | `expectations`  | Expectativas no relacionamento | Relationship expectations        | Expectativas en la relación      | Yes        |
| 4   | `romance`       | Romance e carinho              | Romance and affection            | Romance y cariño                 | Yes        |
| 5   | `communication` | Comunicação                    | Communication                    | Comunicación                     | Yes        |
| 6   | `trust`         | Confiança e conexão emocional  | Trust and emotional connection   | Confianza y conexión emocional   | Yes        |
| 7   | `curiosities`   | Curiosidades e surpresas       | Curiosities and surprises        | Curiosidades y sorpresas         | Yes        |
| 8   | `intimacy`      | Intimidade e limites pessoais  | Intimacy and personal boundaries | Intimidad y límites personales   | No         |
| 9   | `shared`        | Vida a dois e experiências     | Couples and shared experiences   | Vida en pareja y experiencias    | Yes        |
| 10  | `future`        | Compatibilidade e futuro       | Compatibility and the future     | Compatibilidad y futuro          | Yes        |
|     | (mix)           | Surpresa: um pouco de tudo     | Surprise: a bit of everything    | Sorpresa: un poco de todo        |            |

## 1. Attraction and first impressions

`attraction` · pt-BR: Atração e primeiras impressões · en: Attraction and first impressions · es: Atracción y primeras impresiones

> O que chama sua atenção, o que conquista e o que fica na memória.
>
> What catches your eye, what wins you over and what stays with you.
>
> Lo que te llama la atención, lo que te conquista y lo que se queda contigo.

Insight topics at the end of a quiz: Differences, Emotional connection.

### 1. `attraction.first_notice`

Audience: general · Insight: [`differences.not_a_problem`](#insights)

|                | pt-BR                                           | en                                                | es                                                          |
| -------------- | ----------------------------------------------- | ------------------------------------------------- | ----------------------------------------------------------- |
| **Question**   | **O que mais chama sua atenção em uma pessoa?** | **What catches your attention most in a person?** | **¿Qué es lo que más te llama la atención de una persona?** |
| `eyes`         | O olhar                                         | The way they look at you                          | La mirada                                                   |
| `smile`        | O sorriso                                       | Their smile                                       | La sonrisa                                                  |
| `personality`  | A personalidade                                 | Their personality                                 | La personalidad                                             |
| `conversation` | O jeito de conversar                            | The way they talk                                 | Su forma de conversar                                       |

### 2. `attraction.ideal_first_date`

Audience: general · No insight

|                      | pt-BR                                         | en                                              | es                                     |
| -------------------- | --------------------------------------------- | ----------------------------------------------- | -------------------------------------- |
| **Question**         | **Como seria o seu primeiro encontro ideal?** | **What would your ideal first date look like?** | **¿Cómo sería tu primera cita ideal?** |
| `coffee`             | Um café sem pressa                            | A relaxed coffee                                | Un café sin prisa                      |
| `walk`               | Uma caminhada ao ar livre                     | A walk outdoors                                 | Una caminata al aire libre             |
| `dinner`             | Um jantar num lugar charmoso                  | Dinner somewhere charming                       | Una cena en un lugar con encanto       |
| `show_or_exhibition` | Um show ou uma exposição                      | A gig or an exhibition                          | Un concierto o una exposición          |

### 3. `attraction.wins_you_over`

Audience: general · Insight: [`communication.listen_to_understand`](#insights)

|               | pt-BR                                                 | en                                            | es                                                        |
| ------------- | ----------------------------------------------------- | --------------------------------------------- | --------------------------------------------------------- |
| **Question**  | **Num primeiro encontro, o que mais conquista você?** | **On a first date, what wins you over most?** | **En una primera cita, ¿qué es lo que más te conquista?** |
| `being_heard` | Sentir que a pessoa me escuta de verdade              | Feeling truly listened to                     | Sentir que me escucha de verdad                           |
| `laughter`    | Muitas risadas na conversa                            | Lots of laughter as we talk                   | Muchas risas en la conversación                           |
| `kindness`    | Gentileza com todos, até com quem atende              | Kindness to everyone, staff included          | Amabilidad con todos, también con quien atiende           |

### 4. `attraction.what_stays_in_memory`

Audience: general · No insight

|                  | pt-BR                                                                | en                                                          | es                                                                        |
| ---------------- | -------------------------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------- |
| **Question**     | **Depois de um bom encontro, o que fica mais tempo na sua memória?** | **After a good date, what stays on your mind the longest?** | **Después de una buena cita, ¿qué se te queda más tiempo en la memoria?** |
| `something_said` | Algo que a pessoa disse                                              | Something they said                                         | Algo que dijo                                                             |
| `laugh`          | O jeito de rir                                                       | The way they laughed                                        | Su forma de reír                                                          |
| `scent`          | O perfume                                                            | Their scent                                                 | Su perfume                                                                |
| `place_and_mood` | O lugar e o clima do encontro                                        | The place and the mood                                      | El lugar y el ambiente                                                    |

### 5. `attraction.dating_profile`

Audience: general · No insight

|                 | pt-BR                                                            | en                                                        | es                                                                |
| --------------- | ---------------------------------------------------------------- | --------------------------------------------------------- | ----------------------------------------------------------------- |
| **Question**    | **Num app de encontros, o que faz você querer conhecer alguém?** | **On a dating app, what makes you want to meet someone?** | **En una app de citas, ¿qué hace que quieras conocer a alguien?** |
| `photos`        | As fotos                                                         | The photos                                                | Las fotos                                                         |
| `profile_text`  | O que a pessoa escreveu no perfil                                | What they wrote on their profile                          | Lo que escribió en su perfil                                      |
| `first_message` | A primeira mensagem                                              | The first message                                         | El primer mensaje                                                 |

### 6. `attraction.first_move`

Audience: general · Insight: [`expectations.pace`](#insights)

|                 | pt-BR                                  | en                                      | es                              |
| --------------- | -------------------------------------- | --------------------------------------- | ------------------------------- |
| **Question**    | **Você costuma dar o primeiro passo?** | **Do you tend to make the first move?** | **¿Sueles dar el primer paso?** |
| `usually_me`    | Quase sempre sou eu                    | Usually it’s me                         | Casi siempre soy yo             |
| `depends`       | Depende do momento                     | It depends on the moment                | Depende del momento             |
| `wait_for_sign` | Prefiro esperar um sinal               | I’d rather wait for a sign              | Prefiero esperar una señal      |

### 7. `attraction.detail_noticed`

Audience: general · No insight

|              | pt-BR                                                   | en                                                           | es                                                       |
| ------------ | ------------------------------------------------------- | ------------------------------------------------------------ | -------------------------------------------------------- |
| **Question** | **Além do rosto, em que detalhe você repara primeiro?** | **Beyond someone’s face, which detail do you notice first?** | **Además de la cara, ¿en qué detalle te fijas primero?** |
| `style`      | O jeito de se vestir                                    | The way they dress                                           | Su forma de vestir                                       |
| `hair`       | O cabelo                                                | Their hair                                                   | El cabello                                               |
| `hands`      | As mãos                                                 | Their hands                                                  | Las manos                                                |
| `posture`    | A postura e o jeito de andar                            | Their posture and the way they walk                          | La postura y la forma de caminar                         |

### 8. `attraction.chemistry`

Audience: general · Insight: [`emotional_connection.curiosity`](#insights)

|                     | pt-BR                                        | en                                         | es                                          |
| ------------------- | -------------------------------------------- | ------------------------------------------ | ------------------------------------------- |
| **Question**        | **Para você, a química entre duas pessoas…** | **For you, chemistry between two people…** | **Para ti, la química entre dos personas…** |
| `instant`           | Acontece logo de cara                        | Happens right away                         | Surge desde el primer momento               |
| `grows`             | Cresce com o tempo                           | Grows over time                            | Crece con el tiempo                         |
| `good_conversation` | Nasce de boas conversas                      | Comes from good conversations              | Nace de buenas conversaciones               |

### 9. `attraction.first_date_butterflies`

Audience: general · Insight: [`emotional_connection.vulnerability`](#insights)

|                 | pt-BR                                                                    | en                                                       | es                                                          |
| --------------- | ------------------------------------------------------------------------ | -------------------------------------------------------- | ----------------------------------------------------------- |
| **Question**    | **Quando bate o frio na barriga num primeiro encontro, o que você faz?** | **When first-date butterflies kick in, what do you do?** | **Cuando sientes nervios en una primera cita, ¿qué haces?** |
| `talk_more`     | Falo mais do que o normal                                                | I talk more than usual                                   | Hablo más de lo normal                                      |
| `go_quiet`      | Fico mais na minha                                                       | I go a bit quiet                                         | Hablo menos y observo                                       |
| `joke`          | Faço piada para relaxar                                                  | I crack jokes to relax                                   | Hago bromas para relajarme                                  |
| `ask_questions` | Faço muitas perguntas                                                    | I ask lots of questions                                  | Hago muchas preguntas                                       |

### 10. `attraction.lose_interest`

Audience: general · No insight

|                | pt-BR                                                          | en                                                | es                                                        |
| -------------- | -------------------------------------------------------------- | ------------------------------------------------- | --------------------------------------------------------- |
| **Question**   | **Num encontro, o que faz você perder o interesse rapidinho?** | **On a date, what makes you lose interest fast?** | **En una cita, ¿qué hace que pierdas el interés rápido?** |
| `phone`        | Ficar no celular o tempo todo                                  | Being on the phone the whole time                 | Que esté con el celular todo el tiempo                    |
| `rudeness`     | Falta de educação com os outros                                | Rudeness to other people                          | Que trate mal a los demás                                 |
| `self_centred` | Só falar da própria vida                                       | Only talking about themselves                     | Que solo hable de su vida                                 |

## 2. Personal preferences

`preferences` · pt-BR: Preferências pessoais · en: Personal preferences · es: Preferencias personales

> Gostos, manias e jeitos de aproveitar a vida.
>
> Tastes, habits and ways of enjoying life.
>
> Gustos, manías y formas de disfrutar la vida.

Insight topics at the end of a quiz: Differences, Respect.

### 11. `preferences.best_time_of_day`

Audience: general · Insight: [`differences.complement`](#insights)

|              | pt-BR                                          | en                                                | es                                              |
| ------------ | ---------------------------------------------- | ------------------------------------------------- | ----------------------------------------------- |
| **Question** | **Em que parte do dia você tem mais energia?** | **What time of day do you have the most energy?** | **¿En qué momento del día tienes más energía?** |
| `morning`    | De manhã, bem cedinho                          | In the morning, bright and early                  | Por la mañana, bien temprano                    |
| `afternoon`  | À tarde, sem dúvida                            | In the afternoon, no question                     | Por la tarde, sin duda                          |
| `night`      | À noite, quando eu ganho vida                  | At night, when I come alive                       | De noche, cuando cobro vida                     |

### 12. `preferences.tidiness`

Audience: general · Insight: [`differences.not_a_problem`](#insights)

|                    | pt-BR                                               | en                                                   | es                                             |
| ------------------ | --------------------------------------------------- | ---------------------------------------------------- | ---------------------------------------------- |
| **Question**       | **Como você lida com a arrumação das suas coisas?** | **How do you get on with keeping your things tidy?** | **¿Cómo te llevas con el orden de tus cosas?** |
| `always_tidy`      | Tudo no lugar, sempre                               | Everything in its place, always                      | Todo en su lugar, siempre                      |
| `organised_chaos`  | Uma bagunça organizada                              | Organised chaos                                      | Un desorden organizado                         |
| `tidy_when_needed` | Arrumo quando precisa                               | I tidy up when it’s needed                           | Ordeno cuando hace falta                       |

### 13. `preferences.dinner_tonight`

Audience: general · No insight

|                 | pt-BR                                                  | en                                                        | es                                                 |
| --------------- | ------------------------------------------------------ | --------------------------------------------------------- | -------------------------------------------------- |
| **Question**    | **Se pudesse escolher o jantar de hoje, o que seria?** | **If you could pick tonight’s dinner, what would it be?** | **Si pudieras elegir la cena de hoy, ¿qué sería?** |
| `pizza`         | Pizza                                                  | Pizza                                                     | Pizza                                              |
| `japanese_food` | Comida japonesa                                        | Japanese food                                             | Comida japonesa                                    |
| `home_cooking`  | Comida caseira                                         | A home-cooked meal                                        | Comida casera                                      |
| `street_food`   | Comida de rua caprichada                               | Really good street food                                   | Buena comida callejera                             |

### 14. `preferences.music_for_the_day`

Audience: general · No insight

|              | pt-BR                                              | en                                                     | es                                                 |
| ------------ | -------------------------------------------------- | ------------------------------------------------------ | -------------------------------------------------- |
| **Question** | **Que tipo de música não pode faltar no seu dia?** | **What kind of music can’t be missing from your day?** | **¿Qué tipo de música no puede faltar en tu día?** |
| `pop`        | Pop e os hits do momento                           | Pop and the latest hits                                | Pop y los éxitos del momento                       |
| `rock`       | Rock, de qualquer época                            | Rock from any era                                      | Rock de cualquier época                            |
| `dance`      | Algo para dançar                                   | Something to dance to                                  | Algo para bailar                                   |
| `mellow`     | Algo calmo, como lo-fi ou jazz                     | Something mellow, like lo-fi or jazz                   | Algo tranquilo, como lo-fi o jazz                  |

### 15. `preferences.winding_down`

Audience: general · Insight: [`differences.compromise`](#insights)

|                    | pt-BR                                                 | en                                                          | es                                               |
| ------------------ | ----------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------ |
| **Question**       | **Para relaxar antes de dormir, o que você escolhe?** | **To unwind before going to sleep, what do you reach for?** | **Para relajarte antes de dormir, ¿qué eliges?** |
| `book`             | Um livro                                              | A book                                                      | Un libro                                         |
| `series`           | Uma série ou um vídeo                                 | A series or a video                                         | Una serie o un video                             |
| `music_or_podcast` | Música ou podcast                                     | Music or a podcast                                          | Música o un pódcast                              |
| `chat`             | Uma boa conversa                                      | A good chat                                                 | Una buena conversación                           |

### 16. `preferences.recharge`

Audience: general · Insight: [`respect.individual_space`](#insights)

|              | pt-BR                                                             | en                                          | es                                                         |
| ------------ | ----------------------------------------------------------------- | ------------------------------------------- | ---------------------------------------------------------- |
| **Question** | **Depois de uma semana puxada, como você recarrega as energias?** | **After a hard week, how do you recharge?** | **Después de una semana pesada, ¿cómo recargas energías?** |
| `time_alone` | Com um tempo só para mim                                          | With some time to myself                    | Con un rato para mí                                        |
| `loved_ones` | Saindo com gente querida                                          | Going out with people I love                | Saliendo con gente querida                                 |
| `exercise`   | Fazendo exercício                                                 | Getting some exercise                       | Haciendo ejercicio                                         |
| `series`     | Maratonando uma série                                             | Bingeing a series                           | Maratoneando una serie                                     |

### 17. `preferences.favourite_weather`

Audience: general · No insight

|                | pt-BR                                 | en                                   | es                             |
| -------------- | ------------------------------------- | ------------------------------------ | ------------------------------ |
| **Question**   | **Qual clima combina mais com você?** | **Which weather suits you best?**    | **¿Qué clima va más contigo?** |
| `sun_and_heat` | Sol e calor                           | Sunshine and heat                    | Sol y calor                    |
| `cool_weather` | Um friozinho e um bom casaco          | A chill in the air and a cosy jumper | Fresquito y un buen abrigo     |
| `rainy_day`    | Chuva lá fora e eu aqui dentro        | Rain outside while I’m indoors       | Lluvia afuera y yo en casa     |

### 18. `preferences.night_in_watch`

Audience: general · No insight

|                 | pt-BR                                                | en                                              | es                                            |
| --------------- | ---------------------------------------------------- | ----------------------------------------------- | --------------------------------------------- |
| **Question**    | **Numa noite em casa, o que você prefere assistir?** | **On a night in, what would you rather watch?** | **En una noche en casa, ¿qué prefieres ver?** |
| `comedy`        | Uma comédia                                          | A comedy                                        | Una comedia                                   |
| `thriller`      | Suspense ou terror                                   | A thriller or a horror film                     | Suspenso o terror                             |
| `documentary`   | Um documentário                                      | A documentary                                   | Un documental                                 |
| `romantic_film` | Um filme romântico                                   | A romantic film                                 | Una película romántica                        |

### 19. `preferences.party_spot`

Audience: general · No insight

|                | pt-BR                                             | en                                                     | es                                                  |
| -------------- | ------------------------------------------------- | ------------------------------------------------------ | --------------------------------------------------- |
| **Question**   | **Numa festa, onde é mais fácil encontrar você?** | **At a party, where are you most likely to be found?** | **En una fiesta, ¿dónde es más fácil encontrarte?** |
| `dance_floor`  | Na pista de dança                                 | On the dance floor                                     | En la pista de baile                                |
| `kitchen_chat` | Na cozinha, conversando                           | In the kitchen, chatting                               | En la cocina, conversando                           |
| `quiet_corner` | Num cantinho com poucas pessoas                   | In a corner with a few people                          | En un rincón con poca gente                         |
| `mingling`     | Circulando e conhecendo gente                     | Mingling and meeting people                            | Circulando y conociendo gente                       |

### 20. `preferences.new_skill`

Audience: general · Insight: [`maintaining_connection.novelty`](#insights)

|              | pt-BR                                            | en                                                    | es                                                |
| ------------ | ------------------------------------------------ | ----------------------------------------------------- | ------------------------------------------------- |
| **Question** | **Que coisa nova você adoraria aprender agora?** | **What new skill would you love to learn right now?** | **¿Qué cosa nueva te encantaría aprender ahora?** |
| `language`   | Um idioma novo                                   | A new language                                        | Un idioma nuevo                                   |
| `instrument` | Um instrumento musical                           | A musical instrument                                  | Un instrumento musical                            |
| `cooking`    | Pratos de outras culturas                        | Dishes from other cultures                            | Platos de otras culturas                          |

## 3. Relationship expectations

`expectations` · pt-BR: Expectativas no relacionamento · en: Relationship expectations · es: Expectativas en la relación

> O que cada um espera de uma relação, dito com calma.
>
> What each of you hopes for in a relationship, said calmly.
>
> Lo que cada uno espera de una relación, dicho con calma.

Insight topics at the end of a quiz: Expectations, Communication.

### 21. `expectations.shared_free_time`

Audience: general · Insight: [`respect.individual_space`](#insights)

|                   | pt-BR                                                                       | en                                                                         | es                                                                     |
| ----------------- | --------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| **Question**      | **Num relacionamento, quanto do seu tempo livre você gostaria de dividir?** | **In a relationship, how much of your free time would you like to share?** | **En una relación, ¿cuánto de tu tiempo libre te gustaría compartir?** |
| `most`            | A maior parte dele                                                          | Most of it                                                                 | La mayor parte                                                         |
| `about_half`      | Mais ou menos metade                                                        | About half                                                                 | Más o menos la mitad                                                   |
| `special_moments` | Alguns momentos especiais por semana                                        | A few special moments a week                                               | Algunos momentos especiales por semana                                 |

### 22. `expectations.contact_apart`

Audience: general · Insight: [`expectations.say_them_out_loud`](#insights)

|                      | pt-BR                                                                          | en                                                                           | es                                                                            |
| -------------------- | ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| **Question**         | **Num relacionamento, nos dias sem se ver, quanto contato você gosta de ter?** | **In a relationship, on days you don’t meet, how much contact do you like?** | **En una relación, los días que no se ven, ¿cuánto contacto te gusta tener?** |
| `all_day`            | Mensagens ao longo do dia                                                      | Messages throughout the day                                                  | Mensajes a lo largo del día                                                   |
| `morning_and_night`  | Um bom-dia e um boa-noite                                                      | A good morning and a goodnight                                               | Un buenos días y un buenas noches                                             |
| `one_call`           | Uma ligação para saber do dia                                                  | One call to catch up on the day                                              | Una llamada para contarnos el día                                             |
| `something_to_share` | Só quando houver algo para contar                                              | Only when there’s something to share                                         | Solo cuando hay algo que contar                                               |

### 23. `expectations.early_pace`

Audience: general · Insight: [`expectations.pace`](#insights)

|              | pt-BR                                                 | en                                                          | es                                                    |
| ------------ | ----------------------------------------------------- | ----------------------------------------------------------- | ----------------------------------------------------- |
| **Question** | **Qual ritmo você prefere no começo de uma relação?** | **What pace do you prefer at the start of a relationship?** | **¿Qué ritmo prefieres al comienzo de una relación?** |
| `slow`       | Devagar, sem pular etapas                             | Slowly, one step at a time                                  | Despacio, sin saltarse etapas                         |
| `natural`    | Do jeito que for acontecendo                          | However it naturally unfolds                                | Como se vaya dando                                    |
| `intense`    | Intenso desde o início                                | Intense from the start                                      | Intenso desde el principio                            |

### 24. `expectations.exclusivity_talk`

Audience: general · No insight

|                  | pt-BR                                                        | en                                                              | es                                                         |
| ---------------- | ------------------------------------------------------------ | --------------------------------------------------------------- | ---------------------------------------------------------- |
| **Question**     | **Quando você acha que vale conversar sobre exclusividade?** | **When do you think it’s worth talking about being exclusive?** | **¿Cuándo crees que vale la pena hablar de exclusividad?** |
| `from_the_start` | Desde o começo, para deixar claro                            | From the start, so it’s clear                                   | Desde el principio, para que quede claro                   |
| `after_weeks`    | Depois de algumas semanas                                    | After a few weeks                                               | Después de algunas semanas                                 |
| `after_months`   | Depois de alguns meses                                       | After a few months                                              | Después de algunos meses                                   |
| `when_serious`   | Quando a relação já parecer séria                            | Once it already feels serious                                   | Cuando la relación ya se sienta seria                      |

### 25. `expectations.friends_place`

Audience: general · No insight

|                    | pt-BR                                                            | en                                                             | es                                                              |
| ------------------ | ---------------------------------------------------------------- | -------------------------------------------------------------- | --------------------------------------------------------------- |
| **Question**       | **Para você, que lugar os amigos devem ter num relacionamento?** | **For you, what place should friends have in a relationship?** | **Para ti, ¿qué lugar deben tener los amigos en una relación?** |
| `merge_groups`     | Gosto de juntar as turmas                                        | I like merging friend groups                                   | Me gusta juntar los grupos de amigos                            |
| `separate_friends` | Cada um com seus amigos, e tudo bem                              | Each with their own friends, and that’s fine                   | Cada uno con sus amigos, y está bien                            |
| `some_in_common`   | Alguns em comum, outros só meus                                  | Some in common, some just mine                                 | Algunos en común, otros solo míos                               |

### 26. `expectations.meeting_family`

Audience: general · No insight

|                    | pt-BR                                                         | en                                                          | es                                                                  |
| ------------------ | ------------------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------- |
| **Question**       | **Quando você imagina apresentar alguém para a sua família?** | **When do you picture introducing someone to your family?** | **¿En qué momento te imaginas presentarle a alguien a tu familia?** |
| `early_on`         | Logo, sem cerimônia                                           | Early on, no fuss                                           | Pronto, sin ceremonias                                              |
| `special_occasion` | Numa ocasião especial, como um aniversário                    | At a special occasion, like a birthday                      | En una ocasión especial, como un cumpleaños                         |
| `once_official`    | Só quando for oficial                                         | Only once it’s official                                     | Solo cuando sea oficial                                             |
| `family_apart`     | Minha família fica mais à parte                               | My family stays fairly separate                             | Mi familia queda más al margen                                      |

### 27. `expectations.jealousy`

Audience: general · Insight: [`emotional_connection.share_feelings`](#insights)

|                    | pt-BR                                                  | en                                                   | es                                                |
| ------------------ | ------------------------------------------------------ | ---------------------------------------------------- | ------------------------------------------------- |
| **Question**       | **Para você, um pouco de ciúme num relacionamento é…** | **For you, a little jealousy in a relationship is…** | **Para ti, un poco de celos en una relación es…** |
| `normal_if_talked` | Normal, se for conversado                              | Normal, as long as it’s talked about                 | Normal, si se habla                               |
| `warning_sign`     | Um sinal de alerta                                     | A warning sign                                       | Una señal de alerta                               |
| `rather_avoid`     | Algo que prefiro evitar                                | Something I’d rather avoid                           | Algo que prefiero evitar                          |

### 28. `expectations.special_dates`

Audience: general · No insight

|                  | pt-BR                                                        | en                                                          | es                                                              |
| ---------------- | ------------------------------------------------------------ | ----------------------------------------------------------- | --------------------------------------------------------------- |
| **Question**     | **Como você gosta de celebrar as datas especiais do casal?** | **How do you like to celebrate special dates as a couple?** | **¿Cómo te gusta celebrar las fechas especiales de la pareja?** |
| `memorable_plan` | Com algo planejado e marcante                                | With something planned and memorable                        | Con algo planeado y memorable                                   |
| `simple_moment`  | Com algo simples, a dois                                     | With something simple, just the two of us                   | Con algo sencillo, en pareja                                    |
| `every_month`    | Comemorando todo mês                                         | By celebrating every month                                  | Celebrando cada mes                                             |
| `not_a_priority` | Datas não fazem tanta diferença para mim                     | Dates don’t matter much to me                               | Las fechas no me importan tanto                                 |

### 29. `expectations.everyday_decisions`

Audience: general · No insight

|                      | pt-BR                                                                        | en                                                            | es                                                                          |
| -------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------- | --------------------------------------------------------------------------- |
| **Question**         | **Em decisões do dia a dia, como os planos do fim de semana, você prefere…** | **For everyday decisions, like weekend plans, you’d rather…** | **En decisiones cotidianas, como los planes del fin de semana, prefieres…** |
| `decide_together`    | Decidir sempre a dois                                                        | Always decide as a pair                                       | Decidir siempre en pareja                                                   |
| `take_turns`         | Revezar quem escolhe                                                         | Take turns choosing                                           | Turnarse para elegir                                                        |
| `whoever_cares_more` | Deixar com quem se importa mais                                              | Leave it to whoever cares more                                | Dejarlo a quien le importe más                                              |

### 30. `expectations.hope_most`

Audience: general · Insight: [`expectations.realistic`](#insights)

|                 | pt-BR                                                       | en                                                      | es                                                                       |
| --------------- | ----------------------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------ |
| **Question**    | **O que você mais espera de alguém com quem se relaciona?** | **What do you hope for most from someone you’re with?** | **¿Qué es lo que más esperas de alguien con quien tienes una relación?** |
| `companionship` | Companheirismo                                              | Companionship                                           | Compañerismo                                                             |
| `lightness`     | Leveza e diversão                                           | Lightness and fun                                       | Ligereza y diversión                                                     |
| `support`       | Apoio nos meus planos                                       | Support for my plans                                    | Apoyo en mis planes                                                      |
| `growth`        | Alguém que me inspire a crescer                             | Someone who inspires me to grow                         | Alguien que me inspire a crecer                                          |

## 4. Romance and affection

`romance` · pt-BR: Romance e carinho · en: Romance and affection · es: Romance y cariño

> Gestos, encontros e pequenas atenções.
>
> Gestures, dates and small attentions.
>
> Gestos, citas y pequeños detalles.

Insight topics at the end of a quiz: Maintaining connection, Emotional connection.

### 31. `romance.thoughtful_detail`

Audience: general · Insight: [`emotional_connection.bids_for_attention`](#insights)

|                     | pt-BR                                                      | en                                                                  | es                                                             |
| ------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------- | -------------------------------------------------------------- |
| **Question**        | **Qual detalhe mostra que alguém andou pensando em você?** | **Which little detail shows you someone has been thinking of you?** | **¿Qué detalle te muestra que alguien estuvo pensando en ti?** |
| `unexpected_note`   | Um bilhete inesperado                                      | An unexpected note                                                  | Una nota inesperada                                            |
| `remembered_detail` | Lembrar de algo que eu contei                              | Remembering something I told them                                   | Recordar algo que le conté                                     |
| `sent_reminder`     | Mandar algo que lembrou de mim                             | Sending something that reminded them of me                          | Enviarme algo que le hizo pensar en mí                         |
| `favourite_treat`   | Trazer meu doce favorito                                   | Bringing my favourite treat                                         | Traerme mi dulce favorito                                      |

### 32. `romance.everyday_affection`

Audience: general · Insight: [`differences.ways_of_showing_affection`](#insights)

|                       | pt-BR                                                 | en                                                             | es                                                     |
| --------------------- | ----------------------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------ |
| **Question**          | **No dia a dia, que tipo de carinho mais toca você?** | **Day to day, which kind of affection means the most to you?** | **En el día a día, ¿qué tipo de cariño te llega más?** |
| `hugs`                | Abraços e cafuné                                      | Hugs and gentle touches                                        | Abrazos y mimos                                        |
| `loving_words`        | Palavras carinhosas                                   | Loving words                                                   | Palabras cariñosas                                     |
| `helping_hand`        | Ajuda com as tarefas                                  | A hand with the chores                                         | Ayuda con las tareas                                   |
| `undivided_attention` | Atenção, sem celular por perto                        | Attention, with no phone around                                | Atención, sin el celular cerca                         |

### 33. `romance.lasting_compliment`

Audience: general · Insight: [`maintaining_connection.gratitude`](#insights)

|                   | pt-BR                                                 | en                                                   | es                                                           |
| ----------------- | ----------------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------ |
| **Question**      | **Que tipo de elogio fica mais tempo na sua cabeça?** | **Which kind of compliment stays with you longest?** | **¿Qué tipo de halago se te queda más tiempo en la cabeza?** |
| `looks`           | Sobre a minha aparência                               | About how I look                                     | Sobre mi apariencia                                          |
| `way_of_thinking` | Sobre o meu jeito de pensar                           | About the way I think                                | Sobre mi forma de pensar                                     |
| `effort`          | Sobre algo em que me esforcei                         | About something I worked hard on                     | Sobre algo en lo que me esforcé                              |

### 34. `romance.romantic_outing`

Audience: general · Insight: [`maintaining_connection.quality_time`](#insights)

|                    | pt-BR                                              | en                                        | es                                       |
| ------------------ | -------------------------------------------------- | ----------------------------------------- | ---------------------------------------- |
| **Question**       | **Qual programa romântico combina mais com você?** | **Which romantic outing suits you best?** | **¿Qué plan romántico va más contigo?**  |
| `candlelit_dinner` | Jantar à luz de velas                              | A candlelit dinner                        | Una cena a la luz de las velas           |
| `stargazing`       | Ver as estrelas num lugar afastado                 | Stargazing somewhere far from the city    | Mirar las estrellas en un lugar apartado |
| `sunset_picnic`    | Piquenique ao pôr do sol                           | A picnic at sunset                        | Un pícnic al atardecer                   |
| `dancing`          | Sair para dançar                                   | Going out dancing                         | Salir a bailar                           |

### 35. `romance.moving_gift`

Audience: general · No insight

|                     | pt-BR                                        | en                                    | es                                       |
| ------------------- | -------------------------------------------- | ------------------------------------- | ---------------------------------------- |
| **Question**        | **Que tipo de presente mais emociona você?** | **What kind of gift moves you most?** | **¿Qué tipo de regalo te emociona más?** |
| `handmade`          | Algo feito à mão                             | Something handmade                    | Algo hecho a mano                        |
| `shared_experience` | Uma experiência para viver a dois            | An experience to share                | Una experiencia para vivir en pareja     |
| `long_wanted`       | Algo que eu queria fazia tempo               | Something I’d wanted for ages         | Algo que quería desde hace tiempo        |

### 36. `romance.public_affection`

Audience: general · Insight: [`respect.no_pressure`](#insights)

|              | pt-BR                                | en                                   | es                                    |
| ------------ | ------------------------------------ | ------------------------------------ | ------------------------------------- |
| **Question** | **Para você, carinho em público é…** | **For you, affection in public is…** | **Para ti, el cariño en público es…** |
| `natural`    | Natural, gosto bastante              | Natural, I quite like it             | Natural, me gusta bastante            |
| `discreet`   | Bom, mas discreto                    | Nice, but low-key                    | Lindo, pero discreto                  |
| `in_private` | Algo que prefiro em particular       | Something I prefer in private        | Algo que prefiero en privado          |

### 37. `romance.declaration_of_love`

Audience: general · No insight

|                      | pt-BR                                                 | en                                                      | es                                                   |
| -------------------- | ----------------------------------------------------- | ------------------------------------------------------- | ---------------------------------------------------- |
| **Question**         | **Como você prefere receber uma declaração de amor?** | **How would you rather receive a declaration of love?** | **¿Cómo prefieres recibir una declaración de amor?** |
| `face_to_face`       | Olho no olho                                          | Face to face                                            | Cara a cara                                          |
| `handwritten_letter` | Numa carta escrita à mão                              | In a handwritten letter                                 | En una carta escrita a mano                          |
| `voice_message`      | Num áudio inesperado                                  | In an unexpected voice message                          | En un audio inesperado                               |
| `dedicated_song`     | Numa música dedicada a mim                            | In a song dedicated to me                               | En una canción dedicada a mí                         |

### 38. `romance.pet_names`

Audience: general · No insight

|              | pt-BR                                       | en                                   | es                                       |
| ------------ | ------------------------------------------- | ------------------------------------ | ---------------------------------------- |
| **Question** | **O que você acha de apelidos carinhosos?** | **How do you feel about pet names?** | **¿Qué opinas de los apodos cariñosos?** |
| `love_them`  | Adoro, quanto mais fofo, melhor             | Love them, the cuter the better      | Me encantan, cuanto más tiernos, mejor   |
| `just_one`   | Gosto de um só, bem nosso                   | I like just one, all our own         | Me gusta uno solo, muy nuestro           |
| `my_name`    | Prefiro meu nome mesmo                      | I’d rather hear my own name          | Prefiero mi nombre                       |

### 39. `romance.romantic_style`

Audience: general · No insight

|                   | pt-BR                                      | en                                          | es                                         |
| ----------------- | ------------------------------------------ | ------------------------------------------- | ------------------------------------------ |
| **Question**      | **Qual é o seu estilo de romantismo?**     | **What’s your style of romance?**           | **¿Cuál es tu estilo romántico?**          |
| `classic_cliche`  | Adoro um clichê romântico                  | I love a romantic cliché                    | Me encantan los clichés románticos         |
| `in_the_details`  | Do meu jeito, nos detalhes                 | My own way, in the little details           | A mi manera, en los detalles               |
| `through_actions` | Mostro mais com atitudes do que com flores | I show it through actions more than flowers | Lo demuestro más con hechos que con flores |

### 40. `romance.keeping_it_alive`

Audience: general · Insight: [`maintaining_connection.novelty`](#insights)

|                 | pt-BR                                            | en                                    | es                                                        |
| --------------- | ------------------------------------------------ | ------------------------------------- | --------------------------------------------------------- |
| **Question**    | **Para você, o que mais mantém o romance vivo?** | **What keeps romance alive for you?** | **Para ti, ¿qué es lo que más mantiene vivo el romance?** |
| `new_places`    | Encontros em lugares novos                       | Dates in new places                   | Citas en lugares nuevos                                   |
| `everyday_care` | O cuidado no dia a dia                           | Care in the little everyday things    | El cuidado del día a día                                  |
| `flirting`      | Nunca parar de flertar                           | Never stopping the flirting           | Nunca dejar de coquetear                                  |
| `long_talks`    | Conversas longas e sinceras                      | Long, honest conversations            | Charlas largas y sinceras                                 |

## 5. Communication

`communication` · pt-BR: Comunicação · en: Communication · es: Comunicación

> Como vocês conversam, discordam e se entendem.
>
> How you talk, disagree and understand each other.
>
> Cómo conversan, discrepan y se entienden.

Insight topics at the end of a quiz: Communication, Respect.

### 41. `communication.voicing_disagreement`

Audience: general · Insight: [`respect.different_opinions`](#insights)

|                   | pt-BR                                                         | en                                                                  | es                                                                  |
| ----------------- | ------------------------------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------- |
| **Question**      | **Quando você discorda do seu par, como costuma dizer isso?** | **When you disagree with your partner, how do you usually say so?** | **Cuando no estás de acuerdo con tu pareja, ¿cómo sueles decirlo?** |
| `straight_talk`   | Sem rodeios                                                   | Straight to the point                                               | Sin rodeos                                                          |
| `careful_words`   | Com cuidado, escolhendo as palavras                           | Carefully, choosing my words                                        | Con cuidado, eligiendo las palabras                                 |
| `questions_first` | Com perguntas, para entender o outro lado                     | With questions, to understand their side                            | Con preguntas, para entender su lado                                |
| `later_calmly`    | Depois, quando o clima estiver calmo                          | Later, once things have calmed down                                 | Después, cuando el ambiente esté tranquilo                          |

### 42. `communication.time_after_argument`

Audience: general · Insight: [`communication.timing_matters`](#insights)

|                  | pt-BR                                                                                   | en                                                                        | es                                                                                  |
| ---------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| **Question**     | **Depois de uma discussão, quanto tempo você costuma precisar para conversar de novo?** | **After an argument, how long do you usually need before talking again?** | **Después de una discusión, ¿cuánto tiempo sueles necesitar para volver a hablar?** |
| `right_away`     | Nenhum, prefiro conversar logo                                                          | None, I’d rather talk straight away                                       | Nada, prefiero hablar enseguida                                                     |
| `few_minutes`    | Alguns minutos                                                                          | A few minutes                                                             | Unos minutos                                                                        |
| `few_hours`      | Algumas horas                                                                           | A few hours                                                               | Unas horas                                                                          |
| `night_of_sleep` | Uma noite de sono                                                                       | A good night’s sleep                                                      | Una noche de sueño                                                                  |

### 43. `communication.apology_that_works`

Audience: general · Insight: [`trust.repair_after_mistakes`](#insights)

|                     | pt-BR                                                         | en                                           | es                                                |
| ------------------- | ------------------------------------------------------------- | -------------------------------------------- | ------------------------------------------------- |
| **Question**        | **Que tipo de pedido de desculpas funciona melhor com você?** | **What kind of apology works best for you?** | **¿Qué tipo de disculpa funciona mejor contigo?** |
| `specific_words`    | Palavras sinceras e específicas                               | Sincere, specific words                      | Palabras sinceras y concretas                     |
| `changed_behaviour` | Ver a atitude mudar                                           | Seeing the behaviour change                  | Ver un cambio de actitud                          |
| `caring_gesture`    | Um gesto de carinho                                           | A caring gesture                             | Un gesto de cariño                                |
| `talk_it_through`   | Uma conversa sobre o que houve                                | A talk about what happened                   | Una charla sobre lo que pasó                      |

### 44. `communication.important_talk_channel`

Audience: general · No insight

|                | pt-BR                                                     | en                                                          | es                                                          |
| -------------- | --------------------------------------------------------- | ----------------------------------------------------------- | ----------------------------------------------------------- |
| **Question**   | **Para uma conversa importante, qual meio você prefere?** | **For an important conversation, which way do you prefer?** | **Para una conversación importante, ¿qué medio prefieres?** |
| `in_person`    | Pessoalmente                                              | In person                                                   | En persona                                                  |
| `phone_call`   | Numa ligação                                              | On a phone call                                             | En una llamada                                              |
| `text_message` | Por mensagem, com calma                                   | By text, taking my time                                     | Por mensaje, con calma                                      |

### 45. `communication.receiving_feedback`

Audience: general · No insight

|                 | pt-BR                                                                       | en                                                                                                 | es                                                                                 |
| --------------- | --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| **Question**    | **Se o seu par quiser apontar algo que incomoda, como você prefere ouvir?** | **If your partner wants to point out something that bothers them, how would you like to hear it?** | **Si tu pareja quiere señalarte algo que le molesta, ¿cómo prefieres escucharlo?** |
| `on_the_spot`   | Na hora, para não acumular                                                  | Straight away, so it doesn’t build up                                                              | En el momento, para que no se acumule                                              |
| `quiet_moment`  | Depois, num momento tranquilo                                               | Later, at a quiet moment                                                                           | Después, en un momento tranquilo                                                   |
| `with_examples` | Com exemplos e uma sugestão                                                 | With examples and a suggestion                                                                     | Con ejemplos y una sugerencia                                                      |

### 46. `communication.joke_in_argument`

Audience: general · Insight: [`respect.kind_humor`](#insights)

|                  | pt-BR                                              | en                                                | es                                                |
| ---------------- | -------------------------------------------------- | ------------------------------------------------- | ------------------------------------------------- |
| **Question**     | **Para você, uma piada no meio de uma discussão…** | **For you, a joke in the middle of an argument…** | **Para ti, una broma en medio de una discusión…** |
| `lightens_mood`  | Ajuda a aliviar o clima                            | Helps lighten the mood                            | Ayuda a aliviar el ambiente                       |
| `only_if_gentle` | Só funciona se for leve                            | Only works if it’s gentle                         | Solo funciona si es ligera                        |
| `save_for_later` | Fica melhor guardada para depois                   | Is best saved for later                           | Queda mejor para después                          |

### 47. `communication.when_venting`

Audience: general · Insight: [`communication.listen_to_understand`](#insights)

|                     | pt-BR                                                  | en                                                                 | es                                                         |
| ------------------- | ------------------------------------------------------ | ------------------------------------------------------------------ | ---------------------------------------------------------- |
| **Question**        | **Quando você desabafa, o que espera de quem escuta?** | **When you vent, what do you hope for from the person listening?** | **Cuando te desahogas, ¿qué esperas de quien te escucha?** |
| `just_listen`       | Só que me escute                                       | Just to be listened to                                             | Solo que me escuche                                        |
| `practical_advice`  | Conselhos práticos                                     | Practical advice                                                   | Consejos prácticos                                         |
| `helpful_questions` | Perguntas que me ajudem a pensar                       | Questions that help me think                                       | Preguntas que me ayuden a pensar                           |

### 48. `communication.deep_conversations`

Audience: general · No insight

|                | pt-BR                                                         | en                                                    | es                                                               |
| -------------- | ------------------------------------------------------------- | ----------------------------------------------------- | ---------------------------------------------------------------- |
| **Question**   | **Com que frequência você gosta de ter conversas profundas?** | **How often do you enjoy having deep conversations?** | **¿Con qué frecuencia te gusta tener conversaciones profundas?** |
| `almost_daily` | Quase todo dia                                                | Almost every day                                      | Casi todos los días                                              |
| `now_and_then` | De vez em quando, sem forçar                                  | Now and then, without forcing it                      | De vez en cuando, sin forzar                                     |
| `light_talk`   | Prefiro conversas leves                                       | I prefer lighter conversations                        | Prefiero conversaciones ligeras                                  |

### 49. `communication.texting_style`

Audience: general · No insight

|                    | pt-BR                                    | en                                    | es                                   |
| ------------------ | ---------------------------------------- | ------------------------------------- | ------------------------------------ |
| **Question**       | **Como são as suas mensagens de texto?** | **What are your text messages like?** | **¿Cómo son tus mensajes de texto?** |
| `short_and_direct` | Curtas e diretas                         | Short and to the point                | Cortos y directos                    |
| `long_letters`     | Longas, parecem cartas                   | Long, almost like letters             | Largos, parecen cartas               |
| `emoji_heavy`      | Cheias de emojis e figurinhas            | Full of emojis and stickers           | Llenos de emojis y stickers          |
| `voice_notes`      | Prefiro mandar áudio                     | I’d rather send voice notes           | Prefiero mandar audios               |

### 50. `communication.asking_for_what_you_need`

Audience: general · Insight: [`communication.say_what_you_need`](#insights)

|                      | pt-BR                                                           | en                                                                     | es                                                            |
| -------------------- | --------------------------------------------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------- |
| **Question**         | **Quando você precisa de algo do seu par, como costuma pedir?** | **When you need something from your partner, how do you usually ask?** | **Cuando necesitas algo de tu pareja, ¿cómo sueles pedirlo?** |
| `ask_directly`       | Peço com todas as letras                                        | I ask clearly and directly                                             | Lo pido de forma directa                                      |
| `drop_hints`         | Dou umas indiretas                                              | I drop a few hints                                                     | Lanzo algunas indirectas                                      |
| `wait_to_be_noticed` | Espero que a pessoa perceba                                     | I wait for them to notice                                              | Espero a que se dé cuenta                                     |
| `handle_it_myself`   | Acabo resolvendo por conta própria                              | I end up handling it myself                                            | Termino resolviéndolo por mi cuenta                           |

## 6. Trust and emotional connection

`trust` · pt-BR: Confiança e conexão emocional · en: Trust and emotional connection · es: Confianza y conexión emocional

> O que traz segurança, escuta e proximidade.
>
> What makes you feel safe, heard and close.
>
> Lo que da seguridad, escucha y cercanía.

Insight topics at the end of a quiz: Trust, Emotional connection.

### 51. `trust.safe_to_open_up`

Audience: general · Insight: [`emotional_connection.vulnerability`](#insights)

|                     | pt-BR                                                            | en                                                         | es                                                                  |
| ------------------- | ---------------------------------------------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------- |
| **Question**        | **O que faz você se sentir à vontade para se abrir com alguém?** | **What makes you feel comfortable opening up to someone?** | **¿Qué hace que te sientas en confianza para abrirte con alguien?** |
| `no_judgment`       | Saber que não haverá julgamento                                  | Knowing there’ll be no judgment                            | Saber que no habrá juicios                                          |
| `full_attention`    | Atenção de verdade, celular de lado                              | Real attention, phone put away                             | Atención de verdad, sin celular                                     |
| `other_opens_first` | Ver a outra pessoa se abrir primeiro                             | Seeing the other person open up first                      | Ver que la otra persona se abre primero                             |

### 52. `trust.hard_day_support`

Audience: general · Insight: [`communication.listen_to_understand`](#insights)

|                  | pt-BR                                                                 | en                                                                  | es                                                                 |
| ---------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------ |
| **Question**     | **Num dia difícil, que tipo de apoio você mais gostaria de receber?** | **On a hard day, what kind of support would you most like to get?** | **En un día difícil, ¿qué tipo de apoyo te gustaría más recibir?** |
| `just_listen`    | Alguém que só escute                                                  | Someone who just listens                                            | Alguien que solo escuche                                           |
| `practical_help` | Ajuda prática com o que está pesando                                  | Practical help with what’s weighing on me                           | Ayuda práctica con lo que me pesa                                  |
| `distraction`    | Uma distração: filme, passeio, risada                                 | A distraction: a film, a walk, a laugh                              | Una distracción: película, paseo, risas                            |
| `quiet_company`  | Companhia em silêncio, sem perguntas                                  | Quiet company, no questions asked                                   | Compañía en silencio, sin preguntas                                |

### 53. `trust.what_builds_trust`

Audience: general · Insight: [`trust.small_promises`](#insights)

|                       | pt-BR                                                 | en                                                  | es                                                |
| --------------------- | ----------------------------------------------------- | --------------------------------------------------- | ------------------------------------------------- |
| **Question**          | **O que mais faz a sua confiança em alguém crescer?** | **What makes your trust in someone grow the most?** | **¿Qué hace crecer más tu confianza en alguien?** |
| `keeping_promises`    | Cumprir o que promete, até no pequeno                 | Keeping promises, even small ones                   | Cumplir lo que promete, hasta en lo pequeño       |
| `honesty_when_hard`   | Honestidade mesmo quando é difícil                    | Honesty even when it’s hard                         | Honestidad aun cuando cuesta                      |
| `remembering_details` | Lembrar do que eu conto                               | Remembering what I share                            | Recordar lo que le cuento                         |
| `being_there`         | Estar presente quando eu preciso                      | Being there when I need it                          | Estar presente cuando lo necesito                 |

### 54. `trust.rebuilding_trust`

Audience: general · Insight: [`trust.repair_after_mistakes`](#insights)

|                    | pt-BR                                                                      | en                                                                    | es                                                                    |
| ------------------ | -------------------------------------------------------------------------- | --------------------------------------------------------------------- | --------------------------------------------------------------------- |
| **Question**       | **Se alguém quebra a sua confiança, o que mais ajudaria a reconstruí-la?** | **If someone breaks your trust, what would help most to rebuild it?** | **Si alguien rompe tu confianza, ¿qué ayudaría más a reconstruirla?** |
| `changed_actions`  | Ver atitudes diferentes, não só palavras                                   | Seeing new actions, not just words                                    | Ver actitudes distintas, no solo palabras                             |
| `whole_truth`      | Ouvir a história toda, sem meias-verdades                                  | Hearing the whole story, no half-truths                               | Escuchar toda la historia, sin medias verdades                        |
| `patience_with_me` | Paciência com o meu tempo de voltar a confiar                              | Patience while I learn to trust again                                 | Paciencia mientras vuelvo a confiar                                   |

### 55. `trust.handling_jealousy`

Audience: general · Insight: [`emotional_connection.share_feelings`](#insights)

|                       | pt-BR                                               | en                                                        | es                                                |
| --------------------- | --------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------- |
| **Question**          | **Quando bate um ciúme, o que você costuma fazer?** | **When a pang of jealousy hits, what do you usually do?** | **Cuando aparecen los celos, ¿qué sueles hacer?** |
| `talk_calmly`         | Falo sobre isso com calma                           | I talk about it calmly                                    | Lo hablo con calma                                |
| `find_the_root`       | Tento entender de onde vem isso                     | I try to understand where it comes from                   | Intento entender de dónde viene                   |
| `let_it_pass`         | Deixo passar: costuma ser coisa minha               | I let it pass; it’s usually just me                       | Lo dejo pasar: suele ser cosa mía                 |
| `ask_for_reassurance` | Peço um pouco mais de carinho                       | I ask for a little reassurance                            | Pido un poco más de cariño                        |

### 56. `trust.showing_support`

Audience: general · No insight

|                    | pt-BR                                                                              | en                                                                                       | es                                                                             |
| ------------------ | ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| **Question**       | **Quando uma pessoa querida passa por um momento ruim, como você costuma apoiar?** | **When someone you care about is going through a rough patch, how do you usually help?** | **Cuando una persona querida pasa por un mal momento, ¿cómo sueles apoyarla?** |
| `checking_in`      | Mando mensagem para saber como está                                                | I text often to see how they’re doing                                                    | Le escribo seguido para saber cómo está                                        |
| `showing_up`       | Apareço com um lanche e companhia                                                  | I show up with snacks and company                                                        | Aparezco con algo rico y compañía                                              |
| `solving_problems` | Ajudo a resolver o que estiver ao meu alcance                                      | I help sort out whatever I can                                                           | Ayudo a resolver lo que esté a mi alcance                                      |
| `space_nearby`     | Dou espaço, mas fico por perto                                                     | I give space but stay close by                                                           | Doy espacio, pero me quedo cerca                                               |

### 57. `trust.sharing_worries`

Audience: general · No insight

|                          | pt-BR                                                            | en                                                            | es                                                            |
| ------------------------ | ---------------------------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------- |
| **Question**             | **Quando algo te preocupa, em que momento você costuma contar?** | **When something worries you, when do you usually share it?** | **Cuando algo te preocupa, ¿en qué momento sueles contarlo?** |
| `right_away`             | Na hora, não consigo guardar                                     | Right away; I can’t hold it in                                | Enseguida, no puedo guardármelo                               |
| `after_sorting_thoughts` | Depois de organizar as ideias                                    | After sorting out my thoughts                                 | Después de ordenar mis ideas                                  |
| `when_someone_asks`      | Quando alguém percebe e pergunta                                 | When someone notices and asks                                 | Cuando alguien lo nota y pregunta                             |

### 58. `trust.what_shakes_trust`

Audience: general · No insight

|                        | pt-BR                                              | en                                                   | es                                                    |
| ---------------------- | -------------------------------------------------- | ---------------------------------------------------- | ----------------------------------------------------- |
| **Question**           | **O que mais abalaria a sua confiança em alguém?** | **What would shake your trust in someone the most?** | **¿Qué haría tambalear más tu confianza en alguien?** |
| `mocking_what_matters` | Fazer piada do que é importante para mim           | Mocking something that matters to me                 | Burlarse de algo que me importa                       |
| `broken_confidence`    | Espalhar algo que contei em segredo                | Spreading something I said in confidence             | Divulgar algo que conté en confianza                  |
| `two_faces`            | Ser uma pessoa comigo e outra com os outros        | Being one person with me, another with others        | Ser de una forma conmigo y otra con los demás         |

### 59. `trust.feeling_closest`

Audience: general · No insight

|                       | pt-BR                                                  | en                                          | es                                                   |
| --------------------- | ------------------------------------------------------ | ------------------------------------------- | ---------------------------------------------------- |
| **Question**          | **Em que momento você se sente mais perto de alguém?** | **When do you feel closest to someone?**    | **¿En qué momento te sientes más cerca de alguien?** |
| `long_conversation`   | Numa conversa longa e sem pressa                       | In a long, unhurried conversation           | En una charla larga y sin prisa                      |
| `laughing_together`   | Rindo junto de alguma bobagem                          | Laughing together at something silly        | Riéndonos de alguna tontería                         |
| `through_hard_times`  | Passando por algo difícil lado a lado                  | Getting through something hard together     | Atravesando algo difícil lado a lado                 |
| `comfortable_silence` | Num silêncio gostoso, cada um na sua                   | In a cosy silence, each doing our own thing | En un silencio cómodo, cada quien en lo suyo         |

### 60. `trust.peace_of_mind`

Audience: general · Insight: [`trust.consistency`](#insights)

|                            | pt-BR                                            | en                                                           | es                                               |
| -------------------------- | ------------------------------------------------ | ------------------------------------------------------------ | ------------------------------------------------ |
| **Question**               | **O que te dá mais tranquilidade numa relação?** | **What gives you the most peace of mind in a relationship?** | **¿Qué te da más tranquilidad en una relación?** |
| `knowing_feelings`         | Saber com clareza o que a pessoa sente           | Knowing clearly how the other person feels                   | Saber con claridad qué siente la otra persona    |
| `words_match_actions`      | Palavras e atitudes que combinam                 | Words and actions that match                                 | Palabras y acciones que coinciden                |
| `freedom_without_pressure` | Liberdade, sem cobrança o tempo todo             | Freedom, without constant checking up                        | Libertad, sin reclamos todo el tiempo            |

## 7. Curiosities and surprises

`curiosities` · pt-BR: Curiosidades e surpresas · en: Curiosities and surprises · es: Curiosidades y sorpresas

> Detalhes inesperados e um pouco de imaginação.
>
> Unexpected details and a little imagination.
>
> Detalles inesperados y un poco de imaginación.

Insight topics at the end of a quiz: Maintaining connection, Emotional connection.

### 61. `curiosities.overnight_talent`

Audience: general · No insight

|                        | pt-BR                                                             | en                                                           | es                                                                     |
| ---------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------ | ---------------------------------------------------------------------- |
| **Question**           | **Se pudesse ganhar um talento da noite para o dia, qual seria?** | **If you could gain a talent overnight, which would it be?** | **Si pudieras tener un talento de la noche a la mañana, ¿cuál sería?** |
| `play_by_ear`          | Tocar qualquer instrumento de ouvido                              | Playing any instrument by ear                                | Tocar cualquier instrumento de oído                                    |
| `speak_any_language`   | Falar qualquer idioma                                             | Speaking any language                                        | Hablar cualquier idioma                                                |
| `cook_without_recipes` | Cozinhar qualquer coisa sem receita                               | Cooking anything without a recipe                            | Cocinar lo que sea sin receta                                          |

### 62. `curiosities.everyday_superpower`

Audience: general · No insight

|                 | pt-BR                                                   | en                                                          | es                                                    |
| --------------- | ------------------------------------------------------- | ----------------------------------------------------------- | ----------------------------------------------------- |
| **Question**    | **Que superpoder você escolheria só para o dia a dia?** | **Which superpower would you pick just for everyday life?** | **¿Qué superpoder elegirías solo para el día a día?** |
| `teleporting`   | Teletransporte: adeus, trânsito                         | Teleporting: goodbye, traffic                               | Teletransporte: adiós, tráfico                        |
| `pausing_time`  | Pausar o tempo quando quiser                            | Pausing time whenever I like                                | Pausar el tiempo cuando quiera                        |
| `reading_minds` | Ler mentes (só de vez em quando)                        | Reading minds (only now and then)                           | Leer mentes (solo de vez en cuando)                   |
| `never_tiring`  | Nunca sentir cansaço                                    | Never feeling tired                                         | No sentir cansancio nunca                             |

### 63. `curiosities.best_surprise`

Audience: general · No insight

|                           | pt-BR                                               | en                                                         | es                                                    |
| ------------------------- | --------------------------------------------------- | ---------------------------------------------------------- | ----------------------------------------------------- |
| **Question**              | **Qual destas surpresas mais alegraria o seu dia?** | **Which of these surprises would make your day the most?** | **¿Cuál de estas sorpresas te alegraría más el día?** |
| `trip_without_warning`    | Uma viagem curta, sem aviso                         | A short trip with no warning                               | Un viaje corto, sin aviso                             |
| `visit_from_someone_dear` | Uma visita inesperada e muito querida               | An unexpected visit from someone dear                      | Una visita inesperada y muy querida                   |
| `day_planned_for_me`      | Um dia inteiro planejado para mim                   | A whole day planned just for me                            | Un día entero planeado para mí                        |

### 64. `curiosities.unexpected_day_off`

Audience: general · No insight

|                      | pt-BR                                                               | en                                                            | es                                                                |
| -------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------- | ----------------------------------------------------------------- |
| **Question**         | **Se você ganhasse uma folga inesperada, como aproveitaria o dia?** | **If you got an unexpected day off, how would you spend it?** | **Si te dieran un día libre inesperado, ¿cómo lo aprovecharías?** |
| `sleeping_in`        | Dormindo até tarde, sem culpa                                       | Sleeping in, guilt-free                                       | Durmiendo hasta tarde, sin culpa                                  |
| `exploring_the_city` | Explorando um canto novo da cidade                                  | Exploring a new corner of the city                            | Explorando un rincón nuevo de la ciudad                           |
| `reviving_a_project` | Tirando um projeto da gaveta                                        | Dusting off a shelved project                                 | Sacando un proyecto del cajón                                     |

### 65. `curiosities.childhood_dream`

Audience: general · Insight: [`emotional_connection.curiosity`](#insights)

|                          | pt-BR                                         | en                                       | es                                           |
| ------------------------ | --------------------------------------------- | ---------------------------------------- | -------------------------------------------- |
| **Question**             | **Na infância, qual era o seu grande sonho?** | **As a child, what was your big dream?** | **En tu infancia, ¿cuál era tu gran sueño?** |
| `stage_or_screen`        | Brilhar nos palcos ou nas telas               | Shining on stage or screen               | Brillar en escenarios o pantallas            |
| `exploring_space_or_sea` | Explorar o espaço ou o fundo do mar           | Exploring space or the deep sea          | Explorar el espacio o el fondo del mar       |
| `caring_for_others`      | Cuidar de pessoas ou de animais               | Taking care of people or animals         | Cuidar de personas o animales                |
| `winning_championships`  | Ganhar campeonatos no esporte                 | Winning sports championships             | Ganar campeonatos deportivos                 |

### 66. `curiosities.little_quirk`

Audience: general · Insight: [`differences.not_a_problem`](#insights)

|                            | pt-BR                                                          | en                                                     | es                                                  |
| -------------------------- | -------------------------------------------------------------- | ------------------------------------------------------ | --------------------------------------------------- |
| **Question**               | **Qual destas pequenas esquisitices tem mais a ver com você?** | **Which of these little quirks sounds most like you?** | **¿Cuál de estas pequeñas rarezas va más contigo?** |
| `talking_to_things`        | Falo com plantas, objetos ou o carro                           | I talk to plants, objects or my car                    | Les hablo a plantas, objetos o al auto              |
| `narrating_my_life`        | Narro minha vida como num filme                                | I narrate my life like a film                          | Narro mi vida como en una película                  |
| `rehearsing_conversations` | Ensaio conversas antes de acontecerem                          | I rehearse conversations in advance                    | Ensayo conversaciones antes de tenerlas             |
| `sorting_by_colour`        | Organizo coisas por cor ou tamanho                             | I sort things by colour or size                        | Ordeno las cosas por color o tamaño                 |

### 67. `curiosities.day_in_another_era`

Audience: general · No insight

|                 | pt-BR                                                         | en                                                                 | es                                                           |
| --------------- | ------------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------ |
| **Question**    | **Se pudesse passar um dia em outra época, qual escolheria?** | **If you could spend a day in another era, which would you pick?** | **Si pudieras pasar un día en otra época, ¿cuál elegirías?** |
| `ancient_times` | A Antiguidade, entre pirâmides e templos                      | Ancient times, among pyramids and temples                          | La Antigüedad, entre pirámides y templos                     |
| `the_seventies` | Os anos 70, com discoteca e vinil                             | The ’70s, with disco and vinyl                                     | Los años 70, con música disco y vinilos                      |
| `far_future`    | Daqui a 200 anos, para ver no que deu                         | 200 years ahead, to see how it turned out                          | Dentro de 200 años, para ver cómo terminó                    |

### 68. `curiosities.guilty_pleasure`

Audience: general · Insight: [`respect.kind_humor`](#insights)

|                    | pt-BR                                                | en                                               | es                                                   |
| ------------------ | ---------------------------------------------------- | ------------------------------------------------ | ---------------------------------------------------- |
| **Question**       | **Qual destes prazeres culpados é mais a sua cara?** | **Which of these guilty pleasures is most you?** | **¿Cuál de estos placeres culposos va más contigo?** |
| `reality_shows`    | Maratonar reality shows                              | Binge-watching reality shows                     | Ver realities en maratón                             |
| `cheesy_songs`     | Cantar alto músicas bregas                           | Belting out cheesy songs                         | Cantar a gritos canciones cursis                     |
| `celebrity_gossip` | Acompanhar fofoca de famosos                         | Following celebrity gossip                       | Seguir los chismes de famosos                        |
| `same_film_again`  | Ver o mesmo filme pela décima vez                    | Watching the same film for the tenth time        | Ver la misma película por décima vez                 |

### 69. `curiosities.mystery_box`

Audience: general · No insight

|                       | pt-BR                                                                     | en                                                            | es                                                                     |
| --------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------- | ---------------------------------------------------------------------- |
| **Question**          | **Num jogo, você trocaria um prêmio garantido por uma caixa misteriosa?** | **In a game, would you swap a sure prize for a mystery box?** | **En un juego, ¿cambiarías un premio seguro por una caja misteriosa?** |
| `always`              | Sempre, o mistério é a graça                                              | Always; the mystery is the fun part                           | Siempre, el misterio es lo divertido                                   |
| `depends_on_prize`    | Depende do tamanho do prêmio                                              | Depends on how big the prize is                               | Depende de qué tan grande sea el premio                                |
| `keep_the_sure_thing` | Nunca, fico com o garantido                                               | Never; I’ll keep the sure thing                               | Nunca, me quedo con lo seguro                                          |

### 70. `curiosities.feelings_about_surprises`

Audience: general · Insight: [`communication.say_what_you_need`](#insights)

|                     | pt-BR                                        | en                                               | es                                                 |
| ------------------- | -------------------------------------------- | ------------------------------------------------ | -------------------------------------------------- |
| **Question**        | **No geral, como você se dá com surpresas?** | **In general, how do you feel about surprises?** | **En general, ¿cómo te llevas con las sorpresas?** |
| `love_them`         | Adoro, quanto mais inesperada melhor         | Love them; the more unexpected, the better       | Me encantan, cuanto más inesperadas, mejor         |
| `small_ones_only`   | Gosto das pequenas; das grandes, nem tanto   | Small ones yes, big ones not so much             | Las pequeñas sí; las grandes, no tanto             |
| `a_hint_please`     | Prefiro uma pista para me preparar           | I’d rather get a hint to prepare                 | Prefiero una pista para prepararme                 |
| `rather_know_ahead` | Prefiro saber tudo com antecedência          | I’d rather know everything ahead                 | Prefiero saberlo todo con anticipación             |

## 8. Intimacy and personal boundaries

`intimacy` · pt-BR: Intimidade e limites pessoais · en: Intimacy and personal boundaries · es: Intimidad y límites personales

> Proximidade, conforto e respeito, sem nada explícito.
>
> Closeness, comfort and respect, with nothing explicit.
>
> Cercanía, comodidad y respeto, sin nada explícito.

Insight topics at the end of a quiz: Consent, Boundaries.

### 71. `intimacy.signs_of_wanting_closeness`

Audience: mature · Insight: [`consent.ask_and_check`](#insights)

|                      | pt-BR                                                                    | en                                                                    | es                                                                  |
| -------------------- | ------------------------------------------------------------------------ | --------------------------------------------------------------------- | ------------------------------------------------------------------- |
| **Question**         | **Como você gosta que alguém mostre que quer ficar mais perto de você?** | **How do you like someone to show they’d like to get closer to you?** | **¿Cómo te gusta que alguien te muestre que quiere acercarse más?** |
| `saying_it_plainly`  | Dizendo com palavras, sem rodeios                                        | Saying it plainly, in words                                           | Diciéndolo con palabras, sin rodeos                                 |
| `small_gestures`     | Com pequenos gestos, aos poucos                                          | Through small gestures, bit by bit                                    | Con pequeños gestos, poco a poco                                    |
| `more_time_alone`    | Propondo mais tempo a sós                                                | Suggesting more time alone together                                   | Proponiendo más tiempo a solas                                      |
| `a_look_and_a_smile` | Com um olhar e um sorriso primeiro                                       | With a look and a smile first                                         | Con una mirada y una sonrisa primero                                |

### 72. `intimacy.being_asked_first`

Audience: mature · Insight: [`consent.silence_is_not_yes`](#insights)

|                         | pt-BR                                                                                | en                                                                               | es                                                                                       |
| ----------------------- | ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| **Question**            | **Antes de um primeiro beijo ou de um carinho novo, como você gosta que perguntem?** | **Before a first kiss or a new kind of affection, how do you like to be asked?** | **Antes de un primer beso o un gesto de cariño nuevo, ¿cómo te gusta que te pregunten?** |
| `directly`              | Direto: “posso?”                                                                     | Directly: “May I?”                                                               | Directo: “¿puedo?”                                                                       |
| `read_the_mood_and_ask` | Sentindo o clima e perguntando mesmo assim                                           | Reading the mood and asking anyway                                               | Leyendo el ambiente y preguntando igual                                                  |
| `talk_beforehand`       | Numa conversa antes, com leveza                                                      | In a light chat beforehand                                                       | En una charla previa, con naturalidad                                                    |
| `i_take_the_lead`       | Prefiro tomar a iniciativa                                                           | I’d rather make the first move                                                   | Prefiero tomar la iniciativa                                                             |

### 73. `intimacy.pace_of_closeness`

Audience: mature · No insight

|                | pt-BR                                                | en                                              | es                                                 |
| -------------- | ---------------------------------------------------- | ----------------------------------------------- | -------------------------------------------------- |
| **Question**   | **Em que ritmo você gosta que a intimidade cresça?** | **At what pace do you like closeness to grow?** | **¿A qué ritmo te gusta que crezca la intimidad?** |
| `slowly`       | Devagar, com tempo para confiar                      | Slowly, with time to build trust                | Despacio, con tiempo para confiar                  |
| `naturally`    | No ritmo natural, sem planejar                       | Naturally, without planning it                  | A su ritmo natural, sin planearlo                  |
| `agreed_steps` | Combinando cada passo numa conversa                  | Agreeing on each step by talking                | Acordando cada paso al conversar                   |

### 74. `intimacy.when_you_say_not_now`

Audience: mature · Insight: [`respect.no_pressure`](#insights)

|                               | pt-BR                                                                       | en                                                                               | es                                                                                 |
| ----------------------------- | --------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| **Question**                  | **Quando você diz “agora não” a um carinho, o que espera da outra pessoa?** | **When you say “not now” to affection, what do you hope the other person does?** | **Cuando dices “ahora no” a un gesto de cariño, ¿qué esperas de la otra persona?** |
| `respect_without_explanation` | Que respeite, sem pedir explicação                                          | Respects it, no explanation needed                                               | Que lo respete, sin pedir explicaciones                                            |
| `stay_close_another_way`      | Que fique por perto de outro jeito                                          | Stays close in another way                                                       | Que siga cerca de otra forma                                                       |
| `check_in_later`              | Que pergunte depois como estou                                              | Checks in with me later                                                          | Que luego me pregunte cómo estoy                                                   |
| `not_take_it_personally`      | Que não leve para o lado pessoal                                            | Doesn’t take it personally                                                       | Que no se lo tome como algo personal                                               |

### 75. `intimacy.feeling_at_ease`

Audience: mature · Insight: [`consent.any_time_stop`](#insights)

|                          | pt-BR                                                        | en                                                                  | es                                                                  |
| ------------------------ | ------------------------------------------------------------ | ------------------------------------------------------------------- | ------------------------------------------------------------------- |
| **Question**             | **O que mais te deixa à vontade num momento íntimo a dois?** | **What helps you feel most at ease in an intimate moment for two?** | **¿Qué te hace sentir más a gusto en un momento íntimo en pareja?** |
| `calm_and_unhurried`     | Um ambiente calmo e sem pressa                               | A calm setting and no rush                                          | Un ambiente tranquilo y sin prisa                                   |
| `deep_trust`             | Já ter muita confiança na pessoa                             | Already trusting the other person deeply                            | Tener ya mucha confianza en la otra persona                         |
| `lightness_and_laughter` | Leveza e algumas risadas                                     | Lightness and a few laughs                                          | Ligereza y algunas risas                                            |
| `free_to_change_my_mind` | Saber que posso mudar de ideia a qualquer hora               | Knowing I can change my mind anytime                                | Saber que puedo cambiar de idea cuando quiera                       |

### 76. `intimacy.saying_something_feels_off`

Audience: mature · Insight: [`boundaries.say_no_kindly`](#insights)

|                        | pt-BR                                                                           | en                                                                                          | es                                                                      |
| ---------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| **Question**           | **Se algo deixar você desconfortável num momento a dois, como prefere avisar?** | **If something makes you uncomfortable in a moment together, how would you rather say so?** | **Si algo te incomoda en un momento a solas, ¿cómo prefieres decirlo?** |
| `say_it_right_away`    | Falo na hora, com calma                                                         | I say it right away, calmly                                                                 | Lo digo en el momento, con calma                                        |
| `agreed_signal`        | Com um sinal que combinamos antes                                               | With a signal we agreed on                                                                  | Con una señal que acordamos antes                                       |
| `pause_and_talk_later` | Peço uma pausa e conversamos depois                                             | I ask for a pause and we talk later                                                         | Pido una pausa y lo hablamos después                                    |
| `lighten_the_mood`     | Mudo o clima com uma brincadeira                                                | I change the mood with a joke                                                               | Cambio el ambiente con una broma                                        |

### 77. `intimacy.sharing_the_past`

Audience: general · Insight: [`boundaries.healthy_limits`](#insights)

|                   | pt-BR                                                            | en                                                          | es                                                    |
| ----------------- | ---------------------------------------------------------------- | ----------------------------------------------------------- | ----------------------------------------------------- |
| **Question**      | **Sobre relacionamentos passados, quanto você gosta de contar?** | **How much do you like to share about past relationships?** | **¿Cuánto te gusta contar sobre relaciones pasadas?** |
| `tell_everything` | Tudo, sem segredos                                               | Everything, no secrets                                      | Todo, sin secretos                                    |
| `the_essentials`  | O essencial, quando surgir                                       | The essentials, when it comes up                            | Lo esencial, cuando surja                             |
| `leave_it_behind` | Prefiro deixar o passado para trás                               | I’d rather leave the past behind                            | Prefiero dejar el pasado atrás                        |

### 78. `intimacy.posting_about_us`

Audience: general · Insight: [`boundaries.digital`](#insights)

|                      | pt-BR                                                            | en                                                                         | es                                                               |
| -------------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| **Question**         | **O que você acha de postar sobre a relação nas redes sociais?** | **How do you feel about posting about your relationship on social media?** | **¿Qué opinas de publicar sobre la relación en redes sociales?** |
| `share_good_moments` | Gosto de compartilhar os bons momentos                           | I like sharing the good moments                                            | Me gusta compartir los buenos momentos                           |
| `agree_first`        | Tudo bem, desde que a gente combine antes                        | Fine, as long as we agree first                                            | Bien, siempre que lo acordemos antes                             |
| `now_and_then`       | De vez em quando, algo bem discreto                              | Now and then, something low-key                                            | De vez en cuando, algo discreto                                  |
| `keep_it_offline`    | Prefiro manter fora das redes                                    | I’d rather keep it offline                                                 | Prefiero dejarla fuera de las redes                              |

### 79. `intimacy.talking_about_limits`

Audience: general · Insight: [`boundaries.boundaries_change`](#insights)

|                     | pt-BR                                                         | en                                                            | es                                                     |
| ------------------- | ------------------------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------ |
| **Question**        | **Como você prefere falar sobre os seus limites com alguém?** | **How would you rather talk about your limits with someone?** | **¿Cómo prefieres hablar de tus límites con alguien?** |
| `early_on`          | Logo no começo, para não ficar dúvida                         | Early on, so there’s no doubt                                 | Desde el principio, para que no haya dudas             |
| `as_things_come_up` | Aos poucos, conforme as situações surgem                      | Bit by bit, as things come up                                 | Poco a poco, según surjan las situaciones              |
| `by_message`        | Por mensagem, com tempo para pensar                           | By message, with time to think                                | Por mensaje, con tiempo para pensar                    |

### 80. `intimacy.phone_privacy`

Audience: general · Insight: [`trust.privacy_and_trust`](#insights)

|                        | pt-BR                                                    | en                                                   | es                                                        |
| ---------------------- | -------------------------------------------------------- | ---------------------------------------------------- | --------------------------------------------------------- |
| **Question**           | **Numa relação, como você vê a privacidade do celular?** | **In a relationship, how do you see phone privacy?** | **En una relación, ¿cómo ves la privacidad del celular?** |
| `each_keeps_their_own` | Cada um com o seu, sem espiar                            | Each keeps their own, no peeking                     | Cada quien con el suyo, sin espiar                        |
| `show_if_asked`        | Mostro se pedirem, sem problema                          | I’ll show mine if asked, no problem                  | Lo muestro si me lo piden, sin problema                   |
| `fully_shared`         | Senhas compartilhadas, nada a esconder                   | Shared passcodes, nothing to hide                    | Contraseñas compartidas, nada que ocultar                 |

## 9. Couples and shared experiences

`shared` · pt-BR: Vida a dois e experiências · en: Couples and shared experiences · es: Vida en pareja y experiencias

> Rotinas, aventuras e o que vocês vivem juntos.
>
> Routines, adventures and what you share.
>
> Rutinas, aventuras y lo que viven juntos.

Insight topics at the end of a quiz: Maintaining connection, Differences.

### 81. `shared.rainy_sunday`

Audience: general · Insight: [`maintaining_connection.quality_time`](#insights)

|                    | pt-BR                                          | en                                           | es                                                |
| ------------------ | ---------------------------------------------- | -------------------------------------------- | ------------------------------------------------- |
| **Question**       | **Domingo chuvoso a dois: qual é o programa?** | **A rainy Sunday for two: what’s the plan?** | **Domingo lluvioso en pareja: ¿cuál es el plan?** |
| `film_marathon`    | Maratona de filmes debaixo da coberta          | A film marathon under a blanket              | Maratón de películas bajo una manta               |
| `new_recipe`       | Inventar uma receita nova a dois               | Trying a new recipe together                 | Probar una receta nueva en pareja                 |
| `board_games`      | Jogos de tabuleiro e petiscos                  | Board games and snacks                       | Juegos de mesa y algo para picar                  |
| `walk_in_the_rain` | Sair mesmo assim e tomar chuva                 | Going out anyway and getting soaked          | Salir igual y mojarse con la lluvia               |

### 82. `shared.best_place_for_two`

Audience: general · No insight

|                 | pt-BR                                                   | en                                                      | es                                                   |
| --------------- | ------------------------------------------------------- | ------------------------------------------------------- | ---------------------------------------------------- |
| **Question**    | **Para um programa a dois, onde você se diverte mais?** | **For a plan for two, where do you have the most fun?** | **Para un plan en pareja, ¿dónde te diviertes más?** |
| `at_home`       | Em casa, no aconchego                                   | At home, nice and cosy                                  | En casa, con comodidad                               |
| `somewhere_new` | Num lugar novo da cidade                                | Somewhere new in town                                   | En un lugar nuevo de la ciudad                       |
| `outdoors`      | Ao ar livre, no meio do verde                           | Outdoors, surrounded by green                           | Al aire libre, entre árboles                         |

### 83. `shared.travel_style`

Audience: general · No insight

|                  | pt-BR                                        | en                                        | es                                             |
| ---------------- | -------------------------------------------- | ----------------------------------------- | ---------------------------------------------- |
| **Question**     | **Numa viagem a dois, qual é o seu estilo?** | **On a trip for two, what’s your style?** | **En un viaje en pareja, ¿cuál es tu estilo?** |
| `full_itinerary` | Roteiro pronto, hora a hora                  | A full itinerary, hour by hour            | Itinerario completo, hora por hora             |
| `loose_plan`     | Alguns planos e muito improviso              | A few plans, lots of improvising          | Algunos planes y mucha improvisación           |
| `pure_rest`      | Descansar e quase não fazer nada             | Resting and doing next to nothing         | Descansar y no hacer casi nada                 |
| `adventure`      | Aventura: trilha, mergulho, emoção           | Adventure: hikes, diving, thrills         | Aventura: senderismo, buceo, emoción           |

### 84. `shared.splitting_chores`

Audience: general · Insight: [`expectations.check_in`](#insights)

|                 | pt-BR                                             | en                                                   | es                                                  |
| --------------- | ------------------------------------------------- | ---------------------------------------------------- | --------------------------------------------------- |
| **Question**    | **Como você prefere dividir as tarefas da casa?** | **How would you rather split the household chores?** | **¿Cómo prefieres repartir las tareas de la casa?** |
| `by_preference` | Cada um faz o que gosta mais                      | Each does what they like best                        | Cada quien hace lo que más le gusta                 |
| `taking_turns`  | Revezando, uma semana cada um                     | Taking turns, week by week                           | Turnándonos, una semana cada quien                  |
| `all_together`  | Tudo a dois, com música alta                      | All together, with music on loud                     | Todo en pareja, con música a todo volumen           |
| `clear_list`    | Uma lista clara de quem faz o quê                 | A clear list of who does what                        | Una lista clara de quién hace qué                   |

### 85. `shared.new_activity_together`

Audience: general · Insight: [`maintaining_connection.novelty`](#insights)

|                 | pt-BR                                               | en                                                           | es                                                         |
| --------------- | --------------------------------------------------- | ------------------------------------------------------------ | ---------------------------------------------------------- |
| **Question**    | **Que atividade nova você toparia começar a dois?** | **What new activity would you be up for starting together?** | **¿Qué actividad nueva te animarías a empezar en pareja?** |
| `dance_classes` | Aulas de dança                                      | Dance classes                                                | Clases de baile                                            |
| `a_sport`       | Um esporte, como corrida ou escalada                | A sport, like running or climbing                            | Un deporte, como correr o escalar                          |
| `volunteering`  | Trabalho voluntário                                 | Volunteering                                                 | Voluntariado                                               |

### 86. `shared.celebrating_good_news`

Audience: general · No insight

|                       | pt-BR                                                                   | en                                                              | es                                                                       |
| --------------------- | ----------------------------------------------------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------ |
| **Question**          | **Quando chega uma boa notícia, qual é a comemoração ideal para você?** | **When good news arrives, what’s your ideal way to celebrate?** | **Cuando llega una buena noticia, ¿cuál es tu forma ideal de celebrar?** |
| `special_dinner`      | Um jantar especial a dois                                               | A special dinner for two                                        | Una cena especial para dos                                               |
| `party_with_everyone` | Uma festa com todo mundo                                                | A party with everyone                                           | Una fiesta con todo el mundo                                             |
| `weekend_getaway`     | Uma escapada de fim de semana                                           | A weekend getaway                                               | Una escapada de fin de semana                                            |

### 87. `shared.little_ritual`

Audience: general · Insight: [`maintaining_connection.rituals`](#insights)

|                             | pt-BR                                                     | en                                                           | es                                                   |
| --------------------------- | --------------------------------------------------------- | ------------------------------------------------------------ | ---------------------------------------------------- |
| **Question**                | **Qual pequeno ritual a dois você mais gostaria de ter?** | **Which little ritual for two would you most like to have?** | **¿Qué pequeño ritual en pareja te gustaría tener?** |
| `slow_breakfast`            | Um café da manhã sem pressa                               | An unhurried breakfast                                       | Un desayuno sin prisa                                |
| `evening_walk`              | Uma caminhada no fim do dia                               | A walk at the end of the day                                 | Una caminata al final del día                        |
| `weekly_date`               | Um encontro fixo toda semana                              | A standing weekly date                                       | Una cita fija cada semana                            |
| `best_and_worst_of_the_day` | Contar o melhor e o pior do dia                           | Sharing the best and worst of the day                        | Contarnos lo mejor y lo peor del día                 |

### 88. `shared.balance_with_friends_and_family`

Audience: general · No insight

|                        | pt-BR                                                                  | en                                                                       | es                                                                      |
| ---------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------ | ----------------------------------------------------------------------- |
| **Question**           | **Como você gosta de equilibrar o tempo a dois com amigos e família?** | **How do you like to balance time as a couple with friends and family?** | **¿Cómo te gusta equilibrar el tiempo en pareja con amigos y familia?** |
| `mostly_the_two_of_us` | Mais tempo a dois, com os outros às vezes                              | Mostly the two of us, others sometimes                                   | Más tiempo en pareja, con los demás a veces                             |
| `half_and_half`        | Metade a dois, metade com a turma                                      | Half just us, half with everyone                                         | Mitad en pareja, mitad con los demás                                    |
| `full_house`           | Gosto de casa cheia quase sempre                                       | I like a full house most of the time                                     | Me gusta la casa llena casi siempre                                     |

### 89. `shared.experience_to_share`

Audience: general · No insight

|                           | pt-BR                                                                       | en                                                                            | es                                                                 |
| ------------------------- | --------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| **Question**              | **Qual experiência você mais gostaria de viver a dois pelo menos uma vez?** | **Which experience would you most like to share with someone at least once?** | **¿Qué experiencia te gustaría vivir en pareja al menos una vez?** |
| `northern_lights`         | Ver a aurora boreal                                                         | Seeing the northern lights                                                    | Ver la aurora boreal                                               |
| `hot_air_balloon`         | Voar de balão ao amanhecer                                                  | A hot-air balloon ride at dawn                                                | Volar en globo al amanecer                                         |
| `camping_under_the_stars` | Acampar sob um céu cheio de estrelas                                        | Camping under a sky full of stars                                             | Acampar bajo un cielo lleno de estrellas                           |

### 90. `shared.stay_in_or_go_out`

Audience: general · Insight: [`differences.compromise`](#insights)

|                  | pt-BR                                                                            | en                                                                                    | es                                                                                      |
| ---------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| **Question**     | **Se você quer sair e a outra pessoa quer ficar em casa, o que costuma propor?** | **If you want to go out and the other person wants to stay in, what do you suggest?** | **Si quieres salir y la otra persona prefiere quedarse en casa, ¿qué sueles proponer?** |
| `take_turns`     | Revezar: hoje do seu jeito, depois do meu                                        | Take turns: your way today, mine next time                                            | Turnarnos: hoy a tu manera, luego a la mía                                              |
| `middle_ground`  | Meio-termo: chamar amigos para casa                                              | Meet halfway: have friends over                                                       | Término medio: invitar amigos a casa                                                    |
| `each_their_own` | Cada um faz o que quer e depois a gente se vê                                    | Each does their thing, then we meet up                                                | Cada quien hace lo suyo y luego nos vemos                                               |
| `stay_in`        | Fico em casa, sair pode esperar                                                  | I stay in; going out can wait                                                         | Me quedo en casa, salir puede esperar                                                   |

## 10. Compatibility and the future

`future` · pt-BR: Compatibilidade e futuro · en: Compatibility and the future · es: Compatibilidad y futuro

> Planos, sonhos e o ritmo de cada um.
>
> Plans, dreams and each person’s pace.
>
> Planes, sueños y el ritmo de cada uno.

Insight topics at the end of a quiz: Expectations, Communication.

### 91. `future.where_to_live`

Audience: general · No insight

|                   | pt-BR                                                 | en                                                             | es                                                   |
| ----------------- | ----------------------------------------------------- | -------------------------------------------------------------- | ---------------------------------------------------- |
| **Question**      | **Onde você se imagina morando daqui a alguns anos?** | **Where do you picture yourself living a few years from now?** | **¿Dónde te imaginas viviendo dentro de unos años?** |
| `big_city`        | Numa cidade grande e agitada                          | In a big, busy city                                            | En una ciudad grande y movida                        |
| `small_town`      | Numa cidade pequena e tranquila                       | In a small, quiet town                                         | En un pueblo pequeño y tranquilo                     |
| `close_to_nature` | Perto da natureza, na praia ou na serra               | Close to nature, by the sea or in the hills                    | Cerca de la naturaleza, en el mar o la montaña       |
| `another_country` | Em outro país, quem sabe                              | In another country, who knows                                  | En otro país, quién sabe                             |

### 92. `future.life_priority`

Audience: general · No insight

|                         | pt-BR                                            | en                                               | es                                                   |
| ----------------------- | ------------------------------------------------ | ------------------------------------------------ | ---------------------------------------------------- |
| **Question**            | **Nesta fase da vida, qual é a sua prioridade?** | **At this stage of life, what’s your priority?** | **En esta etapa de tu vida, ¿cuál es tu prioridad?** |
| `career_growth`         | Crescer na carreira                              | Growing in my career                             | Crecer en mi carrera                                 |
| `work_life_balance`     | Equilíbrio entre trabalho e vida pessoal         | Balancing work and personal life                 | Equilibrio entre trabajo y vida personal             |
| `still_figuring_it_out` | Ainda estou descobrindo                          | Still figuring it out                            | Todavía lo estoy descubriendo                        |

### 93. `future.money_style`

Audience: general · Insight: [`differences.complement`](#insights)

|                        | pt-BR                                                    | en                                            | es                                                           |
| ---------------------- | -------------------------------------------------------- | --------------------------------------------- | ------------------------------------------------------------ |
| **Question**           | **Qual frase descreve melhor o seu jeito com dinheiro?** | **Which best describes your way with money?** | **¿Qué frase describe mejor tu manera de llevar el dinero?** |
| `save_for_plans`       | Guardo para planos de longo prazo                        | I save for long-term plans                    | Ahorro para planes a largo plazo                             |
| `spend_on_experiences` | Gasto com experiências, não com coisas                   | I spend on experiences, not things            | Gasto en experiencias, no en cosas                           |
| `a_bit_of_both`        | Um pouco de cada, com tudo anotado                       | A bit of both, keeping track                  | Un poco de cada cosa, con todo anotado                       |

### 94. `future.sharing_expenses`

Audience: general · Insight: [`communication.timing_matters`](#insights)

|                 | pt-BR                                                            | en                                                                        | es                                                               |
| --------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| **Question**    | **Numa relação séria, como você prefere organizar as despesas?** | **In a serious relationship, how would you like to handle shared costs?** | **En una relación seria, ¿cómo prefieres organizar los gastos?** |
| `split_evenly`  | Meio a meio em tudo                                              | Fifty-fifty on everything                                                 | Mitad y mitad en todo                                            |
| `in_proportion` | Cada um contribui conforme o que ganha                           | Each pays in proportion to income                                         | Cada quien aporta según lo que gana                              |
| `fully_pooled`  | Tudo junto numa conta só                                         | Everything pooled in one account                                          | Todo junto en una sola cuenta                                    |
| `not_sure_yet`  | Ainda não pensei nisso                                           | I haven’t thought about it yet                                            | Todavía no lo he pensado                                         |

### 95. `future.commitment_pace`

Audience: general · Insight: [`expectations.pace`](#insights)

|                  | pt-BR                                                   | en                                                 | es                                                    |
| ---------------- | ------------------------------------------------------- | -------------------------------------------------- | ----------------------------------------------------- |
| **Question**     | **Quando o assunto é compromisso, qual é o seu ritmo?** | **When it comes to commitment, what’s your pace?** | **Cuando se trata de compromiso, ¿cuál es tu ritmo?** |
| `when_i_know`    | Quando eu sei, eu sei: vou rápido                       | When I know, I know: I move fast                   | Cuando lo sé, lo sé: voy rápido                       |
| `step_by_step`   | Passo a passo, sem pular etapas                         | Step by step, no skipping stages                   | Paso a paso, sin saltarme etapas                      |
| `plenty_of_time` | Devagar, preciso de bastante tempo                      | Slowly; I need plenty of time                      | Despacio, necesito bastante tiempo                    |
| `no_labels`      | Prefiro viver sem pensar em rótulos                     | I’d rather not think about labels                  | Prefiero vivirlo sin pensar en etiquetas              |

### 96. `future.having_children`

Audience: general · Insight: [`communication.ask_open_questions`](#insights)

|                   | pt-BR                                  | en                                         | es                                  |
| ----------------- | -------------------------------------- | ------------------------------------------ | ----------------------------------- |
| **Question**      | **O que você pensa sobre ter filhos?** | **How do you feel about having children?** | **¿Qué piensas sobre tener hijos?** |
| `want_them`       | Quero, de um jeito ou de outro         | I want them, one way or another            | Quiero, de una forma u otra         |
| `already_have`    | Já tenho filhos                        | I already have children                    | Ya tengo hijos                      |
| `still_deciding`  | Talvez, ainda estou decidindo          | Maybe; I’m still deciding                  | Tal vez, todavía lo estoy pensando  |
| `not_in_my_plans` | Não fazem parte dos meus planos        | They’re not part of my plans               | No están en mis planes              |

### 97. `future.pets`

Audience: general · No insight

|                      | pt-BR                                               | en                                       | es                                           |
| -------------------- | --------------------------------------------------- | ---------------------------------------- | -------------------------------------------- |
| **Question**         | **Animais de estimação fazem parte do seu futuro?** | **Are pets part of your future?**        | **¿Las mascotas forman parte de tu futuro?** |
| `already_do`         | Já fazem, não vivo sem                              | Already; I can’t live without them       | Ya son parte, no vivo sin ellas              |
| `someday`            | Sim, quero ter um dia                               | Yes, I’d love one someday                | Sí, quiero tener una algún día               |
| `other_peoples_pets` | Gosto, mas na casa dos outros                       | I like them, but in other people’s homes | Me gustan, pero en casa ajena                |

### 98. `future.family_in_daily_life`

Audience: general · No insight

|                     | pt-BR                                                                 | en                                                                      | es                                                                         |
| ------------------- | --------------------------------------------------------------------- | ----------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| **Question**        | **No futuro, quão presente você imagina a família no seu dia a dia?** | **How involved would you like family to be in your future day-to-day?** | **En el futuro, ¿qué tan presente imaginas a la familia en tu día a día?** |
| `very_involved`     | Bem presente: almoço de domingo toda semana                           | Very: Sunday lunch every week                                           | Muy presente: almuerzo dominical cada semana                               |
| `frequent_visits`   | Visitas frequentes, cada um na sua casa                               | Frequent visits, each in their own home                                 | Visitas frecuentes, cada quien en su casa                                  |
| `special_occasions` | Encontros em datas especiais                                          | Get-togethers on special occasions                                      | Encuentros en fechas especiales                                            |
| `chosen_family`     | Minha família são os amigos que escolhi                               | My family is the friends I’ve chosen                                    | Mi familia son los amigos que elegí                                        |

### 99. `future.dream_for_next_years`

Audience: general · No insight

|                     | pt-BR                                                          | en                                                       | es                                                      |
| ------------------- | -------------------------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------- |
| **Question**        | **Qual destes sonhos mais combina com os seus próximos anos?** | **Which of these dreams best fits your next few years?** | **¿Cuál de estos sueños va más con tus próximos años?** |
| `a_place_of_my_own` | Ter um cantinho só meu                                         | Having a place of my own                                 | Tener un lugar propio                                   |
| `see_the_world`     | Conhecer muitos lugares do mundo                               | Seeing lots of the world                                 | Conocer muchos lugares del mundo                        |
| `own_business`      | Abrir o meu próprio negócio                                    | Starting my own business                                 | Abrir mi propio negocio                                 |

### 100. `future.long_term_shape`

Audience: general · Insight: [`expectations.say_them_out_loud`](#insights)

|                   | pt-BR                                                       | en                                                            | es                                                |
| ----------------- | ----------------------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------- |
| **Question**      | **Como você imagina uma relação de longo prazo para você?** | **How do you picture a long-term relationship for yourself?** | **¿Cómo te imaginas una relación a largo plazo?** |
| `marriage`        | Casamento, com festa e tudo                                 | Marriage, party and all                                       | Matrimonio, con fiesta y todo                     |
| `living_together` | Morar junto, sem precisar de papel                          | Living together, no paperwork needed                          | Vivir en pareja, sin papeles de por medio         |
| `separate_homes`  | Cada um na sua casa, com muita parceria                     | Separate homes, plenty of closeness                           | Cada quien en su casa, con mucha complicidad      |
| `not_sure_yet`    | Ainda não sei, vou descobrindo                              | Not sure yet; I’ll find out as I go                           | Aún no lo sé, lo iré descubriendo                 |

## Insights

36 insights, four for each topic. Every label is used.

| Label          | pt-BR                 | en                       | es                        |
| -------------- | --------------------- | ------------------------ | ------------------------- |
| `did_you_know` | Você sabia?           | Did you know?            | ¿Sabías que…?             |
| `between_you`  | Entre vocês           | Between you              | Entre ustedes             |
| `couple_tip`   | Uma dica para o casal | A tip for the two of you | Un consejo para la pareja |
| `talk_later`   | Para conversar depois | To talk about later      | Para conversar después    |

### Communication (4)

**`communication.listen_to_understand`** · Did you know? (`did_you_know`) · after `attraction.wins_you_over`, `communication.when_venting`, `trust.hard_day_support`

- pt-BR: Ouvir para entender é diferente de ouvir só para responder. Repetir com as próprias palavras o que a outra pessoa disse mostra que a escuta foi de verdade.
- en: Listening to understand is different from listening just to reply. Putting what you heard into your own words shows the other person you were truly listening.
- es: Escuchar para entender no es lo mismo que escuchar solo para responder. Repetir con palabras propias lo que dijo la otra persona demuestra que la escucha fue real.

**`communication.ask_open_questions`** · A tip for the two of you (`couple_tip`) · after `future.having_children`

- pt-BR: Perguntas abertas, como “qual foi a melhor parte do seu dia?”, convidam a contar muito mais do que um sim ou não. Experimentem hoje mesmo.
- en: Open questions, like “what was the best part of your day?”, invite much more than a yes or no. Try one on each other today.
- es: Las preguntas abiertas, como “¿qué fue lo mejor de tu día?”, invitan a contar mucho más que un sí o un no. Pruébenlo hoy mismo.

**`communication.timing_matters`** · To talk about later (`talk_later`) · after `communication.time_after_argument`, `future.sharing_expenses`

- pt-BR: Conversas importantes rendem mais num momento calmo, sem pressa e longe do calor de uma discussão. Qual é o melhor momento para vocês falarem de algo sério?
- en: Important conversations go better at a calm moment, with no rush and away from the heat of an argument. When is the best time for you two to talk about something serious?
- es: Las conversaciones importantes fluyen mejor en un momento tranquilo, sin prisa y lejos del calor de una discusión. ¿Cuál es el mejor momento para que hablen de algo serio?

**`communication.say_what_you_need`** · Between you (`between_you`) · after `communication.asking_for_what_you_need`, `curiosities.feelings_about_surprises`

- pt-BR: Ninguém lê pensamentos. Dizer com clareza o que você precisa, em vez de esperar que a outra pessoa adivinhe, poupa frustração dos dois lados.
- en: Nobody can read minds. Saying clearly what you need, instead of hoping the other person will guess, saves frustration on both sides.
- es: Nadie lee la mente. Decir con claridad lo que necesitas, en lugar de esperar que la otra persona lo adivine, evita frustraciones de ambos lados.

### Trust (4)

**`trust.small_promises`** · Did you know? (`did_you_know`) · after `trust.what_builds_trust`

- pt-BR: A confiança costuma nascer mais de pequenas promessas cumpridas, dia após dia, do que de grandes gestos. Ligar quando disse que ia ligar também conta.
- en: Trust tends to grow more from small promises kept, day after day, than from grand gestures. Calling when you said you would counts too.
- es: La confianza suele crecer más con pequeñas promesas cumplidas, día tras día, que con grandes gestos. Llamar cuando dijiste que llamarías también cuenta.

**`trust.consistency`** · Between you (`between_you`) · after `trust.peace_of_mind`

- pt-BR: Quando palavras e atitudes andam no mesmo passo, fica mais fácil sentir segurança. É nos detalhes do dia a dia que essa coerência aparece.
- en: When words and actions move in step, it’s easier to feel safe. That consistency shows up in the small details of everyday life.
- es: Cuando las palabras y los actos van al mismo paso, es más fácil sentir seguridad. Esa coherencia se nota en los pequeños detalles de cada día.

**`trust.repair_after_mistakes`** · A tip for the two of you (`couple_tip`) · after `communication.apology_that_works`, `trust.rebuilding_trust`

- pt-BR: Um bom pedido de desculpas diz o que aconteceu, reconhece como isso afetou a outra pessoa e mostra o que vai mudar. Um “desculpa, mas…” costuma apagar o resto.
- en: A good apology names what happened, recognises how it affected the other person and says what will change. A “sorry, but…” tends to undo the rest.
- es: Una buena disculpa nombra lo que pasó, reconoce cómo afectó a la otra persona y dice qué va a cambiar. Un “perdón, pero…” suele borrar todo lo demás.

**`trust.privacy_and_trust`** · To talk about later (`talk_later`) · after `intimacy.phone_privacy`

- pt-BR: Confiar não quer dizer abrir mão de toda privacidade. Que tal conversarem depois sobre o que cada pessoa considera só seu, como o celular, as senhas ou certas conversas?
- en: Trusting each other doesn’t mean giving up all privacy. Why not talk later about what each of you considers private, like your phone, passwords or certain conversations?
- es: Confiar no significa renunciar a toda privacidad. ¿Qué tal si luego hablan de lo que cada quien considera privado, como el celular, las contraseñas o ciertas conversaciones?

### Respect (4)

**`respect.different_opinions`** · Did you know? (`did_you_know`) · after `communication.voicing_disagreement`

- pt-BR: Dá para discordar com respeito falando da situação ou da atitude, e não de quem a pessoa é. “O seu atraso me chateou” é bem diferente de “você é irresponsável”.
- en: You can disagree respectfully by talking about the situation or the action, not about who the person is. “It upset me that you were late” is very different from “you’re irresponsible”.
- es: Se puede discrepar con respeto hablando de la situación o de la acción, no de quién es la persona. “Me molestó que llegaras tarde” es muy distinto de “eres irresponsable”.

**`respect.no_pressure`** · Between you (`between_you`) · after `romance.public_affection`, `intimacy.when_you_say_not_now`

- pt-BR: Um “agora não” merece o mesmo respeito que um “sim”. Aceitar sem insistir mostra que a vontade da outra pessoa importa de verdade.
- en: A “not now” deserves the same respect as a “yes”. Accepting it without pushing shows that the other person’s wishes truly matter.
- es: Un “ahora no” merece el mismo respeto que un “sí”. Aceptarlo sin insistir demuestra que los deseos de la otra persona de verdad importan.

**`respect.kind_humor`** · A tip for the two of you (`couple_tip`) · after `communication.joke_in_argument`, `curiosities.guilty_pleasure`

- pt-BR: Humor bom é rir com a outra pessoa, nunca dela. Em temas sensíveis, vale checar se aquela brincadeira ainda tem graça para vocês.
- en: Good humour means laughing with each other, never at each other. On sensitive topics, it’s worth checking whether a joke is still funny for both of you.
- es: El buen humor es reírse con la otra persona, nunca de ella. En temas sensibles, vale la pena preguntar si esa broma todavía les hace gracia a ustedes.

**`respect.individual_space`** · To talk about later (`talk_later`) · after `preferences.recharge`, `expectations.shared_free_time`

- pt-BR: Manter amizades, interesses e um tempo só para si faz bem para o casal. Que tal conversarem depois sobre os espaços que cada pessoa quer preservar?
- en: Keeping your own friends, interests and time to yourself is good for a couple. Why not talk later about the space each of you wants to keep?
- es: Mantener amistades, intereses y un tiempo propio le hace bien a la pareja. ¿Qué tal si luego conversan sobre los espacios que cada quien quiere cuidar?

### Consent (4)

**`consent.ongoing`** · Did you know? (`did_you_know`) · only at the end of a quiz

- pt-BR: Consentimento é um sim livre, claro e com vontade, e ele pode mudar a qualquer momento. Um sim de antes não vale automaticamente para agora.
- en: Consent is a free, clear and enthusiastic yes, and it can change at any moment. A yes from earlier doesn’t automatically apply to now.
- es: El consentimiento es un sí libre, claro y con ganas, y puede cambiar en cualquier momento. Un sí de antes no vale automáticamente para ahora.

**`consent.ask_and_check`** · A tip for the two of you (`couple_tip`) · after `intimacy.signs_of_wanting_closeness`

- pt-BR: Perguntar “está bom para você?” é uma forma de cuidado e não quebra o clima. Muitas vezes, é justamente o que deixa o momento mais leve para vocês.
- en: Asking “is this good for you?” is a way of caring, and it doesn’t spoil the mood. Often it’s exactly what makes the moment more relaxed for you both.
- es: Preguntar “¿así está bien para ti?” es una forma de cuidado y no rompe el ambiente. Muchas veces es justo lo que hace que el momento sea más tranquilo para ustedes.

**`consent.silence_is_not_yes`** · Between you (`between_you`) · after `intimacy.being_asked_first`

- pt-BR: Silêncio, hesitação ou um “pode ser” não são um sim. Nessas horas, vale fazer uma pausa e perguntar com carinho como a outra pessoa está se sentindo.
- en: Silence, hesitation or an “I guess so” isn’t a yes. In those moments, pause and gently ask how the other person is feeling.
- es: El silencio, la duda o un “bueno, puede ser” no son un sí. En esos momentos, vale la pena hacer una pausa y preguntar con cariño cómo se siente la otra persona.

**`consent.any_time_stop`** · To talk about later (`talk_later`) · after `intimacy.feeling_at_ease`

- pt-BR: Qualquer pessoa pode parar a qualquer momento, mesmo depois de ter dito sim, sem precisar se justificar. Que tal combinarem depois um jeito simples de sinalizar isso?
- en: Either of you can stop at any time, even after saying yes, without needing to explain why. Why not agree later on a simple way to signal it?
- es: Cualquiera puede parar en cualquier momento, incluso después de haber dicho que sí, sin tener que justificarse. ¿Qué tal si luego acuerdan una forma sencilla de indicarlo?

### Emotional connection (4)

**`emotional_connection.bids_for_attention`** · Did you know? (`did_you_know`) · after `romance.thoughtful_detail`

- pt-BR: Pequenos convites do dia a dia, como “olha isso!”, são jeitos de pedir atenção. Responder com interesse, mesmo que rápido, aproxima mais do que parece.
- en: Small everyday invitations like “look at this!” are ways of asking for attention. Turning towards them with interest, even briefly, builds more closeness than it seems.
- es: Las pequeñas invitaciones de cada día, como “¡mira esto!”, son formas de pedir atención. Responder con interés, aunque sea un momento, acerca más de lo que parece.

**`emotional_connection.share_feelings`** · A tip for the two of you (`couple_tip`) · after `expectations.jealousy`, `trust.handling_jealousy`

- pt-BR: “Senti que fiquei de fora” abre uma conversa; “você sempre me deixa de fora” começa uma defesa. Falar do que você sente é mais fácil de ouvir do que uma acusação.
- en: “I felt left out” opens a conversation; “you always leave me out” starts a defence. Talking about how you feel is easier to hear than an accusation.
- es: “Sentí que me dejaste de lado” abre una conversación; “siempre me dejas de lado” provoca una defensa. Hablar de lo que sientes es más fácil de escuchar que una acusación.

**`emotional_connection.vulnerability`** · Between you (`between_you`) · after `attraction.first_date_butterflies`, `trust.safe_to_open_up`

- pt-BR: Mostrar uma insegurança ou um medo, no seu tempo, costuma aproximar as pessoas. Não precisa ser tudo de uma vez: um passo pequeno já diz muito.
- en: Sharing an insecurity or a fear, at your own pace, often brings people closer. It doesn’t have to be all at once: one small step already says a lot.
- es: Mostrar una inseguridad o un miedo, a tu propio ritmo, suele acercar a las personas. No tiene que ser todo de una vez: un pequeño paso ya dice mucho.

**`emotional_connection.curiosity`** · To talk about later (`talk_later`) · after `attraction.chemistry`, `curiosities.childhood_dream`

- pt-BR: As pessoas mudam com o tempo, e manter a curiosidade é um jeito de continuar descobrindo quem está ao seu lado. O que cada pessoa ainda gostaria de saber sobre a outra?
- en: People keep changing, and staying curious is a way to keep discovering the person beside you. What would each of you still like to learn about the other?
- es: Las personas cambian con el tiempo, y mantener la curiosidad es una forma de seguir descubriendo a quien está a tu lado. ¿Qué le gustaría saber todavía a cada quien de la otra persona?

### Boundaries (4)

**`boundaries.healthy_limits`** · Did you know? (`did_you_know`) · after `intimacy.sharing_the_past`

- pt-BR: Limites não são muros: eles mostram como cada pessoa gosta de ser tratada. Respeitá-los protege a relação, em vez de distanciar vocês.
- en: Boundaries aren’t walls: they show how each person likes to be treated. Respecting them protects the relationship rather than pushing you apart.
- es: Los límites no son muros: muestran cómo le gusta a cada persona que la traten. Respetarlos cuida la relación, en vez de distanciarla.

**`boundaries.say_no_kindly`** · A tip for the two of you (`couple_tip`) · after `intimacy.saying_something_feels_off`

- pt-BR: Dá para dizer não com carinho e firmeza ao mesmo tempo. Se quiser, um “isso não, mas que tal…?” deixa o limite claro e ainda abre outra possibilidade.
- en: You can say no kindly and firmly at the same time. If you like, a “not that, but how about…?” makes the limit clear and still opens another possibility.
- es: Se puede decir que no con cariño y firmeza a la vez. Si quieres, un “eso no, pero ¿qué tal si…?” deja claro el límite y además abre otra posibilidad.

**`boundaries.boundaries_change`** · To talk about later (`talk_later`) · after `intimacy.talking_about_limits`

- pt-BR: Limites podem mudar com o tempo e com a confiança, em qualquer direção. Que tal, de vez em quando, conversarem sobre o que continua igual e o que mudou?
- en: Boundaries can shift with time and trust, in either direction. Why not talk now and then about what still feels the same and what has changed?
- es: Los límites pueden cambiar con el tiempo y la confianza, en cualquier dirección. ¿Qué tal si de vez en cuando conversan sobre lo que sigue igual y lo que cambió?

**`boundaries.digital`** · Between you (`between_you`) · after `intimacy.posting_about_us`

- pt-BR: Celular, fotos e posts sobre a relação também pedem combinados. Vale alinhar o que cada pessoa se sente à vontade para compartilhar e o que prefere manter entre vocês.
- en: Phones, photos and posts about the relationship need agreements too. It helps to agree on what each of you is comfortable sharing and what you’d rather keep between you.
- es: El celular, las fotos y las publicaciones sobre la relación también necesitan acuerdos. Conviene hablar de lo que a cada quien le parece bien compartir y lo que prefieren guardar entre ustedes.

### Expectations (4)

**`expectations.say_them_out_loud`** · Did you know? (`did_you_know`) · after `expectations.contact_apart`, `future.long_term_shape`

- pt-BR: Expectativas que ninguém disse em voz alta são uma fonte comum de frustração. O que parece óbvio para uma pessoa pode nunca ter passado pela cabeça da outra.
- en: Expectations nobody has said out loud are a common source of frustration. What seems obvious to one person may never have crossed the other’s mind.
- es: Las expectativas que nadie dijo en voz alta son una fuente común de frustración. Lo que a una persona le parece obvio puede que a la otra nunca se le haya ocurrido.

**`expectations.realistic`** · Between you (`between_you`) · after `expectations.hope_most`

- pt-BR: Nenhuma pessoa sozinha dá conta de todas as necessidades de outra. Amizades, família e projetos próprios também têm seu lugar, e isso deixa a relação mais leve.
- en: No one person can meet every need of another. Friends, family and your own projects have their place too, and that makes a relationship lighter.
- es: Ninguna persona puede cubrir por sí sola todas las necesidades de otra. Las amistades, la familia y los proyectos propios también tienen su lugar, y eso aligera la relación.

**`expectations.check_in`** · A tip for the two of you (`couple_tip`) · after `shared.splitting_chores`

- pt-BR: Uma conversa leve e frequente, tipo “como a gente está?”, evita que pequenos incômodos se acumulem. Não precisa ser sério: pode ser no meio de um passeio.
- en: A light, regular check-in like “how are we doing?” keeps small annoyances from piling up. It doesn’t have to be serious: a walk is a perfect moment for it.
- es: Una conversación ligera y frecuente, como “¿cómo estamos?”, evita que las pequeñas molestias se acumulen. No tiene que ser algo serio: puede ser durante un paseo.

**`expectations.pace`** · To talk about later (`talk_later`) · after `attraction.first_move`, `expectations.early_pace`, `future.commitment_pace`

- pt-BR: Cada pessoa tem seu ritmo para se envolver, e nenhum ritmo é o certo. Que tal conversarem depois sobre como está o passo de vocês, sem pressa e sem pressão?
- en: Everyone has their own pace for getting involved, and there’s no single right one. Why not talk later about how your pace feels, with no rush and no pressure?
- es: Cada persona tiene su ritmo para involucrarse, y ningún ritmo es el correcto. ¿Qué tal si luego conversan sobre cómo va el ritmo de ustedes, sin prisa y sin presión?

### Differences (4)

**`differences.not_a_problem`** · Did you know? (`did_you_know`) · after `attraction.first_notice`, `preferences.tidiness`, `curiosities.little_quirk`

- pt-BR: Respostas diferentes não são mau sinal. Elas rendem ótimas conversas e mostram o que ainda há para descobrir.
- en: Different answers aren’t a bad sign. They make great conversation starters and show what’s still left to discover.
- es: Que sus respuestas sean distintas no es una mala señal. Dan pie a buenas conversaciones y muestran lo que todavía queda por descubrir.

**`differences.complement`** · Between you (`between_you`) · after `preferences.best_time_of_day`, `future.money_style`

- pt-BR: Nas diferenças entre vocês há espaço para troca e aprendizado. Um gosto que não é seu pode abrir portas para lugares, músicas e ideias novas.
- en: Where you differ, there’s room to learn from each other. A taste that isn’t yours can open the door to new places, music and ideas.
- es: En sus diferencias hay espacio para el intercambio y el aprendizaje. Un gusto que no es tuyo puede abrir la puerta a lugares, canciones e ideas nuevas.

**`differences.compromise`** · A tip for the two of you (`couple_tip`) · after `preferences.winding_down`, `shared.stay_in_or_go_out`

- pt-BR: Quando os gostos não batem, vale revezar: cada vez, uma pessoa escolhe. Outra saída é procurar uma terceira opção que agrade a vocês.
- en: When your tastes don’t match, take turns choosing. Another way out is to look for a third option you’d both enjoy.
- es: Cuando los gustos no coinciden, pueden turnarse para elegir. Otra salida es buscar una tercera opción que les guste a ustedes.

**`differences.ways_of_showing_affection`** · To talk about later (`talk_later`) · after `romance.everyday_affection`

- pt-BR: Há quem demonstre carinho com palavras, presença, ajuda, toque ou presentes, e conhecer o jeito da outra pessoa evita mal-entendidos. Que tal conversarem depois sobre o jeito de vocês?
- en: Some people show affection through words, time, help, touch or gifts, and knowing the other person’s way avoids misunderstandings. Why not talk later about yours?
- es: Hay quien demuestra cariño con palabras, tiempo, ayuda, contacto o regalos, y conocer la forma de la otra persona evita malentendidos. ¿Qué tal si luego hablan de la de ustedes?

### Maintaining connection (4)

**`maintaining_connection.rituals`** · Did you know? (`did_you_know`) · after `shared.little_ritual`

- pt-BR: Pequenos rituais, como um encontro semanal ou uma mensagem de boa noite, ajudam a manter a conexão viva. O que importa é a constância, não o tamanho do gesto.
- en: Small rituals, like a weekly date or a good-night message, help keep the connection alive. What matters is consistency, not the size of the gesture.
- es: Los pequeños rituales, como una cita semanal o un mensaje de buenas noches, ayudan a mantener viva la conexión. Lo que importa es la constancia, no el tamaño del gesto.

**`maintaining_connection.novelty`** · A tip for the two of you (`couple_tip`) · after `preferences.new_skill`, `romance.keeping_it_alive`, `shared.new_activity_together`

- pt-BR: Fazer algo novo a dois, mesmo que simples, traz de volta a sensação de descoberta. Uma receita diferente ou um caminho novo para casa já valem.
- en: Doing something new together, even something small, brings back that feeling of discovery. A new recipe or a different route home is enough.
- es: Hacer algo nuevo en pareja, aunque sea sencillo, devuelve la sensación de descubrimiento. Una receta distinta o un camino nuevo a casa ya cuentan.

**`maintaining_connection.gratitude`** · Between you (`between_you`) · after `romance.lasting_compliment`

- pt-BR: Agradecer pelas pequenas coisas faz a outra pessoa se sentir vista. Um “valeu por ter lembrado” no fim do dia diz mais do que parece.
- en: Thanking each other for small things helps you both feel seen. A “thanks for remembering” at the end of the day says more than it seems.
- es: Agradecer las pequeñas cosas hace que la otra persona se sienta vista. Un “gracias por acordarte” al final del día dice más de lo que parece.

**`maintaining_connection.quality_time`** · To talk about later (`talk_later`) · after `romance.romantic_outing`, `shared.rainy_sunday`

- pt-BR: Um tempinho com o celular de lado e atenção total pode valer mais do que horas distraídas. Quando vocês poderiam reservar um momento assim?
- en: A little time with phones put away and full attention can be worth more than hours spent distracted. When could you set aside a moment like that?
- es: Un ratito con el celular a un lado y atención total puede valer más que horas de distracción. ¿Cuándo podrían reservar un momento así?

## Changing the content

1. Edit the files in `src/content/quiz`. Keep every id that already exists; give anything new a new id. Every text needs all three languages.
2. Run `npm test`. `tests/quizContent.test.ts` checks the counts, ids, options, translations, tone, the insight references, and that the database catalogue matches the content.
3. Bring the database catalogue up to date; the test in step 2 says what differs. While `20261223120000_add_quiz.sql` is on no database, its catalogue (the two `insert`s at its end) can be changed. Once it has been applied anywhere, it must not be edited: a new migration adds the new questions and switches retired ones off (`is_active = false`) instead of deleting them, so past answers still read.
4. Update this list to match.
