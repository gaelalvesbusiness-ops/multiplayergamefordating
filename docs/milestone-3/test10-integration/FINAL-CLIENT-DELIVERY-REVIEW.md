# test.10 client folder: delivery readiness

25 December 2026, 04:50 UTC. For the project owner. Internal. Updated after the integration run on TEST; the first version stopped for approval.

**Folder:** `C:\Users\root\Documents\multifulgame-client-delivery-1.0-test.10\`, 126 files (125 plus `SHA256SUMS.txt`). **Not sent.** Nothing in this review sends it.

## Readiness

**From the developer's side, the folder can go to the client once you decide one thing: the 18+ window** (item 1 below).

What is now verified:

- **Remote integration.** test.10's own files were run against the TEST server in browsers: 6 journeys, 215 of 215 checks (`TEST10-INTEGRATION-REPORT.md`). Before this, the rule was not to call the APK ready for the client.
- **The folder is intact.** Every checksum matches, the APK is unchanged and signed with the usual key, it points only at TEST, and no credentials are in it.
- **The documents match TEST's current state:** Rubi off; test.10 checked on the server; "O que fizeram" waiting for a server change that hasn't been applied.

**What this does not mean:**

- nothing has been tested on a phone;
- the real camera, two networks and an iPhone are untested;
- the client hasn't approved anything;
- the commercial project is not complete.

The documents say all of this to the client.

### Before sending

1. **The 18+ window: your decision.**
   - The strong age checks of Ana, Ben and Carla end **today at 21:12:25 UTC** (18h12 Brasília). The guide, the checklist, the report and "Em desenvolvimento" state that time.
   - If the client tests after it, the 18+ area and the higher levels (Íntimo, and the cards' Provocante) are closed for them. Those checklist lines will fail for that reason, not because of a fault.
   - There are two clean options:
     - **(a)** Approve a 24-hour renewal timed with the client's test. I renew it, update the dates in the four documents, regenerate the checksums and rescan.
     - **(b)** Send as is, and tell the client in your message that the higher levels need a renewal first: they ask, and you approve.
   - Nothing is renewed automatically.
2. **The photo grants** end on 27 Dec at 21:11:22 UTC, as the documents say. If the client's test runs later, the same choice applies.
3. **Installing on the client's phone in Brazil.**
   - On 12 Dec, Play Protect blocked a debug APK from an unregistered developer. Since 30 Sep 2026, Android in Brazil blocks apps from unregistered developers.
   - No record shows a release APK installed on the client's phone since.
   - If the block applies, the two-phone test can't start until the Android registration is done; you decided on 13 Dec to wait with it.
   - The guide tells the client **not** to disable Play Protect, and to stop and ask.

## 1. Checks (latest run 04:44–04:47 UTC, local)

| Check                                               | Result                                                                                                                                                                                                                                                                 |
| --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Every file against the regenerated `SHA256SUMS.txt` | **125 of 125 OK**. Only the 9 documents corrected today differ from the previous sums                                                                                                                                                                                  |
| APK SHA-256                                         | `cf75615a6ccd3fe774389f1a66afcb82540efddefdcab7f7f68459f704c6907f`, unchanged                                                                                                                                                                                          |
| Signature (`apksigner`)                             | Verifies; v2; 1 signer, `CN=Multiplayergame for dating`, RSA 4096; certificate SHA-256 `34ae556a…3f0d`. The same signer and package as test.9, with versionCode 10 above 9, so it **installs over test.9 as an update**. A phone has yet to confirm it (checklist 1.1) |
| Manifest (`aapt2`)                                  | `com.multiplayergamefordating.app.test`, versionCode 10, `1.0-test.10`, label "TEST · Multiplayergame for dating", CAMERA and INTERNET permissions, target SDK 37, **not debuggable**                                                                                  |
| Packaged web files                                  | the TEST project in 2 files, production in 0; no secret key or service-role token. Main file `index-Dmpx_8xL.js`, the one journey 19 confirmed was served                                                                                                              |
| Credential scan (`scan-kit.mjs`)                    | 270 files in the kit and this folder: **nothing found**                                                                                                                                                                                                                |
| The test.9 package                                  | `multifulgame-client-delivery-1.0-test.9-r3` and the test.9 kit: no file changed today                                                                                                                                                                                 |

The evidence is in `evidence/apk-checks-2026-12-25.txt` and `evidence/scan-kit-2026-12-25.txt`. The integration evidence is in `evidence/stage-a/`.

## 2. The documents (Portuguese, for the client)

| File                                                                                        | State                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GUIA-DE-TESTES.md`                                                                         | Accurate. It now says the tests were repeated on 25 Dec with test.10's files on the TEST server (6 journeys, 215 checks). Installing: never disable Play Protect, and update over the old version. The passwords are not in it. The 18+ time is today at 18h12                                                                                                                                                                                                                                                                                                  |
| `CHECKLIST-DOIS-CELULARES.md`                                                               | Accurate; rows 1.5 and 1.6 are now in order. 16 sections, 108 rows                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `RELATORIO-DE-TESTES.md`                                                                    | Updated: a section on the TEST server with the six results and the photo times (0.4 s and 0.8 s against test.9's 2.9 s and 9.8 s); the first J15 run in the "what went wrong" table, with its two causes; Rubi off; the client's Verdade ou Desafio game ended by the nightly job; what the tests left on TEST, including Ben's card photo reported by Carla and kept for moderation. "What has not been tested" now leaves out the TEST server but keeps phones, installing over an older version, two networks, Minha curiosidade, "O que fizeram" and iPhone |
| `EM-DESENVOLVIMENTO.md`                                                                     | Updated: Rubi "construída; no servidor de testes ficou ligada com o provedor de teste até 25 de dezembro; desde então desligada"; "O que fizeram" shows a quiet note until the server change                                                                                                                                                                                                                                                                                                                                                                    |
| `RESUMO-DAS-FUNCOES.md`                                                                     | One sentence added: the tests repeated with test.10                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `COMO-VER-A-VERSAO.md`, `SEGURANCA-DAS-FOTOS.md`, the review sheets, `REVISAO-DE-CONTEUDO/` | unchanged, accurate                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `NOVOS-DOCUMENTOS/` (10)                                                                    | Updated four, identical to the repo's: `AI-COMPANION-CONFIGURATION.md` (TEST's real history, off since 25 Dec, provider configuration kept, not to be turned on without approval), `CLIENT-FEATURE-SUMMARY-UPDATE.md`, `REMAINING-CLIENT-DECISIONS.md`, `ANDROID-TESTING-INSTRUCTIONS.md`. The other six are unchanged                                                                                                                                                                                                                                          |

