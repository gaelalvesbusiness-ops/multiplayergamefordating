# Themed experiences

Milestone 2, Step 6. Written on 15 December 2026.

A themed experience is a private room for two matched players in the 18+ area, with a theme they both chose. The theme sets:

- how the room looks;
- which predefined messages and gestures can be sent there;
- which games the two can play there.

Nothing in any theme is explicit. The themes are a catalogue in the database, which the project's owner can extend without an app update.

What a player needs to get in, and how consent works, are in [age eligibility](age-eligibility.md) and [consent and boundaries](consent-and-boundaries.md).

## The way in

- **Matches:** once the area is switched on, a card, "18+ area", above the list of matches. When invitations are waiting, it says how many ("1 invitation for you"). With the area off, there's no card.
- **A match's page:** below "Do something together", a "Themed experience" card. It appears only when the area is on and the player is inside it: checked, agreed to the guidelines, in good standing.
- **Typing the address,** `/area`, while the area is off, shows "Not open right now", with who can enter and the privacy notes. The database refuses everything in the area anyway.

The area isn't in the navigation bar, on the home page, or anywhere a player who hasn't looked for it would come across it.

## The themes

Six, in this order. Each is described in Portuguese, English and Spanish, in the database.

| Theme (English name)       | `id`                   | Look      | Activities                                 | Message categories                                                                                          |
| -------------------------- | ---------------------- | --------- | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| Romantic atmosphere        | `romantic_atmosphere`  | `rose`    | Conversation, gestures                     | Greetings, atmosphere, compliments, reactions, friendly replies, boundaries, goodbyes, gestures             |
| Elegant lounge             | `elegant_lounge`       | `lounge`  | Conversation, gestures, cards              | Greetings, atmosphere, small talk, compliments, reactions, friendly replies, boundaries, goodbyes, gestures |
| Getting to know each other | `getting_to_know`      | `sunrise` | Conversation                               | Greetings, introductions, questions, small talk, reactions, friendly replies, boundaries, goodbyes          |
| Couples' conversation      | `couples_conversation` | `candle`  | Conversation, gestures                     | Greetings, for couples, questions, compliments, reactions, friendly replies, boundaries, goodbyes, gestures |
| Friendly challenges        | `friendly_challenges`  | `arcade`  | Conversation, gestures, cards, Tic-tac-toe | Greetings, challenges, games, reactions, friendly replies, boundaries, goodbyes, gestures                   |
| Relaxed hangout            | `relaxed_social`       | `garden`  | Conversation, gestures, Tic-tac-toe        | Greetings, introductions, small talk, reactions, friendly replies, boundaries, goodbyes, gestures           |

Their descriptions, in English:

- **Romantic atmosphere:** "A calm evening with soft music and gentle conversation. Nothing explicit: just a pleasant mood for the two of you."
- **Elegant lounge:** "A stylish lounge for an unhurried chat and, if you both like, a round of cards."
- **Getting to know each other:** "Light questions to discover tastes, stories and what you have in common."
- **Couples' conversation:** "Questions for couples and would-be couples: plans, trips and the little things that make a day better."
- **Friendly challenges:** "A little healthy competition: tic-tac-toe, cards and plenty of cheering."
- **Relaxed hangout:** "No rush, no pressure: easy conversation, friendly gestures and a quick game if you feel like it."

**Every theme offers Boundaries**, so either player can always say "Let's slow down a little.", "I'm not comfortable with that." or "Can we change the subject?", whatever the theme. The database won't accept a theme without it.

**The looks** are colour gradients and an icon for each theme (a rose, a diamond, a sunrise, a candle-lit moon, a trophy, a leaf), in the app's ruby palette, dark enough for white text. They use no pictures of people: the players' own avatars, the same as everywhere else in the app, are the only faces in the room. An app that doesn't know a theme's look uses the area's usual one.

## The messages

The room's messages come from the same catalogue as Step 4's conversations: each is an id, such as `atmosphere.cozy_here`, and each app shows it in its player's language. Nobody can type anything. Step 6 adds 37 messages, of a new kind, `themed`, in six categories:

| Category    | Messages | Examples (English)                                                                                    |
| ----------- | -------: | ----------------------------------------------------------------------------------------------------- |
| Atmosphere  |        6 | "It's cosy here.", "I love this music.", "Cheers!"                                                    |
| Questions   |        7 | "What's your best memory from this year?", "What does your ideal weekend look like?"                  |
| For couples |        6 | "What would a perfect date look like for you?", "Where would you like us to travel together one day?" |
| Compliments |        6 | "You have great taste.", "You're fun to talk to."                                                     |
| Challenges  |        6 | "You're on!", "Best of three?", "Well played."                                                        |
| Boundaries  |        6 | "Let's slow down a little.", "Can we change the subject?", "All good, let's carry on."                |

The rest of each theme's categories are Step 4's: greetings, introductions, small talk, games, reactions, friendly replies, goodbyes, and the gestures. Compliments are about company and taste, never bodies. Like every message in the catalogue, these are rated `general`, the only rating the database accepts. A test reads the area's texts, and every message's text in the three languages, for suggestive words, and fails if it finds any.

