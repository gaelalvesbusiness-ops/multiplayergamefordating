# Matching

Milestone 2, Step 3. Written on 14 December 2026.

How a like becomes a match, how the app finds out, and how a match ends. Everything that decides is in the database, in `20261214130000_add_discovery_and_matching.sql`. The app only asks and shows.

## A like, then a match

```mermaid
sequenceDiagram
  participant A as Alex's app
  participant DB as Database
  participant B as Bia's app
  A->>DB: like_player(Bia)
  DB-->>A: liked
  Note over DB: Bia isn't told
  B->>DB: like_player(Alex)
  Note over DB: Alex already likes Bia: one match
  DB-->>B: matched, match id
  DB--)A: "matches" on player:Alex
  DB--)B: "matches" on player:Bia
  A->>DB: get_my_matches()
  Note over A: The pop-up shows
```

1. **A like is private.** `like_player(target)` saves it in `discovery_actions`, which nobody can read through the API. The other player is never told that they were liked, or skipped. There's no "who liked you".
2. **Liking back makes the match.** When the second player likes the first, the same call finds the first like and makes the match. It answers `matched`, with the match's id.
3. **Both apps are told** by a trigger on `matches`, over each player's own private channel. The message is empty: each app asks for its matches again, and the database decides what it may see. See [live updates](realtime-integration.md).

`skip_player(target)` saves a skip, so the player isn't shown again for 30 days. A skip can be changed to a like later, if they meet again. A like can't be taken back, but nothing comes of it unless it's returned.

## One match per pair

Several rules make sure two players get exactly one match, whatever the app sends, and however fast.

| Rule                                                                                                                                                               | Where                                                                                              |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| A match stores the pair in a fixed order, smaller id first, and the pair is unique. So Alex–Bia and Bia–Alex are the same row.                                     | `matches_pair_in_order`, `matches_pair_key`                                                        |
| Two players liking each other at the same moment take turns: the second waits for the first to finish, then sees its like. Only one of them makes the match.       | A lock on the pair, `private.lock_pair()`, in `like_player()`                                      |
| A block, a removal or an invitation being accepted between the same two players takes turns with a like in the same way, so a block always wins.                   | The same lock, in `block_player()`, `unblock_player()`, `remove_match()` and `accept_invitation()` |
| Liking again, for example when an answer was lost, changes nothing and gives the same answer. The match is never made twice.                                       | `like_player()`                                                                                    |
| Nobody can like themselves, or match themselves.                                                                                                                   | `own_profile`, and checks on both tables                                                           |
| Players can't add a match, or a like, any other way: they have no rights on either table.                                                                          | Rights                                                                                             |
| The other player has to be someone the asking player could be shown, at the moment of the like: eligible, Available, not blocked either way, never matched before. | `private.is_discoverable_by()`                                                                     |
| A player who isn't eligible can't like anyone, even by calling the function directly.                                                                              | `private.can_use_discovery()`                                                                      |

