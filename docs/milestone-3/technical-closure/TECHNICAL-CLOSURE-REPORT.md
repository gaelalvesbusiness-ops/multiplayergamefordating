# Milestone 3: technical closure report

25 December 2026, about 10:10 UTC. For the project owner. Branch `milestone-3-completion`.

## Verdict

**The developer-side work of Milestone 3 that needs neither the client nor a further approval is finished, committed locally and verified.** The test.10 client folder is intact, signed, checksummed, and its Portuguese documents check out. The next steps all need the client (a test schedule, the Android registration, phone tests, content decisions) or an owner approval listed below.

This is **not** a claim that the commercial project is complete. Nothing has been tested on a real phone. iOS has never been compiled. The client has approved nothing in writing. Production has none of Milestone 3.

## 1. The test.10 results, preserved

- **Commit `75a9ff8`.**
  - Adds `docs/milestone-3/test10-integration/`:
    - the integration report (215 of 215 checks against TEST);
    - the delivery review and the decisions list;
    - 37 evidence files: the before and after state of TEST, the six corrected journey scripts and their output, including the first journey-15 run (11 of 16), kept as it happened.
  - Corrects four client documents for Rubi off, and the test.10 results on the TEST server.
- **Outside the repo, left as they were:**
  - `multifulgame-test-ops`: the journeys, their full results folders, `log\ops.log`, the SQL, and the `push-50` folder for migration 50;
  - every backup in `multifulgame-backups` (the latest: `test-2026-12-25-before-test10-journeys`, restore check PASS).

## 2. Commits

| Commit                     | What                                                                                                                                                                                                                                                                           |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `75a9ff8`                  | The test.10 integration record and the four corrected client documents (section 1)                                                                                                                                                                                             |
| The commit after `75a9ff8` | This folder: this report, the Android procedure (English, plus a Portuguese draft for the client), the client checklist, the closure evidence. Also the corrected package name in `docs/native-apps.md`, and notes in two test.10 documents that their files are now committed |

`main` is still `ea64b77`. There is no Git remote: nothing was pushed or merged.

## 3. Final verification (09:52–10:00 UTC)

| Check                                                            | Result                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Evidence                                                                    |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Client folder checksums                                          | 125 of 125 match, and no file is unlisted                                                                                                                                                                                                                                                                                                                                                                                                                  | `evidence/checksums.txt`                                                    |
| APK signature                                                    | `apksigner`: **verifies**. Scheme v2. 1 signer, `CN=Multiplayergame for dating`, RSA 4096, certificate SHA-256 `34ae556a…a7cf3f0d`, the release key on record since 12 Dec                                                                                                                                                                                                                                                                                 | `evidence/apk-signature-and-identity.txt`                                   |
| APK identity                                                     | `com.multiplayergamefordating.app.test`, version 1.0-test.10 (code 10), target API 37. Permissions: camera and Internet. Not debuggable. SHA-256 `cf75615a…6907f`, identical to the kit's copy. It connects only to TEST (checked inside the APK this morning, file unchanged since)                                                                                                                                                                       | same; `../test10-integration/evidence/apk-checks-2026-12-25.txt`            |
| Credential scan                                                  | 270 files in the kit and the client folder, against 7 known secret values and 6 patterns: nothing found                                                                                                                                                                                                                                                                                                                                                    | `evidence/scan-kit.txt`                                                     |
| Portuguese documents (17 Markdown files)                         | Valid UTF-8. Each file's line endings consistent. The 10 `NOVOS-DOCUMENTOS` identical to the repo. Every file they name exists. The 18+ and photo times are the same everywhere (18h12 and 18h11). No line says Rubi is on. The test counts are consistent (215 and 6). No e-mail address except @example.com, no project ID, no key, no password. The only English words are deliberate (translations of activity names, a section title). **0 problems** | `evidence/portuguese-documents-check.txt` (the script: `check-pt-docs.mjs`) |
| Final folder (`multifulgame-current-milestone-local-completion`) | 2,356 of 2,356 match                                                                                                                                                                                                                                                                                                                                                                                                                                       | `evidence/checksums.txt`                                                    |
| test.9 and test.10 preserved                                     | Both kits' APKs match their checksums. test.9-r3: 47 of 47. No file in the test.9 kit or test.9-r3 has changed since 24 Dec                                                                                                                                                                                                                                                                                                                                | `evidence/checksums.txt`                                                    |
| TEST project, **read only**                                      | Healthy. 49 migrations recorded, each with SQL identical to the repo's; 50 and 51 are local only. Rubi (`ai_companion`, `ai_provider`) **off**. Settings still the test provider. Last provider request 15 Dec. Switches as after this morning's decision D. Grants and age checks unchanged                                                                                                                                                               | `evidence/test-*.txt`                                                       |

