# Friends

Players who have played together through an invitation link are friends. The Friends screen lists them.

It comes from one migration, `supabase/migrations/20261219120000_add_friends.sql`. It is on the **test project only**, applied on 15 December 2026. It is **not** on the live project: applying it there needs separate approval ([below](#applying-it-to-the-live-project)).

## How it works

- **Becoming friends.** When a player accepts another's invitation and their room opens, the two become friends, for both of them. There is no friend request: accepting the invitation is the agreement. Rooms from a game request between matches don't count, since matched players have Matches. Nor does a card-game room opened from Modo Casal ([let_matches_join_couples_mode](../supabase/migrations/20261226120000_let_matches_join_couples_mode.sql)), so a couple made from a match never becomes a friendship.
- **The list** shows each friend's username and avatar, when they last played together and since when they've been friends. The friend played with last comes first. "Last played" is when their latest room from an invitation opened, or a card game in one started, whichever came later.
- **Open room or Invite again.** While the two share an open room, the card offers "Open room". Otherwise it offers "Invite again", which goes to Invitations to make a new private link: links still work once and last 24 hours.
- **Options** on each card: Remove friend, Block and Report, each asking first, as on a match's page.
  - **Remove friend** takes each off the other's list. Rooms they share stay open. If the two are partners in [Modo Casal](milestone-3/couples-mode.md) through their friendship, it ends that too, and the confirmation says so first. If either accepts a new invitation from the other, they're friends again.
  - **Block** ends the friendship for both, closes rooms they share and ends any match, as blocking always does. To the blocked player it looks the same as being removed: they aren't told. While the block lasts, neither can accept the other's invitation.
  - **Report** sends a report with the context `profile`, which `report_player()` already accepts. Reporting alone doesn't end the friendship. Ticking "Also block" does.
- **Suspensions and bans.** A suspended or banned friend isn't listed while it lasts, as they aren't shown in rooms. A suspended or banned player can't read their list (`account_restricted`), as they can't invite anyone. Removing a friend always works.
- **Live updates.** Every change is announced on both players' private channels as `friends`, with an empty message, and so is a suspension, to the player and their friends. The screen also reads the list again whenever the player's invitations and rooms are read, so "Open room" follows the room.
- **Existing rooms.** The migration made friends of every pair that already had a room from an invitation, unless one had blocked the other. Nobody's app is told about that: they see it when they open Friends.

## Data and privacy

One table, `public.friendships`: the two players' ids, in a fixed order, when they became friends, and when their latest room from an invitation opened. Nothing else.

- Players can't read or change the table. Row level security is on and players have no grants. They use two functions: `get_my_friends()` and `remove_friend(player_id)`.
- `get_my_friends()` returns only what a room already shows of the other player: username and avatar. It doesn't show availability, country, online status or anything from discovery.
- `remove_friend()` gives the same answer whether or not the id is a friend, so ids can't be tested.
- Both count towards the existing request limits: reading counts as `browse` and removing as `safety`.
- A friendship is deleted when either player removes or blocks the other, or deletes their account. It's kept while both accounts exist. The nightly clean-up deletes rooms 30 days after they close, but not friendships.

## The app

| File                          | What it does                                                                                          |
| ----------------------------- | ----------------------------------------------------------------------------------------------------- |
| `src/services/friends.ts`     | `getFriends()` and `removeFriend()`                                                                   |
| `src/hooks/useFriends.ts`     | The list, kept up to date by `friends` live updates and the invitations' and rooms' readings          |
| `src/pages/FriendsPage.tsx`   | Invitations, then the list, with Open room or Invite again, and Options: Remove friend, Block, Report |
| `src/services/live.ts`        | The `friends` event                                                                                   |
| `src/i18n/locales/*/games.ts` | The texts, in Portuguese, English and Spanish                                                         |
| `src/types/database.ts`       | Generated again from the test project                                                                 |

Against a database without the migration, such as the live project now, `get_my_friends` doesn't exist. The screen then shows "Your friends" with "Coming soon", as before, so the same app works with both.

## Tests

- `tests/friends.test.ts`, 13 tests:
  - becoming friends;
  - what players can and can't read;
  - playing again, and the order;
  - removing, including removing someone who isn't a friend;
  - blocking, and reporting;
  - suspensions;
  - deleting an account;
  - games between matches;
  - the request limits;
  - the pairs made when the migration is applied.
- `tests/access.test.ts` lists the new table and functions. `tests/restrictions.test.ts` says what suspended players may do with them. Both tests fail until every new table or function is listed.
- `npm test`: 323 passed, 0 failed.
- A two-player check in Chrome on the test project, with the made-up accounts Ana_Teste and Ben_Test: 35 passed, 0 failed. It covered:
  - Ana invites, Ben accepts, and each appears on the other's open Friends screen without a reload;
  - Open room and Invite again;
  - the options, and the block and report forms opening and closing without sending;
  - keyboard focus;
  - widths from 320 to 1024 pixels;
  - an accessibility scan with no problems;
  - Ben removes Ana, and both lists change;
  - requests went only to the test project.

  The room it opened was closed again afterwards.

## On the test project

| When    | What                                                                                                                                                          |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Before  | Backup `before-friends-test-2026-12-15-13-56.dump`, 518,669 bytes, 687 entries, read back by `pg_restore --list`                                              |
| Applied | `supabase db push`, after a dry run that listed only this file. 34 of 34 migrations in both columns, nothing pending.                                         |
| Checked | 4 friendships from the 4 pairs with a room from an invitation. Row level security on, no table access for players, logged-out users can't call the functions. |
| After   | Backup `after-friends-test-2026-12-15-13-58.dump`, 530,898 bytes, 712 entries                                                                                 |

Both backups are in `C:\Users\root\Documents\multifulgame-backups`.

## Applying it to the live project

This needs your approval first. The live project doesn't have Steps 6 and 7 yet, and this file comes after theirs. So `supabase db push` would apply it with them, in order, following [the guide for Steps 6 and 7](milestone-2/step-7/applying-migrations.md): take a backup first, then do a dry run, which should list this file last.

Afterwards, this should show one friendship for each pair with a room from an invitation, with row level security on and no access for players:

```sql
select
  (select count(*) from public.friendships) as friendships,
  (select count(*) from (
     select distinct least(player_one_id, player_two_id), greatest(player_one_id, player_two_id)
     from public.game_rooms
     where invitation_id is not null
   ) pairs) as pairs_with_a_room,
  (select relrowsecurity from pg_class where oid = 'public.friendships'::regclass) as rls,
  has_table_privilege('authenticated', 'public.friendships', 'select') as players_can_read,
  has_function_privilege('anon', 'public.get_my_friends()', 'execute') as logged_out_can_list;
```

`friendships` can be lower than `pairs_with_a_room` only where one player has blocked the other. `rls` should be true, and the last two false.

## Undoing it

This takes it all away again. Rooms, blocks and suspensions work as before. It was tested on a copy of the database. Friendships can't be restored afterwards, except from a backup.

```sql
begin;
drop trigger if exists befriend_room_players on public.game_rooms;
drop trigger if exists unfriend_on_block on public.player_blocks;
drop trigger if exists announce_restriction_to_friends on public.moderation_actions;
drop table if exists public.friendships;
drop function if exists public.get_my_friends();
drop function if exists public.remove_friend(uuid);
drop function if exists private.befriend_room_players();
drop function if exists private.unfriend_on_block();
drop function if exists private.announce_friendship();
drop function if exists private.announce_restriction_to_friends();
delete from supabase_migrations.schema_migrations where version = '20261219120000';
commit;
```

The app then shows "Coming soon" on Friends again, without any change.
