# Services

Modules that talk to Supabase or any other external system. Components and hooks call these instead of using the Supabase client directly.

Add one file per domain, and get the client from `getSupabase()` in `src/lib/supabase.ts`.

- `auth.ts`: registration, login, logout and password resets
- `profiles.ts`: a player's username and avatar
- `invitations.ts`: sending and answering private invitations
- `rooms.ts`: a player's private rooms, and who they share them with
- `cardGame.ts`: the card game
- `preferences.ts`: a player's language, country and availability
- `discovery.ts`: discovery settings, cards, likes, skips and matches
- `safety.ts`: blocking, unblocking and reporting players
- `interactions.ts`: asking a match to do something together, and the predefined conversations
- `features.ts`: which new features are switched on for this player (Tic-tac-toe with a match, the AI companion)
- `ticTacToe.ts`: Tic-tac-toe with a match; every move is checked by the database
- `companion.ts`: the AI companion. Messages go to the `ai-companion` Edge Function, never straight to an AI provider; history, ending, deleting and reporting go through database functions
- `live.ts`: live updates, and who is in a room. Each player has one channel, shared by everything that listens to it: call `watchPlayer()` with the event you want, rather than opening another.
- `failures.ts`: messages for requests that don't work
