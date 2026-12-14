# How Multiplayergame for dating works

There are two parts: an app that runs in each player's browser, and a Supabase project that they all share. There's no server of our own in between.

```mermaid
flowchart LR
  host["Web host<br/>(static files)"] -- downloads the app --> app
  app["The app<br/>React, in the browser"] -- logs in --> auth["Supabase Auth"]
  app -- reads, and calls functions --> api["Supabase API"]
  app <-- live updates --> realtime["Supabase Realtime"]
  auth --> db[("Postgres<br/>data and rules")]
  api --> db
  db -- something changed --> realtime
```

The Android and iOS apps carry the same app inside them, instead of downloading it from the web host. Everything else is the same. See [the native apps guide](native-apps.md).

**The database makes the rules.** Anyone can change the code in their own browser, so the app is only there to show things and ask for things. Whose turn it is, which card comes next, whether an invitation can be used, and who can see what are all decided in Postgres. [The database guide](database.md) covers that half.

## What happens when a player draws a card

1. The app calls the database function `draw_card`, with the number of the turn it's on.
2. The function finds out who's asking from their session. It locks the room, then checks that it's their game, their turn, and the turn they think it is.
3. It picks a card that hasn't come up, and saves it.
4. A trigger announces on the room's private channel that the game has changed. The message doesn't say how.
5. Both apps read the game again, and show the card.

Both players always read the same row, so they can't drift apart. If a request is sent twice, the second one is for a turn that has passed, so nothing happens.

If live updates can't connect, the app checks every 5 seconds instead. While they're working, it still checks every minute in case it missed one.

## The code

| Folder           | What it does                                                                  | Uses             |
| ---------------- | ----------------------------------------------------------------------------- | ---------------- |
| `src/pages`      | One component for each screen                                                 | Everything below |
| `src/components` | The parts that screens are made of                                            | Hooks, services  |
| `src/hooks`      | Keeps screens up to date                                                      | Services         |
| `src/services`   | The only code that talks to Supabase. Turns errors into messages for players. | `lib`            |
| `src/lib`        | Helpers, and the Supabase client                                              |                  |
| `src/native`     | What only the Android and iOS apps do: links, the Back button, the keyboard   | `lib`            |
| `src/routes`     | Which address shows which screen, and who can see it                          | Pages            |

Two components hold data that several screens share. `AuthProvider` knows who's logged in, and `GamesProvider` keeps one list of the player's invitations and rooms. A room's game is read by `useCardGame`.

### Who can see a screen

`src/routes/router.tsx` puts screens inside guards:

- `RequireLoggedOut`: login and registration
- `RequireLogin`: everything else, apart from the home, invitation and password reset screens
- `RequireProfile`: invitations and rooms, which need a username and avatar

These only decide what to show. The database protects the data whether or not they work.

## What gets downloaded

| File             | What's in it                        | Size, compressed |
| ---------------- | ----------------------------------- | ---------------- |
| `react`          | React and React Router              | 100 kB           |
| `supabase`       | The Supabase client                 | 57 kB            |
| `index`          | The home screen and the app's frame | 17 kB            |
| `index.css`      | Every style                         | 12 kB            |
| `accountScreens` | Login and registration              | 4 kB             |
| `playerScreens`  | Everything for playing              | 20 kB            |
| `setup`          | The Android and iOS apps only       | 1 kB             |

The first four come first. `accountScreens` and `playerScreens`, and a little code that they share, come when they're needed, or two seconds after the app has loaded, so that they're ready if the connection drops. Browsers never download `setup`.

The libraries are in files of their own because they rarely change, so returning players only download what's new.

## Why it's like this

- **No server of our own.** Postgres can enforce the rules next to the data, so a server would only add something to run and secure.
- **Messages carry no data.** Reading the game again takes a little longer, but a lost or late message can't leave anyone with the wrong card.
- **Secrets in links come after the `#`.** Browsers don't send that part to the host, so invitation links don't end up in its logs.
- **The app has no test framework.** Node runs the tests by itself, and [PGlite](https://pglite.dev) gives them a real Postgres in memory.
