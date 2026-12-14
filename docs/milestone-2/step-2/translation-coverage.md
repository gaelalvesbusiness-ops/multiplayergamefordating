# Translation coverage

Milestone 2, Step 2. Written on 13 December 2026.

Every text a player can see is in Brazilian Portuguese, English and Spanish. That's 415 texts in each language, plus the 24 cards. No English is left in the Portuguese or Spanish app, and no Portuguese in the English or Spanish one. [How it works](internationalization-implementation.md) is in the implementation document.

## By area

| Area         | What it covers                                                                                       |   Texts |
| ------------ | ---------------------------------------------------------------------------------------------------- | ------: |
| `auth`       | Logging in, registering, checking email, resetting a password, deleting an account, the setup screen |      67 |
| `cardGame`   | The private room, getting ready, the table, the cards' categories, how to play, the end of a game    |      73 |
| `common`     | Words used everywhere, such as "Loading" and "Try again"                                             |       7 |
| `failures`   | What players are told when something goes wrong, including every error code from Supabase            |      46 |
| `games`      | Invitations, rooms and friends: the Play, Invitations, Invite and Friends screens                    |      83 |
| `home`       | The home page, its sample cards, the error page and the missing-page screen                          |      34 |
| `nav`        | The header, the tab bar, the language switch, and each screen's name and description                 |      10 |
| `profile`    | The profile screen, the profile form, the avatars' descriptions and the account card                 |      41 |
| `settings`   | Language, country, availability and connection, on the profile screen                                |      29 |
| `validation` | What forms say about what's been typed, such as password rules                                       |      25 |
| **All**      |                                                                                                      | **415** |

Seven of the texts change with a number, such as "1 invitation" and "2 invitations". Each language has the forms its grammar needs.

The texts live in `src/i18n/locales/pt-BR`, `en` and `es`, one file per area. The Portuguese ones are the texts the app already had, moved into these files. A few sentences used to be built from pieces. Those are now whole sentences, so each language can put its words in its own order.

Also translated, without being in these files:

- **page titles** in the browser tab, such as "Profile | Multiplayergame for dating";
- **labels only screen readers hear**, such as "Show password" and the number of countries found;
- **pictures' descriptions**, such as each avatar's;
- **dates, times and numbers**, written by the browser in each language's style;
- **country names**, all 249, which come from the browser in each language.

## The cards

All 24 cards are in all three languages. Each keeps its meaning and its rules: the cards are for adults but never explicit, and work whatever the players' genders.

- **The other player** is "seu par" in Portuguese, "your partner" in English and "tu pareja" in Spanish. Never "friend", which a test checks.
- **Cards for both players** speak to them together: "Inventem", "Contem" in Portuguese, "Inventen", "Cuenten" in Spanish. English doesn't need a different form.
- **The home page's sample cards** are real cards, word for word, in each language. A test checks that too, so they can't drift apart.

Both players in a room draw the same card, and each reads it in their own language. A player who switches language mid-game sees the card in play switch with them.

