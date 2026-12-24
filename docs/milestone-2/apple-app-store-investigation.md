# Apple App Store investigation

Milestone 2. Written on 16 December 2026, for the client, for their lawyer, and for whoever prepares the iOS submission.

The client asked, during Step 1, how the adult-oriented apps already on Apple's App Store work, and whether Multifulgame can take a compliant approach. This report answers both questions. It looks at those apps, at Apple's current rules, and at Multifulgame as Milestone 2 built it. It then grades every feature against those rules and compares three ways of building the iOS product.

**This report is not legal advice, and it is not Apple's decision.**

- Only Apple can accept an app, and only after reviewing the actual build. Nothing has been submitted, so nothing has been accepted.
- Nothing in this report guarantees approval. A green rating means a feature appears to fit Apple's published rules. It does not mean Apple will agree.
- Only a lawyer can say what Brazilian law requires.
- No code, database, setting or build was changed for this report. Nothing was deployed, bought or committed.
- One bug found while preparing the client's video was fixed separately, in the app's code only. The [appendix](#appendix-the-18-themes-loading-error) describes it.

It builds on earlier work, which it doesn't repeat:

- [Step 1's store review](step-1/app-store-compliance.md) and [decisions](step-1/decisions-required.md);
- [Step 6's platform compliance](step-6/platform-compliance.md), which covers Google Play, Brazilian law and the AI providers;
- [the final validation's store compliance](final-validation/app-store-compliance.md), which includes the plan for monetization.

This report covers Apple only, in more depth. It adds the competitor analysis, the green, yellow and red matrix, and the three architectures.

## Contents

- [In short](#in-short)
- [How this was researched](#how-this-was-researched)
- [1. Competitor analysis](#1-competitor-analysis)
- [2. Apple's applicable requirements](#2-apples-applicable-requirements)
- [3. Feature-by-feature audit](#3-feature-by-feature-audit)
- [4. Compatibility matrix](#4-compatibility-matrix)
- [5. Recommended iOS product architecture](#5-recommended-ios-product-architecture)
- [6. Required modifications](#6-required-modifications)
- [7. Features that should remain web-only](#7-features-that-should-remain-web-only)
- [8. Technical implementation implications](#8-technical-implementation-implications)
- [9. Estimated development effort](#9-estimated-development-effort)
- [10. Outstanding questions](#10-outstanding-questions)
- [Appendix: the 18+ themes loading error](#appendix-the-18-themes-loading-error)
- [Sources](#sources)

## In short

- **The adult apps on the App Store don't show pornography.** Every app examined is rated 18+, or A18 in Brazil, except one that the US rates 16+. Many declare "Frequent/Intense Sexual Content or Nudity", but that content is written cards, dares, quizzes, interactive stories, guided exercises or audio stories. Apple's own definitions separate that kind of "non-explicit" sexual content, which an 18+ app may have, from "Graphic Sexual Content and Nudity". Apple says graphic content "can't be published on the App Store", and that it "may be published on alternative app marketplaces or websites".
- **The client's screenshots show six apps** from an App Store search for "Sex" in Brazil: two couples' dare games, interactive romance stories, a vibration app, a dating app (EZMatch) and a spin-the-bottle game with strangers (Kiss Kiss). All six are rated A18 in Brazil, and none describes explicit images. EZMatch and Kiss Kiss are the nearest to Multifulgame. [Section 1](#the-clients-six-apps) compares each one with it.
- **Sexual content that an app provides itself is intense only in apps for couples or for one person.** Apps that connect strangers either keep their sexual content mild or absent (Kiss Kiss, Feeld, Tinder, EZMatch), or declare frequent sexual content because of what their users share (casual-dating apps such as HUD). This pattern is inferred from what the apps declare, not stated by Apple. None of the listings uses the word "hookup", which Guideline 1.1.4 names as a kind of pornographic app.
- **What Milestone 2 built appears to fit Apple's published rules.** There are no red features in the current app.
  - The card game, Tic-tac-toe, Friends, account deletion, consent and the absence of external links are green.
  - Discovery, Rubi, the 18+ area and the themed experiences are yellow. Their content is not the problem. They need things that don't exist yet: an age-verification provider, an AI provider, moderation staff and tools, a privacy policy and contact details inside the app, honest store metadata, and a reviewer who can reach every feature.
- **The red items are things the client may have wanted that weren't built.** These are explicit content, erotic AI, "hookup" framing, intimate content between strangers, random chat as an app's main use, rating people, and links from the app to adult material.
- **Recommended for iOS: Architecture A.** This is a single App Store app with everything Milestone 2 built, after the changes in [section 6](#6-required-modifications). Nothing has to be removed.
  - An optional extension, a couples mode for partners who linked by invitation, could carry more intimate but non-graphic content. It should only be built after Apple's reaction to the question is known.
  - Explicit content can't be in the App Store app at all. If the client still wants it, it can only be a separate web product (Architecture C), or an app distributed in Brazil outside the App Store.
  - Either route depends on the lawyer's answers. The App Store app must never link to it, promote it, or act as the way into it.
- **Rough effort for Architecture A:** 36 to 66 developer days, about 2 to 3 months for one developer. That excludes legal work, the providers' contracts and the time Apple's review takes ([section 9](#9-estimated-development-effort)).
- **A loading error in the 18+ area's themes was fixed on 16 December 2026.** An older answer that arrived after a newer one made the page throw an uncaught error. 7 new tests cover it, and all 330 automated tests pass. Apple rejects apps that "crash or exhibit obvious technical problems" (2.1(a)). See the [appendix](#appendix-the-18-themes-loading-error).

## How this was researched

| Source                                                                                                                                                        | Date                                                                   | Used for                                                               |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Apple's App Review Guidelines, downloaded in full                                                                                                             | Read 16 December 2026. The page says "Last Updated: October 16, 2026". | Every quotation in section 2                                           |
| Apple Developer news (the official feed)                                                                                                                      | Items from July 2025 to December 2026                                  | The latest changes                                                     |
| Apple's "Age ratings values and definitions", "App distribution in Brazil", "Operating an alternative app marketplace in Brazil", and the Brazil announcement | Read 16 December 2026                                                  | Age ratings, alternative distribution                                  |
| Apple's public lookup service (iTunes Search API), US and Brazil storefronts                                                                                  | 16 December 2026                                                       | Each app's name, seller, category, descriptors and Brazil availability |
| Nine App Store product pages (US storefront)                                                                                                                  | 16 December 2026                                                       | In-app purchases, privacy labels, the newest descriptors, chat and AI  |
| The client's three screenshots, and Apple's search service for "sex" in Brazil's storefront                                                                   | 16 December 2026                                                       | Identifying the client's six apps                                      |
| Sixteen more product pages, Brazil and US storefronts: the client's six apps, HUD and Instinct                                                                | 16 December 2026                                                       | Brazil's age ratings, purchases, privacy labels and features           |
| Multifulgame's code, migrations and documentation (commit `ea64b77` plus the uncommitted Friends work)                                                        | 16 December 2026                                                       | Section 3                                                              |

**What wasn't possible:**

- **The screenshots are small** (115 × 249 pixels). Every app's name and seller in them can be read, except for part of one app at the top of the first screenshot. See [section 1](#the-clients-screenshots).
- **No competitor app was installed or used.** There's no iPhone, no Apple account and no Mac in this environment. Everything about what the apps do comes from their own listings. Nothing was observed inside them.
- **Nothing was asked of Apple.** The questions for Apple are in [section 10](#10-outstanding-questions).

**Marks used:**

- **Verified:** read in an official Apple source or on Apple's product page on 16 December 2026, or seen in Multifulgame's code.
- **Developer's claim:** what an app's own listing says about itself.
- **Inferred:** my reading of the evidence, not something a source states.
- **Not verified:** from secondary sources only.

## 1. Competitor analysis

### The client's screenshots

The client's three screenshots arrived on 16 December 2026. They show the App Store on an iPhone, in Brazil's storefront, searching for "Sex". Each shows two apps:

| Screenshot | Apps shown                                                          |
| ---------- | ------------------------------------------------------------------- |
| 1          | "Ações sexuais - câmera" and "Massageador para Feminino App"        |
| 2          | "Tabou Stories®: Jogo de Amor" and "EZMatch: 18+ Namoro, encontrar" |
| 3          | "Jogo de sexo para adultos" and "Kiss Kiss: Gire a Garrafa"         |

The images are small, but each app's name and seller can be read. Each was matched to exactly one listing in Apple's search service for Brazil, by name and seller (**verified**). Apple's search for "sex" in Brazil returns all six among its first twelve results. The top of the first screenshot shows part of another app's images, which can't be identified.

This section covers the six apps first, then the dating apps the same search returns, then a wider set of 19 apps chosen before the screenshots arrived.

### The client's six apps

**Verified** with Apple's lookup service and the apps' product pages, Brazil and US storefronts, 16 December 2026. Brazil's pages show Brazil's age rating ("A18"); the US pages show Apple's own ("18+").

| App: Brazil name (US name), ID                                              | Seller                   | Category         | Age rating: Brazil / US | Content descriptors                                                                                                                                                       | "Contains"                                              | First released / last updated |
| --------------------------------------------------------------------------- | ------------------------ | ---------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- | ----------------------------- |
| Ações sexuais - câmera (Spicy Couples: Adult Sexy Game), 1670610081         | Erdeniz Cakir            | Lifestyle        | A18 / 18+               | Infrequent: Mature or Suggestive Themes; Sexual Content or Nudity                                                                                                         | None                                                    | Feb 2023 / Mar 2026           |
| Massageador para Feminino App (Massage & Vibration - Massager), 1607369959  | Evgenii Krutov           | Health & Fitness | A18 / 18+               | None                                                                                                                                                                      | None                                                    | Feb 2022 / May 2026           |
| Tabou Stories®: Jogo de Amor (Tabou Stories®: Love Episodes), 1481438770    | Supercharge Mobile Corp. | Games            | A18 / 18+               | Frequent: Mature or Suggestive Themes; Sexual Content or Nudity. Infrequent: profanity, horror, alcohol or drugs                                                          | Advertising                                             | May 2020 / Sep 2026           |
| EZMatch: 18+ Namoro, encontrar (EZMatch: 18+ Dating,Meet&Flirt), 1471508186 | QUANG VU MINH            | Lifestyle        | A18 / 18+               | Frequent: Mature or Suggestive Themes. No sexual-content descriptor                                                                                                       | Advertising; Messaging and Chat; User-Generated Content | Jul 2019 / Apr 2026           |
| Jogo de sexo para adultos (Hot Sex Game for Couple), 1437713723             | GS3 Web                  | Entertainment    | A18 / **16+**           | Frequent: Mature or Suggestive Themes. Infrequent: Sexual Content or Nudity                                                                                               | None                                                    | Oct 2018 / Jan 2020           |
| Kiss Kiss: Gire a Garrafa (Kiss Kiss: Spin the Bottle), 959502665           | PLAYNETA LIMITED         | Games            | A18 / 18+               | Frequent: Mature or Suggestive Themes. Infrequent: Sexual Content or Nudity, profanity, cartoon and realistic violence, simulated gambling, medical information, contests | Advertising; Messaging and Chat; User-Generated Content | Mar 2015 / Dec 2026           |

None of the six shows "In-App Controls" such as Age Assurance, and none declares "Dating and Relationships" yet. Apple requires that declaration by 12 January 2027.

**What they sell and collect.** **Verified**, as shown on Brazil's pages. The privacy labels are the developers' own; Apple doesn't verify them.

| App           | In-app purchases (Brazil)                                                                              | Privacy label                                                                                            |
| ------------- | ------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| Ações sexuais | Weekly, monthly, three-month, yearly and lifetime subscriptions, R$ 29,90–249,90; coins R$ 6,90–149,90 | Crash and performance data only, not linked to the user. No tracking                                     |
| Massageador   | Weekly R$ 19,90; yearly R$ 79,90; "VIP" R$ 299,90                                                      | Tracks usage data                                                                                        |
| Tabou Stories | Packs, keys and cards R$ 6,90–129,90; "Club Offer!" R$ 99,90                                           | Tracks purchases, location, identifiers and usage data                                                   |
| EZMatch       | Premium from R$ 19,90 a week to R$ 129,90 for six months; diamonds, coins and combos R$ 6,90–149,90    | Tracks purchases, location, contact details, user content (photos or videos), usage data and diagnostics |
| Jogo de sexo  | "Premium Version" R$ 29,90                                                                             | "No Details Provided"                                                                                    |
| Kiss Kiss     | Coins from R$ 0,90; "Diamond Membership" R$ 12,90 a week; "Kiss Pass" R$ 9,00–59,90; personal offers   | Tracks identifiers and usage data. Linked to the user: purchases, contact details and user content       |

### What each one is, and how it compares

These are the **developers' claims**, from their listings. Nothing was tried inside the apps.

- **Ações sexuais - câmera** (Spicy Couples in the US) is a collection of games for a couple: truth or dare, custom challenges and, by its subtitle, sex positions ("Jogos sexuais, posições"). It says some "images and text" are paid, without saying what the images show. Its Brazilian name mentions a camera, but the description describes no camera feature.
  - **Compared with Multifulgame:** like the card game and the 18+ themes, it gives two people prompts. Its prompts are more sexual, but it declares them as infrequent and mild, which is about where Multifulgame's themes sit. It's for partners who already know each other; Multifulgame's themes are for matches.
- **Massageador para Feminino App** makes the phone vibrate, in 12 modes, sold as massage and relaxation, with an augmented-reality "body scan". Its Brazilian subtitle is openly sexual ("Vibrador Mulheres e Vibra 18+"), yet it declares no sexual content and sits in Health & Fitness.
  - **Compared with Multifulgame:** nothing in Multifulgame is like it, and nothing should copy it. It matters only as an example of a listing whose words and declarations don't match.
- **Tabou Stories** is interactive romance stories for one player. The player creates an avatar, flirts with characters and chooses how each story goes ("Billionaire's Darling", "Lessons in Lust"). It declares frequent sexual content and shows ads. The listing doesn't say whether scenes are written or illustrated. Nobody meets anyone real.
  - **Compared with Multifulgame:** the nearest feature is Rubi, the AI companion, but Rubi is deliberately non-romantic. Tabou shows that frequent sexual content in fiction for one player is accepted at 18+. It isn't a model for content between real people.
- **EZMatch** is a dating app. Players see people nearby, chat one to one, record voice introductions, and get "AI-powered suggestions"; the app offers "face authentication". It says it's for "friends, lovers or a short-term fun relationship". It sells memberships and diamonds, and gives likes for watching ads.
  - Its Brazilian description mentions a "Versão para adolescentes" (teen version), although it's rated A18. It warns against scammers who move people to other apps. The listing doesn't describe reporting or blocking.
  - Some user reviews on the page claim escort profiles and explicit photos. Those are users' claims, and weren't checked.
  - **Compared with Multifulgame:** it's the nearest to Discovery and matching. Multifulgame matches only by mutual like, shows no photos or location, and allows only predefined messages, so it has far less to moderate. EZMatch has face verification; Multifulgame's age check is designed but has no provider. EZMatch declares no sexual content at all, only mature themes.
- **Jogo de sexo para adultos** is a dare game for a couple on one phone: more than 50 sexual dares in 5 categories, levels "from foreplay to lovemaking", and the players' own dares. It works offline and says it sends no data. It hasn't been updated since January 2020. Brazil rates it A18, while the US rates it 16+.
  - **Compared with Multifulgame:** it's the card game with sexual dares. The difference that matters is who plays: a couple on one phone, never strangers.
- **Kiss Kiss** is a social spin-the-bottle game with players worldwide; it claims 20 million. A spin of the bottle picks another player, and the two can share a moment "only if you choose to". Players chat in rooms and privately, send kisses, compliments and virtual gifts, and join contests and clubs. It sells credits, memberships and passes, and shows ads. It's in English only.
  - The listing doesn't describe age checks, reporting or blocking. US reviews mention strangers asking for photos or location; these are users' claims.
  - **Compared with Multifulgame:** it's the nearest to the whole idea of games for meeting people. Multifulgame pairs people by mutual like instead of at random, uses predefined messages instead of free chat, and sells nothing. Kiss Kiss keeps its sexual content infrequent.

### Multifulgame beside the six

|                      | Multifulgame, as built                                                                                              | The client's six apps                                                                                                                                                      |
| -------------------- | ------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Who meets whom       | Verified adults matched by mutual like; friends from invitations; card-game rooms by invitation                     | A couple (Jogo de sexo on one phone; Ações sexuais doesn't say); one person alone (Tabou, Massageador); strangers nearby (EZMatch); strangers picked at random (Kiss Kiss) |
| Sexual content       | None in the cards; the 18+ themes at most "mild romantic intimacy"                                                  | Sexual dares and positions; romance stories with frequent sexual content; none declared by EZMatch; infrequent in Kiss Kiss                                                |
| Communication        | Predefined messages and gestures only                                                                               | Free chat, chat rooms, photos and voice (EZMatch, Kiss Kiss)                                                                                                               |
| Age                  | Date of birth and an 18+ confirmation; a strong check designed for Discovery and the 18+ area, with no provider yet | Apple's A18 rating; EZMatch describes face authentication; the others describe nothing                                                                                     |
| Consent              | Mutual like; every themed experience needs both; boundaries; leaving at any time                                    | Not described in any listing                                                                                                                                               |
| Safety               | Blocking, reporting and moderation records                                                                          | Not described in any listing. They may exist inside the apps; not checked                                                                                                  |
| Money                | Nothing sold                                                                                                        | All six sell subscriptions or credits; three show ads                                                                                                                      |
| Privacy              | No tracking                                                                                                         | From "No Details Provided" to tracking location, contact details and user content                                                                                          |
| Age rating in Brazil | A18 expected, because Discovery makes it a dating app                                                               | A18, all six                                                                                                                                                               |

### What the six show

1. **All six are rated A18 in Brazil, and none describes explicit images.** Their sexual content is written dares, romance stories, a vibration feature and flirting. That matches the wider set below.
2. **Brazil's rating can be stricter than the US one.** Jogo de sexo is A18 in Brazil and 16+ in the US. Multifulgame will be A18 in Brazil whatever else it contains, because of Discovery.
3. **The two that connect strangers declare chat and user content, and keep their own sexual content mild or absent** (EZMatch, Kiss Kiss). Casual-dating apps in the same search declare frequent sexual content, apparently because of what users share (**inferred**, see below).
4. **None describes safety tools in its listing.** Reporting, blocking and age checks may exist inside the apps; only EZMatch mentions face authentication. Multifulgame's consent, blocking and reporting go further than anything these listings describe.
5. **All six earn money, and Multifulgame doesn't yet.** They sell subscriptions, credits, boosts, passes and virtual gifts, and three show ads. That's the model behind the client's idea of paid extras ([section 4](#what-the-client-may-have-wanted-not-built), row 35).
6. **All but one were updated in 2026**, so each passed App Review recently. That's evidence of how Apple acts, not a promise for a new app.

### Dating apps in the same search

Apple's search for "sex" in Brazil also returns dating apps framed for casual encounters. **Verified** with Apple's lookup service; HUD's and Instinct's product pages were also read.

| App (ID)                                    | Seller             | Sexual-content descriptor                   | Last updated      |
| ------------------------------------------- | ------------------ | ------------------------------------------- | ----------------- |
| HUD™ Encontros sem compromisso (1042814349) | HUD STUDIO LIMITED | Frequent                                    | 10 December 2026  |
| Instinct: Casual Dating App (1595390736)    | WISEDIGITAL OU     | Frequent                                    | 14 December 2026  |
| Encontros Casuais - Kasual (1462163015)     | YUMI LIMITED       | Infrequent                                  | 10 September 2026 |
| DOWN: Relacionamentos e Chat (601174087)    | Down App, Inc.     | Infrequent                                  | 30 November 2026  |
| Flava: Encontros casuais (1540274389)       | Flava app, IE      | None (frequent mature themes and profanity) | 8 December 2026   |

- **HUD** ("no-commitment encounters") matches people nearby and lets them send photos and videos in messages, with a "Photo Protection Blur". It sells "Photo Access", boosts and memberships. It declares "Dating and Relationships", "Messaging and Chat", "User-Generated Content" and "Social Networking". Its US page lists "Live Video Verification".
- **Instinct** ("Casual Dating App") asks: "Will it be a fiery night or a conversation over a drink on a Friday night?" It declares "Messaging and Chat".
- Neither listing describes sexual content that the app itself provides. Their frequent sexual content appears to come from what users share (**inferred**).
- None of these listings uses the word "hookup", which Guideline 1.1.4 names. All were updated in the second half of 2026, so each passed App Review recently.

### A wider set of 19 apps

Chosen before the screenshots arrived, to cover the kinds of adult app the client was likely to have seen:

- couples' sex games;
- apps for discovering shared desires;
- sexual wellness;
- erotic audio;
- "open-minded" dating;
- AI companions;
- relationship apps.

**Verified** with Apple's lookup service on 16 December 2026. Apple's lookup service still reports age ratings on the old scale ("17+"). Every product page that was read shows "18+", the rating under Apple's current system.

| App (ID)                                                | Seller                       | Category          | Sexual-content descriptor (as declared)   | In Brazil's store |
| ------------------------------------------------------- | ---------------------------- | ----------------- | ----------------------------------------- | ----------------- |
| **Couples' sex games**                                  |                              |                   |                                           |                   |
| Connect Foreplay – The Sex Game for Couples (687742381) | Magnus Holmgren              | Lifestyle         | Frequent/Intense Sexual Content or Nudity | Yes               |
| Couples Sex Games – iPassion (987211521)                | Tap in Love Apps Ltd         | Lifestyle         | Frequent/Intense Sexual Content or Nudity | Yes               |
| Sexy Games for Couples: Sexify (1586192979)             | Boris Mikic                  | Entertainment     | Frequent/Intense Sexual Content or Nudity | Yes               |
| Spicy Couples: Adult Sexy Game (1670610081)             | Erdeniz Cakir                | Lifestyle         | Infrequent/Mild Sexual Content and Nudity | Yes               |
| **Discovering shared desires (both say yes)**           |                              |                   |                                           |                   |
| Secret Desires – couples game (1613249947)              | Artem Tischenko              | Games             | Frequent/Intense Sexual Content or Nudity | Yes               |
| Kindu For Couples (346524753)                           | The Jed Mahonis Group, LLC   | Lifestyle         | Frequent/Intense Sexual Content or Nudity | Not returned      |
| Spicer – Sex Ideas For Couples (1335558932)             | Spicer Limited               | Lifestyle         | Frequent/Intense Sexual Content or Nudity | Yes               |
| **Sexual wellness and relationship education**          |                              |                   |                                           |                   |
| Coral: Couples & Relationship (1448861466)              | Athais Inc.                  | Health & Fitness  | Frequent/Intense Sexual Content or Nudity | Yes               |
| Ferly: Intimacy & Relationship (1449167768)             | Leika Ltd                    | Health & Fitness  | Frequent/Intense Sexual Content or Nudity | Yes               |
| Paired: Couples & Relationship (1469609343)             | Better Half Limited          | Lifestyle         | Infrequent/Mild Sexual Content and Nudity | Yes               |
| **Erotic audio**                                        |                              |                   |                                           |                   |
| Dipsea: Audio Stories (1434242889)                      | Dipsea, Inc                  | Books             | Frequent/Intense Sexual Content or Nudity | Yes               |
| Quinn – Audio Stories (1565600312)                      | Quinn Inc                    | Entertainment     | Frequent/Intense Sexual Content or Nudity | Yes               |
| **Dating, including "open-minded" dating**              |                              |                   |                                           |                   |
| Feeld: Open & Curious Dating (887914690)                | Feeld Ltd                    | Lifestyle         | Infrequent/Mild Sexual Content and Nudity | Yes               |
| PURE: Open-Minded Dating App (690661663)                | Online Classifieds AG        | Lifestyle         | Infrequent/Mild Sexual Content and Nudity | Yes               |
| 3Fun: Couples & Singles Dating (1164067996)             | Fun meet pte. ltd.           | Social Networking | Infrequent/Mild Sexual Content and Nudity | Yes               |
| Tinder Dating App (547702041), for comparison           | Tinder LLC                   | Lifestyle         | Infrequent/Mild Sexual Content and Nudity | Yes               |
| **AI companions**                                       |                              |                   |                                           |                   |
| Replika – AI Friend (1158555867)                        | Luka, Inc.                   | Health & Fitness  | None declared                             | Yes               |
| Character AI (1671705818)                               | Character Technologies, Inc. | Entertainment     | Infrequent/Mild Sexual Content and Nudity | Yes               |
| Kindroid: Your Personal AI (6451038161)                 | Beautifully Incorporated     | Entertainment     | Infrequent/Mild Sexual Content and Nudity | Yes               |

Brazil's storefront returned every app except Kindu. That suggests Kindu isn't offered in Brazil (**inferred**). Several apps use Portuguese titles in Brazil. For example, iPassion is listed there as "Jogo Erótico Sexual em Casais", and Spicer as "Spicer – Ideias Sexo Casais".

The App Store links follow one pattern: `https://apps.apple.com/us/app/id<ID>`, or `/br/` for Brazil's store.

### What the product pages show

**Verified** on nine product pages, US storefront, 16 December 2026. The privacy labels are what each developer declared. Apple doesn't verify them.

| App              | Age rating and in-app controls                                            | "Contains" descriptors                                   | What's sold (examples)                                                                                           | Tracking declared                               | Chat, user content, AI                                                                                                                   |
| ---------------- | ------------------------------------------------------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Connect Foreplay | 18+                                                                       | None                                                     | "Unlock Full Game" US$6.99, the only item                                                                        | "No Details Provided"                           | None. Last updated 21 April 2016                                                                                                         |
| iPassion         | 18+                                                                       | None                                                     | Weekly US$4.99, premium monthly and yearly, "Remove ads", "Unlock prizes"                                        | Identifiers                                     | Partner-linked quiz. Linked data includes "Photos or Videos"                                                                             |
| Kindu            | 18+                                                                       | Health or Wellness Topics; **Dating and Relationships**  | Solo, Partner and Multi subscriptions US$4.99–149.99; themed packs at US$0.99, including "BDSM" and "Group-Play" | None shown                                      | Pairing by invite link or QR code. Shows only ideas both partners said yes to. Users add their own "wildcard" ideas.                     |
| Spicer           | 18+                                                                       | Messaging and Chat; User-Generated Content               | "Spicer Plus" subscription or lifetime; packs at US$1.99–5.99, including a "Roleplay pack"                       | None shown                                      | Couple-only chat, described as "no public chats and no strangers", with photos. Custom questions. "AI surprise".                         |
| Coral            | 18+                                                                       | Messaging and Chat; User-Generated Content; Social Media | Subscriptions, US$12.99 a month to US$89.99 a year                                                               | Identifiers, Usage Data, Diagnostics            | Subtitle "Questions, quiz, games, & chat". The description lists Apple's editorial features, such as App of the Day.                     |
| Dipsea           | 18+                                                                       | Advertising; Health or Wellness Topics                   | Subscriptions, three-day passes, lifetime US$399.99                                                              | None in "Used to Track You"                     | Reviews and recommendations between users                                                                                                |
| Feeld            | 18+ "with content restrictions"; **Age Assurance**                        | Messaging and Chat; User-Generated Content               | Subscriptions US$29.99 for 30 days to US$149.99 a year; "Pings" US$2.99–34.99                                    | Purchases, Identifiers, Usage Data, Diagnostics | Chat with photos. The release notes of version 9.19.0 say messages and media can be reported from a chat, and that reports are reviewed. |
| Replika          | 18+                                                                       | Health or Wellness Topics                                | Subscriptions US$7.99–89.99; "Gems" US$0.99–19.99                                                                | Identifiers, Usage Data                         | Generative AI text, voice and video; image generation                                                                                    |
| Character AI     | 18+ "with content restrictions"; **Age Assurance**, **Parental Controls** | Advertising; User-Generated Content                      | "Character.AI+" subscription; "Charms" US$0.99–49.99                                                             | Location, Contact Info, Identifiers, Usage Data | Generative AI characters that users create and share                                                                                     |

Among these nine, only Kindu shows Apple's new "Dating and Relationships" descriptor. Feeld, a dating app, doesn't show it yet. In Brazil's search, HUD shows it, but EZMatch and Kiss Kiss don't yet. Apple requires the declaration from every app by 12 January 2027, so most apps probably haven't updated yet (**inferred**). None of the nine shows "Unrestricted Web Access".

### How the apps work, by kind

These are the **developers' claims**, from the apps' own descriptions. Nothing was tried inside the apps.

**Couples' sex games** (Connect Foreplay, iPassion, Sexify, Spicy Couples):

- Two partners play on one phone, or on two linked phones. They draw dares, truths, quizzes or dice.
- The wording is openly sexual. Connect Foreplay's categories include "Strip", "Toys & More", "BDSM" and "Extra Hot". Sexify's levels go from "Foreplay" to "Hardcore".
- The content is text. None of the descriptions mentions photos or videos of people, except one that refers to its "images and text".
- They're sold by unlocking content or by subscription, through In-App Purchase.

**Discovering shared desires** (Secret Desires, Kindu, Spicer):

- Each partner answers in private: yes, no or maybe.
- Only ideas both said yes to are shown. "A 'no' or a one-sided yes is never shown to your partner" (Kindu).
- This is the same principle as Multifulgame's mutual consent for themed experiences.
- Kindu and Spicer sell themed packs, which is the model the client had in mind for "additional themed experiences".

**Sexual wellness and education** (Coral, Ferly, Paired):

- They're framed as health or relationship improvement: guided exercises, expert tips, claims of therapists' or doctors' backing.
- They're listed in Health & Fitness or Lifestyle. They still declare frequent sexual content.
- Coral includes chat between partners, and declares Social Media.

**Erotic audio** (Dipsea, Quinn):

- Professional audio stories, in Books or Entertainment, sold by subscription.
- Their sexual content is sound and narration. There are no images.

**"Open-minded" and mainstream dating** (Feeld, PURE, 3Fun, Tinder):

- Profiles with photos, matching and free chat between strangers, sold by subscription and paid extras.
- They declare mild sexual content and frequent mature or suggestive themes.
- Feeld declares Age Assurance.
- PURE says photos "self-destruct right after being seen".

**AI companions** (Replika, Character AI, Kindroid):

- Generative AI with memory, voice and video, sold by subscription and virtual currency.
- Character AI declares Age Assurance and Parental Controls. Its users create AI characters that others can use, and it declares User-Generated Content.

### Sexual education compared with erotic content

What the listings show (**inferred** from the descriptions and categories):

- **Education and wellness** apps (Coral, Ferly, Paired) talk about communication, health, expert guidance and therapy. They sit in Health & Fitness or Lifestyle.
- **Erotic entertainment** apps (the sex games, Dipsea, Quinn) say they exist to arouse or excite. They sit in Lifestyle, Entertainment, Games and Books.
- Both kinds are on the App Store at 18+ and declare frequent sexual content. Neither depends on pictures of sex or nudity.
- So the line Apple appears to enforce isn't between education and entertainment. It's between **non-graphic** and **graphic** content, which matches Apple's age-rating definitions in [section 2](#age-ratings).

### Moderation, privacy and outside links

**Moderation:**

- Few listings describe moderation. Feeld says reports from chats are reviewed.
- Apps with chat or user content declare it in their age rating (Coral, Spicer, Feeld, Character AI).

**Privacy:**

- Five of the nine declare data "Used to Track You".
- Connect Foreplay provides no privacy details at all.
- Multifulgame tracks nobody, and that can be declared ([section 3](#privacy-permissions-and-contact)).

**Outside links:** the listings link only to the developer's own website, terms, privacy policy and support. None says it links to an adult website.

### Lessons for Multifulgame

1. **Apple accepts non-graphic sexual content at 18+, written or spoken.** None of the listings describes sexual images, and Apple's rules exclude graphic content from the App Store ([section 2](#age-ratings)).
2. **Intense sexual content that the app itself provides appears only where nobody meets strangers** (**inferred**). Apps that connect strangers either keep it mild (EZMatch, Kiss Kiss, Feeld, Tinder), or declare it because of what users share (HUD, Instinct), which 1.2's moderation rules govern. Multifulgame is a dating app, so its own content reachable through Discovery should stay mild.
3. **The "both say yes" model is common and accepted** (Kindu, Spicer, Secret Desires). Multifulgame's consent design fits that pattern.
4. **Selling themed packs through In-App Purchase is an established model** (Kindu, Spicer). It fits the client's idea of selling additional themed experiences.
5. **An app being listed doesn't mean Apple would accept it today.**
   - Some of these apps are old. Connect Foreplay hasn't been updated since 2016.
   - Guideline 4.3(b) now names "Kama Sutra" apps as low-value, and "dating" as a saturated category.
   - A new app is reviewed against the rules in force when it's submitted. Precedent from other apps is evidence of how Apple has acted, not a promise of how it will act.
6. **The client's nearest models are EZMatch and Kiss Kiss.** Multifulgame already does what they do, more cautiously: matching by mutual like instead of at random, predefined messages instead of free chat, and age checks designed in. What they have and Multifulgame doesn't is paid extras (memberships, credits, boosts, gifts) and, in EZMatch, face verification.
7. **Listings aren't models to copy.** Several of the client's six are inconsistent: a camera in a name with no camera feature, a "teen version" in an A18 app, a sexual subtitle with no sexual-content declaration, missing privacy details. Guideline 2.3 asks for accurate metadata. These show what has got through review, not what Apple accepts (**inferred**).

## 2. Apple's applicable requirements

All quotations are **verified**, from the App Review Guidelines downloaded on 16 December 2026 ("Last Updated: October 16, 2026"). Each is followed by what it means for Multifulgame.

### Guideline 1.1.4: sexual and pornographic content

> 1.1.4 Overtly sexual or pornographic material, defined as "explicit descriptions or displays of sexual organs or activities intended to stimulate erotic rather than aesthetic or emotional feelings." This includes "hookup" apps and other apps that may include pornography or be used to facilitate prostitution, or human trafficking and exploitation.

It sits under 1.1, Objectionable Content: "Apps should not include content that is offensive, insensitive, upsetting, intended to disgust, in exceptionally poor taste, or just plain creepy."

**For Multifulgame:**

- No explicit descriptions or displays anywhere.
- No "hookup" framing.
- Nothing that lets the app "be used to facilitate" sexual encounters arranged through it.

The last point matters for every architecture that puts adult content somewhere else ([section 5](#5-recommended-ios-product-architecture)).

### Guideline 1.2: user-generated content

> Apps that enable users to create, generate, upload, share, or otherwise contribute content present particular challenges, including intellectual property infringement, nonconsensual intimate imagery, and anonymous bullying. This includes social media, user-generated content platforms, and AI content creation apps. To prevent abuse, such apps must include:
>
> - A method for filtering objectionable material from being posted to the app
> - A mechanism to report offensive content and timely responses to concerns
> - The ability to block abusive users from the service
> - Published contact information so users can easily reach you
>
> Apps with user-generated content or services that end up being used primarily for pornographic content, Chatroulette-style experiences, random or anonymous chat, objectification of real people (such as "hot-or-not" voting), making physical threats, or bullying do not belong on the App Store and may be removed without notice. If your app includes user-generated content from a web-based service, it may display incidental mature "NSFW" content, provided that the content is hidden by default and only displayed when the user turns it on via your website.
>
> It is your responsibility to remove content that violates this guideline, your terms of service, or your community standards. Developers who fail to implement appropriate safeguards or fail to remediate identified violations after notice may be considered in violation of the Developer Code of Conduct. […]

> 1.2.1(a) Creator apps must provide a way for users to identify content that exceeds the app's age rating, and use an age restriction mechanism based on verified or declared age to limit access by underage users.

**For Multifulgame:**

- **Filtering:**
  - Players can't type to each other: messages are predefined.
  - Usernames are free text and aren't filtered for offensive words.
  - Rubi's messages are checked.
- **Reporting:** built, for players and for Rubi's replies. "Timely responses" needs people and a tool ([D16](step-1/decisions-required.md#d16-moderation)).
- **Blocking:** built.
- **Contact information:** not yet in the app.
- **Excluded by the rule:** random or anonymous chat and "hot-or-not" voting. Multifulgame has neither.
- **The "NSFW" clause** covers incidental content from a web service, hidden by default. It doesn't cover a planned adult section.

### Guideline 2.3: accurate metadata

> Customers should know what they're getting when they download or buy your app, so make sure all your app metadata, including privacy information, your app description, screenshots, and previews accurately reflect the app's core experience and remember to keep them up-to-date with new versions.

> 2.3.1(a) All new features, functionality, and product changes must be described with specificity in the Notes for Review section of App Store Connect (generic descriptions will be rejected) and accessible for review. Similarly, marketing your app in a misleading way, such as by promoting content or services that it does not actually offer […] is grounds for removal of your app from the App Store […]

> 2.3.6 Answer the age rating questions in App Store Connect honestly so that your app aligns properly with parental controls. If your app is mis-rated, customers might be surprised by what they get, or it could trigger an inquiry from government regulators. […]

> 2.3.8 Metadata should be appropriate for all audiences, so make sure your app and in-app purchase icons, screenshots, and previews adhere to a 4+ age rating even if your app is rated higher. […]

> 2.3.14 Creative assets […] must pertain to your app's content and functionality or overarching brand, follow standard metadata guidelines, and be appropriate for all audiences. […] (new on 16 October 2026)

> 2.5.19 Don't include any hidden, dormant, or undocumented features in your app; your app's functionality should be clear to end users and App Review. Attempting to hide undocumented features in your app binary, such as through code obfuscation or other methods, is grounds for removal of your app from the App Store and termination of your developer account. (new on 16 October 2026)

Apple's announcement of 16 October 2026 explains 2.5.19:

> This rule clarifies our longstanding prohibition on apps misrepresenting what they do during the App Review process and then changing after approval — for example, adding features or functionality that weren't included in the version of the app that was submitted to App Review.

> 2.1(a) […] include demo account info (and turn on your back-end service!) if your app includes a login. […]

**For Multifulgame:**

- The listing, the age rating and the review notes must describe the 18+ area, Discovery and Rubi as they are.
- Icons and screenshots must suit all ages.
- Each switched-off feature is a 2.5.19 question. A feature in the submitted build must be switched on and reachable by the reviewer, with a demo account. It must never be switched on later in a build that wasn't reviewed with it.

### Guideline 3.1: payments and subscriptions

> 3.1.1 In-App Purchase: If you want to unlock features or functionality within your app, (by way of example: subscriptions, in-game currencies, game levels, access to premium content, or unlocking a full version), you must use in-app purchase. Apps may not use their own mechanisms to unlock content or functionality […]

> 3.1.1(a) Link to Other Purchase Methods: Developers may apply for entitlements to provide a link in their app to a permitted destination in order to purchase digital content or services. These entitlements are not required for developers to include buttons, external links, or other calls to action in their United States storefront apps. […] In all other storefronts, except for the United States storefront, where this prohibition does not apply, apps and their metadata may not include buttons, external links, or other calls to action that direct customers to purchasing mechanisms other than in-app purchase.

> 3.1.2(a) Permissible uses: If you offer an auto-renewable subscription, you must provide ongoing value to the customer, and the subscription period must last at least seven days and be available across all of the user's devices. […]

> 3.1.3 Other Purchase Methods: […] Apps in this section cannot, within the app, encourage users to use a purchasing method other than in-app purchase, except for apps on the United States storefront and as set forth in 3.1.1(a) and 3.1.3(a). […]

> 3.1.3(b) Multiplatform Services: Apps that operate across multiple platforms may allow users to access content, subscriptions, or features they have acquired in your app on other platforms or your web site […] provided those items are also available as in-app purchases within the app.

> 3.1.3(g) […] Digital purchases for content that is experienced or consumed in an app, including buying advertisements to display in the same app (such as sales of "boosts" for posts in a social media app) must use in-app purchase.

**In Brazil** (Apple's "App distribution in Brazil" page, **verified**):

- From iOS 26.5, App Store apps may offer another payment processor, or "out-of-app offers that direct users to purchase digital goods and services available on a website", with Apple's entitlement and commission.
- In-App Purchase must be offered "at the same time".
- For users under 18, apps "cannot provide an out-of-app offer to purchase on a website".

**For Multifulgame:**

- Nothing is sold today, so 3.1 doesn't apply yet.
- Anything sold inside the app later goes through In-App Purchase, or through Brazil's alternative with In-App Purchase alongside it.
- The app must never steer players to pay on a website for anything, including an adult web product, outside what Apple's entitlements allow.

### Guideline 5.1: privacy

> 5.1.1(i) Privacy Policies: All apps must include a link to their privacy policy in the App Store Connect metadata field and within the app in an easily accessible manner. The privacy policy must clearly and explicitly: Identify what data, if any, the app/service collects, how it collects that data, and all uses of that data. Confirm that any third party with whom an app shares user data […] will provide the same or equal protection of user data […] Explain its data retention/deletion policies and describe how a user can revoke consent and/or request deletion of the user's data.

> 5.1.1(ii) Permission: Apps that collect user or usage data must secure user consent for the collection […] Apps must also provide the customer with an easily accessible and understandable way to withdraw consent. […]

> 5.1.1(v) Account Sign-In: […] If your app supports account creation, you must also offer account deletion within the app. […]

> 5.1.2(i) […] You must clearly disclose where personal data will be shared with third parties, including with third-party AI, and obtain explicit permission before doing so. […] Your app may not require users to enable system functionalities (such as push notifications, location services, tracking) in order to access functionality […]

**For Multifulgame:**

- Account deletion is built.
- Consent before Rubi is built.
- A privacy policy, reachable from inside the app and from the listing, isn't built yet. It must name the AI provider once one is chosen.

### Other rules that apply

> 1.5 People need to know how to reach you with questions and support issues. Make sure your app and its Support URL include an easy way to contact you […]

> 4.2 Your app should include features, content, and UI that elevate it beyond a repackaged website. If your app is not particularly useful, unique, or "app-like," it doesn't belong on the App Store. […]

> 4.3(b) Don't submit apps that are indistinguishable from what's already widely available. […] Certain kinds of apps, such as dating, flashlight, sound effects, wallpaper, simple timers, and fortune telling, are well established on the App Store and we will not accept new submissions unless they offer a meaningfully different or improved experience. […] Other kinds of apps, such as drinking games, Kama Sutra, fart, and burp apps, are mediocre, low-quality, or low-effort and do not add value to the App Store. […]

> 4.7 Apps may offer certain software that is not embedded in the binary, specifically HTML5 and JavaScript mini apps and mini games, streaming games, chatbots, and plug-ins. […] You are responsible for all such software offered in your app […]
>
> 4.7.1 Software offered in apps under this rule must: follow all privacy guidelines […]; include a method for filtering objectionable material, a mechanism to report content and timely responses to concerns, and the ability to block abusive users; and follow Guideline 3.1 […]
>
> 4.7.5 Your app must provide a way for users to identify software that exceeds the app's age rating, and use an age restriction mechanism based on verified or declared age to limit access by underage users.

**For Multifulgame:**

- 4.2 asks a Capacitor app to be more than its website.
- 4.3(b) asks a dating app to be meaningfully different. The games are what set Multifulgame apart.
- 4.7's rules apply to Rubi as a chatbot, if Apple treats it as one.

### Age ratings

From Apple's "Age ratings values and definitions" page, **verified**:

> Dating and Relationships: Features that enable dating or relationship connections between real people and/or a virtual companion that engages a user in sexual or romantic content. May include: profiles, matching, or introductions intended to connect people for these purposes. persistent character, avatar, or conversational companion that engages the user in sexual or romantic exchanges, whether scripted or generated.

> Sexual Content or Nudity: Non-explicit depictions of sexual behavior, including brief or partial nudity. May include: mild romantic intimacy, implied sexual activity, or erotic or sensual dialog.

> Graphic Sexual Content and Nudity: Explicit, detailed depictions of sexual activity or nudity. May include: uncensored or full-frontal nudity; realistic, illustrative, or pornographic portrayals of sex.

> Unrated: Apps with this rating may contain instances of the following content that can't be published on the App Store. It may be published on alternative app marketplaces or websites: […] Infrequent or Frequent graphic sexual content and nudity […]

Apple's news of 2 November 2026 adds:

> Apps that include Dating and Relationships receive a minimum age rating of 18+. […] In Brazil, local regulations require an A16 rating for Shared Location and an A18 rating for Dating and Relationships. […] All apps must have these declarations completed by January 12, 2027.

Other descriptors to answer in the questionnaire, from the same page:

- **Messaging and Chat:** "Users can directly communicate with one another through features within the app."
- **User-Generated Content:** "the broad distribution of content created by users".
- **Social Media:** "Redistribution, amplification, or interaction with user-generated content through a social feed or similar discovery method that visibly spreads content to many users."
- **Unrestricted Web Access**, and the in-app controls, such as **Age Assurance**.

**For Multifulgame:**

- Discovery makes the app "Dating and Relationships": 18+ everywhere, and A18 in Brazil.
- "Frequent/Intense Sexual Content or Nudity" would be allowed at 18+, but isn't needed for what's built.
- Graphic content can't be on the App Store at all.

### Apple's latest changes

| Date             | Change (from Apple Developer news, **verified**)                                                                                                                                                                                                                                                                                                 | What it means for Multifulgame                                      |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------- |
| 24 July 2025     | The new age ratings (13+, 16+, 18+), and new questions. "you must consider how all app features, including AI assistants and chatbot functionality, impact the frequency of sensitive content".                                                                                                                                                  | Rubi counts towards the rating.                                     |
| 13 November 2025 | 1.2.1(a) and 4.7.5: age restriction "based on verified or declared age". 4.7 covers chatbots. 5.1.2(i): disclose sharing "with third-party AI, and obtain explicit permission".                                                                                                                                                                  | Rubi's consent and age gate.                                        |
| 6 February 2026  | "apps with random or anonymous chat are subject to the 1.2 User-Generated Content guideline".                                                                                                                                                                                                                                                    | Keep away from random rooms.                                        |
| 24 February 2026 | "Apple will block users in Australia, Brazil, and Singapore from downloading apps rated 18+ unless they have been confirmed to be adults through reasonable methods. […] developers may have separate obligations to independently confirm that their users are adults." The Declared Age Range API returns an age category for users in Brazil. | Apple's own check is one layer. The app's provider is still needed. |
| 8 June 2026      | 1.2: a new paragraph on developers' responsibility. 4.3(a) and 4.3(b): "clarifies the basis for the guideline and adds examples".                                                                                                                                                                                                                | Dating must be "meaningfully different".                            |
| 18 June 2026     | Brazil: from iOS 26.5, alternative app marketplaces, and payments outside In-App Purchase.                                                                                                                                                                                                                                                       | [Section 5](#brazil-distribution-outside-the-app-store).            |
| 9 July 2026      | Age-rating questions on social media capabilities, required from September 2026.                                                                                                                                                                                                                                                                 | One more answer for the questionnaire.                              |
| 16 October 2026  | 1.2 now covers "nonconsensual intimate imagery — including imagery generated using AI tools". 2.3.14 is new (creative assets). 2.5.19 is new (hidden, dormant or undocumented features; "bait-and-switch"). 3.1.1(a) is clarified. Section 5 is updated on trafficking and child exploitation.                                                   | No intimate images; switches handled openly.                        |
| 2 November 2026  | The "Dating and Relationships" and "Shared Location" descriptors, starting 16 November 2026, required by **12 January 2027**. A18 in Brazil.                                                                                                                                                                                                     | Discovery means 18+.                                                |

### Brazil: distribution outside the App Store

**Verified** on Apple's Brazil pages:

- Since iOS 26.5, apps can be distributed in Brazil through "alternative app marketplaces". Apple authorizes the marketplaces, which must have "content guidelines and moderation processes".
- Those apps go through **Notarization**, "a baseline review" for accuracy, functionality, safety, security and privacy. They don't go through full App Review.
- Apple's guidelines page marks which guidelines Notarization uses. The general paragraph of 1.1 is marked. **1.1.4 is not.** 1.2 is marked. 3.1, 4.2 and 4.3(b) are not.
- Apple's announcement for Brazil says: "Similar regulatory changes in Europe and Japan have enabled types of apps that were previously unavailable on iOS, including pornography apps."
- Those apps pay a 5% "Core Technology Commission", and can't use In-App Purchase.
- Developers "must also continue to provide age ratings for their apps", whatever the distribution.

**Not verified** (press reports, February 2025): in the European Union, an adult app called "Hot Tub" was notarized and distributed through the AltStore PAL marketplace. Apple said it didn't approve of the app. Epic said its own marketplace doesn't offer such apps. So whether an adult app can be distributed depends on whether a marketplace accepts it, as well as on Notarization.

## 3. Feature-by-feature audit

What Milestone 2 built, as found in the code and documents on 16 December 2026 (**verified**), and how each part relates to Apple's rules. Each feature is in the code. The ones marked "off" are behind a database switch that is off on the live project.

### Registration and profiles

- **Registration:** email and password, a date of birth, and a box confirming the player is 18 or older (`MINIMUM_AGE = 18` in `src/lib/validation.ts`). The database repeats the check when the account is created.
  - There's no Google, Facebook or Apple login, so Guideline 4.8 doesn't require Sign in with Apple.
  - The date of birth is self-declared. Apple accepts a declared age as one form of restriction (1.2.1(a), 4.7.5). Brazilian law doesn't accept it for barred services ([Step 6](step-6/platform-compliance.md#brazilian-law)).
- **Profiles:**
  - a username: 3 to 20 letters, numbers or underscores, with a list of reserved words such as "admin" and "support";
  - one of 12 illustrated avatars, never a photo;
  - languages, country and availability.
- **What's missing for Apple:** usernames aren't checked for offensive words. They're the only free text players show each other, so they need the filter that 1.2 asks for.
- **Account deletion** is in Profile (`delete_account`), as 5.1.1(v) requires. Step 7 made it reliable.

### Discovery and matching (off)

- Players browse a deck of other verified adults. Each card shows a username, an avatar, languages, country and availability. There's no age, no photo and no location.
- They like or pass. A match needs both to like each other.
- It needs an age check that doesn't exist yet.
- **For Apple:**
  - this is a dating feature, so the app is "Dating and Relationships": 18+, A18 in Brazil;
  - 4.3(b) applies;
  - with illustrated avatars and no photos, likes aren't "hot-or-not" voting on real people;
  - it isn't random chat: nothing is exchanged without a match.

### Conversations and gestures (off)

- Matched players exchange only predefined messages and gestures from a catalogue, in each player's language. Nobody can type anything.
- **For Apple:** this is the strongest "method for filtering objectionable material" possible, because there's no free text. The age-rating questionnaire should still answer "Messaging and Chat" honestly, because players do communicate directly.

### Card games and Tic-tac-toe

- **The card game** is live since Milestone 1. It's played in private rooms by invitation. Its 24 cards are everyday questions ("What small thing can turn your whole day around?") and party challenges ("Hum a song until your friend guesses it"). Any card can be skipped, and none is sexual.
- **Tic-tac-toe** can be played against the computer on the device, which is live. It can also be played with a match, which is off.
- **For Apple:** nothing in these needs more than ordinary review. They're also the strongest answer to 4.3(b), because they make the app more than a dating app.

### Friends (test project only, uncommitted)

- Players who played together through an invitation become friends.
- Links are shared through the phone's own share sheet (`navigator.share` in `src/components/games/ShareLink.tsx`). The app never reads contacts.
- Friends can be removed, blocked and reported.
- **For Apple:** nothing more is needed. 5.1.2(v) is respected, because no contacts are used.

### Rubi, the AI companion (off, no provider)

- Rubi is always labelled as an AI.
- It's offered only to verified adults, and only after consent to sending messages to an AI service.
- Players type up to 500 characters. Messages with personal details aren't sent.
- Talk of self-harm gets a support notice with the CVV's number, 188, and Rubi doesn't answer.
- Replies are checked before they're shown. Every reply can be reported.
- There are daily limits.
- Rubi refuses anything sexual, erotic or romantic.
- Only a test provider has ever run, on the test project. No AI provider is connected ([D13](step-1/decisions-required.md)).
- **For Apple:**
  - 5.1.2(i)'s explicit permission for third-party AI is built.
  - The privacy policy must name the provider.
  - 4.7.1's filtering and reporting are built. Blocking an AI doesn't apply.
  - 4.7.5's age restriction is built.
  - Rubi never engages in "sexual or romantic content", so it doesn't add "Dating and Relationships" by itself. Discovery already does.
  - The questionnaire must account for what a chatbot could produce.

### The 18+ area and themed experiences (off; on the test project only)

- **The way in:** a card in Matches, and one on a match's page, once the area is switched on.
- **Entry needs three things:**
  - a strong age check that is no more than 24 hours old;
  - agreeing to the area's guidelines;
  - being in good standing.
- **The themes:** six, each a private room for two matched players with a theme both chose: Romantic atmosphere, Elegant lounge, Getting to know each other, Couples' conversation, Friendly challenges, and Relaxed hangout.
  - The rooms use only predefined messages. Compliments are about company and taste, never bodies.
  - Each theme has gestures and some games.
  - The looks are colour gradients and icons, never pictures of people.
  - A test fails if any text in the three languages contains suggestive words.
- **The theme catalogue** is in the database. The project's owner can add or switch off themes without an app update.
- **For Apple:**
  - The content is at most "mild romantic intimacy", and probably less. On content alone it's no more than the dating apps declare.
  - The risk is in how it reads to a reviewer. A dating app with an "18+ area" invites the "hookup" question under 1.1.4. The answer must be in the review notes and the listing: what the area is, what it isn't, and how to reach it.
  - Hiding the area or renaming it to look harmless isn't an option. 2.3 and 2.5.19 forbid it, and so does the brief.
  - A catalogue that changes without review must stay within what was reviewed: new themes of the same kind, never new kinds of feature. 2.5.19 forbids "adding features or functionality that weren't included in the version of the app that was submitted to App Review".
- **A loading error, fixed on 16 December 2026:** when the themes were loaded twice in quick succession, the page could throw an uncaught error. The fix and its tests are in the [appendix](#appendix-the-18-themes-loading-error).

### Consent management

- **Consent for each experience:** one player invites, the other accepts.
- **Boundaries:** in every theme, either player can send "Let's slow down a little." or "I'm not comfortable with that." The database refuses any theme without them.
- **Leaving:** either player can leave at any moment, which ends the experience for both.
- **After a "not now":** a day's wait before the same player can invite again.
- **Records:** each agreement and consent is recorded with the version of the text.
- **For Apple:** this goes beyond what 1.2 asks. The texts are still drafts, versioned `2026-12-15-draft`. That's a matter for the client and the lawyer, not Apple.

### Age verification (designed, no provider)

- **Designed:** a check by an outside provider, at a high level of assurance (a document, or a CPF with a face), recent enough for each use.
- **Pause on report:** a report that someone seems under 18 pauses them at once.
- **No provider is connected** ([D5](step-1/decisions-required.md#d5-age-assurance-method-and-provider)), so nobody can reach the features that need a check. Made-up checks exist only for made-up accounts on the test project.
- **Apple's Declared Age Range API isn't used.** No code refers to it.
- **For Apple:**
  - Apple's rules accept "verified or declared age".
  - In Brazil, the App Store itself blocks 18+ downloads by people it hasn't confirmed as adults. Apple also says developers "may have separate obligations".
  - So the provider is needed for Brazilian law. Declared Age Range would be a useful extra layer for iOS, and the questionnaire's "Age Assurance" control can be declared.
  - The reviewer needs a demo account that can reach the area, and that account can't be given a made-up check. See [section 6](#6-required-modifications).

### Moderation and reporting

- **Built:**
  - blocking;
  - reports with reasons, including "underage" (`src/services/safety.ts`);
  - reports on Rubi's replies;
  - suspensions;
  - the pause after an underage report;
  - a record of moderation actions.
- **Not built:** a moderation tool. Today a moderator would use SQL in the Supabase dashboard, which gives access to everything. Who moderates, and how quickly, is undecided (D16).
- **For Apple:** 1.2 asks for "timely responses to concerns". A process with named people and a response time is needed before review.

### External browser functionality

- **None.** A search of the code found no `window.open`, no external `<a href>`, no `target="_blank"`, no `mailto:`, and no Capacitor Browser plugin.
- The only outward action is the share sheet for invitation links.
- **For Apple:** there are no outside links to judge. "Unrestricted Web Access" is "No". It also means the privacy policy and support links still have to be added (5.1.1(i), 1.5).

### Payments

- **None.** Nothing is sold, and no payment code or provider exists ([the monetization backlog](final-validation/app-store-compliance.md#monetization-backlog)).

### Privacy, permissions and contact

- **The iOS project asks for no permissions.** `ios/App/App/Info.plist` has no camera, photos, location, contacts, microphone or tracking purpose strings.
- **No advertising and no third-party analytics**, so nothing is "Used to Track You".
- **Missing:**
  - a privacy policy and terms reachable from inside the app;
  - published contact information;
  - a support web page for the listing.

### The native app and the switches

- **The iOS app** is the web app inside Capacitor 9. Its plugins are App, Keyboard and Splash Screen.
- **There are no push notifications.** They need the client's approval.
- **The features are behind database switches**, all off on the live project: Discovery, Tic-tac-toe with a match, Rubi, its provider, and the 18+ area. The database refuses every switched-off feature, whatever the app does.
- **For Apple:**
  - 4.2 asks for more than a repackaged website. Real-time two-player games and native touches help. Native capabilities such as notifications would help more.
  - 2.5.19 asks that nothing in the binary be dormant without being described. A feature must be either on and reviewable, or not in the iOS build.

## 4. Compatibility matrix

- **GREEN:** appears compatible with Apple's published rules.
- **YELLOW:** needs changes, clarification or extra safeguards.
- **RED:** conflicts with Apple's published rules, or carries a substantial risk of rejection.

No classification guarantees approval.

### What Milestone 2 built

| #   | Feature                                                                  | State today                   | Class      | Reason                                                                                                                                                                                                                                                                             | Apple guidelines                     |
| --- | ------------------------------------------------------------------------ | ----------------------------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| 1   | Registration: email and password, date of birth, 18+ confirmation        | Built, live                   | **GREEN**  | Email login only, so no Sign in with Apple is needed. A declared age is an accepted form of restriction. Brazilian law asks more of the age-gated features (row 16), not of registration.                                                                                          | 4.8; 1.2.1(a), 4.7.5                 |
| 2   | Deleting the account in the app                                          | Built, live                   | **GREEN**  | Required, and present.                                                                                                                                                                                                                                                             | 5.1.1(v)                             |
| 3   | Profiles: username, illustrated avatar, languages, country, availability | Built, live                   | **YELLOW** | Usernames are free text other players see. They only have a reserved-word check, with no filter for offensive words.                                                                                                                                                               | 1.2 (filtering)                      |
| 4   | Privacy policy, terms and contact information inside the app             | Not built                     | **YELLOW** | Required in the app and in the listing. Contact information is required for apps where people interact.                                                                                                                                                                            | 5.1.1(i); 1.2; 1.5                   |
| 5   | Discovery, likes and matches                                             | Built, off                    | **YELLOW** | A dating feature, so 18+ (A18 in Brazil). 4.3(b) asks dating apps to be "meaningfully different". It depends on an age provider that isn't chosen. No photos, so no "hot-or-not".                                                                                                  | 2.3.6; 4.3(b); 1.2                   |
| 6   | Availability and country                                                 | Built                         | **GREEN**  | Chosen by the player. No device location, so "Shared Location" doesn't apply.                                                                                                                                                                                                      | 5.1.1(iii); 5.1.5                    |
| 7   | Predefined messages and gestures between matches                         | Built, off                    | **GREEN**  | No free text, so nothing objectionable can be posted. Blocking and reporting are present. Declare "Messaging and Chat".                                                                                                                                                            | 1.2; 2.3.6                           |
| 8   | Blocking, reporting, suspensions, the underage pause                     | Built                         | **YELLOW** | Built as 1.2 requires. "Timely responses" needs moderators, a response time and a tool. Today it's SQL in the dashboard.                                                                                                                                                           | 1.2                                  |
| 9   | The card game in private rooms (24 everyday cards)                       | Built, live                   | **GREEN**  | No sexual content; any card can be skipped.                                                                                                                                                                                                                                        | 1.1                                  |
| 10  | Tic-tac-toe against the computer, and with a match                       | Built (with a match: off)     | **GREEN**  | Ordinary game.                                                                                                                                                                                                                                                                     | —                                    |
| 11  | Friends and invitation links                                             | Built on the test project     | **GREEN**  | The system share sheet; no access to contacts; blocking and reporting.                                                                                                                                                                                                             | 5.1.2(v); 1.2                        |
| 12  | Rubi, the AI companion                                                   | Built, off, no provider       | **YELLOW** | Consent to third-party AI, checks, reporting and an age gate are built. Still needed: a provider; the privacy policy naming it; the questionnaire covering a chatbot. Never romantic, so it doesn't add "Dating and Relationships" by itself.                                      | 5.1.2(i); 4.7, 4.7.1, 4.7.5; 1.2     |
| 13  | Entering the 18+ area (strong check, guidelines, good standing)          | Built, off                    | **YELLOW** | Needs the real provider. The reviewer must be able to get in with a demo account, without a made-up check.                                                                                                                                                                         | 2.1(a); 2.3.1(a); 1.2.1(a)           |
| 14  | The six themed experiences                                               | Built, off, test project only | **YELLOW** | The content is non-explicit, at most "mild romantic intimacy". But an "18+ area" in a dating app invites the 1.1.4 "hookup" question. The listing and review notes must describe it accurately, with screenshots suitable for all ages. The catalogue changes without app updates. | 1.1.4; 2.3; 2.3.1(a); 2.3.8; 2.5.19  |
| 15  | Consent for each experience, boundaries, leaving at any time             | Built                         | **GREEN**  | Supports 1.2's aims; no rule against it.                                                                                                                                                                                                                                           | 1.2                                  |
| 16  | Age verification                                                         | Designed, no provider         | **YELLOW** | Apple accepts verified or declared age. In Brazil the App Store blocks unconfirmed adults from 18+ apps, but "developers may have separate obligations". No provider, and Declared Age Range isn't used.                                                                           | 1.2.1(a); 4.7.5; news of 24 Feb 2026 |
| 17  | External links and an in-app browser                                     | None                          | **GREEN**  | None in the code. "Unrestricted Web Access": No.                                                                                                                                                                                                                                   | 1.1.4; 3.1.1(a); 3.1.3               |
| 18  | Payments                                                                 | None                          | **GREEN**  | Nothing sold.                                                                                                                                                                                                                                                                      | 3.1                                  |
| 19  | Database switches that turn features on and off                          | Built                         | **YELLOW** | A feature in the binary but off at review is "dormant". It must be on and reachable at review, or left out of the iOS build. It must never be switched on in a build that wasn't reviewed with it.                                                                                 | 2.5.19; 2.3.1(a)                     |
| 20  | The native shell (Capacitor)                                             | Built                         | **YELLOW** | Must be "beyond a repackaged website". Real-time games help. Native capabilities would help more.                                                                                                                                                                                  | 4.2                                  |
| 21  | Store listing, age-rating answers, privacy labels                        | Not prepared                  | **YELLOW** | Must be written honestly, in each language, with visuals suitable for all ages.                                                                                                                                                                                                    | 2.3; 2.3.6; 2.3.8; 2.3.14; 5.1       |

**Result: 10 green, 11 yellow, no red.** Each yellow can be resolved with work or decisions that are known. None needs a feature removed.

### What the client may have wanted, not built

| #   | Idea                                                                                                          | Class      | Reason                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Apple guidelines             |
| --- | ------------------------------------------------------------------------------------------------------------- | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| 22  | Explicit sexual content: graphic descriptions, nudity, pornographic images or video                           | **RED**    | "Overtly sexual or pornographic material". Graphic content makes an app "Unrated", which "can't be published on the App Store".                                                                                                                                                                                                                                                                                                                                                                                                                          | 1.1.4; age ratings           |
| 23  | Erotic or sexually explicit AI dialogue                                                                       | **RED**    | 1.1.4. Also forbidden by the mainstream AI providers, and treated as pornography by Brazil's Decree 12.880 (Art. 16 §4).                                                                                                                                                                                                                                                                                                                                                                                                                                 | 1.1.4                        |
| 24  | A romantic (non-sexual) AI persona                                                                            | **YELLOW** | Apple's "Dating and Relationships" descriptor anticipates a "virtual companion that engages a user in sexual or romantic content" at 18+. The AI providers' policies, Brazilian law and the client's own decision all come first. Rubi refuses romance today.                                                                                                                                                                                                                                                                                            | Age ratings; 2.3.6; 5.1.2(i) |
| 25  | Marketing or framing the app as for hookups or casual sex                                                     | **RED**    | 1.1.4 names "hookup" apps. Brazil's store does list dating apps framed as "casual" or "sem compromisso" (no commitment), such as HUD and Instinct, updated in December 2026 ([section 1](#dating-apps-in-the-same-search)). None of them uses the word "hookup". So casual-dating wording isn't rejected as such. But the word Apple names is a direct conflict, and a new app can't rely on other apps' precedent.                                                                                                                                      | 1.1.4; 2.3                   |
| 26  | Intimate, non-graphic content (sensual questions, dares, fantasies) **between partners linked by invitation** | **YELLOW** | Many 18+ couples' apps on the store have it (section 1). Inside an app that also matches strangers, Apple might see it differently. 4.3(b) calls "Kama Sutra" apps low-value. Needs honest rating and Apple's reaction first.                                                                                                                                                                                                                                                                                                                            | 1.1.4; 2.3.6; 4.3(b)         |
| 27  | The same intimate content **between strangers matched through Discovery**                                     | **RED**    | Substantial risk under 1.1.4 "hookup". No app examined provides intimate content itself to strangers it has matched. The casual-dating apps declare frequent sexual content from what users share, which 1.2's moderation rules govern. The one game that pairs strangers, Kiss Kiss, keeps its sexual content infrequent (**inferred**).                                                                                                                                                                                                                | 1.1.4                        |
| 28  | Typed chat between players                                                                                    | **YELLOW** | Allowed with filtering, reporting, blocking, moderators and contact information. Competitors have it.                                                                                                                                                                                                                                                                                                                                                                                                                                                    | 1.2                          |
| 29  | Photos between players                                                                                        | **YELLOW** | Allowed with moderation of images. Competitors have it.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | 1.2                          |
| 30  | Intimate or nude images between players                                                                       | **RED**    | 1.1.4, and the 16 October 2026 rule on nonconsensual intimate imagery.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | 1.1.4; 1.2                   |
| 31  | Random or anonymous chat or rooms, as the app's main use                                                      | **RED**    | 1.2: apps that "end up being used primarily for […] Chatroulette-style experiences, random or anonymous chat […] do not belong on the App Store". The 6 February 2026 change put random or anonymous chat under 1.2's rules. Kiss Kiss, one of the client's apps, pairs strangers at random inside a game, has chat rooms, and was updated on 8 December 2026. So random pairing inside a game, with chat that isn't the main use, can be accepted with 1.2's safeguards (**inferred**). Multifulgame doesn't need it: matching by mutual like is safer. | 1.2                          |
| 32  | Rating people's looks                                                                                         | **RED**    | "objectification of real people (such as 'hot-or-not' voting)".                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | 1.2                          |
| 33  | Links, buttons or mentions in the app that lead to an adult website or an adult web area                      | **RED**    | The app would "include pornography or be used to facilitate" it. 1.2's "NSFW" exception covers only incidental content from a web service, hidden by default. Outside the US, links to pay on the web are also restricted. Treat as red unless Apple says otherwise in writing.                                                                                                                                                                                                                                                                          | 1.1.4; 1.2; 3.1.1(a); 3.1.3  |
| 34  | Features hidden from review, or unlocked remotely afterwards                                                  | **RED**    | "bait-and-switch".                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | 2.5.19; 2.3.1(a)             |
| 35  | Paid extras: avatars, cosmetics, themed packs, a subscription, boosts                                         | **YELLOW** | Allowed through In-App Purchase, or Brazil's alternative with In-App Purchase alongside it. Credits never expire. Subscriptions must give ongoing value. Paying must never weaken safety.                                                                                                                                                                                                                                                                                                                                                                | 3.1.1; 3.1.2(a); 3.1.3(g)    |

## 5. Recommended iOS product architecture

### A. One iOS app with only store-compatible features

**What it is:** the App Store app has every feature Milestone 2 built, from rows 1 to 21. Nothing explicit exists anywhere. The website and the Android app are the same product.

**What it keeps of the client's vision:**

- the games;
- meeting new people;
- the AI companion;
- an adults-only area with themed rooms;
- consent;
- monetization through In-App Purchase.

**What it gives up:** explicit content and erotic AI, everywhere.

**Apple:**

- No red items.
- The yellows are listed in [section 6](#6-required-modifications).
- The two judgements only Apple can make are 4.3(b) ("meaningfully different") and how a reviewer reads the 18+ area.

**Law:**

- Brazilian law still decides how strong the age checks must be.
- The lawyer still has to say whether Decree 12.880, Art. 15 §1 X applies ([Step 6](step-6/platform-compliance.md#questions-for-the-lawyer)).

**Verdict: recommended now.**

#### A+. With a couples mode, later

**What it adds:** an opt-in mode in the same app for two players who linked by invitation, never through Discovery. It carries intimate but non-graphic content, such as Kindu's or Spicer's: questions and ideas each partner answers privately, revealed only when both say yes. It would use the predefined, translated, moderated catalogue, like everything else.

**What it keeps:** more of the client's vision, within what Apple already lists at 18+.

**Apple:**

- Rows 26 and 27: allowed only between linked partners, and kept out of Discovery and matches.
- An honest answer to "Sexual Content or Nudity" (frequent, non-graphic).
- The risk is that Apple reads the combination with dating as "hookup".

**Verdict: worth asking Apple about before building.** It's an extension of A, not a separate product.

**Since then (22 December 2026):** Milestone 3 Step 4 built Modo Casal locally, along these lines, before Apple was asked (question 7 below is still open). Partners link by a private link or a direct invitation to a friend or the other player of a room, never through Discovery or a match; both confirm; and nothing they do together is shown to anyone else. Its couples challenges are non-graphic activities. The 36 general ones are in every build, behind a switch that is off. The 12 in the restricted pack are switched off as well, need both partners to be able to enter the 18+ area, and are left out of the native apps entirely, so a reviewer sees everything the iOS app can do. They stay that way until Apple and the lawyer have answered. See [Modo Casal](../milestone-3/couples-mode.md#app-stores-and-the-law).

**And later the same day:** the project owner approved letting two players with an active match invite each other into Modo Casal, since the app is also for people who meet through matchmaking. That departs from A+'s "kept out of Discovery and matches", and moves Modo Casal towards row 27. An explicit invitation and acceptance, both confirming a notice, verified adults only, and the intimate pack off and absent from the native builds still apply. Question 7 should now tell Apple that partners may also have met through matchmaking.

**And on 23 December 2026:** Milestone 3 Step 5 built view-once photos on Verdade ou Desafio's wheel, with the app's private camera, locally and switched off. They're for ordinary pictures between two verified adults who both agreed, in a game; a photo opens once, and the app says that screenshots can't be prevented. They are **left out of the Android and iOS builds entirely**:

- there's no automatic image moderation yet (guideline 1.2 asks for filtering, and that needs a paid provider);
- the native projects ask for no camera permission (2.5.14 and the purpose strings would apply).

So nothing changes for the iOS app today. Before photos go into it: decide on moderation, add the camera permission with an honest purpose string, add `FLAG_SECURE` on Android, and describe the feature to Apple. Intimate images between people who met through matching remain "not recommended anywhere" (section 7). The photo prompts ask for nothing intimate, but a player could still send something, which is why moderation comes first. See [view-once photos](../milestone-3/view-once-photos.md#app-stores-and-the-law).

### B. An iOS app with a separate web experience

**What it is:** the iOS app is the main product, and a website offers what the App Store can't, such as explicit content.

**Apple:**

- **The web experience doesn't make anything acceptable inside the app.** The app can't contain it, link to it, mention it, or depend on it.
- If the app's matches and accounts lead players to explicit sessions on the website, the app can be seen as the way into it. 1.1.4 covers apps that "may include pornography or be used to facilitate" it.
- If the website sells access, outside the US the app can't steer players to buy there (3.1.1(a), 3.1.3).
- Hiding the connection from the reviewer would be 2.5.19 "bait-and-switch".

**Law:**

- The website is subject to Brazilian law in full: Decree 12.880 Art. 26 §2 requires websites to check ages too.
- Explicit content is pornography under the decree (Art. 15 §1 VIII). It needs highly reliable age checks "a cada acesso" (each access).
- The data about players' sex lives is sensitive personal data under the LGPD (Art. 5, II).

**Technical:** a second product to build, moderate and secure. That includes images, which bring nonconsensual imagery and child-safety duties.

**Verdict: not recommended in the form where the iOS app leads into the web experience.** In the only form Apple's rules leave open, the iOS app is complete in itself and the web experience is separate. That form is Architecture C.

### C. A web-first product with a separate store-compatible app

**What it is:** the full product, including any adult content, lives on the web. The App Store app is a self-contained product that is store-compatible from the start. It's the Architecture A app, standing on its own.

**What it keeps:** potentially all of the client's vision on the web, subject to the law. Everything compatible stays in the apps.

**Apple:**

- The app must be complete and useful without the website (4.2).
- It must not mention, link to or promote the adult website. The two must be distinct for players too.
- Whether one account can be used on both is a question for Apple and the lawyer ([section 10](#10-outstanding-questions)). The safe assumption is separate registration and consent for anything adult on the web.

**Law and cost:**

- The website needs its own legal basis, which must be confirmed before any work.
- It needs a high-assurance age check at each access.
- It needs moderation of explicit content, including images, with tools to detect child sexual abuse material and a channel to the authorities.
- It needs a child safety impact assessment (Decree Art. 47).
- It needs payment providers willing to serve adult content.
- That makes it a much larger and riskier project than the apps.

**Verdict: the only route for explicit content.** It should start only after the lawyer confirms a lawful form in Brazil, and only as a separate project after Architecture A ships.

### Brazil: distribution outside the App Store

**What it is:** an iOS app for Brazil, distributed through an alternative marketplace instead of the App Store.

**Apple:**

- Notarization doesn't use 1.1.4, but it does use 1.1's general paragraph.
- Apple says graphic content "may be published on alternative app marketplaces".
- Each marketplace has its own content rules, and may not accept adult apps.
- Apple's statement about pornography apps in the EU and Japan shows such apps exist on iOS outside the App Store. Apple doesn't endorse them.

**Law:** the same as C.

**Cost and reach:**

- Players must first install a marketplace.
- There's no In-App Purchase, and a 5% commission applies.
- It's a second iOS distribution to maintain.

**Verdict: to investigate only if the client pursues explicit content.** It isn't a substitute for the App Store app.

### Recommendation

1. **Now:** Architecture A. Everything Milestone 2 built goes to the App Store after the changes in section 6. Nothing is removed and nothing is hidden. Every feature in the binary is described, and switched on for review.
2. **Next, if wanted:** A+. Ask Apple about a couples mode, then build it if the answer is encouraging.
3. **Only if the client still wants explicit content, and the lawyer confirms a lawful form:** Architecture C, as a separate web product with no path from the App Store app. The Brazilian marketplace route is an option to study, not to plan around.

**Not recommended in any form:**

- an iOS app that leads to adult content;
- features hidden during review;
- descriptions that understate what the app does.

## 6. Required modifications

For Architecture A. None changes a built feature's behaviour, except adding the username filter. None removes a feature.

| #   | Change                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | Why (Apple)                          | When                          | Who                                                              |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ | ----------------------------- | ---------------------------------------------------------------- |
| 1   | **Privacy policy, terms, guidelines and contact inside the app**: links in Profile and on sign-up; a support page and email for the listing.                                                                                                                                                                                                                                                                                                                                  | 5.1.1(i); 1.2; 1.5                   | Before submission             | Developer; texts by client and lawyer                            |
| 2   | **A filter for offensive usernames** in Portuguese, English and Spanish, in the app and the database. Existing names are checked once, and a report reason covers usernames.                                                                                                                                                                                                                                                                                                  | 1.2                                  | Before submission             | Developer                                                        |
| 3   | **Moderation:** named moderators, a target response time, and a simple moderation tool that shows only what a report needs, for reports, Rubi's replies, suspensions and underage reports. Replaces SQL in the dashboard.                                                                                                                                                                                                                                                     | 1.2 ("timely responses")             | Before submission             | Client (D16); developer                                          |
| 4   | **The age-verification provider** connected at a high level of assurance, with **a way for Apple's reviewer through it**: a demo account verified through the provider's own test or sandbox mode, explained in the review notes. Never a made-up record.                                                                                                                                                                                                                     | 2.1(a); 1.2.1(a); Brazilian law      | Before submission             | Client (D5); developer                                           |
| 5   | **Apple's Declared Age Range API** as an extra layer on iOS, through a small native plugin. Not a replacement for the provider.                                                                                                                                                                                                                                                                                                                                               | News of 24 Feb 2026; "Age Assurance" | Recommended                   | Developer (needs a Mac)                                          |
| 6   | **A rule for the switches:** in each iOS build, a feature is either switched on and described for review, or left out of the build entirely. Nothing in a build is switched on later unless that build was reviewed with it. New themes stay within the reviewed kind, and each is described in the next review notes.                                                                                                                                                        | 2.5.19; 2.3.1(a)                     | Before submission             | Developer; client                                                |
| 7   | **Review notes and demo accounts:** two adult demo accounts that can match each other. The notes cover each feature, how to reach the 18+ area, what it contains and what it doesn't, Rubi's safeguards, and the consent design.                                                                                                                                                                                                                                              | 2.1(a); 2.3.1(a)                     | At submission                 | Developer and client                                             |
| 8   | **The age-rating questionnaire**, answered honestly:<br>• Dating and Relationships: yes (18+, A18 in Brazil)<br>• Messaging and Chat: yes<br>• Age Assurance: yes<br>• Mature or Suggestive Themes: as the client and lawyer judge the themes<br>• Sexual Content: none or infrequent<br>• Unrestricted Web Access: no<br>• Shared Location: no<br>• User-Generated Content and Social Media: [ask Apple](#10-outstanding-questions)<br>Due by 12 January 2027 for every app. | 2.3.6                                | At submission                 | Client                                                           |
| 9   | **The listing** in Portuguese, English and Spanish:<br>• it describes the games, meeting people, Rubi and the 18+ area as they are;<br>• no "hookup" or sexual wording;<br>• icon, screenshots and creative assets suitable for all ages.                                                                                                                                                                                                                                     | 2.3; 2.3.8; 2.3.14; 1.1.4            | At submission                 | Client; developer for screenshots                                |
| 10  | **App Privacy labels:** account and contact data, user content (Rubi's messages), identifiers, and the age check. No tracking. The AI provider is named in the privacy policy.                                                                                                                                                                                                                                                                                                | 5.1.1; 5.1.2(i)                      | At submission                 | Client, from [what to declare](../app-stores.md#what-to-declare) |
| 11  | **More native value:** push notifications for invitations and matches (with approval, and never required to use the app), haptics, and the share sheet that's already there.                                                                                                                                                                                                                                                                                                  | 4.2; 5.1.2(i)                        | Recommended                   | Client approves; developer                                       |
| 12  | **Rubi's provider** chosen and connected, with its name in the consent notice and privacy policy.                                                                                                                                                                                                                                                                                                                                                                             | 5.1.2(i); 4.7                        | Before Rubi is switched on    | Client (D13); developer                                          |
| 13  | **iOS build and testing:** Apple Developer Program membership; a Mac or a cloud build service; TestFlight; testing on real iPhones.                                                                                                                                                                                                                                                                                                                                           | 2.1(a)                               | Before submission             | Client (accounts); developer                                     |
| 14  | **Later, any purchase** through In-App Purchase, with restore, as in [the backlog](final-validation/app-store-compliance.md#monetization-backlog).                                                                                                                                                                                                                                                                                                                            | 3.1                                  | When monetization is approved | Client (D15); developer                                          |

Already done and kept as is:

- account deletion (5.1.1(v));
- consent before Rubi (5.1.2(i));
- blocking and reporting (1.2);
- predefined messages;
- no external links;
- no tracking;
- no permissions asked.

## 7. Features that should remain web-only

- **Nothing that Milestone 2 built needs to be web-only.** Every built feature can be in the App Store app once section 6 is done.
- **Explicit sexual content, if the client still wants it, can never be in the App Store app** (rows 22 and 23). It could only exist:
  - on a separate website (Architecture C);
  - or in an iOS app distributed in Brazil through an alternative marketplace that accepts it.

  Both depend on the lawyer confirming a lawful form, with highly reliable age checks at each access.

- **On any web product, under Apple's rules:**
  - the App Store app must not link to it, mention it, promote it, or carry its purchases;
  - selling it on the web is fine, but the app can't direct anyone there outside what 3.1.1(a) allows;
  - in Brazil, no web-purchase offer may be made to users under 18 under any circumstances.
- **Erotic AI should stay out of the website too, for now.** The mainstream AI providers forbid it, and Brazilian law treats it as pornography ([Step 6](step-6/platform-compliance.md#ai-providers)).
- **Not recommended anywhere, web included:**
  - random or anonymous rooms;
  - rating people;
  - intimate images between strangers.

  These are a legal and safety risk as well as a store one.

## 8. Technical implementation implications

- **One codebase stays possible.** The app, the website and the Android app share the React code.
  - Features that a store build must not contain should be excluded when that build is made (a build-time setting), not switched off in the database.
  - The database switches stay useful for rolling out by country and for emergencies. Rule 6 in section 6 governs how they're used on iOS.
- **Native code for iOS:**
  - a Capacitor plugin for Declared Age Range (Swift, iOS 26 or later);
  - push notifications through Apple's service and a Supabase function, if approved;
  - StoreKit when purchases come.

  All of this needs a Mac or a cloud build service.

- **The age-verification provider:**
  - Its flow runs in the app. If it opens a web page, that page uses the system's in-app browser, visibly, as 5.1.1(vii) asks of Safari View Controller.
  - The result is written only by a server function, as the design already requires.
  - Reviewer access comes from the provider's test mode, never from a made-up record.
- **The moderation tool** is a separate, staff-only web app with role-based access. It reads reports through functions, and doesn't use the dashboard. It's never part of the player's app.
- **The username filter:**
  - a word list per language;
  - normalising letters and numbers to catch spelling tricks (for example "4dm1n" for "admin");
  - checked in the database as well as the app;
  - plus a one-off check of existing names.
- **Couples mode (A+), if approved:**
  - a link between two players made only by an invitation link;
  - a separate catalogue of intimate questions, rated and translated;
  - answers private to each player, and revealed only when both say yes;
  - a way to unlink at any time, which deletes the answers.

  The LGPD treats answers about sex life as sensitive data, so they need the lawyer's view first.

- **An adult website (C), if ever:**
  - a separate deployment and domain;
  - preferably a separate database project, so the store apps' data and policies stay clean;
  - its own age checks at each access, its own moderation including images and detection of child abuse material, and its own payment provider;
  - nothing in the app's code that refers to it.
- **A Brazil marketplace build, if ever:** a separate distribution configuration, Notarization, no StoreKit, the marketplace's own rules, and reporting the commission to Apple.

## 9. Estimated development effort

**Rough estimates in developer days, for one developer familiar with the project.** They exclude:

- legal work and texts;
- choosing and contracting providers;
- the client's approvals;
- waiting for Apple's membership and review;
- costs of services.

Apple's review can take several rounds. The buffer covers fixing what a review finds, not the waiting.

| Work (Architecture A)                                                                                | Developer days |
| ---------------------------------------------------------------------------------------------------- | -------------: |
| 1. Privacy policy, terms, guidelines and contact in the app; a support page                          |            1–2 |
| 2. Username filter, three languages, with a check of existing names                                  |            1–2 |
| 3. Moderation tool (minimal: reports, Rubi's replies, suspensions, underage reports, an audit trail) |           6–10 |
| 4. Age-verification provider, with the reviewer's demo access                                        |           8–15 |
| 5. Declared Age Range plugin                                                                         |            3–5 |
| 6. Build-time exclusion and the switch rule                                                          |            1–2 |
| 7. iOS build pipeline, signing, TestFlight, testing on real iPhones                                  |            3–5 |
| 8. Listing, screenshots, questionnaire, privacy labels, review notes (with the client)               |            3–5 |
| 9. Push notifications (if approved)                                                                  |            5–8 |
| 10. Rubi's provider connected and tested                                                             |            2–4 |
| 11. Fixes after Apple's review                                                                       |            3–8 |
| **Total**                                                                                            |      **36–66** |

That's about 7 to 13 working weeks for one developer, or 2 to 3 months. Items 3 and 4 decide most of the range.

Other options, for comparison:

| Option                                                                    | Developer days | Notes                                                                                                                                                                                         |
| ------------------------------------------------------------------------- | -------------: | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A+: couples mode (linking, catalogue, private answers, reveal, unlinking) |          10–20 | Plus writing and translating the content, Apple's reaction first, and the lawyer's view.                                                                                                      |
| C: a separate adult website                                               | 60–120 or more | Only an order of magnitude. Content production, image moderation and child-safety tools, high-assurance age checks per access, payments. The legal work could be larger than the development. |
| A Brazil marketplace build                                                |          10–20 | Only once a marketplace has agreed to distribute it. Plus maintaining a second iOS distribution.                                                                                              |

## 10. Outstanding questions

### For Apple

Apple can be asked through App Review's contact options, or in one of its online consultations. Its announcement for Brazil offers "a 30-minute online appointment". An answer is guidance, not an approval. Only the review of the actual build decides.

1. **The 18+ area:** in a dating app, are themed private rooms for two matched, verified adults acceptable under 1.1.4? They have only predefined, non-explicit messages and games. Is "18+ area" an acceptable name, or would Apple prefer a different description of the same thing?
2. **4.3(b):** does a dating feature built around two-player games, an AI companion and consent-based themed rooms count as "meaningfully different"?
3. **2.5.19 and the switches:** is it acceptable to keep a feature that was reviewed, but is switched off in some countries until local requirements are met? Can new themes of the same kind be added to the catalogue between reviews if each is described in the next submission?
4. **2.1(a):** how should the reviewer get through the age verification? Is a demo account verified through the provider's test mode acceptable?
5. **The questionnaire:** do the following count?
   - Discovery as "Social Media";
   - usernames, or Rubi's conversations, as "User-Generated Content";
   - predefined messages as "Messaging and Chat".
6. **Rubi:** does 4.7 apply to a chatbot whose model runs on a provider's servers? Does Apple expect anything beyond consent, labelling, checks, reporting and an age gate?
7. **Couples mode (A+):** would intimate, non-graphic content be accepted in the same app as discovery, at 18+, if it's used only between partners linked by invitation and never between strangers?
8. **A separate adult website (C):** if the same company runs it under its own brand, and the app never mentions it, may a person use the same account on both? Would Apple then consider the app to be "used to facilitate" it?
9. **Brazil:** is Declared Age Range expected of an 18+ app in Brazil, in addition to the App Store's own confirmation that the user is an adult?
10. **Brazil, outside the App Store:** how does Notarization apply 1.1's general paragraph to an app with adult content?

### For the lawyer

These are in addition to [Step 6's seven questions](step-6/platform-compliance.md#questions-for-the-lawyer), which are still open.

1. Is a separate adult website lawful in Brazil for this company? On what conditions:
   - age checks at each access;
   - pornography rules;
   - consent of the people shown;
   - records;
   - Decree Art. 47's impact assessment?
2. Would a shared account between the store app and an adult website make the app part of a service barred to minors under Decree Art. 15 §1?
3. Are a couples mode's private answers (row 26) sensitive personal data about sex life (LGPD Art. 5, II)? What consent and retention do they need?
4. Is distributing an adult iOS app through an alternative marketplace in Brazil lawful, and on what conditions?
5. Must the age-verification provider be Brazilian, and where may its data be processed?
6. If subscriptions come, what does Brazilian consumer law require of them?

### For the client

1. Do you accept Architecture A for the App Store, with nothing explicit (D2, D14)?
2. Should we ask Apple about a couples mode (A+)?
3. Do you still want explicit content anywhere? If yes, it goes to the lawyer first, as a separate web product (C).
4. The decisions that section 6 depends on:
   - the age-verification provider (D5);
   - moderation (D16);
   - the AI provider (D13);
   - push notifications;
   - monetization (D15);
   - Apple Developer Program membership, and a Mac or a cloud build service.
5. **The six apps in your screenshots:** which of their features matter most to you? [Section 1](#the-clients-six-apps) compares each one with Multifulgame, and [section 4](#what-the-client-may-have-wanted-not-built) grades the ideas they suggest, such as paid extras (row 35), free chat (row 28) and random pairing (row 31).

## Appendix: the 18+ themes loading error

Found on 16 December 2026 while recording the client's video, and fixed the same day. The fix is in the app's code only. It isn't committed or deployed, and it isn't in the test.2 Android files.

- **What happened:** the 18+ area reads the player's themed experiences again each time their matches or conversations change. Two reads could overlap. When the older one finished last, the page threw an uncaught error: "Cannot read properties of null (reading 'userId')". The screen kept showing the newer answer, so players saw nothing wrong. But the error was real, and Chrome reported it in its console.
- **The fix:** an older answer that arrives after a newer one is now set aside. The loading logic moved into its own file, `src/hooks/experiencesStore.ts`, so it can be tested without a browser. What the screens show is unchanged.
- **The regression test:** `tests/experiencesStore.test.ts` has 7 tests. They answer the reads in every order: the older answer last, the same change loaded twice, an older "area closed" answer arriving late, and a late answer for the previous player. They also check that the existing behaviour still holds. **Without the fix, 4 of the 7 fail with the same error.**
- **Why it matters for Apple:** Guideline 2.1(a) says Apple "will reject incomplete app bundles and binaries that crash or exhibit obvious technical problems".

**Results, 16 December 2026:**

| Check                                                           | Result                                                                                                                                                                                             |
| --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| All automated tests (`npm test`)                                | 330 passed, 0 failed: the 323 from before and the 7 new ones                                                                                                                                       |
| Type check, lint and formatting (`npm run check`)               | Passed                                                                                                                                                                                             |
| Production build (`npm run build`)                              | Passed. Built on this computer only, not deployed                                                                                                                                                  |
| The TEST web app at http://localhost:4180, rebuilt with the fix | In Chrome, a made-up TEST account signed in and opened Matches and the 18+ area. All 52 requests went to the test project and succeeded, none went to the live project, and the page had no errors |

**Not covered:**

- The list of themes itself couldn't be opened in the browser. The TEST accounts' strong age checks had run out at 10:56 UTC that day, so the area asked for a new check. The automated tests cover the overlapping reads.
- No phone or iPhone was used.

## Sources

All read on 16 December 2026.

**Apple:**

- [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/) (last updated 16 October 2026)
- Developer news:
  - [updated guidelines, 16 October 2026](https://developer.apple.com/news/?id=92th7e5i)
  - [nonconsensual intimate imagery and bait-and-switch apps, 16 October 2026](https://developer.apple.com/news/?id=vvzx6cul)
  - [new content descriptors, 2 November 2026](https://developer.apple.com/news/?id=yxkh08us)
  - [social media questions, 9 July 2026](https://developer.apple.com/news/?id=tlur8uvi)
  - [changes to iOS in Brazil, 18 June 2026](https://developer.apple.com/news/?id=dhwadr2x)
  - [agreement and guidelines, 8 June 2026](https://developer.apple.com/news/?id=a233fmpw)
  - [age requirements in Brazil, Australia, Singapore, Utah and Louisiana, 24 February 2026](https://developer.apple.com/news/?id=f5zj08ey)
  - [random or anonymous chat, 6 February 2026](https://developer.apple.com/news/?id=d75yllv4)
  - [updated guidelines, 13 November 2025](https://developer.apple.com/news/?id=ey6d8onl)
  - [updated age ratings, 24 July 2025](https://developer.apple.com/news/?id=ks775ehf)
- [Age ratings values and definitions](https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions)
- [App distribution in Brazil](https://developer.apple.com/support/app-distribution-in-brazil/)
- [Operating an alternative app marketplace in Brazil](https://developer.apple.com/support/alternative-app-marketplace-br/)
- Apple Newsroom, [Apple announces changes to iOS in Brazil](https://www.apple.com/newsroom/2026/06/apple-announces-changes-to-ios-in-brazil/)
- Apple's public lookup service: `https://itunes.apple.com/lookup?id=<IDs>&country=us` and `&country=br`
- Apple's public search service, as in the client's screenshots: `https://itunes.apple.com/search?term=sex&country=br&entity=software`

**App Store product pages** (US storefront):

- [Feeld](https://apps.apple.com/us/app/feeld-open-curious-dating/id887914690)
- [Replika](https://apps.apple.com/us/app/replika-ai-friend/id1158555867)
- [Kindu](https://apps.apple.com/us/app/kindu-for-couples/id346524753)
- [iPassion](https://apps.apple.com/us/app/couples-sex-games-ipassion/id987211521)
- [Coral](https://apps.apple.com/us/app/coral-couples-relationship/id1448861466)
- [Dipsea](https://apps.apple.com/us/app/dipsea-audio-stories/id1434242889)
- [Character AI](https://apps.apple.com/us/app/character-ai-chat-talk-text/id1671705818)
- [Connect Foreplay](https://apps.apple.com/us/app/connect-foreplay-the-sex-game-for-couples/id687742381)
- [Spicer](https://apps.apple.com/us/app/spicer-sex-ideas-for-couples/id1335558932)

**App Store product pages, Brazil and US storefronts** (the client's six apps, then HUD and Instinct):

- Ações sexuais - câmera (Spicy Couples): [Brazil](https://apps.apple.com/br/app/id1670610081), [US](https://apps.apple.com/us/app/id1670610081)
- Massageador para Feminino App (Massage & Vibration): [Brazil](https://apps.apple.com/br/app/id1607369959), [US](https://apps.apple.com/us/app/id1607369959)
- Tabou Stories®: [Brazil](https://apps.apple.com/br/app/id1481438770), [US](https://apps.apple.com/us/app/id1481438770)
- EZMatch: [Brazil](https://apps.apple.com/br/app/id1471508186), [US](https://apps.apple.com/us/app/id1471508186)
- Jogo de sexo para adultos (Hot Sex Game for Couple): [Brazil](https://apps.apple.com/br/app/id1437713723), [US](https://apps.apple.com/us/app/id1437713723)
- Kiss Kiss: [Brazil](https://apps.apple.com/br/app/id959502665), [US](https://apps.apple.com/us/app/id959502665)
- HUD™: [Brazil](https://apps.apple.com/br/app/id1042814349), [US](https://apps.apple.com/us/app/id1042814349)
- Instinct: [Brazil](https://apps.apple.com/br/app/id1595390736), [US](https://apps.apple.com/us/app/id1595390736)

**Press, not verified with Apple** (February 2025):

- [TechCrunch on Hot Tub](https://techcrunch.com/2025/02/03/hot-tub-the-first-native-iphone-porn-app-arrives-in-eu/)
- [MacRumors on Apple's statement](https://www.macrumors.com/2025/02/03/apple-doesnt-approve-eu-porn-app/)
- [Engadget](https://www.engadget.com/apps/apple-is-deeply-concerned-about-altstores-porn-app-005013457.html)

**Brazilian law, Google Play and the AI providers:** see [Step 6's sources](step-6/platform-compliance.md#sources), checked on 15 December 2026.
