# Distribution strategy

Milestone 2, Step 1. Written on 13 December 2026.

How to get the product to players without breaking store rules or the law, based on [the compliance review](app-store-compliance.md). The decision is the client's (D1, D2).

## What the research settled

1. **Neither store allows explicit content**, in text or images, from people or from AI.
   - Apple: 1.1.4; explicit content would make the app "Unrated", which "can't be published on the App Store".
   - Google: "contain or promote sexual content… or any content or services intended to be sexually gratifying".
2. **Both stores allow an 18+ social and dating app,** with safeguards:
   - blocking, reporting, filtering and a contact;
   - Google's Restrict Minor Access and Child Safety Standards;
   - Apple's Dating and Relationships descriptor, which forces 18+;
   - an honest rating.
     Apple also asks a new dating app to be "meaningfully different". The game-first concept is the case to make.
     Brazil's ECA Digital also requires the app's **own** reliable age checks, never self-declaration, for services restricted to adults, whatever the stores do (Art. 9 and 14). Whether that covers the whole 18+ app or only parts of it is for the lawyer.
3. **Google is stricter than Apple on suggestive material.**
   - Apple allows non-explicit "erotic or sensual dialog" and "sensual or suggestive imagery" at 18+.
   - Google doesn't allow "sexually suggestive poses" or anything "intended to be sexually gratifying", even in drawings.
   - One codebase means writing to Google's standard.
4. **Links count.** Google's policies apply to "any content your app displays or links to". Apple forbids hidden features and misleading marketing anywhere. A store app can't be a doorway to an adult website.
5. **The web isn't a loophole.** An adult website must, in Brazil:
   - check age reliably **on each access**, with self-declaration banned (ECA Digital, Art. 9 §1);
   - meet LGPD and the Marco Civil;
   - find AI, hosting and payment providers that accept explicit content. Mainstream ones mostly don't: Stripe and Mercado Pago forbid it, and no mainstream AI API clearly allows it.
   - Adult specialist payment providers that take Pix require a company in the US or EU.
6. **Alternative distribution exists, but is narrow.** Since iOS 26.5, iPhones in Brazil can install apps from authorised alternative marketplaces. Apple's age-rating page says explicit apps "may be published on alternative app marketplaces or websites". On Android, apps can still be installed outside Play, and registering the developer's identity becomes necessary worldwide in 2027.

## The options

### Option A: one app, only what both stores allow

The website, Android and iOS are the same product. Nothing explicit exists anywhere.

```mermaid
flowchart LR
  P[Players] --> W[Website] & G[Google Play app] & AP[App Store app]
  W & G & AP --> S[(One Supabase project)]
```

- **Includes:** discovery, likes, matches, interaction requests, predefined conversations, chat, the standard AI companion, tic-tac-toe and the card game, private rooms with romantic themes, non-explicit scenarios written to Google's standard, clothed attractive avatars, and premium features through store billing.
- **Leaves out:** explicit AI, explicit scenarios, explicit uploads and adult rooms for sexual content.

### Option B: a store-safe app, plus a separate adult website

Option A, plus an independent, web-only adult experience with its own:

- domain;
- deployment;
- database project;
- age assurance;
- AI, hosting and payment providers.

The store apps never link to it, mention it or behave differently because of it.

```mermaid
flowchart LR
  subgraph StoreSafe[Store-safe product]
    W[Website] & G[Android] & AP[iOS] --> S[(Core project)]
  end
  subgraph AdultWeb[Adult web experience: separate]
    AW[Adult website, own domain] --> AS[(Adult project)]
    AW --> AVP[Age check on each access]
    AW --> APAY[Adult payment provider]
    AW --> AAI[AI provider that permits it]
  end
  S -.-|"optional, later: account linking<br/>started by the player on the website"| AS
```

### Option C: other legitimate approaches

- **C1, web only.** No store apps at all. Everything runs on the web, including the adult area, separated by access steps. This is the simplest compliance picture, but it gives up store reach, and the native apps Milestone 1 built.
- **C2, an adult native app outside the stores.** A second app distributed through alternative iOS marketplaces in Brazil (and the EU) and direct download on Android. It's legitimate, but it reaches few people:
  - marketplaces must accept it;
  - users must be physically in Brazil;
  - Android installs need extra steps, and developer registration from 2027;
  - payments go through specialist providers;
  - it's a second native app to maintain.
- **C3, phased: A now, B only when its conditions are met.** This is the recommendation below.

## Comparison