## 3. Drafts included

| Folder                      | Contents                                                                                                                                                                                                                           |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AVATAR-CONCEPTS/`          | 3 panels, 12 portraits, 2 full-body drafts, 14 SVG sources, 12 WebP images, `inventario.json`. Concept drafts for review of the direction; the final art is still to be commissioned                                               |
| `KAMA-SUTRA-ILLUSTRATIONS/` | 12 PNG and 12 SVG **symbolic** drafts, marked "Rascunho" in the app and never drawn in a session; journey 20 confirmed this on TEST. The realistic illustrations were not made, and are **not postponed** unless the client agrees |

## 4. Final delivery checklist

**Done**

- [x] Approval A: test.10 against TEST, 215 of 215 checks, every write recorded.
- [x] Decision B: migration 50 not applied; the push folder kept.
- [x] Decision C: no renewal; the journeys finished before the expiry.
- [x] Decision D: Rubi off on TEST; the documents and the AI guide corrected.
- [x] Checklist rows 1.5 and 1.6 in order.
- [x] `RELATORIO-DE-TESTES.md` updated with the server results.
- [x] `SHA256SUMS.txt` regenerated, every file verified, the credential scan clean, the APK unchanged.
- [x] The final folder's copies and `CHECKSUMS-SHA256.txt` updated (2,356 files, every file verified).

**Your steps**

- [ ] The 18+ window: renewal (a) or a note in your message (b).
- [ ] Send the folder through the agreed platform only.
- [ ] Send the passwords **separately**: they are in no file of the folder.
- [ ] Ask the client for each phone's installed version (`COMO-VER-A-VERSAO.md`) and the checklist results.
- [ ] Nothing in the message should claim client approval, a physical-device test, an iOS build or that the whole project is complete.

**Not part of this delivery:**

- production;
- migrations 50 and 51;
- Minha curiosidade grants;
- turning Rubi back on;
- commits, pushes or merges;
- the test.9 package, which stays as it is.