## 4. The Android block in Brazil

- **The cause.** Since 30 September 2026, certified Android phones in Brazil only install apps whose package name a verified developer has registered. Nothing in the APK can change that.
- **What I found today:**
  - **The name to register is the test app's own, `com.multiplayergamefordating.app.test`.** It is not the real app's ID, which the 12 Dec guide named. The guide is corrected.
  - **The free route** is a limited-distribution account in the Android Developer Console: no ID, up to 50 authorized phones. It accepts **only names Android has never seen**, and both names may already count as seen. So the procedure has a fallback: a test.11 with a fresh test ID (needs your approval), an install by cable, or a paid route chosen by the client.
  - **ADB installs need no verification,** according to Google's FAQ.
  - **The paid routes** cost US$25 each, with an identity check. Play Console internal testing doesn't fit the TEST app as built.
- **Procedure:** `ANDROID-DEVELOPER-VERIFICATION-PROCEDURE.md`, with Google's sources.
- **The client's draft:** `REGISTRO-DO-APP-ANDROID-pt-BR.md`. It is not in the client folder and not sent.
- **Not done:** no account was opened, nothing was bought, nothing was registered.

## 5. Your instructions, and how they were kept

| Instruction                           | Kept                                                                                                                                                                                                                        |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 6. No renewal of 18+ or photos        | Nothing renewed. The renewal script is prepared and unrun: `multifulgame-test-ops\sql\PREPARED-renew-strong-checks-ana-ben-carla.sql`                                                                                       |
| 7. Rubi off                           | Off since 04:08:51 UTC, confirmed at 09:58 UTC                                                                                                                                                                              |
| 8. No migrations 50 or 51             | TEST still 49                                                                                                                                                                                                               |
| 9. No push, merge, deploy, production | Two local commits. Production was not contacted                                                                                                                                                                             |
| 10. test.9 and test.10 preserved      | Section 3                                                                                                                                                                                                                   |
| TEST                                  | Read only in this phase, 09:58–10:00 UTC: 2 status checks, 4 read-only queries each run twice (once to look, once to save the output), 2 history comparisons. The guard logs only writes, so a NOTE in `ops.log` lists them |
| The client                            | Nothing sent                                                                                                                                                                                                                |
| The 3D milestone                      | Not started                                                                                                                                                                                                                 |

## 6. Time limits

- **The 18+ window ends today at 21:12:25 UTC** (18h12 Brasília) for Ana, Ben and Carla. On your instruction it will lapse. Once the client confirms the schedule:
  - you approve the prepared renewal;
  - I update the stated times in the client folder (18 places in 6 documents) and regenerate its checksums.
- **The photo grants end on 27 Dec at 21:11:22 UTC.** The same applies if the test runs later (24 places in 8 documents).

## 7. Is there developer-side work left before the client takes part?

**Nothing more is required.** Some optional work remains possible, and each item needs only **your** approval, not the client's:

1. **Prepare the fallback test app now:** a test.11 kit with a never-installed package name, built and verified but installed nowhere. It is useful only if the client's console refuses `….test`. Building it early would save a day if that happens. It would sit beside test.10 and leave test.10 unchanged.
2. **Add the Portuguese registration guide to the client folder** before sending, and regenerate the checksums.
3. **Migration 50 on TEST.** The procedure is ready, in appendix A of the integration report.
4. **Turn Rubi back on, on TEST.**
5. **Put the branch on a Git remote,** then push or merge.

Everything else waits on the client (`CLIENT-DEPENDENT-TASKS-CHECKLIST.md`) or can't be done from this computer:

- phone tests: no phone here, and the emulator can't run on this VM;
- an iOS build: no Mac;
- any registration or purchase.

## 8. Not claimed

- No physical-device test.
- No iOS compilation.
- No client approval of anything.
- No production change.
- No project completion.
- test.10 is verified against TEST in desktop browsers only.
- An Android sign-in doesn't show which APK is installed. Only the phone's app settings do.
