# The Android build

Milestone 2, final validation. Written on 15 December 2026, for the client and whoever installs or publishes the Android app.

**Three Android builds were made from the final web app: a debug APK, a signed release APK and a signed App Bundle for Google Play.** They were checked on this computer: their signatures, their version, their permissions and the web app inside them.

**None was installed on a phone or uploaded anywhere.** No Android phone was available. Android's emulator needs a hypervisor that this computer, itself a virtual machine, doesn't have. Publishing needs your approval, and in Brazil the app has to be registered with Google first ([native apps](../../native-apps.md#when-the-phone-blocks-it)).

[Native apps](../../native-apps.md) is the guide to building, signing and installing. This page records the final builds and what was checked.

## The builds of 15 December 2026

Built on this computer at 08:13 UTC on 15 December 2026, from the final code, after every automated test had passed.

| File                                                       | Size                       | Signed with                                        | For                            |
| ---------------------------------------------------------- | -------------------------- | -------------------------------------------------- | ------------------------------ |
| `android/app/build/outputs/apk/debug/app-debug.apk`        | 11,033,669 bytes (10.5 MB) | This computer's debug key                          | Your own testing               |
| `android/app/build/outputs/apk/release/app-release.apk`    | 5,931,497 bytes (5.7 MB)   | The app's own key                                  | Testers, by cable or as a file |
| `android/app/build/outputs/bundle/release/app-release.aab` | 6,343,151 bytes (6.0 MB)   | The app's own key, which becomes Play's upload key | Google Play                    |

How they were made, in PowerShell, as [native apps](../../native-apps.md#build-the-android-app) describes:

1. `npm run build:native`: the web build, then `npx cap sync` into both projects. 14 seconds.
2. `.\gradlew.bat assembleDebug assembleRelease bundleRelease` in `android`: 10 seconds. Gradle rebuilt what the new web app changed, 13 of its 346 tasks, and reused the rest from the builds made earlier that morning.

Gradle printed one deprecation warning, the one [native apps](../../native-apps.md#build-a-debug-apk) describes: the Android Gradle Plugin, applied on the first line of `android/app/build.gradle`, uses a Gradle method that Gradle 11 will remove. Nothing in the project's own code.

The builds are kept in `android/app/build`, which Git ignores. They aren't committed.

## What was checked

With Android's own tools (`apksigner` and `aapt2` from build tools 36, and Java's `jarsigner` and `keytool`):

| Check                       | Result                                                                                                                                                                                             |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The release APK's signature | Verifies, with APK Signature Scheme v2, one signer: `CN=Multiplayergame for dating`. The old v1 scheme isn't needed from Android 7.0, and the app needs 8.0.                                       |
| The App Bundle's signature  | "jar verified", the same certificate, valid until 29 April 2054                                                                                                                                    |
| The key's fingerprint       | SHA-256 `34:AE:55:6A:E6:8F:3B:D6:2A:E5:9D:2E:96:25:EC:C4:76:1B:61:8B:A4:F8:C3:47:97:5B:AC:D0:A7:CF:3F:0D`, the same as every release build since 12 December. It isn't secret: Google asks for it. |
| The debug APK's signature   | Verifies, with the debug key (`CN=Android Debug`)                                                                                                                                                  |
| Package and version         | `com.multiplayergamefordating.app`, version 1.0, `versionCode` 1, in all three                                                                                                                     |
| Android versions            | `minSdkVersion` 26 (Android 8.0), `targetSdkVersion` 37                                                                                                                                            |
| Permissions                 | See below                                                                                                                                                                                          |
| The web app inside          | All 25 files of the final web build, byte for byte, in each of the three. The two others in its folder, `cordova.js` and `cordova_plugins.js`, are Capacitor's own.                                |
| Which Supabase project      | The live project's address and publishable key, which are public by design, as in the web build. Every new feature is switched off there. The test project's address isn't in it.                  |
| The native projects         | `npx cap sync` left nothing changed in `android/` or `ios/` that Git tracks                                                                                                                        |
| Secrets                     | The key and `keystore.properties` are outside Git, and no password was printed or written down anywhere in the project                                                                             |

## The app's settings

| Setting            | Value                                                                                                                                                                                                                                                                                             |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| App ID and package | `com.multiplayergamefordating.app`. It can't change once the app is on Google Play.                                                                                                                                                                                                               |
| Name               | Multiplayergame for dating                                                                                                                                                                                                                                                                        |
| Version            | 1.0 (`versionCode` 1). Google Play refuses a `versionCode` it has already had: raise it in `android/app/build.gradle` before each new upload.                                                                                                                                                     |
| Android versions   | Android 8.0 (API 26) and later. Compiled and targeted at API 37.                                                                                                                                                                                                                                  |
| Signing, release   | The app's own key, made on 12 December 2026, valid for 10,000 days. The build reads where it is, and its password, from `android/keystore.properties`. The key and that file are outside Git, and the key is in a folder outside the project. Without the file, release builds come out unsigned. |
| Signing, debug     | The debug key Android's tools made on this computer. For testing only.                                                                                                                                                                                                                            |
| Code shrinking     | On for release builds (R8).                                                                                                                                                                                                                                                                       |
| Permissions        | Internet only, which the app declares. AndroidX adds one more, `com.multiplayergamefordating.app.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`, which only the app itself can hold: it keeps the app's internal broadcasts private. No camera, location, contacts, storage or notifications.          |
| Network            | HTTPS only: plain HTTP is refused, and so is mixed content in the web view.                                                                                                                                                                                                                       |
| Backups            | Off, so the saved sign-in isn't copied to other devices.                                                                                                                                                                                                                                          |
| Links into the app | `com.multiplayergamefordating.app://app/<page>`, for the sign-up confirmation, password resets and invitations. Only four pages can be opened this way: home, log in, the password reset and invitations (`src/lib/appLink.ts`). The app opens once, and a link reaches the copy already open.    |
| Orientation        | Portrait on phones. Android 16 and later ignore that on tablets and foldables, where the layout works both ways.                                                                                                                                                                                  |
| Push notifications | None. Not built without your approval.                                                                                                                                                                                                                                                            |

**Web links (App Links) aren't set up.** Links such as `https://<your domain>/invite/...` would open the app directly, but that needs a domain, and a file on it that names the app's key. There's no domain yet.

## What Step 7 changed for Android

Nothing in `android/`. Step 7's changes are in the web app, which `npx cap sync` copies in:

- **Coming back to the front** already refreshed the login and caught up. Since Step 7 it also checks that the account still exists, at most once a minute, and logs out, saying why, if it was deleted on another device.
- **Every screen** was checked at phone and tablet sizes in three languages ([mobile testing](mobile-testing.md)).

## Not tested

- **On a phone, a tablet or an emulator.** Nothing on this page has been seen running. [The checklist](final-manual-testing-checklist.md#on-a-real-android-phone) lists what to try first.
- **The release build after shrinking.** R8 can remove code an app needs at run time. No release build has been run yet, so this hasn't been seen either way.
- **Google Play:** no upload, no internal testing, no pre-launch report.
- **Registration with Google** for installs in Brazil.

## Next

1. **Register the app with Google**, or create the app on Google Play, under the client's account: the Android route in [outstanding decisions](outstanding-client-decisions.md#3-accounts-and-settings). Google asks for the release key's SHA-256 fingerprint, above. It isn't secret.
2. **Install the release APK on a phone** and go through [the checklist](final-manual-testing-checklist.md#on-a-real-android-phone).
3. **Upload the App Bundle to internal testing**, once you approve publishing.
4. **Keep the key safe:** back up the signing folder somewhere private. Every update has to be signed with it.
