# Outstanding client decisions

Milestone 2, final validation. Written on 15 December 2026, for the client and for you, as the project's owner.

These are the decisions and actions that only you, the client, a lawyer or an outside company can take. Nothing on this list has been decided or done on your behalf. The code is ready for each, and waits switched off.

The [Step 1 decisions](../step-1/decisions-required.md) are referred to by number, such as D5. Each has a recommendation there.

## 1. Production approvals

Section 21 of the brief said not to do any of these without your explicit approval. None was done.

| Action                                                         | Ready?                                                                                   | Before it                                                                                                           |
| -------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Apply the six Step 6 and Step 7 migrations to the live project | Yes: [the guide](../step-7/applying-migrations.md), rehearsed on the test project        | A backup with the database password, which you type yourself; a quiet moment                                        |
| Deploy the web app                                             | Builds and passes every test. [Deployment](../../deployment.md) has the steps.           | A host and a domain; SMTP; the Supabase settings in [section 3](#3-accounts-and-settings)                           |
| Deploy the companion's server function                         | Yes, with no provider. It was deployed on the test project.                              | An AI provider, if it's to answer: [section 4](#4-product-and-content)                                              |
| Publish the Android or iOS app                                 | Android builds are signed and ready. iOS is ready for a Mac ([iOS build](ios-build.md)). | Section 3; [app store compliance](app-store-compliance.md#before-submitting-to-either-store)                        |
| Switch on discovery                                            | Built and tested                                                                         | A real age-verification provider (D5), moderators (D16), the lawyer, the privacy notice                             |
| Switch on the 18+ area                                         | Built and tested                                                                         | Everything for discovery, plus high-assurance checks, the lawyer's answers, the texts approved, each store's review |
| Switch on the companion                                        | Built and tested with test replies                                                       | An AI provider and its account (D13); the consent wording approved                                                  |
| Use a paid provider, or buy API credits                        | The code supports a provider by setting, with spending caps                              | Your approval, an account, billing, a spending limit at the provider                                                |
| Change production authentication settings                      | —                                                                                        | Your decision ([section 3](#3-accounts-and-settings) lists what's recommended)                                      |
| Transfer the Supabase project, or start the client's           | —                                                                                        | [Section 3](#3-accounts-and-settings), ownership                                                                    |
| Push the Git repository anywhere                               | It's committed locally, with nothing secret in it                                        | A private repository, and your approval                                                                             |

## 2. Legal

A lawyer in Brazil, before discovery or the 18+ area is switched on. The questions are in [Step 6's platform compliance](../step-6/platform-compliance.md#questions-for-the-lawyer). The main ones:

- Does Decree 12.880, Art. 15 §1 X (services "for arranging meetings or starting relationships of a sexual nature") cover the app, or its 18+ area?
- What does "each access" in the ECA Digital require? Is a check no older than 24 hours enough (D7)?
- Can Apple's and Google's age signals be one layer of the check?
- How long each kind of record is kept (D17), and whether consent records should outlive the account.
- The companion: sending messages to a provider abroad under the LGPD, and the chatbot rules.
- The texts: privacy notice, terms, the area's guidelines and consent notice, the companion's consent.
- The ANPD's dates: platforms adapt by 17 March 2027, and enforcement starts on 18 March 2027.

And for the company: the legal set-up and who signs with the stores and providers (D18).

## 3. Accounts and settings

| What                                                                                                                                                                             | Why                                                                                                                 | Who                |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | ------------------ |
| **Who owns the production Supabase project** (D23). Recommended: a new project in the client's organization, in São Paulo, built from the migrations.                            | The current project is yours, in the US. A transfer can't change the region.                                        | You and the client |
| **SMTP** for email                                                                                                                                                               | Supabase's built-in email only reaches your team, two emails an hour                                                | You                |
| **"Confirm email" back on**, and the two test players you registered deleted                                                                                                     | You turned it off on 13 December for testing                                                                        | You                |
| **Supabase security settings:**<br>• leaked-password protection and Supabase's own password rules;<br>• Realtime's "Allow public access" off;<br>• SSL enforced on the database. | Recommended since Milestone 1; one is in the advisor's findings                                                     | You                |
| **Two-factor authentication** on every account that can change production: Supabase, Google Play Console, App Store Connect, the host, the domain, the email provider            | Any of them could change or take the app. Supabase can also offer it to players (MFA); not built, and not asked for | You and the client |
| **Site URL and redirect URLs**, including `com.multiplayergamefordating.app://app/**`                                                                                            | So email links open the website and the apps                                                                        | You                |
| **The Portuguese email templates**                                                                                                                                               | So emails match the app ([deployment](../../deployment.md))                                                         | You                |
| **A host and a domain** for the website                                                                                                                                          | To deploy; App Links and Universal Links need the domain                                                            | You                |
| **The Android route**, under the client's Google account: Play internal testing (recommended) or limited distribution                                                            | Brazil blocks apps from unregistered developers                                                                     | You and the client |
| **A copy of the Android release key** for the client, kept safe                                                                                                                  | It becomes Play's upload key, for good                                                                              | You                |
| **Apple Developer Program, Codemagic, a private Git repository**                                                                                                                 | For the iOS app ([iOS build](ios-build.md))                                                                         | You or the client  |
| **Email links with PKCE**: an open proposal                                                                                                                                      | Stops someone else's link logging a visitor in, but reset links opened on another device would stop working         | You                |

## 4. Product and content

| Decision                                                                                                                                         | Step 1  | Notes                                                                                                                                                                  |
| ------------------------------------------------------------------------------------------------------------------------------------------------ | :-----: | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **The age-verification provider**, at a high level of assurance                                                                                  |   D5    | Nothing that needs an age check can be switched on without it. A date of birth or a CPF number alone never counts.                                                     |
| **When a check is needed, and how long it lasts**                                                                                                | D6, D7  | Today: a check for discovery; a strong one, no older than 24 hours, for the area. Both are settings.                                                                   |
| **Moderation**: who, how fast, with what tool, and when to involve the authorities                                                               |   D16   | Today it's SQL in the dashboard ([for moderators](../step-6/security-and-privacy.md#for-moderators)).                                                                  |
| **The AI provider and its limits**                                                                                                               |   D13   | Spending caps exist; the [cost estimates](../step-5/ai-cost-estimates.md) are a starting point.                                                                        |
| **No explicit content or erotic AI in the store apps**                                                                                           | D2, D14 | They can't be in the store apps under the stores' rules and Brazilian law ([app store compliance](app-store-compliance.md#features)). This needs your acknowledgement. |
| **The six themes, their texts and looks; the guidelines; the consent notices**, in three languages                                               |    —    | Drafts, versioned `2026-12-15-draft`. Approving new texts makes everyone agree again.                                                                                  |
| **Monetization**                                                                                                                                 |   D15   | [The backlog](app-store-compliance.md#monetization-backlog): nothing is built.                                                                                         |
| **Push notifications**                                                                                                                           |    —    | Not added without your approval. Apple may want something like them.                                                                                                   |
| **Launch countries and languages**                                                                                                               | D3, D4  | Built for Brazil first, in Portuguese, English and Spanish.                                                                                                            |
| **Profiles:** age shown, gender and "interested in", location                                                                                    | D8–D10  | Not decided. Step 3 shows no age, gender, "interested in" or city on cards until you do.                                                                               |
| **Avatar art**                                                                                                                                   |   D21   | The avatars are the developer's placeholders in the ruby style.                                                                                                        |
| **A small known issue:** after a player's first profile, the discovery choices stay greyed out until Profile is opened again, or a minute passes |    —    | Seen in the Step 4 build. Fix it, or leave it.                                                                                                                         |
| **The next milestones**                                                                                                                          |    —    | Not started, as you asked.                                                                                                                                             |
