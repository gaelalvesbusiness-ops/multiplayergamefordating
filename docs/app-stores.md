# Getting into the app stores

> **Milestone 2 (15 December 2026).** What each store allows for Milestone 2's features, and what to do before submitting, is in [app store compliance](milestone-2/final-validation/app-store-compliance.md). The final Android builds are in [Android build](milestone-2/final-validation/android-build.md), and what iOS still needs in [iOS build](milestone-2/final-validation/ios-build.md).

Multiplayergame for dating is a website, and players don't need a store to use it: they can open it in a browser and add it to their home screen. This is what it would take to offer it in the App Store and on Google Play as well.

The Android and iOS apps exist now, made with Capacitor: see [the native apps guide](native-apps.md). Android has a signed release APK, and an app bundle ready for Google Play testing. iOS has a cloud build ready to set up for TestFlight, but hasn't been built. Nothing has been sent to either store.

Check the stores' current rules before you begin, because they change often.

## Ready now

- It's designed for phones first, and allows for notches and home bars.
- Players can delete their account inside the app, which [Apple](https://developer.apple.com/help/app-review/guideline-reference/5-1-1-account-deletion/) and [Google](https://support.google.com/googleplay/android-developer/answer/13327111) both insist on.
- It has no ads, tracking, payments or messages between strangers, so there's less to declare.
- Cards can always be skipped, and none of them is explicit.

## Needed first

| What                           | Why                                                                                                              |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| Deploy it, with email working  | Reviewers have to be able to register and play                                                                   |
| Privacy policy and terms       | Both stores need a link to the policy, and so does the app                                                       |
| A page about deleting accounts | Google also wants a web address where players can ask for this without the app                                   |
| A support address              | Both stores show it                                                                                              |
| A test account for reviewers   | Two, really: the game needs two players. Explain how to play it in the review notes.                             |
| Screenshots and store artwork  | The apps have icons and start-up screens. The stores also want screenshots and a feature graphic.                |
| Finish or hide "Coming soon"   | The Friends and Profile screens each have an empty section. Reviewers can reject apps that look unfinished.      |
| Advice about age rules         | The app is for adults, but only asks for a date of birth. Some places now require stores and apps to check ages. |

## How it's done

The apps use [Capacitor](https://capacitorjs.com), which puts the built website inside a real app for each platform. That was chosen over a Trusted Web Activity because it covers both stores, and works before the website has a domain of its own.

Apple turns down apps that are only a website in a wrapper, so the iOS app would probably need something that belongs on a phone first, such as notifications when it's your turn.

### Done

| What                             | How                                                                                  |
| -------------------------------- | ------------------------------------------------------------------------------------ |
| Email links                      | In the apps, they come back to the app: `com.multiplayergamefordating.app://app/...` |
| Invitation links                 | In the apps, they lead to the website, if `VITE_PUBLIC_APP_URL` says where it is     |
| The Back button on Android       | Goes back a page, and leaves the app from Home                                       |
| Icons and start-up screens       | Made from the logo, at every size both platforms ask for                             |
| Safe areas, keyboard, background | Handled. See [How the apps behave](native-apps.md#how-the-apps-behave).              |

### Still to do

| What                          | Why                                                                                                                                                                                                                   |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Check the app ID is free      | `com.multiplayergamefordating.app` isn't registered with Apple or Google yet, and can't change once an app is in a store                                                                                              |
| Supabase redirect URLs        | The app's own link has to be allowed: `com.multiplayergamefordating.app://app/**`                                                                                                                                     |
| Release signing               | Android's key exists, and becomes Play's upload key: keep it safe for good. iOS needs a paid Apple Developer membership, then the [cloud build](native-apps.md#build-the-ios-app-in-the-cloud) makes its certificate. |
| App Links and Universal Links | So that ordinary web links open the app. They need the website on its own domain.                                                                                                                                     |
| Testing on real phones        | Neither app has been installed on a phone yet                                                                                                                                                                         |
| The session                   | It's in the web view's storage, as on the website. The phone's secure storage would be better for a store release.                                                                                                    |

## What to declare

| Question              | Answer today                                                                           |
| --------------------- | -------------------------------------------------------------------------------------- |
| Data collected        | Email address, username, avatar, and game activity. All linked to the player.          |
| What it's used for    | Running the app. Nothing else.                                                         |
| Shared with others    | No. Supabase stores it on your behalf. So will your host and email provider.           |
| Tracking              | None                                                                                   |
| Encrypted on the way  | Yes                                                                                    |
| Can players delete it | Yes, in the app                                                                        |
| Age rating            | Answer the questionnaire for the cards as they are. The app itself is for adults only. |

## Cost and time

| Store       | Cost                | Before your first release                                                                                                                         |
| ----------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| App Store   | A yearly membership | Review, usually within days. Expect at least one rejection.                                                                                       |
| Google Play | A one-time fee      | Personal accounts made since November 2023 need [12 testers for 14 days](https://support.google.com/googleplay/android-developer/answer/14151465) |

## Suggested order

1. Deploy the website and play it with friends for a while.
2. Write the privacy policy and terms.
3. Add a web app manifest, so the website installs properly from the browser too.
4. Google Play, with the Android app.
5. The App Store, with the iOS app, if it's worth it by then.
