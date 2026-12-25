# Installing the test app on the client's phone in Brazil: the developer-verification block, and how to clear it

25 December 2026 (UTC). For the project owner. I checked Google's own pages on 25 December 2026; the links are at the end. **Nothing here has been done.** No account was opened, nothing was bought, and nothing was registered. The client's Portuguese version is `REGISTRO-DO-APP-ANDROID-pt-BR.md`, in this folder. It is a draft and has not been sent.

## The problem

- **What happened.** On 12 December 2026 the client's phone in Brazil refused an APK: "O app foi bloqueado para proteger seu dispositivo. O Play Protect nunca viu um app desse desenvolvedor."
- **Why.** Since **30 September 2026**, certified Android phones running Android 8 or later in Brazil, Indonesia, Singapore and Thailand only install apps whose **package name is registered by a verified developer**. Google plans to roll this out worldwide in 2027.
- **What fixes it.** Nothing inside the APK changes this. Google has to know the package name and the key that signs it.

## What has to be registered

| Fact                                   | Value                                                                                                                                                                                       |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The APK in the client folder           | `TEST-multiplayergame-1.0-test.10-release.apk`, SHA-256 `cf75615a…6907f`                                                                                                                    |
| Its package name                       | **`com.multiplayergamefordating.app.test`** (checked with `aapt2`)                                                                                                                          |
| Its signing certificate, SHA-256       | `34:AE:55:6A:E6:8F:3B:D6:2A:E5:9D:2E:96:25:EC:C4:76:1B:61:8B:A4:F8:C3:47:97:5B:AC:D0:A7:CF:3F:0D` (checked with `apksigner`; the release key, the same as every release build since 12 Dec) |
| The real app's package name, for later | `com.multiplayergamefordating.app`. It is **separate**: registering it does not cover the test app, and registering the test app does not cover it                                          |

**Correction to `docs/native-apps.md`.** That guide, written on 12 Dec, said to register `com.multiplayergamefordating.app`. The client tests the TEST app, which has its own package name (`….test`), so **that** is the name to register now. I have corrected the guide.

**A risk to know before choosing.** A free limited-distribution account accepts **only package names Android has never seen**. Both names may already count as seen:

- `com.multiplayergamefordating.app`: the client's phone tried to install it on 12 Dec.
- `com.multiplayergamefordating.app.test`: your own phone installed test.4 on 23 Dec.

Only the console can say which names it will accept. Plan for the fallback in route 1, step 8.

## The routes

| Route                                                                | Cost                                   | Accounts                                                                                                             | Works for the test app?                                                                     | Play Protect            |
| -------------------------------------------------------------------- | -------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ----------------------- |
| **1. Limited-distribution account** in the Android Developer Console | Free                                   | A Google account of the client's with 2-Step Verification and a payments profile (legal name and address). **No ID** | Yes, if the console accepts `….test` (see the risk above). Up to 50 phones, each authorized | Stays on                |
| **2. Install with ADB**, over a USB cable                            | Free                                   | None                                                                                                                 | Yes. Google's FAQ says apps installed with ADB don't need verification                      | Stays on                |
| 3. Full Android Developer Console account                            | **US$25** once                         | The client's, with a **government photo ID and proof of address**                                                    | Yes, including a name already seen, by uploading a proof APK                                | Stays on                |
| 4. Google Play Console, internal testing                             | **US$25** once, with an identity check | The client's                                                                                                         | **Not as built.** The TEST kit refuses to make app bundles, by design ("never for a store") | Stays on                |
| 5. The phone's "advanced flow"                                       | Free                                   | None                                                                                                                 | Yes, after a 24-hour wait                                                                   | **Relaxed** by the user |

**My recommendation.**

- **For the client's test:** route 1 in a client-owned Google account. It's free, needs no ID, keeps Play Protect on, and also covers test.11 and later builds signed with the same key.
- **If the client wants to start before the registration finishes, or the console refuses the name:** route 2. It needs nothing from Google.
- **For the real app:** route 4, as I recommended on 13 Dec. Creating the app in the Play Console registers `com.multiplayergamefordating.app` automatically, and Google says a name already used outside Play can still be used on Play. That is a later decision, and a purchase.
- **Route 5:** our documents don't ask the client to use it. It turns off a protection, and Google's page warns that scammers ask people to turn it on.

**One precaution, not confirmed by Google.** Google's pages don't say whether a Google account that holds a limited-distribution console account can later own a Play Console account too, and the plan can't be changed after the account is created. The client could use a separate Google account of their own, kept for testing, for route 1. That keeps their main account free for the real app on Play.

## Route 1: the limited-distribution account (exact steps, for the client)

Done by the client, on a computer, with both test phones at hand. Google's pages give the labels in English, and the console may show them translated.

1. **Google account.** Choose the client-owned Google account (see the precaution above). Turn on **2-Step Verification** in it.
2. **Console.** From <https://developer.android.com/developer-verification>, open the **Android Developer Console** and sign in with that account.
3. **Plan.** Choose **Limited distribution**. This can't be changed later.
4. **Profile.**
   - Link or create a **Google payments profile**, which Google asks for the legal name and address. Google charges nothing for this account.
   - Give a contact e-mail. Google doesn't show it publicly.
   - No government ID is asked for.