| Criterion             | A: one app                                                   | B: store-safe app + adult website                                                         | C1: web only                                            | C2: adult app outside stores              |
| --------------------- | ------------------------------------------------------------ | ----------------------------------------------------------------------------------------- | ------------------------------------------------------- | ----------------------------------------- |
| Technical complexity  | Lowest: one codebase, one project                            | High: two deployments, two projects, two sets of providers                                | Low                                                     | Highest: a third client to build and sign |
| Maintenance           | One product                                                  | Two products with shared components                                                       | One product, no store releases                          | Two native release pipelines              |
| User experience       | Consistent everywhere; no explicit content                   | Store app complete in itself; adult website a separate visit and account                  | Browser only; push on iPhone needs "Add to Home Screen" | Awkward installs, trust warnings          |
| Authentication        | Existing Supabase Auth                                       | Separate accounts at first. Optional linking later, started on the website                | Existing                                                | Separate or linked                        |
| Database separation   | Not needed                                                   | Separate projects: explicit material never sits in the store apps' database               | One project: explicit and store-safe data together      | Separate                                  |
| Privacy               | Sensitive data (orientation, intimate chat) to protect       | Adds even more sensitive data, but walled off                                             | All in one place                                        | As B                                      |
| Security              | Current model, extended                                      | Two attack surfaces; cleaner blast radius                                                 | One surface                                             | Adds app signing and update risks         |
| Payment restrictions  | Store billing in the apps; Stripe or Mercado Pago on the web | Adds specialist adult processors, possibly a US or EU company                             | Adult processors for everything, or split               | Specialist processors                     |
| Distribution risks    | Lowest, if content follows Google's wording                  | Low for the apps if separation is real; the adult website carries legal and provider risk | No store risk; lower reach                              | Marketplace and platform policy changes   |
| Long-term scalability | Grows with the stores                                        | Each side grows on its own                                                                | Limited by web reach                                    | Limited                                   |

## Recommendation

**Build Option A in Milestone 2, designed so Option B can be added later. Start the adult web experience only if every condition below is met and the client approves it in writing.**

### Why

- **It covers almost everything the client asked for** in a form both stores allow: discovery, matching, conversations, AI companions, games and private themed rooms.
- **It keeps the existing investment working:** the website, both native apps, the release key and the cloud iOS build.
- **The adult website is a separate business,** not just a feature. It needs:
  - a lawyer's opinion;
  - age checks on every access;
  - specialist providers, probably a foreign company for payments;
  - card-network compliance;
  - stronger moderation.
    None of that is software alone, and none of it should hold up the rest.
- **Separation built in from the start keeps the store apps safe:**
  - a `content_rating` on all content;
  - adult features only in their own build;
  - consent and verification records.

### Conditions before any adult web work starts (D2)

1. A written opinion from a Brazilian lawyer on ECA Digital, the Penal Code and LGPD for the planned content, and on each launch country (D3, D18).
2. An age assurance method that meets "reliable verification on each access" ([strategy](age-verification-strategy.md)).
3. AI, hosting and payment providers that accept the content **in writing**, with contracts.
4. A company able to hold an adult merchant account.
5. Moderation staff and response times in place (D16).
6. A content policy that excludes anything non-consensual, involving minors (or appearing to), or real people's likenesses.

### Rules that hold under any option

- **Nothing in the store apps is hidden, dormant or switched on remotely after review.** Review notes describe every feature.
- **The store apps and their listings never link to, mention or promote an adult website.** Players can't reach the adult area from them.
- **Store artwork stays suitable for all ages** (Apple 2.3.8). Positioning is "games to meet people", never "hookup".
- **Premium features in the apps** use store billing, unless a country-specific alternative is chosen deliberately (D15).
- **The adult website, if built, links to the store apps only if the lawyer agrees,** and never the other way round.

## Native apps: what to do with the existing builds

| Item                                  | Recommendation                                                                                                                                        |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| App name "Multiplayergame for dating" | Acceptable for Option A. Store listings stay descriptive and non-suggestive.                                                                          |
| Android account                       | The client's Google account, as already decided. Expect Restrict Minor Access and Child Safety Standards at submission.                               |
| iOS                                   | The Apple Developer Program, ideally as an organisation (needs a D-U-N-S number). Push notifications strengthen the "more than a website" case (4.2). |
| Age rating                            | 18+ on both, with Dating and Relationships declared on Apple (from 16 Nov 2026; for all apps by 12 Jan 2027).                                         |
| Timing                                | As the user decided on 13 December: no store submission until the remaining milestones are done.                                                      |