The tests check each of these. The test database runs one request at a time, so the lock was also tested on a real Postgres 17 server, with truly simultaneous requests from separate connections: 40 pairs liking each other at once each got exactly one match, and blocks and removals made during matching never left anything inconsistent. Without the lock, the same test missed matches. See [the testing report](testing-report.md#at-the-same-instant).

## A match ends, and stays ended

A match ends when either player removes it, either blocks the other, or one of them deletes their account.

- **Removing** (`remove_match`) ends it for both. It's kept, marked ended, with who ended it and why. That's what stops the two being shown to each other again, and stops old likes matching them again. Removing a match twice is fine. A match that isn't the player's is reported as not found, so ids can't be tested.
- **Blocking** ends it in the same way, and more: see [blocking](security-and-privacy.md#blocking). Unblocking doesn't bring it back.
- **Deleting an account** deletes the match with it.
- **A suspension, a ban, or an age check that expires** hides the match from the other player while it lasts, without ending it.

The other player isn't told why a match ended. It just leaves their list.

## The Matches screen

`get_my_matches()` gives the player's active matches, newest first, up to 200. For each, only what the other player allows:

| Shown               | When                                                                            |
| ------------------- | ------------------------------------------------------------------------------- |
| Avatar and username | Always                                                                          |
| Available or Busy   | Unless they're Hidden. Hidden isn't shown as such: they don't want to be found. |
| Online              | Only if they allow it                                                           |
| Country             | Only if they show it                                                            |
| When they matched   | Always                                                                          |
| New                 | Until this player has seen the match, on any device                             |

![The Matches screen](screenshots/after-phone-matches.png)

Opening a match shows the same, larger, with three actions: **Remove match** and **Block**, each confirmed first, and **Report**. After removing or blocking, the app goes back to the list and says what was done.

![A match](screenshots/after-phone-match.png) ![Blocking, confirmed first](screenshots/after-phone-block-confirm.png)

There's no way to message or invite a match yet. That's Step 4 or later.

## Telling the player

### The pop-up

When the app finds an unseen match, it shows a pop-up: "It's mutual!", both avatars, and "You and Bia like each other." **See match** opens it, and **Not now** closes it. If more than one is waiting, it says how many more.

![The pop-up](screenshots/after-phone-match-modal.png) ![The pop-up, for the other player](screenshots/after-phone-match-modal-other-player.png)

- It appears on whatever screen the player is on, as soon as the match is made, through [live updates](realtime-integration.md). It never opens a room or starts anything.
- It doesn't appear in a game room, so it can't interrupt a game, or on the Matches screen, where the match is already listed. It appears once the player leaves.
- It's a real dialog: it takes the keyboard, starting on **Not now**, keeps Tab inside it, Escape closes it, and focus goes back to where it was. Screen readers announce it. The arrow keys don't like or skip anyone behind it.
- Its hearts don't move when the device asks for less motion.

### Seen once, on any device

Each match records when each player first saw it (`player_one_seen_at`, `player_two_seen_at`). The app marks a match seen when its pop-up is closed, or when the player opens the Matches screen or the match itself. After that, no device shows its pop-up again, and it's no longer "New".

Marking a match seen tells only that player's own other devices. The other player isn't told, so it can't work as a read receipt.

### The count in the navigation

The Matches tab shows how many matches haven't been seen yet, such as "1 new match" for screen readers. It goes as soon as the player sees them.

## In the app

| Where                                                  | What                                                                                                                                                                                                                                                                                                           |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/services/discovery.ts`                            | `likePlayer`, `skipPlayer`, `getMatches`, `markMatchSeen`, `removeMatch`                                                                                                                                                                                                                                       |
| `src/components/discovery/DiscoveryProvider.tsx`       | Keeps the status and the matches for the logged-in player. Reads them again on a live update (at most every 2 seconds), after reconnecting, when the player comes back to the app or back online, and every minute anyway (every 5 seconds while live updates can't connect). Works out which matches are new. |
| `src/hooks/useDiscovery.ts`                            | `useDiscovery()`, for any screen that needs them                                                                                                                                                                                                                                                               |
| `src/components/discovery/MatchCelebration.tsx`        | The pop-up                                                                                                                                                                                                                                                                                                     |
| `src/pages/MatchesPage.tsx`, `src/pages/MatchPage.tsx` | The list and a single match                                                                                                                                                                                                                                                                                    |

## Codes the database can answer with

The app shows each as a message, in the player's language.

| Code                    | Meaning                                                                                                                                    |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `discovery_unavailable` | The asking player can't use discovery now: it's switched off, or they're unverified or restricted, or (for cards) haven't chosen to appear |
| `player_unavailable`    | That player can't be shown to this one any more                                                                                            |
| `own_profile`           | That's the asking player                                                                                                                   |
| `match_not_found`       | No such match, or not theirs                                                                                                               |
| `too_many_requests`     | Over [a limit](discovery-system.md#limits)                                                                                                 |
| `invalid_request`       | A page size or list that's out of range                                                                                                    |
