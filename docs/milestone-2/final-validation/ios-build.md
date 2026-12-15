# The iOS build

Milestone 2, final validation. Written on 15 December 2026, for the client and whoever builds the iOS app.

**No iOS app was built.** Building one needs Xcode, which only runs on a Mac. Sending it to an iPhone needs an Apple Developer Program membership and its signing certificates. None of these is available here: this computer runs Windows, and there's no Apple account. As the brief said, no certificate, profile or signing credential was invented.

Everything that can be done without them is done. It's listed below, followed by exactly what needs you.

## What's ready

| What                      | State                                                                                                                                                                                                                                                                                                     |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The Xcode project         | `ios/App/App.xcodeproj`, made by Capacitor 9 and configured:<br>• bundle ID `com.multiplayergamefordating.app`;<br>• iOS 16 and later, iPhone and iPad;<br>• version 1.0, build 1;<br>• Portuguese (Brazil) as the language.<br>Plugins come through Swift Package Manager, so there's no CocoaPods step. |
| The web app inside it     | `npx cap sync ios` copied in the final web build on 15 December 2026, from Windows. It's the same build that went into the Android apps.                                                                                                                                                                  |
| Icons and start-up screen | A 1024-pixel icon and three start-up images, from the logo.                                                                                                                                                                                                                                               |
| Links into the app        | `com.multiplayergamefordating.app://app/...` is registered in `Info.plist`, for email links and invitations.                                                                                                                                                                                              |
| The encryption question   | `ITSAppUsesNonExemptEncryption` is false: the app only uses the HTTPS that iOS provides.                                                                                                                                                                                                                  |
| A shared build scheme     | So a Mac that has never opened the project can build it.                                                                                                                                                                                                                                                  |
| The cloud build           | `codemagic.yaml`. It:<br>1. stops if a setting is missing;<br>2. installs the packages and runs the tests;<br>3. builds the web app and copies it in;<br>4. numbers the build;<br>5. builds and signs it;<br>6. uploads it for TestFlight.<br>It never sends anything to the App Store. It has never run. |
| What the app does on iOS  | The same code as Android:<br>• email and invitation links;<br>• the keyboard;<br>• coming back to the front, which refreshes the login, catches up and, since Step 7, checks that the account still exists.<br>It was tested in Chrome only, not on an iPhone or the Simulator.                           |

**Step 7 changed nothing in `ios/`.** Its changes are in the web app, which `npx cap sync ios` copies in.

## What needs you

| What                                                                         | Why                                                                                                                                                                                                       | Cost                                                            |
| ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| **An Apple Developer Program membership**                                    | Signing, TestFlight and the App Store all need it. Join in the name of whoever will own the app, usually the client.                                                                                      | US$99 a year. A paid account: not opened without your approval. |
| **A Mac, or Codemagic**                                                      | Xcode only runs on a Mac. Codemagic lends one in the cloud. Its free plan has 500 minutes a month.                                                                                                        | Codemagic's free plan; a Mac of your own otherwise              |
| **A private Git repository**                                                 | Codemagic builds from one. The project hasn't been pushed anywhere, as you asked.                                                                                                                         | Free                                                            |
| **The App ID, the app record, the API key, the certificate and the profile** | Made at Apple and Codemagic, step by step, in [the native apps guide](../../native-apps.md#set-it-up-once). Only the account holder can make them. Keep the key and the certificate with the Android key. | Included                                                        |
| **A real iPhone**                                                            | For TestFlight, and for the tests in [the manual checklist](final-manual-testing-checklist.md#on-an-iphone).                                                                                              | Any iPhone on iOS 16 or later                                   |
| **Supabase's redirect URLs**                                                 | So that email links open the app: `com.multiplayergamefordating.app://app/**` ([deployment](../../deployment.md)).                                                                                        | None                                                            |

## Building it, once those are there

**On a Mac:** follow [Build the iOS app](../../native-apps.md#build-the-ios-app). It amounts to `npm ci`, `npm run build`, `npx cap sync ios` and `npx cap open ios`, then choosing the team and pressing Run.

**Without a Mac:** follow [Build the iOS app in the cloud](../../native-apps.md#build-the-ios-app-in-the-cloud), then "Start new build" in Codemagic with the **iOS to TestFlight** workflow.

Expect small fixes the first time. The project has never been opened in Xcode.

## Before the App Store

- Everything in [app store compliance](app-store-compliance.md#before-submitting-to-either-store).
- An age rating of 18+, with Apple's new age-rating answers, which are due from every app by 12 January 2027.
- Apple's age-range check where the law requires one, as in Brazil ([Step 6's platform compliance](../step-6/platform-compliance.md#apple-app-store)).
- Something that belongs on a phone. Apple turns down apps that are only a website in a wrapper, and notifications are the obvious candidate. They need your approval.
