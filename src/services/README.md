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
- `features.ts`: which new features are switched on for this player (Tic-tac-toe with a match, the AI companion, the shop, the avatar creator, notifications, and the rest listed there)
- `ticTacToe.ts`: Tic-tac-toe with a match; every move is checked by the database
- `companion.ts`: the AI companion. Messages go to the `ai-companion` Edge Function, never straight to an AI provider; history, ending, deleting and reporting go through database functions
- `live.ts`: live updates, and who is in a room. Each player has one channel, shared by everything that listens to it: call `watchPlayer()` with the event you want, rather than opening another.
- `shop.ts`: the shop's catalogue, a player's purchases and card design. Purchases are checked and recorded by the `shop` Edge Function, never by the app (`src/lib/billing.ts` opens the store's purchase sheet)
- `avatarLooks.ts`: the avatar creator's parts, the player's own look, and the looks of the players they may see
- `push.ts`: registering this phone for notifications, and which kinds the player wants (`src/lib/push.ts` asks the phone for its token)
- `failures.ts`: messages for requests that don't work
