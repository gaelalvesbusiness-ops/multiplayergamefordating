# Internationalization

Milestone 2, Step 2. Written on 13 December 2026.

The app now comes in Brazilian Portuguese, English and Spanish. That covers every screen, message and card. It starts in the device's language, and players can choose another at any time. A player's choice follows them to any device they log in on.

The other Step 2 documents:

- [translation coverage](translation-coverage.md): what's translated, and what isn't;
- [profile changes](profile-changes.md): language, country and availability settings;
- [database migrations](database-migrations.md): what changes in Supabase;
- [applying the migrations](applying-migrations.md): step by step, with checks and a test;
- [testing report](testing-report.md): what was tested, and the results.

## Where things stand

| Status                   | What                                                                                                                                                                                                                                                                                                                          |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Completed and tested** | Three languages throughout the app, including the 24 cards. Detecting the device's language, with English as the fallback. Choosing a language by hand, logged in or out. Keeping the choice after reloading, logging out and logging in. Following the choice on another device. Dates and numbers in each language's style. |
| **Completed and live**   | Saving the choice to the profile, and the cards in English and Spanish, use [the two new migrations](database-migrations.md). They're on the live project, and the database's checks passed there. On a project without them, a language choice stays on the device it was made on, and cards show in Portuguese.             |
| **Not done, on purpose** | Japanese, French, German and Italian are planned, not translated. A device set to one of them gets English. Supabase's emails stay in Portuguese ([why](#known-limits)).                                                                                                                                                      |
| **Not tested**           | Real phones and the Android and iOS apps. The app with real accounts on the live project: it was tested in Chrome on one computer, against a simulated Supabase, and only the database was checked live ([still to do](testing-report.md#still-to-check-on-the-live-project)).                                                |

## Languages

| Code                   | Shown as           | State                                                                                                |
| ---------------------- | ------------------ | ---------------------------------------------------------------------------------------------------- |
| `pt-BR`                | Português (Brasil) | Complete. The language the app was written in.                                                       |
| `en`                   | English            | Complete. Also the fallback for any language the app doesn't have. British spelling.                 |
| `es`                   | Español            | Complete. Neutral Latin American Spanish, with "tú".                                                 |
| `ja`, `fr`, `de`, `it` | (not shown)        | Planned only. Never offered, never detected. The database already accepts card translations in them. |

Each language is shown by its own name, so players can find theirs whatever language the app is in.

## No new library

Step 1 left the choice of library open ([technical architecture](../step-1/technical-architecture.md#languages)). None was added, for these reasons:

- **The browser already does the hard parts.** `Intl.PluralRules` picks plural forms, `Intl.DateTimeFormat` and `Intl.RelativeTimeFormat` write dates, and `Intl.NumberFormat` writes numbers. `Intl.DisplayNames` names every country in every language, and `Intl.Collator` sorts them. These are what translation libraries mostly wrap.
- **The app's needs are small.** It has about 415 texts in each language, with placeholders, plurals, and a link or a bold word inside a sentence. That takes about 350 lines in `src/i18n`, comments included.
- **TypeScript checks every text.** A misspelt key, or a text missing from one language, fails `npm run check`. Libraries need extra tools for that.
- **Nothing more to download or update.** Each language is about 7 KB, compressed.

If the app ever needs what this doesn't do, such as translators working in an online tool, a library like [FormatJS](https://formatjs.io/) or [i18next](https://www.i18next.com/) can take over. The texts are plain objects and would move across as they are.

## How it works

| File                                             | What it does                                                                              |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| `src/i18n/languages.ts`                          | The languages, their names, and matching the device's language to one of them             |
| `src/i18n/locales/<language>/`                   | The texts, in ten files by area. Brazilian Portuguese's define what the others must have. |
| `src/i18n/translate.ts`                          | Loads a language, looks texts up, fills placeholders, picks plurals, formats numbers      |
| `src/i18n/rich.ts`                               | Puts links and bold words inside translated sentences                                     |
| `src/i18n/preference.ts`                         | The choice saved on this device                                                           |
| `src/i18n/choice.ts`                             | Choosing a language, and keeping the device and the profile in step                       |
| `src/hooks/useTranslation.ts`                    | What components use: `const { t, language } = useTranslation()`                           |
| `src/components/LanguageSync.tsx`                | Brings in the profile's language when someone logs in, or opens the app logged in         |
| `src/components/navigation/LanguageSwitcher.tsx` | The language switch in the header                                                         |
| `src/lib/cardText.ts`                            | A card's text in the player's language                                                    |
| `src/lib/countries.ts`                           | Countries, named in the player's language                                                 |
| `src/lib/dates.ts`                               | Dates and times                                                                           |

### Texts

- **Keys.** A component asks for `t('profile.title')`. Keys are checked when the code is compiled, so a wrong one doesn't build.
- **Placeholders.** `'Olá, {name}'`, filled in as `t('…', { name })`.
- **Plurals.** A text with forms such as `{ one: '{count} convite', other: '{count} convites' }` is picked by `Intl.PluralRules` from `count`. Numbers are written in each language's style, such as 1.000 in Portuguese and 1,000 in English. In Portuguese, 0 takes the plural, "0 convites", as the app always has.
- **Sentences with a link or bold word.** The text marks it, `'Já tem uma conta? <link>Entre</link>'`, and the component says what `<link>` becomes. Each language puts the link where its grammar wants it.
- **A missing text** can't get through the checks. If one ever did, the English would show, or failing that the key, and an error would go to the browser console. The screen keeps working.
- **Errors from Supabase** arrive as codes, such as `invalid_credentials`. Each code has a text in every language (`failures.auth.*` and `failures.codes.*`), and anything unknown gets a general message.

### Loading

- Each language is a separate download, fetched only when it's needed. English always comes too, as the fallback.
- `src/main.tsx` loads the starting language before drawing anything. So there's no moment showing the wrong language, or keys instead of text.
- Switching language fetches the new texts, then redraws. If a player switches twice quickly, the last choice wins.
- `<html lang>` follows the language. Screen readers then pronounce the page correctly, and Chrome doesn't offer to translate a page that's already in the reader's language. The language switch is marked `translate="no"`, so a browser translating the page leaves the language names alone. The earlier protection against browser translation, `src/lib/translators.ts`, is unchanged.

### Dates and numbers

They're written in the app's language. When the device uses a regional variety of that language, they follow the variety. For example, an invitation sent at 2:05 in the afternoon on 13 December 2026 shows as:

| Device         | App language | Shown as                  |
| -------------- | ------------ | ------------------------- |
| Brazil         | Portuguese   | 13 de dez. de 2026, 14:05 |
| United Kingdom | English      | 13 Dec 2026, 14:05        |
| United States  | English      | Dec 13, 2026, 2:05 PM     |
| Mexico         | Spanish      | 13 dic 2026, 2:05 p.m.    |
| Brazil         | Spanish      | 13 dic 2026, 14:05        |

A device in another language gets the app language's usual style.

## Choosing the language

### Automatically

1. The app reads the device's languages, in the order the player put them (`navigator.languages`).
2. It tries each one in turn, first exactly (`pt-BR`), then by its main part. So `pt-PT` gets Brazilian Portuguese, `es-MX` and `es-AR` get Spanish, and `en-AU` gets English.
3. The first one it has wins. A device set to French, then Spanish, gets Spanish.
4. If it has none of them, it uses English.

Planned languages are skipped. A device set only to Japanese gets English, not an untranslated Japanese.

The Android and iOS apps report the phone's language in the same way. This hasn't been tried on a phone.

### By hand

Players can choose in two places:

- **The language switch in the header**, on every screen, logged in or out. It shows a globe and PT, EN or ES, and opens a list of the three languages.
- **Profile, then Settings, then Language.** This also has "Automatic", which goes back to the device's language.

The choice is kept on the device (in local storage, under `language-choice`). When the player is logged in, it's also saved to their profile, in `profiles.preferred_language`.

| Situation                                       | What happens                                                                                                                   |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Choosing while logged out                       | Kept on this device. Saved to the profile when the player registers or logs in.                                                |
| Reloading the page or reopening the app         | The same language. A choice beats the device's language.                                                                       |
| Logging out                                     | The language stays.                                                                                                            |
| Logging in on another device                    | That device switches to the profile's language. If the player is already logged in there, it switches next time the app opens. |
| Choosing "Automatic"                            | The device's language. The profile goes back to empty, so the player's other devices follow their own language too.            |
| The profile can't be saved, for example offline | The choice works on this device straight away, and is saved the next time the app opens or the player logs in.                 |
| A Supabase project without the new migrations   | As above: the choice works on this device only. Settings say it can't be saved yet.                                            |

In order, what decides the language:

1. a choice made on this device that hasn't reached the profile yet;
2. the profile's choice, made on any device;
3. the device's language;
4. English.

## Adding a language

For one of the planned four:

1. Copy `src/i18n/locales/en` to a folder named after the language, such as `fr`, and translate every text. Keep the `satisfies Messages` line in its `index.ts`: it makes `npm run check` list anything missing or extra.
2. In `src/i18n/languages.ts`, move the code from `PLANNED_LANGUAGES` to `LANGUAGES`, and add its name to `LANGUAGE_NAMES`. Add its loader in `src/i18n/translate.ts`.
3. Write a migration that adds the code to the `profiles_preferred_language_known` check, and the 24 card texts to `game_cards.translations`. The cards already accept `ja`, `fr`, `de` and `it`.
4. Run `npm test`. It checks that the database and the app list the same languages, and that every language has every text with the same placeholders.
5. Have a native speaker read it all, cards included, before players see it.

For any other language, also add its code to `private.card_translations_are_valid()` in the same migration.

## Known limits

- **Messages already on screen** stay in the language they appeared in, until they're shown again. This applies to a form error, or a failure notice. Everything else switches at once.
- **Other devices** switch when the player next logs in or opens the app there, not instantly.
- **Emails stay in Portuguese.** Confirming an email and resetting a password use the templates in the Supabase dashboard. A project has one template of each, in Portuguese ([deployment guide](../../deployment.md#in-supabase)). Sending them in each player's language means rewriting the templates to read the player's language, and wasn't part of this step.
- **The page description** in `index.html`, which search engines and link previews show, is still in Portuguese. Link previews don't run the app, so it can't follow the reader's language.
- **The name**, "Multiplayergame for dating", isn't translated, in the app or the app stores.
- **The style guide**, a page that only exists while developing, is in English only.
- **The translations haven't been checked by a native speaker or a professional translator.** They were written with care, and checked by the tests in the [testing report](testing-report.md). But a person who speaks each language should read them before launch, especially the cards.
