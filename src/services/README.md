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
- `live.ts`: live updates, and who is in a room. Each player has one channel, shared by everything that listens to it: call `watchPlayer()` with the event you want, rather than opening another.
- `failures.ts`: messages for requests that don't work
