# The shop

Milestone 2, remaining features. Written on 25 December 2026. Back to [the overview](README.md).

**Optional purchases.** Everything works without them: playing, matching, safety and limits are the same for everyone, paying or not. **Switched off** with the `shop` switch, applied to no project, and with no store products yet.

## What's for sale

The catalogue is in the database (`public.shop_items`), with names and descriptions in Portuguese, English and Spanish. These items are examples. The client can rename them, price them, keep them or remove them:

| Item                                                             | Kind                  | On sale | In Premium |
| ---------------------------------------------------------------- | --------------------- | ------- | ---------- |
| Premium monthly, Premium yearly                                  | Subscription          | Yes     | —          |
| Noir cards, Ruby cards, Champagne cards                          | Card design           | Yes     | Yes        |
| Evening pack (gown, tuxedo, velvet jacket)                       | Avatar pack           | Yes     | Yes        |
| Jewellery pack (pearls, gold chain, hoops, two kinds of glasses) | Avatar pack           | Yes     | Yes        |
| Theme pack                                                       | Theme pack (18+ area) | **No**  | No         |

- **Premium** gives every item marked "in Premium" while the subscription lasts.
- An item bought once stays the player's unless it's refunded.
- **Prices are the stores' own,** set by the client in Google Play and App Store Connect, in each player's currency. The app shows the price the store gives it, and never a price of its own.
- **Theme packs:** a theme of the 18+ area can be made to need one (`experience_themes.unlocked_by`), and then one of the two players owning it is enough. No theme needs one yet. Which themes are paid is the client's decision.

## What players see

The shop is at **Profile → Shop** (`/profile/shop`), only while the switch is on and the player isn't suspended.