The messages' texts are in the app (`src/i18n/locales/*/messages.ts`), and their ids in the database. **Native speakers should read the Spanish and English**, as for Step 4's ([manual tests](../manual-tests.md)).

## The room

At `/area/experiences/<id>`, for its two players only. Anyone else, or a link from an experience that has ended more than a day ago, gets "We couldn't find this experience".

- **The banner:** the theme's look, both players' avatars, "Elegant lounge with Caio", the theme's description, and the state: waiting for the other to agree, invited, "You're both here. Either of you can leave at any time.", or "This experience has ended." Screen readers announce changes to the state.
- **The history:** the messages, oldest first, 30 at a time, with **Show earlier messages**. It's read when the page is in view.
- **Choosing a message:** the theme's categories as tabs, worked with the arrow keys, Home and End. Then the messages, then gestures with their icons. A message that didn't go through can be sent again, and is stored once.
- **Play together:** for themes with games, the card game and Tic-tac-toe, asked for and played exactly as in Steps 4 and 5. They're still separate interactions, and Tic-tac-toe still needs its own switch.
- **Safety:** **Leave the experience**, **Block** and **Report**. Report offers the area's six reasons, keeps which experience it came from, and can block at the same time.

**After a reload,** the room is as it was: the state, the messages, and the choice of messages if it's on. **After a lost connection,** messages sent meanwhile arrive when it comes back, and the state is read again. Neither player is ever moved into a room, or out of one, without choosing to: an accepted invitation opens the room for the player who accepted it, and the other sees "Your experience is on" with **Open the experience**.

## Adding, changing or retiring a theme

Themes are rows in `public.experience_themes`, changed only by the project's owner, in the SQL editor, as `postgres`. Players can't read the table: they get the themes through a function, only once they're inside the area. A theme is never deleted, so experiences that had it keep it. To take one away, switch it off.

The database checks every theme:

- its `id` and look are lower-case words joined by underscores;
- it has a name and a description in all three languages;
- it offers conversation and the Boundaries messages, and only activities the app knows; it has gestures as an activity exactly when it has them as a category;
- each of its message categories exists and has messages;
- its rating is `general`, the only one allowed.

A new look needs an app update to have its own colours. Until then the app uses the area's usual look. A new category of messages needs a migration and the app's texts.

Adding a theme, for example a quiet café (a sketch: its texts would need approving, as all the others do):

```sql
-- Adds a theme. As postgres, in the SQL editor. The database checks its texts, activities and
-- categories. The app shows it at once, to players inside the area; a new look waits for an update.
insert into public.experience_themes (id, sort_order, style, labels, activities, message_categories)
values (
  'quiet_cafe', 7, 'cafe',
  '{
    "pt-BR": {"name": "Café tranquilo", "description": "Um café calmo para uma conversa sem pressa."},
    "en": {"name": "Quiet café", "description": "A calm café for an unhurried chat."},
    "es": {"name": "Café tranquilo", "description": "Un café tranquilo para charlar sin prisa."}
  }',
  array['conversation', 'gestures'],
  array['greetings', 'general', 'reactions', 'responses', 'boundaries', 'endings', 'gestures']
);
```

Switching a theme off. It's no longer offered, and invitations to it that are waiting can no longer be accepted. Experiences already on carry on until either player leaves:

```sql
-- Stops offering a theme. Nothing is deleted.
update public.experience_themes set is_active = false where id = 'quiet_cafe';
```

## What the client asked for that can't be built

The brief said to record client requirements that can't be implemented. These were asked for in the client's wider plans for adult features, and aren't in the app. They can't be built in the store apps, or with a mainstream AI provider, as things stand. The [platform compliance](platform-compliance.md) review has the rules and sources.

| Requirement                                                   | Why it can't be built now                                                                                                                                                                                                                                                    |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Explicit or sexual themes, rooms or gestures                  | Google Play bars sexual content and anything "intended to be sexually gratifying", with no exception for dating apps. Apple bars "overtly sexual or pornographic material" and "hookup" apps. Brazil's decree treats it as content barred to minors, with strict age checks. |
| Suggestive avatar art or images                               | Google Play bars "sexually suggestive poses" and minimally clothed subjects. The theme looks use no pictures of people.                                                                                                                                                      |
| Erotic or romantic-sexual dialogue with the AI companion      | Anthropic's usage policy bars erotic chat, with no adult exception. Brazil's decree treats erotic dialogue with an automated system as pornography. The companion is unchanged.                                                                                              |
| Free text, photos, voice or video between players in the area | Not in the brief for this step. Each would need moderation that doesn't exist, and the stores' rules on user content and intimate imagery. Messages stay predefined.                                                                                                         |
| Meeting strangers, or random rooms                            | Apple bars "random or anonymous chat". Experiences are only between two players who matched.                                                                                                                                                                                 |
| Entry on a declared age, a date of birth or a CPF number      | The ECA Digital bars self-declaration, and the data protection authority's guidance treats a CPF number as self-declaration. Entry needs a strong check from the trusted service.                                                                                            |

Whether any of these could ever be offered, outside the stores and under which law, is [D2](../step-1/decisions-required.md#d2-whether-to-build-explicit-adult-content-at-all-and-when), and a question for a lawyer. Nothing in this step prepares for it, and nothing is hidden in the apps.
