# App store compliance

Milestone 2, final validation. Written on 15 December 2026, for the client, and for the lawyer and whoever prepares the store submissions.

This page sorts every feature of Milestone 2 by whether it can go into the App Store and Google Play apps. It then sets out how the app could make money within the stores' rules.

**It isn't legal advice, and it isn't a store's decision.**

- Only a lawyer can say what Brazilian law requires.
- Only Apple and Google can accept an app.
- Nothing has been submitted to either store, so nothing has been accepted.

It builds on [Step 6's platform compliance](../step-6/platform-compliance.md), which quotes the rules and the law in full, and on [Step 1's store review](../step-1/app-store-compliance.md). The rules were checked again on 15 December 2026: Apple's App Review Guidelines are still those of 16 October 2026. [Sources](#sources) are at the end.

## How to read the table

| Class                                        | Meaning                                                                                                                                                       |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Implemented and permitted**                | Built, and within both stores' rules as far as can be told before review.                                                                                     |
| **Implemented, needs approval to switch on** | Built, behind a switch that is off. Switching it on needs something outside the code: a provider, a lawyer's answer, the client's approval, a store's review. |
| **Permitted, not built**                     | The stores allow it with conditions, but it wasn't asked for, or needs your approval first.                                                                   |
| **Not distributable**                        | Can't be in the store apps under the intended distribution: not built, and shouldn't be.                                                                      |

## Features

