# Database migrations

Milestone 2, Step 2. Written on 13 December 2026.

Two new migrations, in `supabase/migrations`:

| File                                        | What it adds                                                              |
| ------------------------------------------- | ------------------------------------------------------------------------- |
| `20261213120000_add_player_preferences.sql` | The player's language, and a public profile with country and availability |
| `20261213130000_translate_cards.sql`        | The 24 cards in English and Spanish                                       |

**Both are applied to the live Supabase project**, together with Milestone 1's Portuguese cards migration. The project's owner applied them with the Supabase CLI, following [applying the migrations](applying-migrations.md), and every check passed there ([the results](testing-report.md#on-the-live-project)). Before that, they were tested on Postgres 17, in memory, by `npm test`, and under the simulated Supabase used for the browser tests. This work changed no earlier migration and no dashboard setting.

Both only add. No table, column, row or rule that exists today is removed or changed, except that each card gets its translations in the new column.

## `add_player_preferences`

### The language: a new column on `profiles`

- `preferred_language text`, empty by default. Empty means "follow the device".
- The `profiles_preferred_language_known` check allows only `pt-BR`, `en` and `es`. A test checks that this is the same list as the app's.
- Players can read and change it on their own profile only, under the row rules `profiles` already has. Each change counts towards the edit limit that already applies to profiles.

### Country and availability: a new table, `public_profiles`

| Column                | Type        | Default       | Rule                                                                     |
| --------------------- | ----------- | ------------- | ------------------------------------------------------------------------ |
| `id`                  | uuid        |               | The profile's id. Deleted with the profile.                              |
| `country_code`        | text        | empty         | One of the 249 ISO 3166-1 alpha-2 codes, or empty. Same list as the app. |
| `show_country`        | boolean     | `false`       |                                                                          |
| `availability_status` | text        | `'available'` | `available`, `busy` or `hidden`                                          |
| `updated_at`          | timestamptz | now           |                                                                          |

- **Every profile gets one.** A trigger, `private.add_public_profile()`, adds a row whenever a profile is created. The migration adds rows for the players who already exist.
- **Existing players** keep everything they have. Their language starts empty, so the app follows their device, as it does today. Their public profile starts with no country, show-country off and "available".

### Changing them: `update_public_profile(changes jsonb)`

Players can't write to `public_profiles` directly. They call this function with only the settings they're changing, for example `{"availability_status": "busy"}` or `{"country_code": null}`. It:

1. works out who's asking from their session, and refuses anyone logged out (`not_logged_in`);
2. refuses anything but an object with the three known settings, each of the right type (`invalid_settings`);
3. counts the change towards the player's edit limit;
4. changes only that player's row, and only the settings given;
5. turns a value the table's checks refuse, such as country `XX`, into `invalid_settings`;
6. returns the three settings as they now are.

It runs as its owner (`security definer`) with an empty `search_path`, like the app's other functions.

## `translate_cards`

- **`game_cards.translations jsonb`**, `{}` by default. For example, `{"en": "…", "es": "…"}`.
- **The `game_cards_translations_valid` check** calls `private.card_translations_are_valid()`. That allows only an object whose keys are `en`, `es`, `ja`, `fr`, `de` or `it`, each a text of 1 to 200 characters, like `body`. The four planned languages are allowed now, so adding one later only needs data.
- **The data:** English and Spanish for all 24 cards. `body` keeps the Portuguese.
- **Reading:** players can read `translations` under the same rule as `body`: only for the card in play in one of their games.
- **The game's functions are unchanged.** Both players draw the same card by its id, and each app shows it in its own language. A game that's going when this is applied carries on.

## Who can do what

| Table or function                                                       | Logged out | Players                                     | Changes allowed                                                                                                         |
| ----------------------------------------------------------------------- | ---------- | ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `profiles.preferred_language`                                           | Nothing    | Read their own                              | Their own, to one of the three languages or empty                                                                       |
| `public_profiles`                                                       | Nothing    | Read their own row                          | None directly: no insert, update or delete rights                                                                       |
| `update_public_profile()`                                               | Refused    | Changes their own row                       | Three settings, checked                                                                                                 |
| `game_cards.translations`                                               | Nothing    | Only the card in play in one of their games | None                                                                                                                    |
| `private.add_public_profile()`, `private.card_translations_are_valid()` | Can't call | Can't call                                  | Used only by the database itself. `service_role`, the secret key, may run the card check, so it can still change cards. |

Row level security is on for `public_profiles`, as for every table. No existing rule was loosened, and no one gets insert or delete rights on `profiles`. Nothing new is sent over Realtime.

## Where this differs from Step 1's plan

[Step 1's database plan](../step-1/database-architecture.md) is the guide. These are the differences, and why:

| Step 1 planned                                                                     | Built                                   | Why                                                                                                                                                                                                                                                            |
| ---------------------------------------------------------------------------------- | --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| "`profiles`: no new columns"                                                       | `profiles.preferred_language`           | That rule keeps facts others may see out of the private row. The app's language is private, so it belongs with the username and avatar, under the rules and edit limit that already protect them.                                                              |
| `public_profiles.user_id`                                                          | `id`                                    | The same name as in `profiles`, which it extends one to one.                                                                                                                                                                                                   |
| `country`, `availability`                                                          | `country_code`, `availability_status`   | The names the Step 2 brief asked for. Same values.                                                                                                                                                                                                             |
| A setting to show the country wasn't planned                                       | `show_country`, off by default          | The Step 2 brief asked for it. Off means nothing is shown unless the player says so.                                                                                                                                                                           |
| `bio`, `languages`, `age_shown`, `available_until`, `is_discoverable`              | Not added                               | They're for discovery, which isn't part of this step. Each can be added when it's built.                                                                                                                                                                       |
| Content gets a `locale`, one row per language                                      | Cards keep one row, with `translations` | Both players in a room draw the same card, but may use different languages. One row per card keeps one id per card, so the game's rules and functions don't change, and nothing that's already in play breaks. Later content can still use a `locale` per row. |
| Others see a public profile through `discover_players()` and `get_match_profile()` | Not added                               | Discovery and matching come later. Until then, only the owner can read their row.                                                                                                                                                                              |

## Applying them

Done on the live project. [Applying the migrations](applying-migrations.md) goes through it step by step, for any other project too, such as the client's: checking the project's history, a dry run, applying, checking the result with SQL, regenerating the types, and testing with two accounts. `src/types/database.ts` has since been generated from the live project.

**Order doesn't matter.** The new app works with the old database: cards show in Portuguese, the settings say they can't save yet, and a language choice stays on the device. The old app works with the new database, and ignores the new column and table. Players get everything once both are live.

## Undoing them

Each file lists, at the top, the SQL that reverses it. As the [deployment guide](../../deployment.md#the-database) says, put it in a new migration rather than editing these. The app copes without them, as above. Undoing `add_player_preferences` deletes every player's language, country and availability. Players would have to choose them again.
