# Decisions required

Milestone 2, Step 1. Written on 13 December 2026.

Everything the client needs to decide or approve before the work it affects can start. Each decision has a recommendation, but **none has been taken**. The other documents refer to these by number, such as (D5).

## What this step established, and how sure it is

| Kind                     | Where                                                                                                                                                                           |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Verified existing system | [Existing system audit](existing-system-audit.md): checked in code, tests and the live project on 13 Dec 2026                                                                   |
| Proposed architecture    | [Technical](technical-architecture.md), [database](database-architecture.md), [security and privacy](security-and-privacy.md), [age verification](age-verification-strategy.md) |
| Policy findings          | [App store compliance](app-store-compliance.md), from official pages read on 13 Dec 2026                                                                                        |
| Recommendation           | [Distribution strategy](distribution-strategy.md)                                                                                                                               |
| Risks                    | [Risk register](risk-register.md)                                                                                                                                               |
| Unresolved decisions     | This document                                                                                                                                                                   |

## Needed before Step 2

These shape everything after them.

### D1. Distribution architecture

- **Options:** A (one store-safe app), B (store-safe app plus a separate adult website), C (web only, or an adult app outside the stores).
- **Recommendation:** **A now, built so B can be added later** ([why](distribution-strategy.md#recommendation)).
- **Why it matters:** it decides what goes in the store apps, the content standard and the providers.

### D2. Whether to build explicit adult content at all, and when

- **Options:**
  - not at all;
  - later, as a separate adult website, once its conditions are met;
  - now.
- **Recommendation:** **later, only if all [six conditions](distribution-strategy.md#conditions-before-any-adult-web-work-starts-d2) are met**, with the client's written approval. Nothing explicit in Milestone 2's store-safe build.
- **Why it matters:** it decides whether the adult area, sexually explicit AI and explicit scenarios exist, and brings legal, payment and provider work that software can't do alone.

### D3. Launch countries

- **Options:** Brazil only first; Brazil plus Portuguese- and Spanish-speaking countries; worldwide.
- **Recommendation:** **Brazil first**, then add countries one by one, after checking each one's age and content laws.
- **Why it matters:** the UK, the EU, several US states and Australia each have their own age-assurance and companion-AI rules.

### D4. Languages at launch

- **Recommendation:** **Brazilian Portuguese at launch, with the translation layer built in Step 2** so English and Spanish can follow without rewriting screens.

### D18. Legal set-up

These are approvals and appointments, not software:

- a Brazilian lawyer for ECA Digital, LGPD, the Marco Civil and the content guideline;
- the company that will own the apps and the data;
- a named **encarregado** (data protection officer);
- a privacy policy and terms;
- a data protection impact assessment (RIPD) before discovery launches.

**Recommendation:** start now, in parallel with Step 2.

### D19. Environments and data location

- **Options:**
  - keep the single US project;
  - add staging and production projects, with production in **São Paulo**.
- **Recommendation:** **three projects (development, staging, production), production in São Paulo**. This avoids most LGPD transfer questions. It's cheapest now, while there are no real players. A paid Supabase plan is needed for production.
- **Also:** if D2 is ever yes, a separate project for the adult website.

### D22. Version control

- **Recommendation:** a private Git repository (GitHub or similar) **before Step 2**, owned by the client or with the client as an owner, with continuous integration running the existing checks.
- **Why it matters:** today the only copy of the code is one folder on one virtual machine (W6).

### D23. Who owns which accounts

- **Google Play:** the client's account, already decided on 13 Dec 2026.
- **Apple Developer Program:** an organisation account needs a D-U-N-S number, which takes time.
- **Also needed:** a domain, Supabase organisation ownership, email (SMTP), and the AI and verification providers.
- **Recommendation:** all in the client's name, with the development team invited, not owning.

### Already open from Milestone 1

These don't need a decision, just doing:

- rotate the database password shared in a chat;
- turn Confirm email back on, and delete the two test players, when testing ends;
- the Supabase security settings in `docs/security.md`.

## Needed before age verification is built

### D5. Age assurance method and provider

- **Recommendation:** see [the age verification strategy](age-verification-strategy.md#recommendation), which compares methods and providers.
- **The client approves:** the provider, the budget per check, and, only if the lawyer approves it, a one-way duplicate check per verified person (ECA Digital limits age-check data to age checking).

### D6. When verification is required

- **Options:**
  - at sign-up for everyone;
  - before contact with other players (discovery, matching, chat);
  - only for the adult area.
- **Recommendation:** **before discovery, matching and chat.** Games with friends by invitation link and the standard AI companion stay open to registered players, as today. Any adult area needs the strongest check, on each access.
- **Trade-off:** checking everyone at sign-up costs more and loses more sign-ups. Checking only for the adult area wouldn't meet Google's "effective age-gating" for dating, or keep minors out of matching.
- **The legal question comes first:** if the lawyer concludes the whole app is "proibido para menores" under ECA Digital Art. 9, verification is needed at sign-up and on each access for everyone. The design supports that; only where the check is required changes ([details](age-verification-strategy.md#what-this-means-for-this-app)).

### D7. How long a verification lasts

- **Recommendation:**
  - an adult who passed stays verified, since age only goes up;
  - re-check after an underage report, signs of a shared account, or a provider recall;
  - the adult area checks on each access, as ECA Digital requires; the lawyer confirms what "each access" means.

## Needed before discovery and matching

### D8. Showing age on profiles

- **Options:**
  - no age shown;
  - an age band (such as 25–29);
  - exact age.
- **What exact age needs:** keeping the date of birth, which is discarded today.
- **Recommendation:** **an age band**, taken from the verified result if the provider gives one, otherwise from the date of birth entered and labelled as declared.

### D9. Gender and "interested in"

- **Options:** leave them out; include them with specific consent.
- **Why it matters:** "interested in" can reveal sexual orientation, which LGPD treats as sensitive data needing specific consent.
- **Recommendation:** include, as optional fields with specific consent and clear wording, used only for matching and never shown.

### D10. Location

- **Options:** country; city; precise location.
- **Recommendation:** **country (and optionally city)**, never precise location. It protects players, and there's no location permission to justify to the stores.

### D11. How conversations start

- **Options:**
  - free text right after a match;
  - predefined messages first, with free text once both allow it.
- **Recommendation:** **presets first.** It cuts harassment, spam and scams, and gives a clear consent story for reviewers.

### D12. Premium features

- **To decide:** which features are paid, such as:
  - more likes a day;
  - "who liked you";
  - extra games, decks or themes;
  - more AI messages.
- **Recommendation:** keep safety features free: blocking, reporting, presets. Note that Apple counts "boosts" as in-app purchase items (3.1.3(g)).

### D16. Moderation

- **To decide:**
  - who reviews reports;
  - working hours;
  - response times;
  - when to suspend automatically.
- **Recommendation:** at least two trained moderators, urgent reports (underage, non-consensual) within hours, others within two working days. Publish the child-safety standards Google requires.

### D17. How long data is kept

Proposed periods are in [the retention table](database-architecture.md#retention-and-deletion). The lawyer confirms them, especially:

- reports and bans (2 years);
- verification records (2 years);
- consent records (5 years);
- access records (6 months, required by law).

## Needed before the AI companion

### D13. AI provider and limits

- **To decide:**
  - which provider for the standard companion;
  - which characters and languages;
  - daily message limits for free and paid players;
  - a monthly spending cap.
- **Recommendation:** a mainstream provider whose terms allow companion chat ([compared here](app-store-compliance.md#provider-terms)), behind the adapter, so it can change. Start with a small set of characters in Portuguese.

### D14. Sexually explicit AI

- **Recommendation:** **not in any store app** (both stores forbid it).
- **On the web:** only under D2's conditions, with a provider whose terms permit it in writing. No mainstream API provider was found that clearly does.

## Needed before payments

### D15. Monetisation

- **To decide:**
  - subscriptions or one-off purchases;
  - prices;
  - whether to use the regional alternatives (Apple's in Brazil, Google's user choice billing);
  - which web payment provider.
- **Recommendation:** store billing in the apps; a mainstream provider with Pix on the website for store-safe features only.

## Needed before store submission

### D20. Branding

- **Recommendation:** keep "Multiplayergame for dating" and the ruby look for the store-safe product. Listings and artwork suitable for all ages, as Apple 2.3.8 requires.
- **If D2 is ever yes:** the adult website uses a separate brand and domain, unless the lawyer advises otherwise.

### D21. Avatar art direction

- **Recommendation:** new, more attractive and confident characters, **fully clothed to a public standard, no suggestive poses**. That's Google's wording, which is stricter than Apple's.
- **The client approves:** sketches before final art.

## External dependencies

Prices change. Treat these as what to budget for, and check current prices before deciding.

| Service                                                                         | For                                                 | Cost model                                           | Needed by                         |
| ------------------------------------------------------------------------------- | --------------------------------------------------- | ---------------------------------------------------- | --------------------------------- |
| Supabase (paid plan)                                                            | Production database, Auth, Realtime, Edge Functions | Monthly subscription plus usage; three projects      | Before real players               |
| Git hosting and CI                                                              | Code, history, automated checks                     | Free tiers exist                                     | Before Step 2                     |
| Web host and domain                                                             | The website                                         | Free or low-cost tiers; yearly domain fee            | Before testers outside the team   |
| Email (SMTP) provider                                                           | Sign-up and reset emails                            | Per email, free tiers exist                          | Before Confirm email goes back on |
| CAPTCHA                                                                         | Sign-up abuse                                       | Free tiers (hCaptcha, Cloudflare Turnstile)          | With Step 2's foundations         |
| Age verification provider                                                       | Verified adults                                     | Per check ([strategy](age-verification-strategy.md)) | Before discovery                  |
| AI provider                                                                     | Companion replies                                   | Per token; depends on messages a day × players       | Before the AI companion           |
| Moderation API                                                                  | Checking messages and AI replies                    | Per request, some free                               | Before chat and AI                |
| Push (FCM, APNs)                                                                | Notifications                                       | Free                                                 | Before store submission           |
| Error monitoring                                                                | Knowing when things break                           | Free tiers exist                                     | Before testers                    |
| Apple Developer Program                                                         | iOS app                                             | Yearly membership                                    | Before TestFlight                 |
| Google Play                                                                     | Android app                                         | One-time registration fee                            | Before Play testing               |
| Brazilian lawyer, encarregado                                                   | Legal review, policies, DPO                         | Professional fees                                    | Now                               |
| Moderators                                                                      | Reviewing reports                                   | Staff time                                           | Before discovery goes live        |
| (Only if D2) adult payment provider, adult-permitting AI, adult-permitting host | The adult website                                   | Higher fees; may need a US or EU company             | Only if D2 is yes                 |

## Approval needed to continue

Step 2 shouldn't start until the client has:

1. read these documents;
2. answered **D1, D2, D3, D4, D19, D22 and D23**, or accepted their recommendations;
3. approved the architecture in writing.