5. **Register the package name.** On the **Packages** page:
   - **Package name:** `com.multiplayergamefordating.app.test`
   - **SHA-256 certificate fingerprint:** `34:AE:55:6A:E6:8F:3B:D6:2A:E5:9D:2E:96:25:EC:C4:76:1B:61:8B:A4:F8:C3:47:97:5B:AC:D0:A7:CF:3F:0D`

   The status becomes **In review**, then **Registered**, and Google sends an e-mail. Google doesn't say how long the review takes.

6. **Authorize the phones.** On the **Devices** page, once for each phone:
   1. Give the phone a name (for example "celular 1").
   2. Generate an authorization code. With the phone at hand, scan the QR code the console shows with it. Otherwise, send the link to the phone's owner; the link expires after **7 days**.
   3. On the phone, confirm you know and trust the developer named. The phone then shows a code.
   4. Type that code into the console and select **Add device**.

   The account holds 50 phones at a time. Removing a phone can't be undone; it has to be authorized again.

7. **Install** test.10 as in the client guide (`GUIA-DE-TESTES.md`, "Como instalar"), with Play Protect left on.
8. **If the console refuses the package name** (already seen or in use): stop. Don't try another name in the console. Tell the developer. The choices are then:
   - **(a) A new test ID.** I build a test.11 with a package name that has never been installed anywhere, for example `com.multiplayergamefordating.app.clienttest`. The client registers it **before** anyone installs it, and the old TEST app comes off the phones. This needs your approval for a new build and a new client folder. The server and the accounts aren't affected.
   - **(b) Route 2,** for this test.
   - **(c) Route 3:** the client pays US$25 and verifies their identity, then registers the seen name with a proof APK. The proof APK is described below.

## Route 2: ADB, with a cable (exact steps)

Done by the client or by someone they trust, on a Windows computer.

1. Download Google's free **SDK Platform-Tools** for Windows from <https://developer.android.com/tools/releases/platform-tools>, and unzip it.
2. On the phone, turn on **Developer options**: **Settings > About phone**, then tap **Build number** seven times.
3. In **Settings > System > Developer options**, turn on **USB debugging**.
4. Connect the phone with a USB cable, and on the phone allow this computer when it asks.
5. In the `platform-tools` folder, open a terminal and run:

   ```powershell
   .\adb.exe devices
   .\adb.exe install -r "C:\path\to\TEST-multiplayergame-1.0-test.10-release.apk"
   ```

   The first command must list the phone as `device`. The second must end with `Success`.

6. **Afterwards, turn USB debugging off again**, and Developer options too.

Play Protect stays on throughout. Updates (test.11 and later) need the cable again, until the app is registered.

## The proof APK, for routes 3 and 4 with a name already seen

Only needed if a full account (route 3) or the Play Console has to prove it holds a name Android has already seen. The console gives a short file to put inside an APK signed with the same key. Steps once the client has it (developer side, with your approval):

1. Make a copy of the test.10 kit folder, for example `multifulgame-test-build-1.0-test.10-proof`, so test.10 itself stays untouched.
2. Save the console's text as `tools\android-assets\adi-registration.properties` in that copy. Check that Windows didn't add `.txt` to the name. The kit's Gradle script takes the APK's assets from that folder, so the file lands at `assets/adi-registration.properties`.
3. Build the release APK only, with the kit's documented command, pointing `-PtestKit` at the copy.
4. Check the result:
   - `aapt2 dump badging` must show `com.multiplayergamefordating.app.test`.
   - `tar -xOf <apk> assets/adi-registration.properties` must print the console's text.
   - `apksigner verify --print-certs` must show `34ae556a…a7cf3f0d`.
5. Upload that APK in the console. It is for the console only: never install it or send it to anyone.

## What this does not change

- The TEST app still connects only to the TEST project, and test.10 stays as it is.
- Registration doesn't publish anything and doesn't put the app in the Play Store.
- Whatever the route, keep every build signed with the same release key. The client should hold a copy of it (`docs/native-apps.md`, "Build a release APK").

## Google's pages (read 25 December 2026)

- Timeline, regions and devices: <https://developer.android.com/developer-verification>
- Limited distribution: <https://developer.android.com/developer-verification/guides/limited-distribution> and <https://support.google.com/android-developer-console/answer/17131204>
- Choosing a plan, the US$25 fee, no plan change: <https://support.google.com/android-developer-console/answer/16640817>
- Full distribution and its identity documents: <https://developer.android.com/developer-verification/guides/full-distribution>
- Registering a package name and the proof APK: <https://developer.android.com/developer-verification/guides/android-developer-console> and <https://developer.android.com/developer-verification/guides/developer-console-api>
- The Play Console route: <https://developer.android.com/developer-verification/guides/google-play-console>
- FAQ (ADB, the advanced flow): <https://developer.android.com/developer-verification/guides/faq>
- The advanced flow on the phone: <https://support.google.com/android/answer/17588095>