| Feature                                                                                     | Class                                    | What it needs, or why                                                                                                                                                                                                                                                                                                                                                            |
| ------------------------------------------------------------------------------------------- | ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Accounts: register, log in, reset a password, log out                                       | Implemented and permitted                | Email working (SMTP), the redirect URLs, a privacy policy.                                                                                                                                                                                                                                                                                                                       |
| Deleting an account inside the app                                                          | Implemented and permitted                | **Required** by both stores. Google also wants a web page where people can ask for it. Step 7 made it reliable while the account is in use elsewhere.                                                                                                                                                                                                                            |
| Profile: username, avatar, language, country, availability                                  | Implemented and permitted                | The data declarations below.                                                                                                                                                                                                                                                                                                                                                     |
| Portuguese, English and Spanish                                                             | Implemented and permitted                | Store listings in each language the app is offered in.                                                                                                                                                                                                                                                                                                                           |
| Friends, invitation links, the card game in private rooms                                   | Implemented and permitted                | As in Milestone 1. Cards can always be skipped; none is explicit.                                                                                                                                                                                                                                                                                                                |
| Tic-tac-toe, and a match's game history                                                     | Implemented, needs approval to switch on | Off with its own switch. Nothing in it needs a store's approval beyond the app's own review.                                                                                                                                                                                                                                                                                     |
| Discovery: browsing adults, liking, matching, passing                                       | Implemented, needs approval to switch on | A real age-verification provider ([D5](../step-1/decisions-required.md#d5-age-assurance-method-and-provider)); an 18+ rating on both stores; Apple's age-range check where required (Brazil); the lawyer's view on Decree 12.880 Art. 15 §1 X; moderators. Dating apps are allowed. Apple 4.3(b) warns that the category is saturated, so the games are what sets the app apart. |
| Messages and gestures between matches                                                       | Implemented, needs approval to switch on | Predefined only, so there's no typed text to moderate. Blocking and reporting are in place, as both stores require of apps where people interact.                                                                                                                                                                                                                                |
| Blocking, reporting, suspensions, the underage-report pause                                 | Implemented and permitted                | Required for apps where people interact. Who moderates, and how fast, is undecided ([D16](../step-1/decisions-required.md#d16-moderation)).                                                                                                                                                                                                                                      |
| The AI companion, Rubi, always labelled as an AI, with consent and safeguards               | Implemented, needs approval to switch on | A paid AI provider, which needs your approval and an account. Apple's rule on sharing personal data with third-party AI needs clear consent first, which the app already asks for. The privacy policy has to name the provider. Test replies only on the test project.                                                                                                           |
| The 18+ area: six non-explicit themed experiences, consent each time, leaving at any moment | Implemented, needs approval to switch on | A strong age check from the provider; the lawyer's answers; your approval of the themes and texts; and each store's review, with the area described in the review notes and reachable by the reviewer. Never switched on in a build that wasn't reviewed with it.                                                                                                                |
| Typed chat between players                                                                  | Permitted, not built                     | Would need filtering, reporting and moderation of what people write. Not asked for.                                                                                                                                                                                                                                                                                              |
| Photos or video between players                                                             | Permitted, not built                     | Same, plus image moderation. Not asked for, and a risk in the 18+ area.                                                                                                                                                                                                                                                                                                          |
| Push notifications                                                                          | Permitted, not built                     | Not added without your approval, as the brief said. Apple may want something that belongs on a phone, such as notifications, before it accepts what is mostly a web app.                                                                                                                                                                                                         |
| Purchases, subscriptions, boosts, credits                                                   | Permitted, not built                     | Only within the rules in [the backlog](#monetization-backlog). Nothing is built, and no payment provider is set up.                                                                                                                                                                                                                                                              |
| Explicit sexual content, nudity, intimate imagery                                           | Not distributable                        | Apple 1.1.4 and Google's sexual-content policy exclude it from store apps. In Brazil, Decree 12.880 treats it as pornography.                                                                                                                                                                                                                                                    |
| Erotic or sexual AI dialogue                                                                | Not distributable                        | The AI providers' policies forbid it, and Decree 12.880 Art. 16 §4 counts it as pornographic content.                                                                                                                                                                                                                                                                            |
| Framing the app or area as for hookups or sex; links to adult sites; escort services        | Not distributable                        | Both stores' policies, and Decree 12.880 Art. 15 §1 IX and X.                                                                                                                                                                                                                                                                                                                    |
| Random or anonymous rooms, rating people                                                    | Not distributable                        | Not in the intended app; risky under both stores' rules on user safety.                                                                                                                                                                                                                                                                                                          |
| Hidden features, or features unlocked remotely without review                               | Not distributable                        | Apple 2.3.1 and 2.5.2, and Google's Deceptive Behavior policy. The switches exist so that nothing is offered before it's allowed, not to hide anything from reviewers ([not disguising anything](../step-6/platform-compliance.md#not-disguising-anything)).                                                                                                                     |

## Before submitting to either store

| What                                                                                              | Who                                                              |
| ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Deploy the website, with email working                                                            | Developer, with your approval                                    |
| Privacy policy, terms, the account-deletion web page, a support address                           | You, with the lawyer                                             |
| An age-verification provider at a high level of assurance                                         | You, then the developer                                          |
| Age-rating questionnaires (Apple's new ones are due by 12 January 2027 for every app)             | You                                                              |
| Data declarations: App Privacy (Apple) and Data safety (Google)                                   | You, from [what to declare](../../app-stores.md#what-to-declare) |
| Review notes describing every switch, the 18+ area and the companion, with two test accounts      | Developer and you                                                |
| Google Play: register the app and the developer; 12 testers for 14 days for new personal accounts | You                                                              |
| Apple: Developer Program membership; App Store Connect                                            | You                                                              |

Brazil blocks Android apps that aren't registered with Google ([native apps](../../native-apps.md#when-the-phone-blocks-it)).

## Monetization backlog

**A plan only.** Nothing here is built, no purchase or subscription exists, and no payment provider is set up. Each item needs your decision ([D15](../step-1/decisions-required.md#d15-monetisation)), and most need a lawyer, an accountant and each store's agreement.

### The stores' rules, as published on 15 December 2026

**Apple (App Review Guidelines, 16 October 2026):**

- **3.1.1.** Unlocking features or functionality inside the app, subscriptions included, must use In-App Purchase. Credits or in-game currencies bought that way may not expire.
- **3.1.2.** Auto-renewing subscriptions must give ongoing value, and last at least seven days.
- **3.1.3(g).** A paid "boost" or similar for a dating app must use In-App Purchase.
- **Brazil** (Apple's page "Payment options on the App Store in Brazil"):
  - Apps may offer another payment processor, or a link to buy outside the app, with an entitlement for Brazil. In-App Purchase must be offered just as prominently.
  - Apple charges a commission on those sales: 21%, or 10% for small businesses and for subscriptions after their first year. In-App Purchase adds a 5% payment-processing fee.
  - Purchases made outside the app within 7 days of following a link pay 15%, or 10%.
  - For users under 18, another processor sits behind a parental gate, and web links aren't allowed.
  - The developer reports those sales to Apple every month, and handles their taxes.

**Google Play:**

- **Payments policy.** Subscriptions and digital features in a dating app must use Google Play's billing, unless an exception applies. Apps may not steer users to other payment methods, except where allowed.
- **User choice billing.** Brazil is eligible, for apps that aren't games: users can choose another billing system alongside Google Play's, and the service fee is reduced by 4 percentage points.
- **New fees (24 June 2026).** Google announced a 10% service fee on a developer's first US$1 million a year, and on subscriptions. The billing fee is separate: 5% in the US, the EEA and the UK. Brazil wasn't yet named.

These change often: check them again before building anything.

### The client's ideas

The brief lists what the client has in mind. All of these are cosmetic or extra content, so they're the easiest to fit the stores' rules: bought once, the same for everyone, and nothing about other people.

| Idea                                         | How it would be sold                                                     | What exists already                                                                                          | Notes                                                                                                                                                                                     |
| -------------------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Premium avatars**                          | One-off purchase, In-App Purchase or Play billing; on the web, see below | 12 avatars, listed in `src/lib/avatars.ts` and in a check on `profiles.avatar_id`                            | The check becomes a catalogue table, so new avatars need no migration of the profile.                                                                                                     |
| **Avatar customization**                     | Free basics; paid extras                                                 | Avatars are single pictures                                                                                  | Needs layered avatars (base, hair, clothes, accessories) and new art (D21). The largest piece of work here.                                                                               |
| **Tattoos and cosmetic accessories**         | One-off purchases, or in packs                                           | None                                                                                                         | Layers on the customizable avatar. Keep them non-sexual: the stores' rules on suggestive art apply to avatars too.                                                                        |
| **Seasonal collections, Halloween costumes** | Sold for a limited time; kept for good once bought                       | None                                                                                                         | The catalogue needs dates when each item is on sale. Under Apple 3.1.1, what was bought never expires.                                                                                    |
| **Additional themed experiences**            | One-off purchase per theme, or a pack                                    | Themes are a catalogue in the database. A theme can be added or switched off without an app update (Step 6). | Each new theme is approved like the first six, and stays non-explicit, whatever it costs. Both players need the theme to use it together: decide whether one player's purchase is enough. |
| **Premium cosmetic collections**             | Packs                                                                    | Room looks come from each theme's colours                                                                    | Card designs, room looks and avatar items in one pack.                                                                                                                                    |

### Technical backlog

Nothing of this is built. It's the order a developer would follow once you approve D15, with the accounts it needs:

1. **A catalogue of items** in the database: id, kind (avatar, accessory, theme, pack), names in three languages, price tier, when it's on sale, whether it's free. The avatar check on `profiles` is replaced by a reference to it. Themes keep their own catalogue, with a link to the item that unlocks them.
2. **Entitlements**: which player owns which item, and from which purchase.
   - Written only by a server function, never by the app.
   - Read by players through a function, like everything else.
   - Kept when the item leaves sale; removed on a refund.
3. **Buying in the apps**: Apple's StoreKit and Google Play Billing, through a Capacitor plugin. The product ids are defined in App Store Connect and Play Console, under the client's accounts.
4. **Checking each purchase on the server**: an Edge Function verifies the store's receipt or token with Apple's App Store Server API or Google's Play Developer API, then writes the entitlement. It also listens to the stores' notifications (App Store Server Notifications, Google's real-time developer notifications) for refunds and revocations.
   - The stores' keys live only in Supabase's secrets, as the AI key does.
   - The publishable key never grants anything.
5. **Restore purchases**: a button in Profile, as Apple requires.
6. **The website**: not selling, at first. Players who bought in an app see their items everywhere they log in. Selling on the web would need a payment provider, and Apple's and Google's rules on mentioning it in the apps.
7. **Using items**: the avatar picker, the theme list and the room looks check entitlements. The database refuses an item the player doesn't own, as it refuses everything else.
8. **Records and privacy**: purchases are personal data. The privacy notice, the store declarations ("Purchases") and the retention period (D17) change. Deleting an account deletes its entitlements. The store keeps its own records.
9. **Tests**: the stores' sandboxes (StoreKit testing, Play's license testers), never real money. Then each store's review of the purchases.

### Other ideas, if ever wanted

| Idea                                                                        | Store rules                                                                                             | Risk                                                                                                                                                      |
| --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A subscription** (for example more matches a day, history beyond 30 days) | 3.1.1 and 3.1.2: In-App Purchase, at least 7 days, ongoing value; Play billing; cancellation in the app | Medium. Paying must not weaken safety: limits that protect people, such as one experience at a time or a day's wait after a "not now", stay for everyone. |
| **Boosts** (shown to more people for a while)                               | 3.1.3(g): In-App Purchase; Play billing                                                                 | Medium: pay-to-be-seen can push people. Not for the 18+ area.                                                                                             |
| **AI companion credits**                                                    | 3.1.1: In-App Purchase, credits never expire; Play billing                                              | Medium: the provider's cost per message, and minors must never reach it. The budget caps stay.                                                            |
| **Paying outside the app in Brazil**                                        | Apple's Brazil entitlement and fees above; Google's user choice billing                                 | High in effort: two systems, monthly reporting to Apple, and In-App Purchase must still be there.                                                         |
| **Paying for the 18+ area itself**                                          | Same rules                                                                                              | High: paying for adult access would draw attention from both stores and the authority. Not recommended.                                                   |
| **Advertising**                                                             | Both stores allow ads; the data declarations change                                                     | High for a dating app: ads next to private moments, and tracking adults' data. Not recommended.                                                           |

Not in the backlog, because the stores don't allow them in a dating app or they'd undermine safety: paying to get around a block, a report or a limit; buying explicit content; anything that unlocks features that weren't reviewed.

## Sources

Read on 15 December 2026.

- Apple, App Review Guidelines (last updated 16 October 2026): https://developer.apple.com/app-store/review/guidelines/
- Apple, "Payment options on the App Store in Brazil": https://developer.apple.com/support/payment-options-on-the-app-store-in-brazil
- Apple Newsroom, "Apple announces changes to iOS in Brazil" (18 June 2026): https://www.apple.com/newsroom/2026/06/apple-announces-changes-to-ios-in-brazil/
- Google Play Console Help, Payments policy: https://support.google.com/googleplay/android-developer/answer/9858738
- Google Play Console Help, user choice billing: https://support.google.com/googleplay/android-developer/answer/13821247
- Android Developers Blog, Google Play's expanded billing and new fees (24 June 2026): https://android-developers.googleblog.com/2026/06/play-expanded-billing.html
- The law, the decree, the ANPD's guide and the AI providers' policies: the sources listed in [Step 6's platform compliance](../step-6/platform-compliance.md#sources), checked on 15 December 2026.
