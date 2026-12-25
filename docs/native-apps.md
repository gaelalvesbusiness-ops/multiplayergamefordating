# The Android and iOS apps

Multiplayergame for dating has an Android app and an iOS app, made with [Capacitor](https://capacitorjs.com) 9. Each one is a real native project that carries the built web app inside it. Both share every screen, rule and Supabase call with the website, so a change to `src` changes all three.

The apps don't load anything from a server of their own, and never from `localhost` on your computer. The screens come from inside the app. Data comes from Supabase, over HTTPS and secure WebSockets only.

## Where it's up to

| Step                                               | Android                                                                                                                                                                                                                                                                                           | iOS                                                                                                                                |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Native project made and configured                 | Yes, in `android/`                                                                                                                                                                                                                                                                                | Yes, in `ios/`                                                                                                                     |
| Icons, start-up screen, link scheme                | Yes                                                                                                                                                                                                                                                                                               | Yes                                                                                                                                |
| Web app copied in (`cap sync`)                     | Yes                                                                                                                                                                                                                                                                                               | Yes                                                                                                                                |
| Compiled                                           | A debug APK on 11 December 2026, a signed release APK on 12 December, and an app bundle for Google Play on 13 December: see [Build](#build-the-android-app). All three again on 15 December, from Milestone 2's final web app: see [Android build](milestone-2/final-validation/android-build.md) | No: needs a Mac. A cloud Mac build is set up but hasn't run: see [Build the iOS app in the cloud](#build-the-ios-app-in-the-cloud) |
| Registered or uploaded to a store                  | No: see [When the phone blocks it](#when-the-phone-blocks-it)                                                                                                                                                                                                                                     | No                                                                                                                                 |
| Installed on a phone or emulator                   | No. The client's phone in Brazil blocked the debug APK: see [When the phone blocks it](#when-the-phone-blocks-it)                                                                                                                                                                                 | No                                                                                                                                 |
| Tested on a phone                                  | No                                                                                                                                                                                                                                                                                                | No                                                                                                                                 |
| CAMERA TEST app, for testing the camera on phones  | A debug APK built on 23 December 2026, not yet installed on a phone: see [The camera test apps](#the-camera-test-apps)                                                                                                                                                                            | A cloud workflow ready, not yet run                                                                                                |
| The standard TEST app with the camera (1.0-test.6) | Release and debug APKs built on 24 December 2026, for the developer, not sent and not yet installed on a phone: see [The standard TEST app with the camera](#the-standard-test-app-with-the-camera)                                                                                               | Not built                                                                                                                          |

## What's in them

| What            | Value                                                                                                                            |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Name            | Multiplayergame for dating. Under the icon, the phone may shorten it.                                                            |
| Language        | Brazilian Portuguese. The iOS app declares `pt-BR`, so its web view formats dates the Brazilian way.                             |
| App ID          | `com.multiplayergamefordating.app`. It can't change once the app is in a store: see [Changing the app ID](#changing-the-app-id). |
| Android         | Android 8.0 (API 26) and later. Built against API 37.                                                                            |
| iOS             | iOS 16 and later, iPhone and iPad                                                                                                |
| Plugins         | `@capacitor/app` (links, Back button, pause and resume), `@capacitor/keyboard`, `@capacitor/splash-screen`                       |
| Icon            | The logo's interlocked white ♀ and gold ♂ on glossy ruby. Adaptive on Android.                                                   |
| Start-up screen | The logo glowing on the app's dark ruby. Android 12 and later show the icon on that colour instead.                              |
| Status bar      | Light icons on the dark background. Pages stay clear of notches, status bars and home bars.                                      |
| Orientation     | Portrait on phones. Tablets turn freely.                                                                                         |
| Network         | HTTPS only. Plain HTTP is refused, and the website's content security policy applies in the app too.                             |
| Backups         | Off on Android, so a saved login can't be copied to another phone                                                                |

## Where the files are

| Path                     | What it is                                                                                                            |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| `capacitor.config.ts`    | App ID, name, colours and plugin settings for both apps                                                               |
| `android/`               | The Android Studio project                                                                                            |
| `ios/App/App.xcodeproj`  | The Xcode project. Plugins come through Swift Package Manager, so there's no CocoaPods step.                          |
| `codemagic.yaml`         | The cloud Mac builds: the iOS app for TestFlight, and the iOS CAMERA TEST app                                         |
| `android/camera-test/`   | What makes the Android CAMERA TEST app different from the real one: see [The camera test apps](#the-camera-test-apps) |
| `src/lib/nativeBuild.ts` | What each native build leaves out                                                                                     |
| `assets/`                | The icon and start-up screen artwork, as SVG and as the PNGs they were made from                                      |
| `src/native/setup.ts`    | What only the apps do: links, the Back button, the keyboard, pause and resume                                         |
| `src/lib/appLink.ts`     | The app's link scheme, and which pages a link may open                                                                |
| `src/lib/platform.ts`    | Whether this is an app or a browser, and which address email and invitation links use                                 |

`android/` and `ios/` are made by Capacitor, then edited. Keep them in version control. `npx cap sync` updates them without undoing the edits.

## After changing the web app

```sh
npm run build:native
```

This builds the web app and copies it into both projects. The apps only change when you run it, then build them again.

### What the apps leave out

The apps are built in a mode of their own (`vite build --mode native`, which `npm run build:native` and Codemagic's iOS build use). It leaves out content that must not be in a store app until it has been reviewed, so it isn't merely switched off but absent from the app:

The list is in one place, `src/lib/nativeBuild.ts`: `vite.config.ts` replaces each file in it with its stand-in.

- **Modo Casal's restricted packs of couples challenges** (the `intimate` pack, today). Each is replaced with an empty pack. The app then tells the database it can't show them, and the database never draws from them for that player's couple ([couples-mode.md](milestone-3/couples-mode.md#app-stores-and-the-law)).
- **View-once photos and the private camera** (Milestone 3 Step 5). `src/components/viewOncePhotos/index.tsx` is replaced with `leftOut.tsx`: the apps show no photo notice and no photos, and a photo turn says photos aren't in this app. There's no automatic image moderation yet, and the store apps ask for no camera permission, so photos stay out of them until both are decided ([view-once-photos.md](milestone-3/view-once-photos.md#the-android-and-ios-apps)).
- **The camera check**, a screen for trying the camera, is in no store build or website build.
- **Draft content awaiting the client's review** (the Kama Sutra draft collection and its draft pictures, 25 December). `DRAFT_FILES` in `src/lib/nativeBuild.ts` are replaced with empty stand-ins in the store apps and in a plain website build; only the development server, the TEST apps (`native-test`) and a website preview built with `MULTIFULGAME_SHOW_DRAFTS=true` keep them ([the catalogue](milestone-3/couples-activity-catalogue.md#added-on-25-december-local-only-in-no-build-sent-to-anyone)).

To check a build: search its output for `intimate.just_the_two_of_us`, `send_truth_or_dare_photo`, `getUserMedia` and `milk_and_water` (a draft activity), and look for a `CameraCheckPage` file and `.webp` files from `couple-activities-drafts`. None should be found. A website build has the first three, and no draft.

The **CAMERA TEST apps** are built in another mode, `native-test`, which keeps the photos and the camera check and still leaves out the restricted packs. They're never for a store: see [The camera test apps](#the-camera-test-apps).

A plain `npm run build` is for the website and keeps everything. Never copy a website build into the apps with `npx cap sync` alone.

## Build the Android app

### What you need

- Node.js 24 or newer. Capacitor's command-line tool needs it, even though the website builds with 22.
- Android Studio, or Google's command-line tools, with Android SDK Platform 37 and the SDK licence accepted (`sdkmanager --licenses`).
- Java 21 or newer. Android Studio's own Java (`C:\Program Files\Android\Android Studio\jbr`, Java 25) works.
- `JAVA_HOME` and `ANDROID_HOME` set. Open a new terminal after setting them: ones that were already open don't see the change.

### Build a debug APK

In PowerShell, in the project folder:

```powershell
npm run build
npx cap sync android
cd android
.\gradlew.bat assembleDebug
```

The first build downloads Gradle and the Android libraries, and took about 2 minutes 20 seconds on the development computer. The APK ends up at:

```
android\app\build\outputs\apk\debug\app-debug.apk
```

A debug APK is signed with a key made on this computer, and can be debugged. It's for your own testing: give testers the [release APK](#build-a-release-apk) instead.

The build prints two warnings, neither from this project's code: the Android Gradle Plugin uses a Gradle method that Gradle 11 will remove, and Capacitor's own Java code has unchecked operations.

### Build a release APK

The release APK is the one to give testers. It's signed with the app's own key instead of this computer's debug key, it can't be debugged, and its code is shrunk, so it's smaller than the debug one: about 6 MB, most of it the start-up screen's images.

The key is outside the project, in `C:\Users\root\Documents\multiplayergame-for-dating-signing\`:

- `release.jks` is the key, made on 12 December 2026 and valid for 10,000 days.
- `keystore.properties` says where the key is and holds its password. The build reads a copy of it at `android\keystore.properties`. Neither goes into version control.

Back that folder up somewhere private, such as a password manager. Once the app is registered with Google or is in a store, every update has to be signed with this key, and a lost key or password can't be recovered.

```powershell
npm run build:native
cd android
.\gradlew.bat assembleRelease
```

The APK ends up at `android\app\build\outputs\apk\release\app-release.apk`. Without `android\keystore.properties` the build still works, but the APK is unsigned and phones won't install it.

Google asks for the key's SHA-256 certificate fingerprint when you register the app. It isn't secret:

```
34:AE:55:6A:E6:8F:3B:D6:2A:E5:9D:2E:96:25:EC:C4:76:1B:61:8B:A4:F8:C3:47:97:5B:AC:D0:A7:CF:3F:0D
```

The release and debug APKs are signed with different keys, so a phone that has one installed has to uninstall it before it can install the other.

### Build an app bundle for Google Play

Google Play takes an app bundle (`.aab`) instead of an APK, and makes the APK for each phone from it. It's signed with the same key:

```powershell
npm run build:native
cd android
.\gradlew.bat bundleRelease
```

It ends up at `android\app\build\outputs\bundle\release\app-release.aab`, about 6 MB. The latest was built on 15 December 2026 ([Android build](milestone-2/final-validation/android-build.md)). The first was built on 13 December 2026, version 1.0 (build 1), from the same code as the release APK. It hasn't been uploaded anywhere.

Play re-signs the apps it hands out with a key of its own, and this key becomes the **upload key**, which proves an upload came from you. So the app signing fingerprint Play shows is different from the one above. [App Links](#links-on-the-web-that-open-the-app) need Play's.

Play refuses a build number it has already had. Before building the next upload, raise `versionCode` in `android/app/build.gradle`, and `versionName` if the version people see should change too.

### Install it on an Android phone

**With a USB cable:**

1. On the phone, open **Settings > About phone** and tap **Build number** seven times. This turns on **Developer options**.
2. In **Settings > System > Developer options**, turn on **USB debugging**.
3. Connect the phone, and allow this computer when it asks.
4. Run:

   ```powershell
   & "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" install -r android\app\build\outputs\apk\release\app-release.apk
   ```

**Without a cable:** copy `app-release.apk` to the phone, by email or through Google Drive for example, and open it. Android asks you to allow installs from that app (**Install unknown apps**). Allow it, install, then turn the setting off again. In Brazil, and from 2027 everywhere, the phone then blocks it until the app is registered: see the next section.

To install a newer build over an older one, both have to be signed with the same key.

### When the phone blocks it

Since 30 September 2026, Android phones with Google's apps in Brazil, Indonesia, Singapore and Thailand check who made an app before installing it, and Google plans to do the same everywhere in 2027. An app from a developer Google doesn't know gets blocked. On the client's phone the message was "O app foi bloqueado para proteger seu dispositivo. O Play Protect nunca viu um app desse desenvolvedor."

Nothing in the APK can change that: Google has to know who the developer is. Some versions of the message hide **Instalar mesmo assim** under **Mais detalhes**. Otherwise, the ways past it, best first:

| Way                                                                                                                                                                                                                   | Cost                               | What it takes                                                                                                                                                                                                                                                                                                                 |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Register the app in the [Android Developer Console](https://developer.android.com/developer-verification) with a [limited distribution account](https://support.google.com/android-developer-console/answer/17131204) | Free, no ID                        | A Google Account with 2-Step Verification and a payments profile. Register `com.multiplayergamefordating.app` with the SHA-256 fingerprint above. Up to 50 phones: each tester opens a link from the console, confirms they know and trust you, and you enter the code their phone shows. They then install the APK as usual. |
| Google Play internal testing                                                                                                                                                                                          | US$25 once, with an identity check | A Play Console account. Create the app, then upload the [app bundle](#build-an-app-bundle-for-google-play), which is already built, as an internal testing release, and add the testers' Google accounts. Testers install from the Play Store with no warning, and Play registers the app itself.                             |
| ADB, with a cable                                                                                                                                                                                                     | Free                               | The cable steps above. Google exempts ADB installs.                                                                                                                                                                                                                                                                           |
| The advanced flow, on the phone                                                                                                                                                                                       | Free                               | In **Developer options**, allow apps from unverified developers, then a one-time 24-hour wait. Google means it for experienced users and warns against doing it because someone asked.                                                                                                                                        |

**Which package name (corrected 25 December 2026).** The table above names the real app's ID. The TEST apps the client tests have their own package name: `com.multiplayergamefordating.app.test` for the release TEST APK (`….test.debug` for the debug one). A test APK installs only once **that** name is registered. Registering one name doesn't cover the other. A limited distribution account accepts only names Android has never seen, and both may already count as seen: the client's phone tried to install the real ID on 12 December, and a test.4 was installed on a phone on 23 December. The exact steps, the fallbacks and Google's sources are in `docs/milestone-3/technical-closure/ANDROID-DEVELOPER-VERIFICATION-PROCEDURE.md`.

The app will be registered under the client's Google account, since they own it (decided 13 December 2026). Whichever way they choose, every build has to be signed with the key above, so they should have a copy of it too.

Before choosing, from [Google's help](https://support.google.com/android-developer-console/answer/16640821) and [the Play Console guide](https://developer.android.com/developer-verification/guides/google-play-console):

- **A limited distribution account only takes app IDs Android has never seen.** For one of those, the SHA-256 fingerprint above is enough. It can't take an ID over from a Play account. An ID that's already known needs an APK with a file Google provides, signed with the key, as proof of holding it.
- **Google doesn't say whether an app registered with a limited distribution account can move to Google Play later.** If the app is headed for Google Play, starting there avoids the question.
- **Creating the app in the Play Console registers it.** No separate registration is needed.
- **Each tester link for a limited distribution account lasts 7 days**, and the console holds 50 phones at a time. Removing one can't be undone.
- **On Play, someone else can do the uploading.** The client can invite another Google account into their Play Console with permission to release to testing tracks, so that person can upload new builds without their password.

### An emulator

The development computer is a cloud virtual machine, and the emulator can't start there: its check (`emulator-check accel`) reports that the Android Emulator hypervisor driver isn't installed, and that Hyper-V isn't available inside a virtual machine. Installing the driver is a change to the whole computer, may not work inside a virtual machine, and the emulator would also need more free memory than the computer usually has. A real phone is the better test.

## Build the iOS app

Apple only lets Xcode build iOS apps, and Xcode only runs on a Mac. The iOS project is ready, but it hasn't been built or opened in Xcode. Expect to fix small things the first time.

Without a Mac, a Mac in the cloud can build it and send it to TestFlight: see [Build the iOS app in the cloud](#build-the-ios-app-in-the-cloud).

### What you need

- A Mac with the current Xcode from the App Store, opened once so it can install its extra parts
- Node.js 24 or newer
- An Apple ID. A free one can put the app on an iPhone connected to the Mac, for 7 days at a time. Anyone testing on their own iPhone elsewhere, such as the client, needs TestFlight, which needs the paid Apple Developer Program membership.

### Run it

1. Copy the project to the Mac, without `node_modules`. Using Git is easiest.
2. Create `.env.local` with the same two Supabase values as on Windows.
3. In Terminal, in the project folder:

   ```sh
   npm ci
   npm run build
   npx cap sync ios
   npx cap open ios
   ```

4. Xcode opens. Wait for it to finish fetching packages; the bar at the top shows progress.
5. Click **App** at the top of the file list, then **Signing & Capabilities**. Tick **Automatically manage signing** and choose your **Team**. If Xcode says the bundle identifier isn't available, change it to something of your own, such as `com.yourname.multiplayergamefordating`. That only affects this copy, but you'd then have to use it everywhere listed in [Changing the app ID](#changing-the-app-id) for links to work.
6. Choose an iPhone simulator, or your own iPhone connected by cable, at the top of the window, and press **Run** (the triangle).
7. On your own iPhone, the first time: **Settings > General > VPN & Device Management**, then trust your developer certificate. iOS 16 and later also need **Settings > Privacy & Security > Developer Mode** turned on.

## Build the iOS app in the cloud

[Codemagic](https://codemagic.io) can build the iOS app on one of its Macs, sign it, and upload it to App Store Connect. From there, the client installs it on their iPhone with TestFlight, Apple's app for testing apps. `codemagic.yaml`, in the project folder, says how. Everything below works from a browser on Windows.

It hasn't run yet. It needs accounts that only you or the client can open, so expect to fix small things the first time.

**Checked again on 25 December 2026, on Windows (no build).**

- **Plugins and configuration:** the plugins in `Package.swift` match `package.json`, and `ios/App/App/capacitor.config.json` matches `capacitor.config.ts`.
- **No camera or microphone in the App Store build:** a `--mode native` build contains no `getUserMedia`, no photo functions, no intimate pack, no draft and no moderation console. The camera asks for video only, so no microphone string is ever needed.
- **Milestone 3 needed nothing new in `ios/`.**
- **One gap: no iOS TEST app.** This workflow builds the real app against whichever project the `supabase` group names, and the live project doesn't have Milestone 3's database. An iOS counterpart of the Android TEST app (`…app.test`, test project only, internal TestFlight) would need the owner's decision and a second App Store Connect record. It isn't set up.

The client's guide, in Portuguese, is [IOS-SETUP-GUIDE.md](milestone-3/local-completion/IOS-SETUP-GUIDE.md).

### What it needs

| What                        | Cost                | Why                                                                                                                      |
| --------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| The Apple Developer Program | US$99 a year        | TestFlight and signing need it. Join in the name of whoever will own the app in the App Store, usually the client.       |
| A private Git repository    | Free                | Codemagic builds from GitHub, GitLab or Bitbucket. [Version control](version-control.md) explains how to set one up.     |
| A Codemagic account         | Free for one person | The free plan includes 500 minutes a month on its Macs, one build at a time. Builds only start when someone starts them. |

### Set it up once

**At Apple.** The Apple Developer Program has to be active first.

1. In [Certificates, Identifiers & Profiles](https://developer.apple.com/account/resources/identifiers/list), add an **App ID** of type **App**, with the explicit bundle ID `com.multiplayergamefordating.app`. It needs no extra capabilities.
2. In [App Store Connect](https://appstoreconnect.apple.com), under **Apps**, add a **New App**: iOS, named Multiplayergame for dating, primary language Portuguese (Brazil), the bundle ID from step 1, and any SKU, such as `multiplayergamefordating`. Then open **App Information** and note its **Apple ID**, a number.
3. Under **Users and Access > Integrations > App Store Connect API**, make a **team key** with the **App Manager** role. The first time, the account holder has to request access there. Note the **Issuer ID** and **Key ID**, and download the `.p8` file. Apple only lets you download it once. Keep it private: it can upload builds and change the app.

**At Codemagic.**

4. Put the project in the private repository, as [version control](version-control.md) explains. `.gitignore` already leaves out `.env.local`, `node_modules`, the builds and `android\keystore.properties`, and the Android key is outside the project folder.
5. Sign up at Codemagic and add the repository as an application. Codemagic finds `codemagic.yaml` itself.
6. In the team settings, under **Team integrations > Developer Portal**, add the key from step 3 with its Issuer ID, Key ID and `.p8` file. Name it `multiplayergame` exactly: that's the name `codemagic.yaml` uses.
7. Under **codemagic.yaml settings > Code signing identities > iOS certificates**, **Generate certificate**, of type **Apple Distribution**, with that key. Download it with its password and keep it with the Android key: Codemagic only offers it once.

**Back at Apple.**

8. In Certificates, Identifiers & Profiles, add a **Profile**: **Distribution > App Store Connect**, for the App ID from step 1, with the certificate from step 7.

**Back at Codemagic.**

9. Under **iOS provisioning profiles**, **Fetch profiles**, and keep the one from step 8.
10. In the application's **Environment variables**, add these in two groups. Tick **Secret** on each: none of them is a password, because the app contains them anyway, but it keeps them out of the build logs.

    | Group       | Name                            | Value                                                                      |
    | ----------- | ------------------------------- | -------------------------------------------------------------------------- |
    | `supabase`  | `VITE_SUPABASE_URL`             | The same as in `.env.local`                                                |
    | `supabase`  | `VITE_SUPABASE_PUBLISHABLE_KEY` | The same as in `.env.local`                                                |
    | `supabase`  | `VITE_PUBLIC_APP_URL`           | Optional: the website's address, for [invitation links](#invitation-links) |
    | `app_store` | `APP_STORE_APPLE_ID`            | The number from step 2                                                     |

    Never the secret or `service_role` key. The build stops if it finds one.

### Build and send it

In Codemagic, open the application, **Start new build**, and choose the **iOS to TestFlight** workflow. It:

1. stops if a setting is missing
2. installs the packages and runs the tests
3. builds the web app and copies it into the iOS project
4. gives the build the next number after the latest one in TestFlight, starting at 1
5. builds and signs the app, and uploads it to App Store Connect

Apple then processes it before it appears under **TestFlight** in App Store Connect. Nothing is sent to the App Store.

### Let the client test it

1. In App Store Connect, under **TestFlight > Internal Testing**, add a group and add the client to it. Internal testers have to be users of the App Store Connect account; if they own it, they already are. With automatic distribution on, each new build reaches the group by itself. Otherwise add each build to the group.
2. They install **TestFlight** from the App Store and accept the invitation from their email. Each build works for 90 days.

Apple doesn't review builds for internal testers. People outside the account need Apple's beta review first: see the comment in `codemagic.yaml`.

### Made for the cloud build

- **The encryption question.** `Info.plist` sets `ITSAppUsesNonExemptEncryption` to false, so TestFlight doesn't stop each build to ask about encryption. The app's only encryption is the HTTPS that iOS itself provides, which Apple exempts. The account owner is the one declaring it, so check it's still true before the App Store, and change it if the app ever adds encryption of its own.
- **A shared scheme**, in `ios/App/App.xcodeproj/xcshareddata/xcschemes/App.xcscheme`. It tells a Mac that has never opened the project how to build the app. Xcode makes a private one for whoever opens the project, but the cloud Mac never opens it. Keep it in version control.
- **Build numbers.** The cloud build sets `CURRENT_PROJECT_VERSION` itself, only on its own copy. The version people see, 1.0, is `MARKETING_VERSION` in Xcode.

## The camera test apps

Separate apps, named **CAMERA TEST**, for trying the private camera and view-once photos on real phones, against the **test** Supabase project only. They were added with Step 5's corrections on 23 December 2026. They're never for a store, and the real apps above are built exactly as before.

|                             | The real apps                              | The CAMERA TEST apps                                                            |
| --------------------------- | ------------------------------------------ | ------------------------------------------------------------------------------- |
| App ID                      | `com.multiplayergamefordating.app`         | `com.multiplayergamefordating.app.cameratest`, so both can be on one phone      |
| Name on the phone           | Multiplayergame for dating                 | CAMERA TEST                                                                     |
| Camera                      | Never asked for                            | Asked for the first time the player opens the app's camera                      |
| Web app                     | `npm run build:native-web` (mode `native`) | `npm run build:camera-test-web` (mode `native-test`)                            |
| Photos and the camera check | Left out                                   | Kept                                                                            |
| Supabase project            | `.env.local`                               | The test project, from `.env.native-test.local`. The build refuses the real one |
| Android build               | Debug, release, app bundle                 | Debug only. Release builds and bundles are refused                              |
| iOS build                   | App Store, for TestFlight                  | Development, for registered iPhones, never uploaded                             |

**No new plugin.** Capacitor's web view passes the page's camera request to the phone, which asks the player. The camera's picture stays in the page's memory: nothing is written to the phone, and nothing goes to the gallery. See [view-once-photos.md](milestone-3/view-once-photos.md#the-android-and-ios-apps).

### The Android CAMERA TEST app

You need what [Build the Android app](#build-the-android-app) needs, and:

- `.env.native-test.local` in the project's folder, with the test project's `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. Git ignores it.
- Capacitor's files from an earlier `npx cap sync android` (`android/app/src/main/assets/capacitor.config.json` and `capacitor.plugins.json`).

```sh
npm run build:camera-test-web
cd android
gradlew.bat -I camera-test/camera-test.init.gradle assembleDebug      # Windows
./gradlew -I camera-test/camera-test.init.gradle assembleDebug        # macOS, Linux
```

The app is `android/camera-test/build/gradle/app/outputs/apk/debug/app-debug.apk`. Install it as in [Install it on an Android phone](#install-it-on-an-android-phone). The same registration limits apply to it.

- **What makes it different** is all in `android/camera-test/`:
  - `camera-test.init.gradle`, the Gradle script;
  - `AndroidManifest.xml`, which adds `CAMERA` and says a camera isn't required to install it;
  - `res/values/strings.xml`, with its name.
- **Gradle builds it into `android/camera-test/build`**, so the real app's files in `android/app/build` are never replaced. Git ignores the build folder.

### The iOS CAMERA TEST app

The `ios-camera-test` workflow in `codemagic.yaml`, on Codemagic's Mac. On that Mac's copy of the project, it gives the app:

- its own bundle identifier;
- the name CAMERA TEST;
- `NSCameraUsageDescription`, the sentence iOS shows when it asks for the camera.

The repository's iOS project stays the App Store one, with no camera string. Once set up, it needs:

1. Apple's developer membership, and the identifier `com.multiplayergamefordating.app.cameratest` registered in it.
2. The iPhones to test on, registered in the same account: a development build installs only on those.
3. In Codemagic, an environment group named `supabase_camera_test`, with the test project's `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. Never the real project's, and never a secret key.
4. Start the workflow, then download the `.ipa` from the build's page and install it on a registered iPhone.

It has never run: there's no Apple membership or Codemagic account yet.

### The standard TEST app with the camera

From **1.0-test.6** (24 December 2026), the standard TEST app has the photos, the camera and the camera check itself, so testers need only one app. It's built from a kit outside the repository, `C:\Users\root\Documents\multifulgame-test-build-1.0-test.6\`, whose README has the commands:

- its web app is built by `tools\build-standard-web.mjs`, in vite's `native-test` mode, pointed at the **test** project, which refuses a build that names the live project;
- its Gradle script (`tools\test-build.init.gradle`) gives the app the standard TEST IDs, `…app.test` and `…app.test.debug`, builds into the kit's own folder, and adds the camera permission from `android/camera-test/AndroidManifest.xml` (`-PcameraManifest`), with a camera not required; it refuses bundles and publishing;
- `android/` itself isn't changed: the real app still asks only for the internet, and `android/app/build` isn't touched.

The app updates test.5's standard TEST apps in place. It's never for a store: the real apps are built exactly as before. No iOS equivalent was built.

### Using them

- **The camera check.** On the Profile page, **Camera check (test build)** opens the camera check. It runs the same camera as a photo turn, and lists what happened. "Check it, without sending" checks the photo the way the server would, and sends nothing. It works before the photos' migrations are on the test project.
- **Photo turns** work once the photos' migrations are on the test project and its switches (`truth_or_dare`, `view_once_photos`, `private_camera`) are on there. That needs approval.
- **Links.** Both apps answer the same link scheme. If both are installed, the phone asks which one opens a sign-up or invitation link.
- **Afterwards**, uninstall it. It's a test app, signed with this computer's debug key.

## Links into the app

The apps open links that start with `com.multiplayergamefordating.app://app/`. Android's manifest and iOS's `Info.plist` register it. Only these pages can be opened that way, and anything else is ignored:

| Link                                                     | Used for                 |
| -------------------------------------------------------- | ------------------------ |
| `com.multiplayergamefordating.app://app/login`           | Confirming a new account |
| `com.multiplayergamefordating.app://app/reset-password`  | Choosing a new password  |
| `com.multiplayergamefordating.app://app/invite#…`        | Invitations              |
| `com.multiplayergamefordating.app://app/couple/invite#…` | Modo Casal partner links |
| `com.multiplayergamefordating.app://app/`                | Home                     |

### Email links

When someone registers or asks for a new password in the app, Supabase's email links bring them back to the app instead of the website. The app then starts that page again, the way a browser would open it, and the same code as the website checks the link:

- A link that works logs them in, or lets them choose a new password.
- A link that has expired or been used says so, and offers a new one.
- A link can't move someone who's logged in into a different account.
- The login details in the link are taken out of the address straight away. The app remembers which links it has opened only as a fingerprint, so an opened link isn't opened twice.

Open the email **on the phone with the app**. If someone confirms their account from a computer instead, it's still confirmed, but the computer can't open the app: they can then log in on the phone as usual. A password reset link only works on the phone.

### Supabase settings for the apps

In the Supabase dashboard, under **Authentication > URL Configuration**, add this to **Redirect URLs**, next to your website's address:

```
com.multiplayergamefordating.app://app/**
```

If you added `com.multifulgame.app://app/**` before, replace it: that was the apps' ID until 11 December 2026.

Without it, Supabase sends email links to the **Site URL** instead, and they open the website rather than the app. Leave the Site URL as the website's address. Nothing else in Supabase needs to change for the apps: they use the same project, publishable key, rules and email settings as the website.

### Invitation links

Invitation links are for friends, who may not have the app. So the apps make links to the website, if they know where it is. Set `VITE_PUBLIC_APP_URL` in `.env.local` to the website's address, such as `https://play.example.com`, before `npm run build:native`.

Modo Casal's partner links work the same way, at `/couple/invite`.

Without it, the apps make `com.multiplayergamefordating.app://app/invite#…` (or `…/couple/invite#…`) links. These only open on a phone with the app installed, and most messaging apps don't make them tappable.

### Links on the web that open the app

Ordinary `https://` links that open the app when it's installed, and the website when it isn't, are called App Links on Android and Universal Links on iOS. They need the website deployed on its own domain, with two files on it that name the apps and their signing keys. They aren't set up yet. Once the domain and the release signing keys exist:

1. Android: publish `/.well-known/assetlinks.json` with the app ID and the release key's SHA-256 fingerprint, and add an `https` intent filter with `android:autoVerify="true"` to `AndroidManifest.xml`.
2. iOS: publish `/.well-known/apple-app-site-association`, and add **Associated Domains** in Xcode. This needs a paid Apple Developer membership.
3. Point email and invitation links at the website's address in the apps too, in `src/lib/platform.ts`.

## How the apps behave

| What                    | How                                                                                                                                                                                                                                                                                                                                      |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Android Back button     | Goes back a page. From Home, or the first page opened, it puts the app in the background, as Android apps usually do.                                                                                                                                                                                                                    |
| Keyboard                | The page shrinks to the space above it, and the tab bar steps aside until it closes                                                                                                                                                                                                                                                      |
| Going to the background | The app stops refreshing the login until it's back. In the CAMERA TEST apps, the only ones with photos, it also turns the camera off and closes an open photo (`app-paused`).                                                                                                                                                            |
| Coming back             | It refreshes the login if it's about to expire, fetches anything it missed, and checks the live connection. If that went quiet while the phone was paused, it reconnects at once. Since Step 7 it also checks, at most once a minute, that the account still exists: if it was deleted on another device, the app logs out and says why. |
| No connection           | The same notices as the website. Live updates reconnect by themselves, and the app checks every few seconds until they do.                                                                                                                                                                                                               |
| Logging in              | Stays logged in after the app is closed, like the website                                                                                                                                                                                                                                                                                |
| Logging out             | Clears the login from the phone, even without a connection                                                                                                                                                                                                                                                                               |

## Changing the app ID

It's `com.multiplayergamefordating.app`, to match the app's name. It was `com.multifulgame.app` until 11 December 2026. Change it only before anything goes to a store: after that, a different ID is a different app. It appears in:

- `capacitor.config.ts` (`appId`)
- `android/app/build.gradle` (`namespace` and `applicationId`), the folder of `MainActivity.java`, its `package` line, and `android/app/src/main/res/values/strings.xml`
- `ios/App/App.xcodeproj` (**Bundle Identifier** in Xcode) and `ios/App/App/Info.plist` (`CFBundleURLSchemes`)
- `src/lib/appLink.ts` (`APP_LINK_START`) and its tests
- Supabase's redirect URLs

## Changing the icon or start-up screen

Edit the SVGs in `assets/`, then export each to a PNG of the same name and size.

- `icon-only` is the whole icon, for iOS and older Android phones: the logo's symbols on a full-bleed ruby square, which the phone rounds off.
- Android's adaptive icon puts `icon-foreground` (the symbols alone, on transparent, inside the middle circle no phone's mask cuts off) on `icon-background`.
- `splash` is the start-up screen, with everything important near the middle, because phones crop the edges.

The images in both projects were rendered straight from these SVGs, at the sizes the projects already had:

| Where                                            | What                                                                                                    |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| `android/app/src/main/res/mipmap-*`              | `ic_launcher` and `ic_launcher_round` at 48 dp, the two adaptive layers at 108 dp, from mdpi to xxxhdpi |
| `android/app/src/main/res/drawable*/splash.png`  | The start-up screen, upright and sideways, at each density                                              |
| `ios/App/App/Assets.xcassets/AppIcon.appiconset` | One 1024 px icon                                                                                        |
| `ios/App/App/Assets.xcassets/Splash.imageset`    | Three 2732 px start-up images                                                                           |

Capacitor's tool can make them from the PNGs too:

```sh
npx @capacitor/assets generate --android --ios --assetPath assets
```

Check what it changes before keeping it. Version 4.0.0 wraps the adaptive icon's layers in a 16.7% inset, which shrinks the symbols to about two-thirds; adds dark-mode and low-density copies of every start-up image, about 13 MB more on Android; and gives the iOS start-up images new names.

The start-up colour, `#2a0616`, is set in two places: `backgroundColor` in `capacitor.config.ts` (twice), and `night` in `android/app/src/main/res/values/colors.xml`. Run `npm run build:native` after changing either.

## Known limitations

- **Not installed or tested on a phone yet.** Android has debug and release builds and an app bundle for Google Play, and Brazilian phones block the APKs until the app is registered with Google. iOS hasn't been built: its cloud build is ready to set up. See [Where it's up to](#where-its-up-to).
- **The CAMERA TEST apps haven't been on a phone.** The Android one is built. The iOS one needs Apple's membership and Codemagic. See [The camera test apps](#the-camera-test-apps).
- **Registering in the app hasn't been tried.** Supabase's built-in email only reaches your Supabase team, two emails an hour. [Set up SMTP](deployment.md#3-set-up-email) first.
- **The login is kept in the web view's storage**, inside the app's private folder, as on the website. It isn't in the phone's Keychain or Keystore. Backups are off on Android so it can't leave the phone that way.
- **Invitation links need the website's address** (`VITE_PUBLIC_APP_URL`) to work for friends without the app.
- **No App Links or Universal Links yet**, which need a domain. See above.
- **No notifications.** Players still only find out it's their turn with the app open. Apple may want something like this before accepting the app: see [App stores](app-stores.md).
- **`npm audit` reports a problem in `tar`**, which Capacitor's command-line tool uses to unpack its own templates. It's only used while developing, never in the apps, and there's no fixed version within Capacitor 9's range yet.
