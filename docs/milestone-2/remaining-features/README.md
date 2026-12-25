# Milestone 2: the remaining features

Written on 25 December 2026.

Milestone 2 left four things unbuilt. They are now built and tested on this computer:

| Feature                | What it is                                                                                                                                 | Page                                           |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------- |
| **The 12 new avatars** | The client-approved premium portraits replace the 12 built-in avatar pictures                                                              | [below](#the-12-new-avatars)                   |
| **Shop**               | Premium (monthly and yearly), card designs, avatar packs and theme packs, bought in Google Play or the App Store and checked by the server | [shop.md](shop.md)                             |
| **Avatar creator**     | Players build their own avatar from parts, in place of a portrait. Always clothed, nothing intimate                                        | [avatar-creator.md](avatar-creator.md)         |
| **Push notifications** | A notice on the phone for a new match, invitation or message. The text is generic and never says who or what                               | [push-notifications.md](push-notifications.md) |

## Where this stands

- **In the code, but on no Supabase project.** Nothing is on the TEST project or the live project, and nothing is deployed.
- **Three new migrations, applied to no project:**
  - 52 `20270102120000_add_shop.sql`;
  - 53 `20270102130000_add_avatar_creator.sql`;
  - 54 `20270102140000_add_push_notifications.sql`.

  They come after 50 and 51, and need them: 52 extends the switch list that 51 (the moderation console) wrote. TEST has 49 migrations, and 50 and 51 are still waiting for approval. So applying 52–54 on TEST means approving 50 and 51 first.

- **Every new feature is switched off.** The migrations create the switches `shop`, `avatar_creator` and `push_notifications` turned off. The shop's test store is off in the database as well.
- **Two new Edge Functions, `shop` and `push`, not deployed.** With no settings, each one refuses or sends nothing. `supabase/functions/.env.example` lists their settings, by name only.
- **Two new app plugins:**
  - `@capgo/native-purchases` 9.0.1 (MPL-2.0), for Google Play Billing and StoreKit;
  - `@capacitor/push-notifications` 9.0.3 (MIT).
- **No store products, no Firebase project, no Apple keys.** No purchase in either store has been made or simulated. Those accounts belong to the client (see [what needs approval](#what-needs-approval)).

## What was checked

| Check                                                                                      | Result                                                                                                                                                                                                                                                                                                                                                                    |
| ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit and database tests (`npm test`, PostgreSQL in memory)                                 | **710 of 710 pass.** 41 of them are new: shop 8, shop function 11, avatar creator 9, push database 7, push function 5, and the test-purchase build switch 1. 6 existing list tests were updated for the new functions and switches                                                                                                                                        |
| `npm run check` (types, lint, formatting)                                                  | Passes                                                                                                                                                                                                                                                                                                                                                                    |
| `deno check` of the three Edge Function entries (`shop`, `push`, `ai-companion`)           | Passes (Deno 2.9.10, the official build, checksum verified)                                                                                                                                                                                                                                                                                                               |
| End to end on the local backend (real PostgreSQL 17 and PostgREST, with all 54 migrations) | **34 of 34 checks pass,** in Chrome with made-up accounts. The run covers: test purchases through the shared shop handler; the card design; the creator with a pack bought in the shop; a match seeing the custom avatar; notification settings saved; a match queuing one notification. The pages fit at 390 and 662 px. There are screenshots in English and Portuguese |
| Android debug build with both plugins, without a Firebase file                             | Compiles. The merged manifest adds `POST_NOTIFICATIONS`, `WAKE_LOCK`, the Firebase receive permission and `com.android.vending.BILLING`. The APK was deleted afterwards: it was never installed or shared                                                                                                                                                                 |

**Not checked, because it couldn't be done here:**

- iOS compilation: there is no Mac. The `AppDelegate.swift` change has never been compiled.
- Any phone. No physical-device test took place.
- A real purchase in Google Play or the App Store.
- Real delivery through Firebase or APNs.
- Anything on the TEST project.

## The 12 new avatars

The client agreed with the 12 characters (reported by the owner on 25 December 2026; written confirmation is still to be kept). Each one comes from its approved preview's portrait panel. `scripts/premium-avatars.ts` cuts that panel to 4:5 and saves it as a 640 × 800 WebP, 58–92 KB each, in `src/assets/avatars/styles/premium-3d/`. Nothing else in the picture changes. `src/lib/avatarStyles.ts` selects this look (`premium-3d`) for the whole app. The avatar ids stay the same, so players keep the avatar they chose.

- What each picture is made from, with checksums: `docs/milestone-3/avatar-concept-design/app-pictures-premium-3d.json`.
- The previews are about 512 px wide, so the app's pictures are scaled up by about a quarter. Full-size renders can replace them later, with no change to the code.
- **Still open with the client:**
  - the client's 6/6 or 7/5 decision about Daniel;
  - written confirmation of the approvals.

## What needs approval

Each line below is a separate decision for the project's owner, and some need the client's own accounts. Nothing here has been done.

1. **TEST database.** Apply migrations 50 and 51 (still waiting), then 52, 53 and 54, with the usual backup and checks first.
2. **TEST functions.** Deploy the `shop` and `push` Edge Functions to TEST, and set their secrets there. Both handle logins and secrets themselves: deploy them with `--no-verify-jwt`.
3. **Turning switches on in TEST.** These are separate decisions:
   - `shop`, `avatar_creator` and `push_notifications`;
   - the shop's test store (`private.shop_settings.test_store`, plus `SHOP_TEST_STORE=on` with the test accounts' e-mail ending).
4. **A TEST build that can make test purchases:** build with `MULTIFULGAME_TEST_PURCHASES=true`. Store builds never can.
5. **The client's store accounts:**
   - In the Google Play Console: products and a subscription with a base plan, prices, and a service account with access to orders.
   - In App Store Connect: in-app purchases and a subscription group, prices, and an In-App Purchase key.
   - The product ids then go into `public.shop_items`.
6. **Notifications:**
   - a Firebase project, with its `google-services.json` in `android/app` and a service account for sending;
   - an APNs key and the Push Notifications capability in Xcode;
   - app builds made with `VITE_PUSH_CONFIGURED=true`;
   - Supabase Cron calling the `push` function every minute.
7. **Store listings:**
   - the Google Play data safety form and Apple's privacy answers, updated for purchases and notifications;
   - Apple's review notes for the subscription.
8. **Anything on the live project.** Never part of this work.

## Known limitations

- **The avatar creator's art is a placeholder:** flat drawn layers, made to be replaced. Its look differs from the premium portraits around it. See [avatar-creator.md](avatar-creator.md#the-art).
- **A custom avatar shows only where the app draws a large portrait:** profile, discovery cards, matches, friends, partner, games and the match celebration. Small round icons keep the portrait.
- **The card design shows only on its owner's screen.** The other player sees their own design, or the usual one.
- **Theme packs:** the example theme pack is not on sale, and no theme of the 18+ area needs one. Which themes become paid is the client's decision.
- **Tapping a notification opens Matches,** whatever its kind.
- **A purchase interrupted before the server recorded it** (for example, the app closed during the purchase) is recorded when the player presses Restore purchases. The app doesn't look for one by itself when it starts.
