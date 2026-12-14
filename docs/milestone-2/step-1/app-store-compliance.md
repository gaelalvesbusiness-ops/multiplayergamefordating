# App store compliance

Milestone 2, Step 1. Official pages read on **13 December 2026**.

What Apple's App Store and Google Play allow for each planned feature, and what applies on the open web instead. Every finding below comes from the official pages listed under [Sources](#sources), read on that date. Quotes are short and verbatim. Check the live wording again before any submission, because both stores change their rules several times a year:

- Apple's guidelines were last updated on 16 October 2026.
- Google's policy page took effect on 9 December 2026.

**This is a policy review, not legal advice.** Where a rule is unclear, this document says so instead of assuming approval. The "Web" column summarises the law and providers' terms. Those still need a Brazilian lawyer's review (D18).

## How features are classified

| Class                | Meaning                                                                                         |
| -------------------- | ----------------------------------------------------------------------------------------------- |
| ✅ **Acceptable**    | Allowed in the native apps as designed, with the usual requirements                             |
| ⚠️ **Restricted**    | Allowed only with additional safeguards, a higher age rating or a narrower design               |
| ⛔ **Not permitted** | Not allowed in the intended native-app implementation                                           |
| ⚖️ **Needs review**  | The policy or law is unclear, or depends on facts not yet decided; needs policy or legal review |

## The rules that matter most

### Apple: [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/) (last updated 16 Oct 2026)

