# The message catalog

Milestone 2, Step 4. Written on 14 December 2026.

Every message and gesture players can send each other. There are **53**: 45 conversation messages in seven categories, and 8 friendly gestures. Each has a text in Brazilian Portuguese, English and Spanish.

> **Changed in Milestone 3, Step 1 (22 December 2026):** flirting replaced the friendly gestures. Ten flirting gestures were added, and the eight below were switched off: they can't be sent any more, but histories that have them still read. See [Milestone 3's status](../../milestone-3/implementation-status.md#task-2-flirting-replaces-friendly-gestures). The list below is as it was in Step 4.

| Category         | Id prefix        | For               | Messages |
| ---------------- | ---------------- | ----------------- | -------: |
| Greetings        | `greetings.`     | Conversations     |        5 |
| Introductions    | `introductions.` | Conversations     |        7 |
| Small talk       | `general.`       | Conversations     |        8 |
| Game invitations | `games.`         | Conversations     |        4 |
| Reactions        | `reactions.`     | Conversations     |        7 |
| Friendly replies | `responses.`     | Conversations     |        8 |
| Goodbyes         | `endings.`       | Conversations     |        6 |
| Gestures         | `gestures.`      | Friendly gestures |        8 |

The categories are the brief's: greetings, introductions, general conversation, game invitations, reactions, friendly responses and conversation endings. Every example message in the brief is here, once: "Hello!", "How are you?", "Nice to meet you.", "Would you like to play?", "What games do you enjoy?", "That was fun!", "Maybe later.", "Thank you." and "See you soon.".

## Where it lives

The list is in two places, kept the same by a test:

- **In the database**, the table `public.predefined_messages`: one row per id, with its category, which kind of interaction it's for, a content rating, its order, and whether it's switched on. No text. The database refuses any message that isn't a row here, switched on, for that kind of interaction. Players can't read the table; the secret key can, so moderators can see what an id is.
- **In the app**, `src/lib/messageCatalog.ts` has the ids, by category, in order. The texts are in `src/i18n/locales/<language>/messages.ts`.

`tests/messageCatalog.test.ts` checks that the database offers exactly the app's ids, in the same order, all switched on and all rated `general`; that every id has a text in every language, and no language has extras; and that no text, in any language, has anything suggestive in it.

## The rules

- **An id is `<category>.<name>`,** in lower case, with underscores: such as `greetings.hello` or `responses.no_thanks`. At most 60 characters. The database checks the format, and that the prefix is the row's category.
- **An id never changes, and is never reused.** Messages already sent are stored as their id, and must keep their meaning.
- **Every message is for everyone.** `content_rating` allows only `general`. Nothing flirtatious, suggestive or explicit: the store rules in [Step 1](../step-1/app-store-compliance.md#5-predefined-conversations) apply, and adult content isn't part of this step.
- **No duplicates.** No two ids have the same text in any language, and none means the same as another.
- **Short and neutral.** Each works whoever sends it, to whoever, at any point in a conversation, without knowing anything about either player.

## Changing the catalog

Each change is a new migration and a new version of the app. Never edit the migration that created the table.

**Rewording a message:** change its text in the three `messages.ts` files. Nothing changes in the database. Every message already sent with that id reads the new way: so only reword, never change the meaning.

**Adding a message:**

1. Choose an id in an existing category, never used before.
2. Add it to `CONVERSATION_MESSAGES` (or `GESTURES`) in `src/lib/messageCatalog.ts`, where it should appear.
3. Add its text to `messages.ts` in all three languages.
4. Optionally, add it to the quick replies in the same file (`REPLIES`), as an answer to messages it suits.
5. Write a migration that inserts its row into `public.predefined_messages`, with the same category, `interaction_kind` (`conversation`, or `social` for a gesture) and `sort_order`.
6. Run `npm test`: the catalog test fails until the app and the migration agree.

Apply the migration before releasing the app version that offers the message. Until then, the database refuses it as `invalid_message` and the app says "That message isn't available. Choose another.".

**Removing a message:** never delete its row: messages already sent refer to it. Write a migration that sets `is_active = false`, so the database refuses it from then on. The app needs a small change the first time this is done: today it offers every id it knows, and shows an id it doesn't know as "This message needs a newer version of the app.". So a removed id must stay known, with its texts, so the history still reads correctly, but no longer be offered. The catalog test then needs to expect it as switched off.

**Adding a category** also needs a migration that adds it to `predefined_messages_category_known`, its name under `interactions.talk.categories` in each language, and the category in `CONVERSATION_MESSAGES`.

**Adding a language:** a new `messages.ts` with a text for every id, as for the rest of the app. Nothing changes in the database.

## Quick replies

`REPLIES` in `src/lib/messageCatalog.ts` suggests up to three answers to each message, such as "I'm doing great!" after "How are you?". With nothing yet from the other player, the app offers openers: "Hello!", "How are you?" and "Would you like to play?". Any message can follow any other: suggestions only save looking. They're the same in every language, because they're chosen by id.

## Every message

### Greetings: `greetings` (5)

In Portuguese "Cumprimentos", in Spanish "Saludos".

| Id                         | Brazilian Portuguese | English         | Spanish         |
| -------------------------- | -------------------- | --------------- | --------------- |
| `greetings.hello`          | Olá!                 | Hello!          | ¡Hola!          |
| `greetings.hi_there`       | E aí!                | Hi there!       | ¡Buenas!        |
| `greetings.good_morning`   | Bom dia!             | Good morning!   | ¡Buenos días!   |
| `greetings.good_afternoon` | Boa tarde!           | Good afternoon! | ¡Buenas tardes! |
| `greetings.good_evening`   | Boa noite!           | Good evening!   | ¡Buenas noches! |

### Introductions: `introductions` (7)

In Portuguese "Apresentações", in Spanish "Presentaciones".

| Id                               | Brazilian Portuguese           | English               | Spanish                     |
| -------------------------------- | ------------------------------ | --------------------- | --------------------------- |
| `introductions.nice_to_meet_you` | Prazer em conhecer você.       | Nice to meet you.     | Un gusto conocerte.         |
| `introductions.new_here`         | É minha primeira vez por aqui. | I’m new here.         | Es mi primera vez por aquí. |
| `introductions.love_games`       | Adoro jogos.                   | I love playing games. | Me encantan los juegos.     |
| `introductions.love_music`       | Adoro música.                  | I love music.         | Me encanta la música.       |
| `introductions.love_travel`      | Adoro viajar.                  | I love travelling.    | Me encanta viajar.          |
| `introductions.love_movies`      | Adoro filmes.                  | I love films.         | Me encanta el cine.         |
| `introductions.love_sports`      | Curto esportes.                | I enjoy sport.        | Me gusta el deporte.        |

### Small talk: `general` (8)

In Portuguese "Bate-papo", in Spanish "Charla".

| Id                        | Brazilian Portuguese                      | English                         | Spanish                                 |
| ------------------------- | ----------------------------------------- | ------------------------------- | --------------------------------------- |
| `general.how_are_you`     | Como você está?                           | How are you?                    | ¿Cómo estás?                            |
| `general.how_is_your_day` | Como está sendo o seu dia?                | How’s your day going?           | ¿Qué tal tu día?                        |
| `general.what_games`      | De que jogos você gosta?                  | What games do you enjoy?        | ¿Qué juegos te gustan?                  |
| `general.what_music`      | Que tipo de música você curte?            | What music do you like?         | ¿Qué música te gusta?                   |
| `general.favorite_food`   | Qual é a sua comida favorita?             | What’s your favourite food?     | ¿Cuál es tu comida favorita?            |
| `general.weekend_plans`   | Algum plano para o fim de semana?         | Any plans for the weekend?      | ¿Tienes planes para el fin de semana?   |
| `general.for_fun`         | O que você gosta de fazer no tempo livre? | What do you do for fun?         | ¿Qué te gusta hacer en tu tiempo libre? |
| `general.dream_trip`      | Para onde você adoraria viajar?           | Where would you love to travel? | ¿Adónde te encantaría viajar?           |

### Game invitations: `games` (4)

In Portuguese "Convites para jogar", in Spanish "Invitaciones a jugar".

| Id                         | Brazilian Portuguese               | English                         | Spanish                         |
| -------------------------- | ---------------------------------- | ------------------------------- | ------------------------------- |
| `games.want_to_play`       | Quer jogar?                        | Would you like to play?         | ¿Quieres jugar?                 |
| `games.play_cards`         | Vamos jogar uma partida de cartas? | Shall we play a round of cards? | ¿Jugamos una partida de cartas? |
| `games.ready_when_you_are` | Quando você quiser, eu topo.       | Ready when you are.             | Cuando quieras, me apunto.      |
| `games.one_more_round`     | Mais uma rodada?                   | One more round?                 | ¿Otra ronda?                    |

### Reactions: `reactions` (7)

In Portuguese "Reações", in Spanish "Reacciones".

| Id                       | Brazilian Portuguese | English       | Spanish         |
| ------------------------ | -------------------- | ------------- | --------------- |
| `reactions.that_was_fun` | Foi divertido!       | That was fun! | ¡Fue divertido! |
| `reactions.haha`         | Haha!                | Haha!         | ¡Jaja!          |
| `reactions.wow`          | Uau!                 | Wow!          | ¡Guau!          |
| `reactions.thats_great`  | Que legal!           | That’s great! | ¡Qué bien!      |
| `reactions.interesting`  | Interessante!        | Interesting!  | ¡Interesante!   |
| `reactions.me_too`       | Eu também!           | Me too!       | ¡Yo también!    |
| `reactions.good_game`    | Bom jogo!            | Good game!    | ¡Buen juego!    |

### Friendly replies: `responses` (8)

In Portuguese "Respostas amigáveis", in Spanish "Respuestas amistosas".

| Id                      | Brazilian Portuguese | English          | Spanish                |
| ----------------------- | -------------------- | ---------------- | ---------------------- |
| `responses.doing_well`  | Tudo ótimo por aqui! | I’m doing great! | ¡Todo genial por aquí! |
| `responses.thank_you`   | Valeu!               | Thank you.       | Gracias.               |
| `responses.yes`         | Sim!                 | Yes!             | ¡Sí!                   |
| `responses.no_thanks`   | Não, valeu.          | No, thanks.      | No, gracias.           |
| `responses.maybe_later` | Talvez mais tarde.   | Maybe later.     | Quizás más tarde.      |
| `responses.sounds_good` | Parece ótimo!        | Sounds good!     | ¡Me parece bien!       |
| `responses.you_too`     | Você também!         | You too!         | ¡Tú también!           |
| `responses.not_sure`    | Não tenho certeza.   | I’m not sure.    | No lo sé muy bien.     |

### Goodbyes: `endings` (6)

In Portuguese "Despedidas", in Spanish "Despedidas".

| Id                     | Brazilian Portuguese | English            | Spanish                  |
| ---------------------- | -------------------- | ------------------ | ------------------------ |
| `endings.see_you_soon` | Até logo.            | See you soon.      | Hasta pronto.            |
| `endings.talk_later`   | Falamos mais tarde!  | Talk to you later! | ¡Hablamos luego!         |
| `endings.nice_day`     | Tenha um ótimo dia!  | Have a nice day!   | ¡Que tengas un buen día! |
| `endings.good_night`   | Durma bem!           | Good night!        | ¡Que descanses!          |
| `endings.bye`          | Tchau!               | Bye!               | ¡Adiós!                  |
| `endings.have_to_go`   | Preciso ir agora.    | I have to go now.  | Tengo que irme.          |

### Gestures: `gestures` (8, switched off in Milestone 3)

In Portuguese "Gestos amigáveis", in Spanish "Gestos amistosos". Now "Flerte" and "Coqueteo", with other gestures.

| Id                   | Brazilian Portuguese | English     | Spanish         |
| -------------------- | -------------------- | ----------- | --------------- |
| `gestures.wave`      | Aceno                | Wave        | Saludo          |
| `gestures.fist_bump` | Soquinho             | Fist bump   | Choque de puños |
| `gestures.thumbs_up` | Joinha               | Thumbs up   | Pulgar arriba   |
| `gestures.smile`     | Sorriso              | Smile       | Sonrisa         |
| `gestures.laugh`     | Risada               | Laugh       | Risa            |
| `gestures.celebrate` | Comemoração          | Celebration | Celebración     |
| `gestures.good_luck` | Boa sorte            | Good luck   | Buena suerte    |
| `gestures.cheer`     | Torcida              | Cheer       | Ánimo           |
