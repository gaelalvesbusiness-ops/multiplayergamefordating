# Client delivery preparation, 23 December 2026

The last phase before the client tests the app: a source backup, a procedure for the test accounts' passwords, fewer repeated database reads, the Modo Casal delay, a full regression run, version `1.0-test.4`, and the folders to hand over. **Done on this computer only.** Nothing was committed, pushed, deployed, published or sent. Neither Supabase project was contacted: no database change, no switch changed, no password changed.

**Afterwards, the same day, with approval, on the test project only:** the passwords were changed, the age checks renewed, and test.4 run against the real backend. Every check passed but one wrong expectation in a script. The guide was updated with the accounts and a testing sequence. See [test4-test-project-verification.md](test4-test-project-verification.md).

## Contents

- [Summary](#summary)
- [Source backup](#source-backup)
- [Test accounts](#test-accounts)
- [Fewer repeated reads, and the Modo Casal delay](#fewer-repeated-reads-and-the-modo-casal-delay)
- [Regression checks](#regression-checks)
- [Version 1.0-test.4](#version-10-test4)
- [Delivery folders](#delivery-folders)
- [Needs the test project again](#needs-the-test-project-again)
- [Waiting for approval](#waiting-for-approval)
- [What changed in the project](#what-changed-in-the-project)

## Summary

| Task                     | Outcome                                                                                                                                               |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Source backup         | Done and verified: the working tree with every uncommitted change, the full Git history, credentials kept apart                                       |
| 2. Test account security | Procedure and script ready, tested on the local backend. **Not run on the test project**: it needs approval                                           |
| 3. Repeated reads        | Causes found and fixed: Verdade ou Desafio's requests down 55 %, Entre Nós's 35 %, with live updates as fast as before                                |
| 4. Modo Casal delay      | The 11.4 seconds wasn't reproduced and isn't claimed fixed. A reproducible cause of slow loading (refused reads) was found and fixed                  |
| 5. Regression checks     | All passed: 521 unit tests, 12 browser tests, type checking, lint, formatting, the production web build, and every journey on the local backend       |
| 6. Delivery              | Version `1.0-test.4` built and inspected; the client's folder and a separate folder for the supervised camera session ready; no credentials in either |

## Source backup

In `C:\Users\root\Documents\multifulgame-backups\source-2026-12-23\`, taken at 12:36 UTC, before this phase changed anything:

| File                                    | What it is                                                                                   |
| --------------------------------------- | -------------------------------------------------------------------------------------------- |
| `Multifulgame\`                         | A copy of the project: the 1,061 files Git sees, tracked or new, and the whole `.git` folder |
| `Multifulgame-source-2026-12-23.tar.gz` | The same, as one archive (295.7 MB)                                                          |
| `Multifulgame-history.bundle`           | The Git history alone, with all its refs (141.2 MB)                                          |
| `MANIFEST-working-tree.sha256`          | A checksum of each of the 1,061 files                                                        |
| `SHA256SUMS.txt`, `backup-check.txt`    | The checksums of the above, and the checks                                                   |
| `RECOVERY.md`                           | How to recover                                                                               |

Left out: `node_modules`, build output and caches, and the files Git ignores. The credential files (the three `.env.*.local` files, `android\keystore.properties` and the Supabase CLI's link) are in `C:\Users\root\Documents\multifulgame-backups\source-2026-12-23-credentials\`, which only this computer's administrators, `SYSTEM` and `root` can open. The release signing key stays where it is, outside the project, and wasn't copied.

**Checked**, all passed: every file in the project, the copy and the archive, extracted again, matches the manifest; `git fsck --full --strict` passes in the copy; the copy has the same commit (`ea64b77`), the same 13 commits, the same refs and the same `git status`; `git bundle verify` passes, and the bundle has every ref; no credential file is in the manifest.

**This phase's own changes** came after it, so they're archived next to it, in `C:\Users\root\Documents\multifulgame-backups\source-2026-12-23-phase-changes\`: every file new or changed since the backup, checked the same way (extracted again, each file identical).

## Test accounts

The procedure is in [test-account-passwords.md](test-account-passwords.md): why the passwords should change, which accounts are for the client, where the passwords are kept, how to change them, and what to do if a change stops halfway.

**For the client**: `Carla_Prueba` is the client's own account, with `Ana_Teste` and `Ben_Test` for the second phone, and `Davi_Basico` to see what a player without the strong age check sees. **Not for the client**: the `Eva_…` accounts, the automated tests' players, and any live account.

**The script**, `C:\Users\root\Documents\multifulgame-test-ops\rotate-test-passwords.mjs`, outside Git. Checking is its default and contacts nothing; changing needs `--apply` and the test project's ID typed out. It refuses the live project, and refuses to go on if a login token doesn't come from the test project. It draws a new password for each account, saves it to a private file before setting it, has the account change its own password through Supabase Auth, checks that the new one logs in and the old one is refused, and logs out of its own sessions only. It never prints a password: every line it prints goes through a filter that hides every password it knows.

**Tested on the local backend** with two made-up accounts: two changes in a row (from the shared password, then from each account's own), and an interrupted change finished on the next run. Every check passed each time, and no password appeared in anything printed. The local passwords file was deleted afterwards. The local backend's stand-in for Supabase Auth was corrected for this: it now ends an account's other sessions when its password changes, as Supabase Auth does, and keeps the account's details when only the password changes.

**Run on the test project later on 23 December, with approval**: all four `changed`, each new password logs in, the old one is refused, the other sessions ended ([results](test-account-passwords.md#done-on-the-test-project)).

**The age checks** were renewed the same day for Ana, Ben and Carla, valid until about 13:46 UTC on 24 December. Davi keeps the basic check.

## Fewer repeated reads, and the Modo Casal delay

In [request-optimization.md](request-optimization.md). In short:

- **The causes:** the database sends one empty message per row a change touches, so one move came as two or three messages, and each was read; after the player's own move, the screen read the list, and then again for that move's live update; and each list read also re-read the game's turns, the couple's settings and the quiz's answers, changed or not.
- **No duplicate subscriptions, no overlapping polling.** One channel per player, one provider per list.
- **The change:** one read per burst of messages; one read for the player's own move and its live update; the turns, couple settings, answers and Modo Casal details read only when what they show has changed.
- **Measured** on the local backend, the same moves at the same pace before and after, per player: Verdade ou Desafio 170–177 requests → 77–78, its game list 31–33 → 16; Entre Nós 62–63 → 40–41, its quiz list 25–26 → 15–16. The other player saw each change in about the same time (medians 102–153 ms before, 122–148 ms after; a quiz answer 300 → 138 ms).
- **Modo Casal:** the 11.4 seconds on the test project was mostly the test script's own waiting, plus a broadcast 2 to 3 seconds late, on the server side, whose cause isn't known. It wasn't reproduced here: the partner's dashboard opened in a median of 131 ms before and 47 ms after. What was reproducible: before the change, the repeated reads used up the player's 60-a-minute allowance and the dashboard's own read was refused; in one round it didn't open within 15 seconds. After: no read refused, every dashboard open within 314 ms.
- **Not changed:** the database's allowances.

## Regression checks

On 23 December, after every change in this phase:

| Check                                    | Result                                                                                                         |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `npm test`: the unit tests               | 521 of 521 passed, including the 13 new ones for the read timing (`tests/liveRefresh.test.ts`)                 |
| `npm run test:browser`                   | 12 of 12 passed                                                                                                |
| `npm run check`: types, lint, formatting | Passed: `tsc -b`, `eslint . --max-warnings 0`, `prettier --check .`                                            |
| `npm run build`: the production website  | Built                                                                                                          |
| Local backend journeys A to F            | 156 of 156 checks, and live updates down 2 of 2: see [the details](request-optimization.md#checked-afterwards) |
| The measurement                          | As above, before and after                                                                                     |

The local backend runs the project's 42 migrations on PostgreSQL 17, with PostgREST and stand-ins for Supabase Auth and Realtime. It isn't Supabase: the timings on the test project will differ.

## Version 1.0-test.4

The app's code changed, so the Android apps were built again, as `1.0-test.4`, in a new folder: `C:\Users\root\Documents\multifulgame-test-build-1.0-test.4\`. Its [README](../../../multifulgame-test-build-1.0-test.4/README.md) has how they were built and what was checked.

| App                                                | Version, code              | SHA-256                                                            |
| -------------------------------------------------- | -------------------------- | ------------------------------------------------------------------ |
| `TEST-multiplayergame-1.0-test.4-release.apk`      | `1.0-test.4`, 4            | `12efbde74c168a94dc308387ce2f2a9b7d0fa8f9221aee3516aec79750a1429f` |
| `TEST-multiplayergame-1.0-test.4-debug.apk`        | `1.0-test.4-debug`, 4      | `0191bd85bf2ccf945b64df663e0b8bf8cb4986dcac10e44eb2a0d3ba280e18a6` |
| `CAMERA-TEST-multiplayergame-1.0-test.4-debug.apk` | `1.0-test.4-cameratest`, 4 | `94afe81769be41c6df77d53acd4058dbb0636a4c8c1c3c2ae4acd9b40ad2d95c` |

Checked: the test project only, and the live project's ID nowhere in them; no secret or service-role key; the release app signed with the release key; the standard apps without photos, the camera, the camera check or the intimate pack, as the store build; the web files inside identical to their builds. **None has been installed on a phone.**

**Every earlier APK kept**, checked by checksum before and after: test.1 and test.2, the test.3 kit (with Step 5's camera test app), and the production APKs and app bundle. The camera test build's own output folder now holds test.4's; test.3's is in the test.3 kit.

## Delivery folders

Nothing was sent. **For the client**, `C:\Users\root\Documents\multifulgame-client-delivery-1.0-test.4\`:

| File                                                 | What it is                                                                                                             |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `TEST-multiplayergame-1.0-test.4-release.apk`        | The app to test                                                                                                        |
| `opcional\TEST-multiplayergame-1.0-test.4-debug.apk` | The same app, for investigating a problem: only if the developer asks                                                  |
| `GUIA-DE-TESTES.md`                                  | The testing guide, from [client-testing-guide-pt-BR.md](client-testing-guide-pt-BR.md)                                 |
| `RESUMO-DAS-FUNCOES.md`                              | What the app does, in short, from [client-feature-summary-pt-BR.md](client-feature-summary-pt-BR.md)                   |
| `EM-DESENVOLVIMENTO.md`                              | What isn't ready, and what each item depends on, from [client-in-development-pt-BR.md](client-in-development-pt-BR.md) |
| `SHA256SUMS.txt`                                     | The checksums                                                                                                          |

**For a supervised session only**, `C:\Users\root\Documents\multifulgame-supervised-testing-1.0-test.4\`: the CAMERA TEST app, `LEIA-ME.md` (what it's for, the rules for pictures, what to test, and that the developer turns photos and the camera on only for the session) and `SHA256SUMS.txt`. Photos and the camera stay off on the test project until a session is approved.

**No credentials**: both folders, the unpacked APKs and the standard apps' web build, 1,539 files, were searched for the keystore's passwords, the test accounts' password, secret keys, service-role keys, private keys, database addresses with a password, Supabase access tokens, the live project's ID and credential files by name. Nothing was found (`tools\verification\delivery-scan.txt` in the test.4 kit). The apps hold the test project's publishable key, which every app has by design. **Send the passwords separately**, never with the APKs or the guide.

## Needs the test project again

The first three were done later on 23 December, with approval ([verification](test4-test-project-verification.md)):

- ~~Version 1.0-test.4 against the test project~~: **done**. All journeys passed, and every live update arrived by Realtime. Verdade ou Desafio's requests went down by 43–50 %, Entre Nós's by 21–23 % and Modo Casal's by 18–23 %.
- ~~Modo Casal's dashboard opening for the partner~~: **done**, in about 0.8 s for each. No late broadcast.
- ~~The password change~~: **done**, with a login using each new password.
- **On phones**: any of it. Nothing has run on a phone yet.

## Waiting for approval

- ~~Changing the four accounts' passwords on the test project~~: done.
- ~~Making new strong age checks for Ana, Ben and Carla~~: done; they need renewing after 24 hours.
- ~~Running the journeys against the test project with test.4~~: done.
- A supervised session with the CAMERA TEST app, with photos and the camera turned on only for it.
- Sending the delivery folder to the client.

## What changed in the project

Uncommitted, like the rest of Milestone 3:

| File                                                                                                                                                                                                                                  | Change                                                                                                                                                                                                                                           |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/lib/liveRefresh.ts`                                                                                                                                                                                                              | New: when a list is read again                                                                                                                                                                                                                   |
| `src/components/truthOrDare/TruthOrDareProvider.tsx`, `src/components/quiz/QuizProvider.tsx`, `src/components/couples/CoupleProvider.tsx`                                                                                             | Use it                                                                                                                                                                                                                                           |
| `src/hooks/useTruthOrDare.ts`, `src/hooks/useQuiz.ts`                                                                                                                                                                                 | `refreshAfterChange`; `gameVersion`                                                                                                                                                                                                              |
| `src/hooks/useTruthOrDareGame.ts`, `src/components/truthOrDare/CoupleTogether.tsx`, `src/hooks/useQuizSession.ts`, `src/hooks/useCoupleDetails.ts`, `src/components/couples/CoupleDashboard.tsx`, `src/pages/TruthOrDareGamePage.tsx` | Read only when what they show changed                                                                                                                                                                                                            |
| `tests/liveRefresh.test.ts`                                                                                                                                                                                                           | New: 13 tests                                                                                                                                                                                                                                    |
| `docs/milestone-3/`                                                                                                                                                                                                                   | New: this report, `request-optimization.md`, `test-account-passwords.md`, the feature summary and the list of what's in development (both in Portuguese). Updated: the client's guide (test.4), `test-project-report.md` (links to the findings) |

Outside the project: the test.4 kit and the two delivery folders; the backups; in `C:\Users\root\Documents\multifulgame-test-ops`, the password script and the journeys reading rotated passwords; in `C:\Users\root\Documents\multifulgame-local-backend`, the stand-in's fix, the measurement script and an optional call timeline in journey E.
