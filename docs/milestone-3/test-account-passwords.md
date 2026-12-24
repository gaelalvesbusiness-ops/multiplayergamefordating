# The client-testing accounts and their passwords

**Prepared on 23 December 2026, and carried out the same day on the test project, with the owner's approval** ([results](#done-on-the-test-project)). Nothing here holds a password, and nothing here may: not this file, not Git, not a log, not a screenshot.

## Why change them

The four accounts below have shared one password since 15 December. On 23 December, part of it showed in a tool's output during the test project phase: it reached no file, but it can no longer be called private. A new password for each account, set before the client starts, closes that.

## The accounts for the client

All four are made up, with `@example.com` addresses that receive no mail, and exist only on the test project (`ciagvzclbkjyucjjtzco`). They were used by the integration journeys of 23 December, which left them as described in [the test project report](test-project-report.md#the-accounts).

| Account                    | Username       | Age check | Saved language | Matches     | Use it for                                                                                         |
| -------------------------- | -------------- | --------- | -------------- | ----------- | -------------------------------------------------------------------------------------------------- |
| `ana.teste@example.com`    | `Ana_Teste`    | Strong    | English        | Carla       | The second phone in any two-player test; Portuguese with English                                   |
| `ben.test@example.com`     | `Ben_Test`     | Strong    | none (device)  | Carla, Davi | Entre Nós, Verdade ou Desafio and Modo Casal with Carla                                            |
| `carla.prueba@example.com` | `Carla_Prueba` | Strong    | Portuguese     | Ana, Ben    | **The client's own account**: in Portuguese, matched with Ana and Ben, friends with both           |
| `davi.basico@example.com`  | `Davi_Basico`  | Basic     | none (device)  | Ben         | What a player without the strong check sees: the 18+ area stays closed, and levels 3 and 4 with it |

Ana, Ben and Carla are friends with each other. A saved language wins over the phone's: Ana's app is in English until she chooses another language in the menu, which saves it to her account.

**Not for the client:** the three `Eva_…` accounts the journeys made (hidden from Discover), the hundred or so players left by the automated tests (hidden since 15 December), and any account on the live project.

**The strong age checks were renewed on 23 December at 13:46 UTC** for Ana, Ben and Carla, with approval; they last until about 13:46 UTC on 24 December. A strong check lasts 24 hours, as it will with the real provider. When it lapses, the 18+ area and Verdade ou Desafio's levels 3 and 4 close for that account, and everything else works without them. Renewing changes the test project, so it needs approval each time (`C:\Users\root\Documents\multifulgame-test-ops\sql\renew-strong-checks-2026-12-23.sql` is the pattern). Davi keeps only the basic check, by design.

## Where the passwords are

| When              | Where                                                                                                                                                                      |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Until 23 December | One shared password, in the private `C:\Users\root\Documents\multifulgame-test-build\TEST-ACCOUNTS.md`. It no longer works, and the file now says so at the top            |
| Since 23 December | One per account, in `C:\Users\root\Documents\multifulgame-test-ops\secrets\test-accounts.json`, a folder only this computer's administrators, `SYSTEM` and `root` can open |

Both are outside the project folder and outside Git. The source backup keeps neither: see `C:\Users\root\Documents\multifulgame-backups\source-2026-12-23\RECOVERY.md`.

## The procedure

The script is `C:\Users\root\Documents\multifulgame-test-ops\rotate-test-passwords.mjs`, outside Git.

1. **Check, which changes nothing and contacts nothing:**

   ```powershell
   cd C:\Users\root\Documents\multifulgame-test-ops
   node rotate-test-passwords.mjs
   ```

   It lists the four accounts and where each one's current password is. It prints no password.

2. **Change them, with approval:**

   ```powershell
   node rotate-test-passwords.mjs --apply --confirm=ciagvzclbkjyucjjtzco
   ```

   `--only=ana,carla` changes some of them only. For each account, in turn:

   - it logs in with the current password, through Supabase Auth, and refuses to go on unless the login token says it came from the test project;
   - it draws a new password (20 letters and digits, at least one lower case letter, one capital and one digit, as the app asks), and saves it to the secrets file **before** setting it, so it can't be lost;
   - the account changes its own password, as a person would in the app;
   - it checks that the new password logs in, that the old one is refused, and whether the account's other sessions ended (Supabase Auth ends them when a password changes);
   - it logs out of its own sessions only (`scope: 'local'`), waits 4 seconds, and goes on to the next account.

   Each line it prints names the account and the outcome: `changed`, or the reason it wasn't. A password never shows.

3. **Give the client the new passwords separately:** opened from the secrets file by the owner, and sent by another way than the apps and the guide, for example a password manager's share or a separate message. Never in the guide, an email with the APK, a screenshot or a chat that includes the apps.

4. **Logged in somewhere already?** The change ends the accounts' other sessions, so any phone or browser logged in to them is asked to log in again, with the new password.

The integration journeys in `multifulgame-test-ops\journeys` read each account's new password from the secrets file once it's changed, and the shared one until then.

## If it stops halfway

The secrets file says, for each account, whether its change finished (`rotated`) or was interrupted (`pending`, with both the new password and the one before). Running step 2 again tries the new password first, then the one before, and finishes the change with whichever logs in. An account whose change failed keeps its old password, and the run says so.

## Tested

On the local backend (`C:\Users\root\Documents\multifulgame-local-backend`, whose stand-in for Supabase Auth now ends other sessions on a password change as Supabase Auth does), on 23 December, with two made-up local accounts:

| Run                                                                         | Result                                                                                                    |
| --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| First change, from the shared password                                      | Both `changed`: the new password logs in, the old one is refused, the other sessions ended                |
| Second change, from each account's own password in the file                 | Both `changed`, the same checks; four different passwords drawn over the two runs                         |
| An interrupted change (an entry left `pending`, its new password never set) | Check-only reported it as interrupted; the next run logged in with the one before and finished: `changed` |
| Every line printed, by all four runs                                        | Searched for every password involved: none appears                                                        |

The local passwords file was deleted afterwards. The check-only step was also run against the test project's settings: it contacted nothing. More in [the client-delivery preparation report](client-delivery-preparation.md#test-accounts).

## Done on the test project

On 23 December 2026, with the owner's approval: the check-only run, then `--apply --confirm=ciagvzclbkjyucjjtzco`, exit code 0.

| Account        | Outcome   | New password logs in | Old one refused | Other sessions ended |
| -------------- | --------- | -------------------- | --------------- | -------------------- |
| `Ana_Teste`    | `changed` | yes                  | yes             | yes                  |
| `Ben_Test`     | `changed` | yes                  | yes             | yes                  |
| `Carla_Prueba` | `changed` | yes                  | yes             | yes                  |
| `Davi_Basico`  | `changed` | yes                  | yes             | yes                  |

- **The passwords:** four different passwords of 20 characters, none equal to the old one.
- **Printed output:** everything printed was searched for every password, and none was found.
- **Afterwards:** every test.4 journey logged in with the new passwords ([verification](test4-test-project-verification.md)).

**Still to do, by the owner:** send the client the new passwords, by another way than the apps and the guide.
