# What is left that depends on the client

25 December 2026 (UTC). For the project owner. Every item waits on the client: a decision, a test only they can run, or an account only they can open. Next to each item is the step the owner, or the developer with the owner's approval, takes once the client answers. The client's Portuguese list with the same items is `docs/milestone-3/local-completion/REMAINING-CLIENT-DECISIONS.md` (also in the client folder, `NOVOS-DOCUMENTOS/`).

**No client approval is assumed for anything below.**

## Before the client can test

- [ ] **The test schedule.** The client says when they will test.
  - **Owner, then:** approve the 24-hour renewal of Ana's, Ben's and Carla's strong age checks, timed with that schedule. The script is prepared and has never been run: `multifulgame-test-ops\sql\PREPARED-renew-strong-checks-ana-ben-carla.sql`.
  - **Owner, then:** renew the photo grants as well if the test runs past 27 Dec 21:11:22 UTC.
  - **Developer, then:** update the stated times in the client folder and regenerate its checksums. The 18+ time appears 18 times in 6 documents, and the photo time 24 times in 8.
- [ ] **Android registration.** Following `REGISTRO-DO-APP-ANDROID-pt-BR.md`, the client registers `com.multiplayergamefordating.app.test` in a free limited-distribution account and authorizes their two phones. Alternatives: install by cable, or decide on a paid route. If the console refuses the name, the developer needs the owner's approval for a test.11 with a new test ID (`ANDROID-DEVELOPER-VERIFICATION-PROCEDURE.md`).
- [ ] **Receive the folder.** The owner sends `multifulgame-client-delivery-1.0-test.10` through the agreed platform, with the passwords sent separately.

## The client's tests

- [ ] Install test.10 on two Android phones and work through `CHECKLIST-DOIS-CELULARES.md`. No feature has been tried on a real phone yet.
- [ ] Report **the installed version on each phone** and the account used on it (`COMO-VER-A-VERSAO.md`). Minha curiosidade can't be granted without this.
- [ ] On real phones: the camera, the gallery, leaving and returning to the app, two different networks, and how fast photos arrive.
- [ ] Send back the results, with screenshots of failed rows. No passwords, and no screenshots of view-once photos.

## The client's decisions

- [ ] **Content:** Entre Nós questions, Verdade ou Desafio dares, the cards (`REVISAO-DE-CONTEUDO/`).
- [ ] **Kama Sutra:** the 12 text activities and their 12 symbolic illustrations, and who makes realistic illustrations and under what licence. That work is **not postponed** unless the client agrees in writing.
- [ ] **Times, needs and difficulties** proposed for the 48 existing couple activities.
- [ ] **Avatars:** the direction, the 12 characters, and who makes the final art. A new concept design phase was briefed on 25 Dec.
- [ ] **Minha curiosidade:** the five rules, which testers, and the window (at most 72 hours).
- [ ] **Rubi:** the AI provider, model and limits, a paid account and key, and a monthly spending limit. Rubi stays **off** on TEST until the owner approves.
- [ ] **Moderation:** who moderates, whether the console goes into any build, and whether moderators may see reported photos.
- [ ] **iPhone:** whether to have a TEST app for iPhone. **iOS publication is still outstanding and not postponed** unless the client agrees.

## Accounts and services only the client can open (no purchase without their decision)

- [ ] Android: the route for the real app (Play Console, US$25, with an identity check) and a copy of the release key.
- [ ] Apple Developer Program, a Git host and Codemagic, for any iPhone build. iOS has never been compiled.
- [ ] A real age-verification service, a real AI provider, real moderation (people and image moderation), and a lawyer's review of the terms, privacy (LGPD) and consents.

## Not client-dependent, but waiting on the owner

- [ ] Migration 50 on TEST, for the catalogue's "O que fizeram". The procedure is ready, and test.10 works without it.
- [ ] Migration 51, the moderation console. It is development-only and on no project.
- [ ] Turning Rubi back on, on TEST.
- [ ] Putting `milestone-3-completion` on a Git remote, and the push or merge. There is no remote; `main` is still `ea64b77`.
