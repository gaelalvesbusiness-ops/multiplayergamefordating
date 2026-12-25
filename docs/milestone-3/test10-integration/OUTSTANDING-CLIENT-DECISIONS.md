# Outstanding decisions and approvals: test.10 and Milestone 3

25 December 2026 (UTC), updated at 04:50 after decisions A–D. For the project owner. The client's Portuguese version, with the same items, is `NOVOS-DOCUMENTOS/REMAINING-CLIENT-DECISIONS.md` (repo: `docs/milestone-3/local-completion/`).

**Nothing below has been approved.** There is no written approval from the client for any of these items, and none is assumed. The commercial project is **not** complete.

## 1. Yours

**Decided on 25 December, and done:**

- **A.** test.10 was tested against TEST: 215 of 215 checks.
- **B.** Migration 50 was not applied; its push folder is kept.
- **C.** No renewal.
- **D.** Rubi is off on TEST, and the documents are corrected.

The details are in `TEST10-INTEGRATION-REPORT.md`.

| #   | Decision or approval                                                                                                                                                                                | Why it matters                                                                                                                                                                                           | Time limit     |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- |
| 1   | The 18+ window: approve a 24-hour renewal of Ana's, Ben's and Carla's strong age checks, timed with the client's test, **or** send as is and tell the client the higher levels need a renewal first | the window ends at **21:12:25 UTC today** (18h12 Brasília), and the documents state that time                                                                                                            | before sending |
| 2   | Send the client folder (you, through the agreed platform), with the passwords sent separately                                                                                                       | it is verified and waiting (`FINAL-CLIENT-DELIVERY-REVIEW.md`)                                                                                                                                           | after item 1   |
| 3   | Migration 50 on TEST, when you want the catalogue's "O que fizeram" there                                                                                                                           | test.10 works without it; the procedure is ready (integration report, appendix A)                                                                                                                        | none           |
| 4   | Turning Rubi back on, on TEST                                                                                                                                                                       | off since 25 Dec 04:08:51 UTC; the test provider configuration is kept                                                                                                                                   | none           |
| 5   | The push or merge of `milestone-3-completion`                                                                                                                                                       | the documents changed on 25 Dec were committed locally that day, with your approval (`75a9ff8`, then the technical closure). There is no remote; nothing has been pushed or merged (`main` is `ea64b77`) | none           |
| 6   | Renewing the photo grants, if the client's test runs past **27 Dec 21:11:22 UTC**                                                                                                                   | they are not renewed automatically                                                                                                                                                                       | before then    |

## 2. The client's, to test or confirm

| Item                                                                                         | Type | Note                                                                                                          |
| -------------------------------------------------------------------------------------------- | ---- | ------------------------------------------------------------------------------------------------------------- |
| Install test.10 on two Android phones and go through `CHECKLIST-DOIS-CELULARES.md`           | test | no feature has been tested on a real phone. test.10 has been checked against the TEST server only in browsers |
| The real camera, the gallery, leaving and returning to the app, two different networks       | test | only a phone can show these                                                                                   |
| Photo delivery speed in Verdade ou Desafio on real phones                                    | test | in browsers against TEST: 0.8 s on screen with test.10, against 9.8 s with test.9. Not measured on phones     |
| The **installed version on every phone** and the account used on it (`COMO-VER-A-VERSAO.md`) | test | **Minha curiosidade cannot be granted to anyone without it.** A sign-in does not prove which APK is installed |
| Whether the phone in Brazil installs the APK at all                                          | test | on 12 Dec, Play Protect blocked a debug APK from an unregistered developer; see section 4                     |

## 3. The client's, to decide

| Item                                                                                                                                                                                              | Where                                                |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| The 12 Kama Sutra activities (text) and their 12 **symbolic** illustrations                                                                                                                       | `KAMA-SUTRA-CONTENT-REVIEW.md`                       |
| **Realistic** Kama Sutra illustrations: who makes them, with what licence. Not made, and **not postponed** unless the client agrees                                                               | same                                                 |
| Times, needs and difficulties proposed for the 48 existing activities                                                                                                                             | same                                                 |
| Avatars: the direction, each of the 12, continuity or a new cast, who makes the final art                                                                                                         | `AVATAR-CONCEPT-REVIEW.md`, folder `AVATAR-CONCEPTS` |
| Entre Nós questions, Verdade ou Desafio dares, the cards                                                                                                                                          | `REVISAO-DE-CONTEUDO/`                               |
| Minha curiosidade: the five rules, which testers, which window (at most 72 hours)                                                                                                                 | `MINHA-CURIOSIDADE-GUIDE.md`                         |
| Rubi: the AI provider, model and limits; a paid account and its key; a monthly spending limit. Note: Anthropic's terms forbid sexual content                                                      | `AI-COMPANION-CONFIGURATION.md`                      |
| Moderation: who moderates, whether the console goes into any build, whether moderators may see reported photos. The console exists only on the developer's computer (migration 51, on no project) | `MODERATION-ADMIN-GUIDE.md`                          |
| iPhone: whether to have a separate test app on the TEST project                                                                                                                                   | `IOS-SETUP-GUIDE.md`                                 |
| **iOS publication**: still outstanding, and **not postponed** unless the client agrees                                                                                                            | same                                                 |

## 4. Accounts and services only you or the client can open

| Item                                                                                                                        | Status                                                                                                                                                  |
| --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Android registration with Google, under the client's account, and the route (limited distribution or Play internal testing) | on 13 Dec you decided to wait until the remaining milestones are done. If the client's phone blocks test.10, the two-phone test can't start before this |
| Apple Developer Program, a Git repository, a Codemagic account                                                              | needed for any iPhone build; none exists. iOS has never been compiled                                                                                   |
| A real age-verification service, for the 18+ area and photos in production                                                  | not chosen                                                                                                                                              |
| A real AI provider                                                                                                          | not chosen (section 3)                                                                                                                                  |
| Real moderation: people, and automatic image moderation for photos                                                          | not chosen                                                                                                                                              |
| A lawyer's review of the terms, privacy (LGPD) and consents                                                                 | not done                                                                                                                                                |

## 5. Before any real user (production)

None of this milestone is in production. Production has 27 migrations, and Milestone 3's migrations are not on it. Before that:

- the phone tests and the content approval;
- the services in section 4;
- your approval for the production migrations and the release.

## 6. Out of scope, or the next milestone

- The 3D avatar, its customization and animation. This is the next milestone; it has not been started.
- Intimate anatomical customization: out of scope.
- Automatic translation of written answers: not activated, for privacy.