- **Sections:** Premium, Card designs, Avatar packs, Theme packs, and "Your purchases", with each purchase's status and end date.
- **Card designs:** the usual back and each owned design, with **Use**. The chosen back shows in the card games **on that player's screen only.**
- **In the Android and iOS apps:**
  - each item has the store's price, and buying opens the store's own purchase sheet;
  - **Restore purchases** and **Manage subscriptions** (which opens the store's page) are there too.
- **On the website,** nothing can be bought, and it says purchases are made in the apps. What a player owns works everywhere.
- **In a test build,** each item has **Test purchase**, which asks for confirmation first. A note at the top says nothing is charged.
- **Notes at the bottom:** subscriptions renew until cancelled in the store, deleting the account doesn't cancel a subscription, and safety is the same for everyone. The account-deletion screen repeats the second note while the shop is on.

| Phone (test build)                      | After a test purchase                        | 662 px                             | Portuguese                          |
| --------------------------------------- | -------------------------------------------- | ---------------------------------- | ----------------------------------- |
| ![The shop](screenshots/shop-phone.png) | ![Bought](screenshots/shop-bought-phone.png) | ![Wider](screenshots/shop-662.png) | ![Loja](screenshots/shop-pt-BR.png) |

The screenshots come from the local backend, with made-up accounts and the test store.

## How a purchase is checked

The app never decides that something was bought.

1. **The app opens the store's purchase sheet.** The purchase carries a code tied to the player's account:
   - for Google, `obfuscatedAccountId`;
   - for Apple, `appAccountToken`.

   Both come from a hash of the account id. Neither is the id itself.

2. **The app sends the store's receipt to the `shop` Edge Function,** with the player's session.
3. **The function asks the store itself:**
   - Google Play Developer API (`products`, `subscriptionsv2`);
   - Apple's App Store Server API (production first, then sandbox).

   It checks that the purchase is real, that it's for this app and this product, and that it carries this player's code. If it belongs to another account, the answer is **409** and nothing is recorded.

4. **It records the purchase** through `shop_record_purchase`, with the project's secret key. The app can't write purchases at all. It then acknowledges Google purchases.
5. **Only then does the app finish the transaction in the store** (`autoFinishTransactions: false`). If the app closes in between, the purchase stays unfinished in the store until the player presses **Restore purchases**, which records it. The app doesn't look for unfinished purchases by itself when it starts. Google refunds a purchase that isn't acknowledged within three days.

**Renewals, expiries and refunds:**

- The stores tell the function when one happens: Google through real-time developer notifications (Pub/Sub push), Apple through App Store Server Notifications v2.
- Each one is sent to the function's address with `?notify=google` or `?notify=apple`, and `&secret=` with the value of `SHOP_NOTIFICATION_SECRET`.
- A notification is never trusted by itself. It only says which purchase to ask the store about again.
- A refunded or revoked purchase stops counting at once.

**Nothing personal is logged:** no tokens, no e-mails, no purchase ids. Purchases go with the account when it's deleted, and the stores keep their own records.

## The test store

The test store lets the shop be tried before the client's store accounts exist. It makes made-up purchases, with no money, and only when **all** of these hold:

- the build has test purchases (`MULTIFULGAME_TEST_PURCHASES=true`, or the development server; **never** a store build);
- the database allows it: `private.shop_settings.test_store`, off by default;
- the function allows it: `SHOP_TEST_STORE=on`;
- the player's e-mail ends with `SHOP_TEST_ACCOUNT_SUFFIX`.

A test subscription lasts 30 days (monthly) or 365 days (yearly).

## Settings of the `shop` function

These are secrets on the Supabase project, never in the app. `supabase/functions/.env.example` describes each one.

| Setting                                                                   | Where it comes from                                                                                                |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `SHOP_ALLOWED_ORIGINS`                                                    | The website's address(es). Never `*`                                                                               |
| `SHOP_TEST_STORE`, `SHOP_TEST_ACCOUNT_SUFFIX`                             | TEST project only                                                                                                  |
| `GOOGLE_PLAY_PACKAGE_NAME`, `GOOGLE_PLAY_SERVICE_ACCOUNT`                 | Google Play Console: the package name, and a service account's JSON key with View financial data and Manage orders |
| `APPLE_BUNDLE_ID`, `APPLE_ISSUER_ID`, `APPLE_KEY_ID`, `APPLE_PRIVATE_KEY` | App Store Connect, Users and Access → Integrations → In-App Purchase key                                           |
| `SHOP_NOTIFICATION_SECRET`                                                | Made up: 32 or more letters, digits, `-` or `_`                                                                    |

**Deploy with `--no-verify-jwt`.** The function checks the player's session itself, and the stores' notifications carry no Supabase login.

## What the client has to create

- **Google Play Console:**
  - one-time products for the card designs and avatar packs;
  - a subscription with a base plan for each Premium plan;
  - prices.

  Their ids go into `shop_items.google_product_id`, and each Premium plan's base plan into `google_base_plan_id`.

- **App Store Connect:**
  - non-consumable in-app purchases;
  - a subscription group with the two plans;
  - prices.

  Their ids go into `shop_items.apple_product_id`.

- **Store listings:** the purchases have to be declared in Google Play's data safety form and in Apple's privacy answers. Apple's review needs the subscription's terms on the paywall: the store sheet shows them, and the app links to Manage subscriptions.

## Files

- **Database:** `supabase/migrations/20270102120000_add_shop.sql`.
- **Edge Function:**
  - `supabase/functions/shop/index.ts` (Deno);
  - `supabase/functions/_shared/shop/`, `_shared/google/`, `_shared/apple/`, `_shared/crypto/` (the logic, tested in Node).
- **App:**
  - `src/services/shop.ts`;
  - `src/lib/billing.ts`, `src/lib/shopAccount.ts`, `src/lib/cardDesign.ts`;
  - `src/components/CardDesignSync.tsx`, `src/pages/ShopPage.tsx`;
  - `src/assets/card-designs/`.
- **Tests:** `tests/shop.test.ts` (8), `tests/shopHandler.test.ts` (11), and the build switch in `tests/nativeBuild.test.ts`.
