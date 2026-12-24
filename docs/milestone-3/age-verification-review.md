# Age verification and the advanced levels

24 December 2026. A review of how age checks decide the advanced intensity levels, and the renewal prepared for the made-up test accounts. **Nothing was renewed, added or changed.** The test project wasn't contacted for this; its state is as read at 10:49 and 11:09 UTC ([the record](test-project-migration-2026-12-24.md#the-test-accounts-age-checks)).

## Two kinds of check

Every age check is a row in `public.age_verifications`, written only by the server (a provider, or the owner for made-up accounts). Players can't write one.

| Check                                   | What it is                                                                                                   | What it opens                                                                            | Expires                                                    |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| **Basic** (`private.is_verified_adult`) | The latest check passed, with no `valid_until`, or one in the future                                         | Discover, matches, flirting, Tic-tac-toe, the games, and view-once photos (both players) | Not for the five client accounts: none has a `valid_until` |
| **Strong** (`private.area_verified`)    | A check with assurance `high` from the last `check_valid_hours` hours (24, in `private.experience_settings`) | The 18+ area and the advanced levels below, **with the area's agreement**                | 24 hours after it was made                                 |

`private.can_enter_area(player)` is the one rule for everything 18+. It needs all of:

- `adult_area` on;
- the basic rules (`can_meet_players`: a verified adult, not suspended or banned);
- a strong check from the last 24 hours;
- the area's agreement, given in the app, in its current version.

## The advanced levels

**Each needs both players to pass `can_enter_area`.** Each player's own limit comes from it, and the game plays at the lower of the two:

| Where                                      | Levels for everyone                      | Advanced                     | Rule                                                                                                                                                                                               |
| ------------------------------------------ | ---------------------------------------- | ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The 18+ area and its themed experiences    | —                                        | All of it                    | `can_enter_area`                                                                                                                                                                                   |
| Verdade ou Desafio                         | 1 Leve, 2 Divertido                      | 3 Provocante, 4 Íntimo       | `truth_or_dare_max_level`: 4 if `can_enter_area`, else 2. Choosing above it is refused (`level_unavailable`)                                                                                       |
| Cartas da Sedução                          | 1 Leve, 2 Flertante                      | 3 Provocante                 | `seduction_max_level`: 3 if `can_enter_area`, else 2. The 18 restricted cards are all level 3                                                                                                      |
| Modo Casal's couples challenges            | 1 Suave, 2 Próximo (the essentials pack) | 3 Íntimo (the intimate pack) | `couple_max_level`: 3 if `can_enter_area`, else 2; and the pack must be active. **The intimate pack is off in the database and left out of every Android build**, so test.8 never has level 3 here |
| Verdade ou Desafio's "Desafio para casais" | From the essentials pack                 | As above                     | Drawn from the couples packs by the same rule: a restricted pack's activities only if both pass `can_enter_area`                                                                                   |

Nothing else counts. Designated testers (migration 49) don't touch any of this: a tester with a lapsed strong check gets photos, but not level 3.

## The test accounts

| Account      | Latest check                | Discover, games, photos | 18+ and advanced levels                                            | Agreement |
| ------------ | --------------------------- | ----------------------- | ------------------------------------------------------------------ | --------- |
| Ana_Teste    | strong, 23 Dec 13:46:28 UTC | Yes, no expiry          | **Closed since 24 Dec 13:46:28 UTC**                               | Given     |
| Ben_Test     | strong, 23 Dec 13:46:28 UTC | Yes, no expiry          | **Closed since 24 Dec 13:46:28 UTC**                               | Given     |
| Carla_Prueba | strong, 23 Dec 13:46:28 UTC | Yes, no expiry          | **Closed since 24 Dec 13:46:28 UTC**                               | Given     |
| Davi_Basico  | basic, 15 Dec               | Yes, no expiry          | **Never**: a basic check. The restricted example                   | Not given |
| tutra        | strong, 23 Dec 15:26:02 UTC | Yes, no expiry          | Closed: no agreement; the check also lapses at 24 Dec 15:26:02 UTC | Not given |

## The renewal, prepared and not run

`C:\Users\root\Documents\multifulgame-test-ops\sql\PREPARED-renew-strong-checks-ana-ben-carla.sql`. It is the renewal run with approval on 23 December, unchanged, with a header.

- **It adds** one made-up strong check (`provider = 'made-up-for-testing'`, assurance `high`) for each of Ana_Teste, Ben_Test and Carla_Prueba. It changes and deletes nothing.
- **It refuses to run** on a project with any account that isn't `@example.com` (so never on the live project, and never for a real person), or unless exactly those three accounts are found.
- **Davi_Basico isn't included:** he stays the account without the 18+ area. tutra isn't included either.
- The three accounts keep the area's agreement they gave, so the area, levels 3 and 4 and Provocante open for them **for 24 hours** from the moment it runs.

**To run it**, with the owner's approval:

1. `node guard.mjs ro -f sql/age-state-five-2026-12-24.sql` (read-only), to record the state before;
2. `node guard.mjs write -f sql/PREPARED-renew-strong-checks-ana-ben-carla.sql renew-strong-checks`;
3. the read-only query again: `area_verified` and `can_enter_area` true for the three, `area_check_until_utc` 24 hours on;
4. note the time in the activation record and tell the testers when it ends.

**Not for real players.** A made-up check is never created for a real person. Before real players, the area needs a real age-verification provider, which is an external, paid service. The strong check's 24-hour window is the app's rule, not the test's: real players would need a fresh check every day too, unless the client decides otherwise.