| Card  | Português (Brasil)                                                                     | English                                                                                   | Español                                                                                |
| ----- | -------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `q01` | Que coisa pequena consegue mudar o seu dia inteiro?                                    | What small thing can turn your whole day around?                                          | ¿Qué cosa pequeña puede cambiarte el día entero?                                       |
| `q02` | Qual opinião sua mais mudou nos últimos cinco anos?                                    | Which of your opinions has changed the most in the last five years?                       | ¿Qué opinión tuya ha cambiado más en los últimos cinco años?                           |
| `q03` | Em que você acreditou por tempo demais antes de descobrir que não era verdade?         | What did you believe for far too long before finding out it wasn’t true?                  | ¿Qué creíste durante demasiado tiempo antes de descubrir que no era verdad?            |
| `q04` | Se pudesse reviver um dia comum, qual você escolheria?                                 | If you could relive one ordinary day, which would you choose?                             | Si pudieras volver a vivir un día cualquiera, ¿cuál elegirías?                         |
| `q05` | Que talento seu quase ninguém conhece?                                                 | What talent of yours does hardly anyone know about?                                       | ¿Qué talento tuyo casi nadie conoce?                                                   |
| `q06` | Em que as pessoas próximas diriam que você não dá o braço a torcer? Elas têm razão?    | What would the people close to you say you never back down on? Are they right?            | ¿En qué dirían las personas cercanas a ti que no das el brazo a torcer? ¿Tienen razón? |
| `q07` | Qual elogio você nunca esqueceu?                                                       | What compliment have you never forgotten?                                                 | ¿Qué cumplido nunca has olvidado?                                                      |
| `q08` | Qual foi a melhor má decisão que você já tomou?                                        | What’s the best bad decision you’ve ever made?                                            | ¿Cuál ha sido la mejor mala decisión que has tomado?                                   |
| `q09` | Sobre o que você queria que as pessoas te perguntassem mais vezes?                     | What do you wish people asked you about more often?                                       | ¿Sobre qué te gustaría que la gente te preguntara más a menudo?                        |
| `q10` | Uma noite livre, sem limite de gastos e sem despertador amanhã. O que você faz?        | A free evening, no spending limit and no alarm tomorrow. What do you do?                  | Una noche libre, sin límite de gastos y sin despertador mañana. ¿Qué haces?            |
| `q11` | Qual foi sua primeira impressão do seu par? Como ela mudou?                            | What was your first impression of your partner? How has it changed?                       | ¿Cuál fue tu primera impresión de tu pareja? ¿Cómo ha cambiado?                        |
| `q12` | Em que você gostaria de ter mais coragem?                                              | What would you like to be braver about?                                                   | ¿En qué te gustaría tener más valor?                                                   |
| `c01` | Descreva seu dia até agora com a voz de um trailer de cinema.                          | Describe your day so far in the voice of a film trailer.                                  | Describe tu día hasta ahora con la voz de un tráiler de cine.                          |
| `c02` | Faça três elogios sinceros ao seu par. Nenhum pode ser sobre aparência.                | Give your partner three honest compliments. None of them can be about looks.              | Hazle tres cumplidos sinceros a tu pareja. Ninguno puede ser sobre su aspecto.         |
| `c03` | Venda para o seu par o objeto mais próximo de você. Você tem 30 segundos.              | Sell your partner the object nearest to you. You have 30 seconds.                         | Véndele a tu pareja el objeto que tengas más cerca. Tienes 30 segundos.                |
| `c04` | Cantarole uma música até seu par adivinhar. Se não rolar, troque de música.            | Hum a song until your partner guesses it. If they can’t, switch songs.                    | Tararea una canción hasta que tu pareja la adivine. Si no lo logra, cambia de canción. |
| `c05` | Erga um copo do que tiver por perto e faça um brinde ao seu par.                       | Raise a glass of whatever’s nearby and toast your partner.                                | Levanta un vaso de lo que tengas a mano y haz un brindis por tu pareja.                |
| `c06` | Diga o alfabeto de trás para a frente, começando pelo Z. Veja até onde você chega.     | Say the alphabet backwards, starting at Z. See how far you get.                           | Di el abecedario al revés, empezando por la Z. A ver hasta dónde llegas.               |
| `c07` | Contem uma história a dois, uma palavra de cada vez, até alguém rir.                   | Tell a story together, one word at a time, until someone laughs.                          | Cuenten una historia entre los dos, una palabra cada vez, hasta que alguien se ría.    |
| `c08` | Desenhe seu par em 30 segundos sem olhar para o papel. Depois mostre o desenho.        | Draw your partner in 30 seconds without looking at the paper. Then show them the drawing. | Dibuja a tu pareja en 30 segundos sin mirar el papel. Después muéstrale el dibujo.     |
| `c09` | Segure o riso por 30 segundos enquanto seu par tenta fazer você rir.                   | Keep a straight face for 30 seconds while your partner tries to make you laugh.           | Aguanta la risa durante 30 segundos mientras tu pareja intenta hacerte reír.           |
| `c10` | Inventem um sinal secreto só de vocês. Usem antes de o jogo acabar.                    | Invent a secret sign just for the two of you. Use it before the game ends.                | Inventen una señal secreta solo de ustedes. Úsenla antes de que termine el juego.      |
| `c11` | Faça um tour de um minuto pelo lugar onde você está, como se fosse um museu famoso.    | Give a one-minute tour of wherever you are, as if it were a famous museum.                | Haz un recorrido de un minuto por el lugar donde estás, como si fuera un museo famoso. |
| `c12` | Ensine algo ao seu par em um minuto: uma palavra, um truque ou uma curiosidade inútil. | Teach your partner something in one minute: a word, a trick or a useless fact.            | Enséñale algo a tu pareja en un minuto: una palabra, un truco o un dato inútil.        |

## Words used throughout

| Português (Brasil) | English             | Español        |
| ------------------ | ------------------- | -------------- |
| Início             | Home                | Inicio         |
| Jogar              | Play                | Jugar          |
| Amigos             | Friends             | Amigos         |
| Perfil             | Profile             | Perfil         |
| Entrar             | Log in              | Entrar         |
| Crie sua conta     | Create your account | Crea tu cuenta |
| Convites           | Invitations         | Invitaciones   |
| Sala privada       | Private room        | Sala privada   |
| Pergunta           | Question            | Pregunta       |
| Desafio            | Challenge           | Reto           |
| seu par            | your partner        | tu pareja      |
| País               | Country             | País           |
| Disponível         | Available           | Disponible     |
| Em pausa           | Busy                | En pausa       |
| Invisível          | Hidden              | Invisible      |
| Online             | Online              | En línea       |

**Style.** Portuguese keeps the app's voice: "você", friendly and short. English uses British spelling, and curly apostrophes. Spanish is neutral Latin American, with "tú" for one player and "ustedes" for both.

## How it's checked

- **The compiler** refuses to build if any language is missing a text, or has one the others don't.
- **`npm test`** checks that every language has the same placeholders and tags in each text. It also checks that no English or Spanish text contains common Portuguese words or letters such as "ã" and "ç", and that every card is in every language.
- **The browser checks** opened 35 screens in the three languages. On each, they looked for keys shown instead of text, Portuguese in English or Spanish, and English in Spanish or Portuguese. They found none. See the [testing report](testing-report.md).

These checks find a missing or untranslated text. They can't judge whether a translation sounds natural. **Nobody who speaks these languages natively has read them yet.** That should happen before launch, starting with the cards.

## Not translated

| What                                                   | Why                                                                                                                                     |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| The emails from Supabase (confirm email, new password) | They're templates in the Supabase dashboard, one of each per project, in Portuguese. Doing it per player needs the templates rewritten. |
| The name, "Multiplayergame for dating"                 | It's the brand.                                                                                                                         |
| The page description in `index.html`                   | Search engines and link previews read it without running the app. It stays Portuguese, for Brazil.                                      |
| Each language's own name                               | "Português (Brasil)", "English" and "Español" stay as they are, so players can find their own.                                          |
| The style guide                                        | A page that only exists while developing. English.                                                                                      |
| Messages for developers                                | Errors in the browser console, and the notice shown while developing if Supabase isn't set up. English.                                 |
| Japanese, French, German and Italian                   | Planned, not started. A device set to one of them gets English.                                                                         |