| Section              | What it says                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1.1.4**            | Not allowed: "Overtly sexual or pornographic material, defined as 'explicit descriptions or displays of sexual organs or activities intended to stimulate erotic rather than aesthetic or emotional feelings.'" It adds: "This includes 'hookup' apps and other apps that may include pornography or be used to facilitate prostitution…" "Descriptions" covers text, so AI text and scenarios are included.                                                          |
| **1.2**              | Social, user-generated content and AI content apps need "A method for filtering objectionable material", "A mechanism to report offensive content and timely responses to concerns", "The ability to block abusive users" and "Published contact information". Apps "used primarily for pornographic content, Chatroulette-style experiences, random or anonymous chat, objectification of real people (such as 'hot-or-not' voting)…" don't belong on the App Store. |
| **1.2.1(a)**         | Creator apps must "use an age restriction mechanism based on verified or declared age to limit access by underage users."                                                                                                                                                                                                                                                                                                                                             |
| **2.3.1(a), 2.5.19** | "Don't include any hidden, dormant, or undocumented features in your app" (moved to 2.5.19 in October 2026). New features "must be described with specificity in the Notes for Review". Misleading marketing is barred "whether within or outside of the App Store".                                                                                                                                                                                                  |
| **2.3.6, 2.3.8**     | Answer the age rating questions honestly. Store icons and screenshots must "adhere to a 4+ age rating even if your app is rated higher."                                                                                                                                                                                                                                                                                                                              |
| **4.2**              | Apps need "features, content, and UI that elevate it beyond a repackaged website."                                                                                                                                                                                                                                                                                                                                                                                    |
| **4.3(b)**           | Dating is among the categories that are "well established on the App Store and we will not accept new submissions unless they offer a meaningfully different or improved experience."                                                                                                                                                                                                                                                                                 |
| **4.7**              | Apps may offer software outside the binary, including "chatbots", with filtering, reporting, blocking (4.7.1) and an "age restriction mechanism based on verified or declared age" (4.7.5).                                                                                                                                                                                                                                                                           |
| **3.1.1, 3.1.3**     | Unlocking features or premium content "must use in-app purchase". "Boosts" (3.1.3(g)) and "One-to-few and one-to-many real-time services" (3.1.3(d)) must use in-app purchase. Regional exceptions are under [Premium content](#12-premium-content-and-purchases).                                                                                                                                                                                                    |
| **5.1.1, 5.1.2(i)**  | A privacy policy in the app and the listing. Account deletion inside the app ([details](https://developer.apple.com/support/offering-account-deletion-in-your-app/)). "You must clearly disclose where personal data will be shared with third parties, including with third-party AI, and obtain explicit permission before doing so."                                                                                                                               |

**[Age ratings](https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions):**

- **Non-explicit sexual content** ("including brief or partial nudity. May include… erotic or sensual dialog") is allowed. Frequent use rates the app 18+.
- **"Graphic Sexual Content and Nudity"** makes an app **Unrated**, and "An Unrated app can't be published on the App Store. It may be published on alternative app marketplaces or websites."
- **Dating and Relationships:** a [new descriptor](https://developer.apple.com/news/?id=yxkh08us), live from November 2026 and required for all apps by 12 January 2027. It covers dating between real people and "a virtual companion that engages a user in sexual or romantic content". Such apps get "a minimum age rating of 18+" (A18 in Brazil).

**[Age assurance](https://developer.apple.com/news/?id=f5zj08ey):** since 24 February 2026, Apple blocks users in Brazil, Australia and Singapore from downloading 18+ apps "unless they have been confirmed to be adults through reasonable methods", and notes "developers may have separate obligations to independently confirm that their users are adults."

### Google Play: [Developer Program Policy](https://support.google.com/googleplay/android-developer/answer/18977446) (effective 9 Dec 2026)

| Policy                                                                                                                                                                              | What it says                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Sexual Content and Profanity](https://support.google.com/googleplay/android-developer/answer/9878810)                                                                              | "We don't allow apps that contain or promote sexual content or profanity, including pornography, or any content or services intended to be sexually gratifying." Examples include illustrations of "sexually suggestive poses or the sexual depiction of body parts", subjects "minimally clothed, and/or where the clothing would not be acceptable in an appropriate public context", and compensated or "sugar" dating. There's no exception for dating apps. |
| [User Generated Content](https://support.google.com/googleplay/android-developer/answer/9876937)                                                                                    | Terms accepted before creating content, moderation, and "an in-app system for reporting and blocking objectionable UGC and users". "Apps whose primary purpose is featuring objectionable UGC will be removed." Incidental sexual content must be "hidden by default behind filters that require at least two user actions in order to completely disable."                                                                                                      |
| [AI-Generated Content](https://support.google.com/googleplay/android-developer/answer/13985936)                                                                                     | AI apps must prevent "the generation of Restricted Content" (which includes sexual content), and have "in-app user reporting or flagging features… without needing to exit the app". Covers "conversational generative AI chatbots". [Google's explainer](https://support.google.com/googleplay/android-developer/answer/14094294) lists "Generative AI applications primarily intended to be sexually gratifying" as a violation.                               |
| [Age-Restricted Content and Functionality](https://support.google.com/googleplay/android-developer/answer/16302250)                                                                 | "Apps whose core functionality is to facilitate matchmaking or dating" must use Play Console's tools to block minors ([Restrict Minor Access](https://support.google.com/googleplay/android-developer/answer/9867159)). [Incidental dating](https://support.google.com/googleplay/android-developer/answer/16838200) needs effective age-gating: "Simple age gates that can be easily circumvented may not be considered reasonable."                            |
| [Child Safety Standards](https://support.google.com/googleplay/android-developer/answer/14747720)                                                                                   | Social and dating apps must publish standards against child sexual abuse and exploitation, provide in-app feedback, act on abuse material, comply with child-safety laws and name a contact.                                                                                                                                                                                                                                                                     |
| [Deceptive Behavior](https://support.google.com/googleplay/android-developer/answer/9888077)                                                                                        | "don't include any hidden, dormant, or undocumented features", nor "modify or obfuscate behavior during review".                                                                                                                                                                                                                                                                                                                                                 |
| [Policy Coverage](https://support.google.com/googleplay/android-developer/answer/10146128)                                                                                          | "Our policies apply to any content your app displays or links to".                                                                                                                                                                                                                                                                                                                                                                                               |
| [Account deletion](https://support.google.com/googleplay/android-developer/answer/13327111), [Data safety](https://support.google.com/googleplay/android-developer/answer/10787469) | An in-app path **and** a web link for deletion requests. A complete Data safety form and a privacy policy.                                                                                                                                                                                                                                                                                                                                                       |

**Brazil** ([Google's page](https://support.google.com/googleplay/android-developer/answer/6223646)):

- "Google Play is blocking or filtering 18+ rated apps and games for users in Brazil that are determined to be minors", and "You are responsible for determining how the Digital ECA applies to your app".
- The [Play Age Signals API](https://developer.android.com/distribute/age-appropriate-experiences/regional-protections) returns age information in Brazil on a mandatory basis from January 2027.

## Feature by feature

### 1. Adult-oriented branding and app identity

- **Apple ⚠️:** an honest 18+ rating is fine, but the icon and screenshots must still suit 4+ (2.3.8), and marketing anywhere must not mislead (2.3.1(a)).
- **Google ⚠️:** the listing is covered by the sexual content policy. An 18+ target audience is rejected if the artwork appeals to children.
- **Web ✅:** free to brand.
- **Safeguards:** non-suggestive store artwork, an accurate description of what the app does, the 18+ rating answered honestly. Keep any explicit brand separate (D20).

### 2. Sensual avatars

- **Apple ⚠️:** "sensual or suggestive imagery, censored or implied nudity" is allowed at a higher rating. Explicit nudity makes the app Unrated, which isn't allowed.
- **Google ⚠️ (the tighter rule):** no "sexually suggestive poses", no subjects "minimally clothed", no clothing that "would not be acceptable in an appropriate public context", and this applies to drawings.
- **Web ✅:** allowed. Explicit nudity would make the website adult content, with age-verification duties.
- **Safeguards:** art direction written to Google's wording: attractive, confident and stylish, fully clothed to a public standard, no suggestive poses (D21).

### 3. Player discovery and matching

- **Apple ⚠️:** allowed, with 1.2's filter, report, block and contact requirements and an 18+ rating. Avoid anything like rating people ("hot-or-not") or random or anonymous chat. 4.3(b) means Apple accepts a new dating app only if it's **meaningfully different**: the game-first concept is the argument, and the review notes should make it.
- **Google ⚠️:** allowed. Core dating means **Restrict Minor Access**, the Child Safety Standards, and the UGC rules.
- **Web ⚠️:** allowed. Who someone wants to meet is sensitive data under LGPD.

### 4. Dating or hookup-related functionality

- **Apple:** dating ⚠️ (as above). **"Hookup" ⛔**: named in 1.1.4.
- **Google:** dating ⚠️. Sexually gratifying services and compensated or "sugar" dating are ⛔. "Hookup" isn't named, but positioning that way risks "services intended to be sexually gratifying".
- **Web ⚖️:** dating is legal for adults. Anything that could facilitate paid sex or prostitution is a criminal-law question in Brazil and must be ruled out.
- **Safeguards:** position and describe the product as games and connection between adults. Never use "hookup" language in the app, the listings or marketing.

### 5. Predefined conversations

- **Apple ✅:** written by the developer and rated by content. Flirty but non-explicit text is fine at 18+.
- **Google ✅⚠️:** fine as long as nothing is "intended to be sexually gratifying". Suggestive presets sit near that line.
- **Web ✅:** fine.
- **Safeguards:** the same content guideline as scenarios. `content_rating` on each preset. Review suggestive ones against Google's wording.

### 6. AI companions (standard)

- **Apple ⚠️:**
  - 1.2 applies to AI apps: filter, report, block.
  - 5.1.2(i) needs explicit permission before personal data goes to a third-party AI.
  - A companion engaging in romantic content triggers the Dating and Relationships descriptor (18+).
  - Unclear point: whether 4.7's chatbot rules apply to a server-side companion. Apple doesn't define "chatbots". Meeting 4.7.1 and 4.7.5 anyway costs little.
- **Google ⚠️:** must prevent sexual content, and needs in-app reporting on AI replies.
- **Web ⚠️:** laws on AI companions and the AI provider's own terms apply (see [AI companions](#ai-companions)).
- **Safeguards:** an "AI" notice, consent to sharing with the AI provider, moderation in and out, a report button on every reply, no sexual content, the self-harm protocol.

### 7. Sexually explicit AI interactions

- **Apple ⛔:** 1.1.4 ("explicit descriptions"); such content would make the app Unrated.
- **Google ⛔:** "Generative AI applications primarily intended to be sexually gratifying".
- **Web ⚖️:** depends on the AI provider's terms, which mostly forbid it, on age verification under ECA Digital, on payment providers, and on the laws of each launch country.
- **Recommendation:** not in any native app. Web only if the client decides to proceed after legal review (D14).

### 8. Adult private rooms

- **Apple:** non-explicit private rooms between matched adults ⚠️, under 1.2's safeguards. Rooms meant for explicit interaction ⛔.
- **Google:** non-explicit ⚠️. Rooms meant for sexual content ⛔ (sexual content policy; "primary purpose" UGC rule).
- **Web ⚖️:** as for explicit content.
- **Safeguards:** in the store apps, rooms are "private rooms" for games and conversation, with themes that are romantic at most.

### 9. Explicit user-generated content

- **Apple ⛔:** 1.1.4. 1.2's exception (hidden by default, turned on via the website) is narrow and meant for incidental content on web-based services; not something to build a dating app on.
- **Google ⛔:** "Promoting sexually explicit user-generated content" is a listed violation.
- **Web ⚖️, and not recommended:** explicit uploads bring card-network rules, consent checks for anyone shown, and the risk of child sexual abuse material.
- **Recommendation:** no image or video uploads in this milestone. Text chat is moderated, and explicit text is against the terms of the store apps.

### 10. Themed adult scenarios

- **Apple:** non-explicit, "erotic or sensual dialog" scenarios ⚠️ at 18+. Explicit ⛔.
- **Google:** romantic or playful scenarios ⚠️. Anything "intended to be sexually gratifying" ⛔. ⚖️ The line between suggestive and gratifying isn't defined, so write to the cautious side.
- **Web ⚖️:** explicit scenarios are adult content.
- **Safeguards:** two content ratings. `suggestive` may appear in the store apps after review against both stores' wording; `explicit` only ever on the adult website.

### 11. External browser experiences

- **Apple ⛔ for linking or funnelling** from the app to an adult website. There's no rule that names it. But Apple bars hidden features (2.5.19) and misleading marketing anywhere (2.3.1(a)), and an in-app route to 1.1.4 content would very likely be treated as the app providing it (inference, not Apple's text). Apple's age-rating page itself says explicit apps "may be published on alternative app marketplaces or websites", **as separate products**.
- **Google ⛔ for linking:** "Our policies apply to any content your app displays or links to". Showing your own website in a web view is allowed; a web view of others' sites without permission isn't.
- **Web ⚖️:** a separate website is governed by law and providers, not the stores.
- **Recommendation:** the store apps never link to, mention or promote the adult website, and the app's behaviour doesn't change after review. **Moving a feature to a browser doesn't make it compliant:** the website has its own legal duties, set out in [distribution](distribution-strategy.md).

### 12. Premium content and purchases

| Where                  | Apple                                                                                                                                                                                                                                                                                                                                                                                                                            | Google                                                                                                                                                                                                                                                                                                                              |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Default                | In-app purchase for premium features, subscriptions (at least seven days), boosts and one-to-few live services                                                                                                                                                                                                                                                                                                                   | [Google Play Billing](https://support.google.com/googleplay/android-developer/answer/9858738) for digital goods                                                                                                                                                                                                                     |
| **Brazil**             | [Since iOS 26.5](https://developer.apple.com/support/payment-options-on-the-app-store-in-brazil/), after an agreement with CADE: alternative in-app payment or out-of-app offers are allowed, **but Apple's in-app purchase must be offered on every screen that sells**. Commission 21% (10% for small businesses), plus 5% if Apple processes payment; 15% (10%) on out-of-app offers. No out-of-app offers to users under 18. | Brazil is in the [user choice billing pilot](https://support.google.com/googleplay/android-developer/answer/13821247): an alternative system alongside Play Billing, with Google's fee reduced by 4 points. ⚖️ Brazil isn't in Google's newer "billing choice program", so check whether the pilot still runs before relying on it. |
| United States          | External links and buttons are allowed (3.1.1(a)). ⚖️ Whether a US app may sell **only** on the web is unclear, and the court case continues (Supreme Court argument set for 11 Jan 2027).                                                                                                                                                                                                                                       | [Since late 2025](https://support.google.com/googleplay/android-developer/answer/15582165), Play Billing isn't required for US users; external links and alternative billing programmes exist. Fees for external links are deferred to 1 Feb 2027.                                                                                  |
| EU, Japan, Netherlands | EU: in-app purchase, alternative processing or out-of-app offers, with fees. Japan: like Brazil. Netherlands: a link-only option for **dating apps**.                                                                                                                                                                                                                                                                            | EU and UK: billing choice programme.                                                                                                                                                                                                                                                                                                |

- **Web ⚖️:** a web payment provider that accepts the business. Adult content narrows the choice a lot ([below](#hosting-backend-and-payments-for-adult-content)).
- **Recommendation:** store billing in the apps everywhere by default. Regional alternatives are an optimisation for later (D15).

## The required comparison

| Feature               | Apple App Store                                                    | Google Play                                                | Web                                                                          |
| --------------------- | ------------------------------------------------------------------ | ---------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Player discovery      | ⚠️ 1.2 safeguards, 18+, and 4.3(b) "meaningfully different"        | ⚠️ UGC safeguards, Child Safety Standards                  | ⚠️ LGPD sensitive data, age assurance                                        |
| Matching              | ⚠️ Dating and Relationships (18+); no "hot-or-not", no random chat | ⚠️ Core dating: Restrict Minor Access required             | ⚠️ As above                                                                  |
| Standard AI companion | ⚠️ 1.2, 5.1.2(i) consent, 18+ if romantic; ⚖️ 4.7 scope            | ⚠️ Prevent sexual content; in-app reporting                | ⚠️ Companion-chatbot laws; provider terms                                    |
| Sexually explicit AI  | ⛔ 1.1.4; would be Unrated                                         | ⛔ "primarily intended to be sexually gratifying"          | ⚖️ Provider terms (most forbid), ECA Digital age checks, payments, local law |
| Adult rooms           | ⚠️ if non-explicit; ⛔ if for explicit content                     | ⚠️ if non-explicit; ⛔ if for sexual content               | ⚖️ Adult content duties                                                      |
| Explicit scenarios    | ⛔ 1.1.4                                                           | ⛔ Sexual content policy                                   | ⚖️ Adult content duties                                                      |
| Sensual avatars       | ⚠️ Suggestive allowed at a higher rating; nudity ⛔; store art 4+  | ⚠️ Fully clothed to a public standard, no suggestive poses | ✅ (nudity would make it adult content)                                      |
| Premium purchases     | ⚠️ In-app purchase; Brazil and US alternatives with conditions     | ⚠️ Play Billing; Brazil pilot and US programmes            | ⚖️ Provider must accept the business; adult content limits choice            |

## AI companions

Both stores hold the app responsible for what its AI produces. The AI provider's own terms apply on top, in the native apps and on the web alike.

### Provider terms

Read on 13 December 2026.

| Provider                                                                      | Companion chat                                                                                    | Sexually explicit content for adults                                                                                                                                                                                                              | Page date   |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| [Anthropic](https://www.anthropic.com/legal/aup)                              | Allowed, with a duty to "disclose to users that they are interacting with AI rather than a human" | **Prohibited**: "Engage in erotic chats"                                                                                                                                                                                                          | 8 Dec 2026  |
| [Google (Gemini)](https://policies.google.com/terms/generative-ai/use-policy) | Not addressed                                                                                     | **Prohibited**: "content created for the purpose of pornography or sexual gratification". [API terms](https://aistudio.google.com/docs/terms): users must be 18+                                                                                  | 17 Dec 2024 |
| [OpenAI](https://openai.com/policies/usage-policies/)                         | Not prohibited                                                                                    | **Not offered**: the [Model Spec](https://model-spec.openai.com/) says the model "should not generate erotica" outside artistic and similar contexts, and that OpenAI is "exploring" it. ChatGPT's announced "adult mode" was delayed (news only) | 20 Nov 2026 |
| [Mistral](https://legal.mistral.ai/terms/usage-policy)                        | Not addressed                                                                                     | Silent on consensual adult content; its policy "does not apply to" its open-source models                                                                                                                                                         | 11 Jun 2026 |
| [Meta Llama](https://www.llama.com/llama4/use-policy/) (self-hosted)          | Requires disclosure of known dangers                                                              | Silent on consensual adult content; prohibits "failure to employ legally required age-gating"                                                                                                                                                     | No date     |
| xAI (Grok)                                                                    | Unknown                                                                                           | **Unverified**: the official page couldn't be read                                                                                                                                                                                                | –           |

**No mainstream API provider was found that clearly permits sexually explicit content for verified adults.**

- **Standard companion:** any of the mainstream providers fits, under their safety rules.
- **Explicit AI:** would mean self-hosting an open-weight model whose licence doesn't forbid it, or a specialised provider whose terms say so in writing. Either way, it needs legal review, and the business carries all the moderation itself.

### Laws aimed at AI companions

| Law                                                                                                    | In force                                | Main duties                                                                                                                                                                                                              |
| ------------------------------------------------------------------------------------------------------ | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| California SB 243                                                                                      | 1 Jan 2026                              | Say clearly it's an AI; a published self-harm protocol with crisis referral; for known minors, break reminders every three hours and no sexually explicit material; annual reports from 1 Jul 2027; $1,000 per violation |
| [New York GBL Art. 47](https://www.nysenate.gov/legislation/laws/GBS/A47)                              | 5 Nov 2025                              | Self-harm detection and referral; a not-human notice at the start and every three hours                                                                                                                                  |
| New York Art. 48; California SB 1119                                                                   | 2027 (secondary sources)                | Age assurance beyond self-declaration, and no sexual content for minors                                                                                                                                                  |
| [EU AI Act, Art. 50](https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai)        | Aug 2026                                | Tell people they are dealing with an AI. From 2 Dec 2026, an EU ban on AI systems that generate non-consensual sexually explicit content                                                                                 |
| [Brazil PL 2338/2023](https://www.camara.leg.br/proposicoesWeb/fichadetramitacao?idProposicao=2487262) | **Not law**: in committee (13 Nov 2026) | Watch for changes                                                                                                                                                                                                        |

The design in [the technical architecture](technical-architecture.md#c-ai-companion) meets the common core of all of these: an AI notice, break reminders, a self-harm protocol, no sexual content outside the adult area, and safety logs.

## Hosting, backend and payments for adult content

Relevant only if the adult web experience goes ahead (D2). Read on 13 December 2026.

**Hosting and backend**

| Provider                                                        | Consensual adult content                                                                                 |
| --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| [Supabase](https://supabase.com/aup)                            | Silent. Prohibits child sexual abuse material and non-consensual sexual imagery                          |
| [Vercel](https://vercel.com/legal/acceptable-use-policy)        | ⚖️ Ambiguous: bars content that is "offensive, obscene, graphic or violent". Avoid for explicit material |
| [Netlify](https://www.netlify.com/legal/acceptable-use-policy/) | Silent (lawful use)                                                                                      |
| [Cloudflare](https://www.cloudflare.com/terms/)                 | Silent, but may remove hosted content that is "illegal, harmful, or in violation of" its terms           |

"Silent" isn't permission. Confirm in writing with the provider before hosting explicit material.

**Payments**

| Provider                                                                                 | Adult content                                                                                                                                                                          | Brazil                                                      |
| ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| [Stripe](https://stripe.com/legal/restricted-businesses)                                 | **Prohibited**, including "Any artificial-intelligence generated content" of that kind and "adult live-chat features". Dating is restricted (extra checks), not banned                 | Pix available, for the store-safe product only              |
| Mercado Pago                                                                             | **Prohibited**: "pornografia" (search result; the page couldn't be read)                                                                                                               | Pix, for the store-safe product only                        |
| PayPal                                                                                   | ⚖️ Conflicting statements; couldn't be read                                                                                                                                            | –                                                           |
| PagBank, Pagar.me                                                                        | ⚖️ Unclear                                                                                                                                                                             | Pix                                                         |
| [Epoch](https://epoch.com/business_services)                                             | Adult specialist                                                                                                                                                                       | Pix and reais, but the merchant must be in the **US or EU** |
| [CCBill](https://ccbill.com/doc/accepted-payment-methods), Verotel                       | Adult specialists, with age and consent records for anyone depicted                                                                                                                    | No reais or Pix listed                                      |
| [Visa](https://corporate.visa.com/en/about-visa/visa-network-integrity.html), Mastercard | Adult merchants: enhanced registration, records that everyone depicted is of age and consented, fast complaint handling. Visa: "These rules also apply to computer-generated content." | –                                                           |

**What this means:** an adult web experience would need specialised payment providers, possibly a company outside Brazil, and card-network compliance work. That's a substantial business and legal undertaking, separate from building the software.

### Brazil's own law on age checks

[Lei 15.211/2025 (ECA Digital)](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/L15211.htm), in force since 17 March 2026.

- **Art. 9:** any service that is "impróprio, inadequado ou proibido para menores de 18" must use "mecanismos confiáveis de verificação de idade a cada acesso do usuário", "vedada a autodeclaração". Pornographic material is named as such (§2).
- **Art. 14, parágrafo único:** apps need their own mechanisms "independentemente" of what the stores do.

So this applies to the adult website (if any) and may apply to the 18+ store-safe app itself; the lawyer decides. Fines reach R$50 million per infraction. See [the age verification strategy](age-verification-strategy.md#what-brazil-now-requires).

## Requirements for any submission

| Requirement                                                     | Apple                                               | Google                                                    | State today                           |
| --------------------------------------------------------------- | --------------------------------------------------- | --------------------------------------------------------- | ------------------------------------- |
| Privacy policy, in the app and the listing                      | 5.1.1(i)                                            | Data safety                                               | Missing                               |
| Account deletion in the app                                     | 5.1.1(v)                                            | Required                                                  | **Exists**                            |
| Web page for deletion requests                                  | Link if the web is needed                           | Required                                                  | Missing                               |
| Report, block, filter, contact                                  | 1.2                                                 | UGC, AI-Generated Content                                 | Missing                               |
| Child safety standards published, with a contact                | (1.2, 5)                                            | Child Safety Standards                                    | Missing                               |
| 18+ rating answered honestly, Dating and Relationships declared | 2.3.6, by 12 Jan 2027                               | IARC questionnaire, ClassInd A18                          | Not yet submitted                     |
| Minors blocked                                                  | Apple's own block in Brazil; Declared Age Range API | Restrict Minor Access; Age Signals API (Brazil, Jan 2027) | Self-declared age only                |
| Consent before sharing data with an AI provider                 | 5.1.2(i)                                            | User Data policy                                          | Not applicable yet                    |
| No hidden features; review notes describe every feature         | 2.5.19, 2.3.1(a)                                    | Deceptive Behavior                                        | Design rule                           |
| More than a website                                             | 4.2                                                 | Minimum functionality                                     | ⚖️ Push notifications planned to help |

## Unclear points

1. **Apple 4.7:** whether "chatbots" includes a server-side AI companion. Meet its requirements anyway.
2. **Apple, a separate adult website:** no guideline addresses it directly. Marketing outside the app is allowed, but misleading promotion isn't. Keep the brands and accounts separate, and get the lawyer's view.
3. **Google, "sexually gratifying" versus "suggestive":** not defined. Applies to scenarios, presets and avatars. Write cautiously and keep a record of the reasoning.
4. **Google, "hookup":** not named. Avoid the positioning altogether.
5. **Google, Brazil billing:** listed in the user choice billing pilot, but not in the newer programme.
6. **Apple, United States:** whether an app may sell only through the web.
7. **Apple 4.3(b):** whether reviewers will see a game-first dating app as "meaningfully different". The answer depends on the review, not the rules.
8. **Age laws in some US states change** with court rulings. Utah's dates conflict between Apple's post and news reports.

## Sources

All read on 13 December 2026.

**Apple:**

- [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/) and [the 16 Oct 2026 changes](https://developer.apple.com/news/?id=92th7e5i)
- [Age ratings](https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions)
- [New age rating descriptors (Nov 2026)](https://developer.apple.com/news/?id=yxkh08us)
- [Age requirements in Brazil, Australia, Singapore, Utah and Louisiana](https://developer.apple.com/news/?id=f5zj08ey)
- [Age assurance](https://developer.apple.com/support/age-assurance/)
- [Declared Age Range](https://developer.apple.com/documentation/declaredagerange/)
- [Account deletion](https://developer.apple.com/support/offering-account-deletion-in-your-app/)
- [Payment options in Brazil](https://developer.apple.com/support/payment-options-on-the-app-store-in-brazil/)
- [Changes to iOS in Brazil](https://developer.apple.com/support/app-distribution-in-brazil/)
- [EU offers](https://developer.apple.com/support/communication-and-promotion-of-offers-on-the-app-store-in-the-eu/)
- [Apps in the EU](https://developer.apple.com/support/apps-in-the-eu/)
- [Japan](https://developer.apple.com/support/payment-options-on-the-app-store-in-japan/)
- [StoreKit External Purchase entitlement (Netherlands)](https://developer.apple.com/support/storekit-external-entitlement/)
- [Texas SB 2420 updates](https://developer.apple.com/news/?id=sg176nne)

**Google:**

- [Developer Program Policy](https://support.google.com/googleplay/android-developer/answer/18977446)
- [Sexual Content](https://support.google.com/googleplay/android-developer/answer/9878810)
- [UGC](https://support.google.com/googleplay/android-developer/answer/9876937)
- [AI-Generated Content](https://support.google.com/googleplay/android-developer/answer/13985936) and [its explainer](https://support.google.com/googleplay/android-developer/answer/14094294)
- [Age-Restricted Content](https://support.google.com/googleplay/android-developer/answer/16302250)
- [Incidental dating](https://support.google.com/googleplay/android-developer/answer/16838200)
- [Restrict Minor Access](https://support.google.com/googleplay/android-developer/answer/9867159)
- [Child Safety Standards](https://support.google.com/googleplay/android-developer/answer/14747720)
- [Families](https://support.google.com/googleplay/android-developer/answer/9893335)
- [Content ratings](https://support.google.com/googleplay/android-developer/answer/9898843) and [how they're used](https://support.google.com/googleplay/android-developer/answer/9859655)
- [Brazil](https://support.google.com/googleplay/android-developer/answer/6223646)
- [Payments](https://support.google.com/googleplay/android-developer/answer/9858738)
- [US programmes](https://support.google.com/googleplay/android-developer/answer/15582165)
- [User choice billing](https://support.google.com/googleplay/android-developer/answer/13821247)
- [Billing choice programme](https://support.google.com/googleplay/android-developer/answer/17161464)
- [Account deletion](https://support.google.com/googleplay/android-developer/answer/13327111)
- [Data safety](https://support.google.com/googleplay/android-developer/answer/10787469)
- [Deceptive Behavior](https://support.google.com/googleplay/android-developer/answer/9888077)
- [Spam and minimum functionality](https://support.google.com/googleplay/android-developer/answer/9899034)
- [Policy Coverage](https://support.google.com/googleplay/android-developer/answer/10146128)
- [Age Signals: regional protections](https://developer.android.com/distribute/age-appropriate-experiences/regional-protections) and [responses](https://developer.android.com/google/play/age-signals/understand-age-signals-responses)
- [Developer verification](https://developer.android.com/developer-verification) and [its FAQ](https://developer.android.com/developer-verification/guides/faq)
