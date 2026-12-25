# Push notifications

Milestone 2, remaining features. Written on 25 December 2026. Back to [the overview](README.md).

A notice on the player's phone when something new waits for them in the app. **Switched off** with the `push_notifications` switch and applied to no project. The `push` function is not deployed, and there's no Firebase project or Apple key yet.

**Private by design.** The text says only that there's something new: "New match. You have a new match. Open the app to see it." It never carries a name, a message, a photo or what kind of game. It's in the player's language: Portuguese, English or Spanish, and Portuguese for any other. Someone glancing at a locked phone learns nothing about whom the player talks to.

## When one is sent

| Kind       | When                                                                                                                              | To               |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| Match      | A new match                                                                                                                       | Both players     |
| Invitation | A match asks to do something together; an invitation to Entre Nós or Verdade ou Desafio; a Modo Casal invitation sent to a player | The one invited  |
| Message    | A message in a match's conversation                                                                                               | The other player |

A notification is queued only if **all** of these hold:

- the switch is on;
- the player isn't suspended;
- the player has registered a phone;
- they want that kind;
- they haven't had one of the same kind in the last 10 minutes. A busy conversation gives one notice, not one per message.

**Nothing is sent to a player** who has turned notifications off, who has no phone, or while they're suspended. Blocking ends the match and the conversation, so nothing more comes from the blocked player.

## What players see

A **Notifications** section in **Profile**, while the switch is on:

- **In the Android and iOS apps built for notifications:**
  - the phone's state ("On for this phone" or "Off for this phone");
  - **Turn on for this phone** and **Turn off for this phone**.

  The phone's own permission prompt appears **only when the player presses Turn on**, never by itself. If the player refused it, the section says notifications are blocked in the phone's settings, and that they can allow the app's notifications there.

- **In an app built without notifications:** "This version of the app can't receive notifications yet." The app never asks anything.
- **On the website:** notifications come in the Android and iPhone apps, and the choices below are for them.
- **What to tell you about:** New matches; Invitations (interactions, games and Modo Casal); Messages. Each one is saved as soon as it changes, and applies to every phone the player registered. Above them, how many phones get the player's notifications.
- **Logging out** removes this phone from the player's notifications. Deleting the account removes all of them.
- **Tapping a notification** opens the app on Matches.

| Website, English                                          | Website, Portuguese                                  |
| --------------------------------------------------------- | ---------------------------------------------------- |
| ![Notifications](screenshots/notifications-phone-web.png) | ![Notificações](screenshots/notifications-pt-BR.png) |

These screenshots come from the local backend, in Chrome. **The phone version of this section has not been seen on a phone:** no physical-device test took place.

## How it works

1. **Queue.** The app registers the phone's token (`register_push_device`). A player has at most 5 phones: a sixth replaces the one seen longest ago. A token another account had moves to the new one, because the phone is theirs now.
2. **The database queues notifications** in `private.push_outbox`, from triggers on matches, interactions, messages, quiz and Verdade ou Desafio invitations, and Modo Casal invitations.
3. **Send.** A scheduler calls the `push` Edge Function, for example every minute, with `Authorization: Bearer <PUSH_CRON_SECRET>`. The function:
   - takes up to 50 waiting notifications (`push_claim`, with the secret key only);
   - sends each one to each of the player's phones, through Firebase Cloud Messaging (HTTP v1) for Android and APNs (token-based, with a `.p8` key) for iPhone;
   - reports back (`push_report`).
4. **Retries and clean-up.**
   - A notification that failed is tried again after 5 minutes, up to 5 times.
   - A token that Google or Apple says is gone is forgotten.
   - Sent notifications are deleted after 2 days; unsent ones after a day.
5. **Logs:** the function logs counts only. It never logs a token, a player or a text.

## Settings of the `push` function

These are secrets on the Supabase project, never in the app. `supabase/functions/.env.example` describes each one.

| Setting                                                                                 | Where it comes from                                                                                                                 |
| --------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `PUSH_PROVIDER`                                                                         | `none` (sends nothing), `test` (only marks `test-` tokens as sent, calls nothing), or `live`                                        |
| `PUSH_CRON_SECRET`                                                                      | Made up: 32 or more letters, digits, `-` or `_`. The scheduler sends it                                                             |
| `FCM_SERVICE_ACCOUNT`                                                                   | Firebase console → Project settings → Service accounts: a JSON key for the Firebase Cloud Messaging API                             |
| `APNS_TEAM_ID`, `APNS_KEY_ID`, `APNS_PRIVATE_KEY`, `APNS_BUNDLE_ID`, `APNS_ENVIRONMENT` | Apple Developer → Keys: an APNs key (`.p8`). Use `production` for TestFlight and the App Store, `sandbox` for builds run from Xcode |

**Deploy with `--no-verify-jwt`.** The scheduler sends the function's own secret, not a Supabase login.

The schedule, once approved, could be set up with Supabase Cron. Keep the secret in Vault, never in the SQL:

```sql
select cron.schedule('send-push-notifications', '* * * * *', $$
  select net.http_post(
    url := 'https://<project-ref>.supabase.co/functions/v1/push',
    headers := jsonb_build_object('Authorization', 'Bearer ' ||
      (select decrypted_secret from vault.decrypted_secrets where name = 'push_cron_secret'))
  );
$$);
```

## The apps

**Android:**

1. Create a Firebase project and register the app's package name in it.
2. Put its `google-services.json` in `android/app/`. The build applies Google's plugin only when that file is there. Without it, the app builds and runs, and never asks Firebase for anything, because asking without it would stop the app.
3. Build with `VITE_PUSH_CONFIGURED=true`.
4. The plugins add these permissions:
   - `POST_NOTIFICATIONS`: Android 13 and later ask the player, and only when they press Turn on;
   - `WAKE_LOCK` and the Firebase receive permission.
5. A white notification icon is still to be drawn. Until then, Android uses the app's icon, which can show as a plain shape.

**iOS:**

1. Turn on the **Push Notifications** capability for the app in Xcode and in the Apple Developer account.
2. Build with `VITE_PUSH_CONFIGURED=true`.
3. `ios/App/App/AppDelegate.swift` now hands the phone's token to the app, as the plugin requires. **It has not been compiled:** there is no Mac here.
4. A notification that arrives while the app is open still shows (`presentationOptions` in `capacitor.config.ts`).

## What was and wasn't tested

**Tested on this computer:**

- The database: `tests/pushNotifications.test.ts`, 7 tests. They cover:
  - nothing happens while the switch is off;
  - players reach only their own functions, and only the secret key can claim;
  - a phone belongs to one account, five at most;
  - what is queued, with nothing but its kind;
  - one of a kind every 10 minutes, and nothing unwanted, without a phone, or for a suspended player;
  - each notification claimed once, in the player's language, and bad tokens forgotten;
  - deleting the account deletes phones, preferences and notifications.

  The retry after 5 minutes and the clean-up ages are in the migration but have no test of their own.

- The function: `tests/pushHandler.test.ts`, 5 tests. They cover:
  - settings;
  - who may call it;
  - the exact messages sent to Firebase and APNs, and what their answers mean;
  - a full run against the database with the test sender;
  - that logs hold counts only.
- `deno check` of the function.
- The local backend run: settings saved, and a match queuing exactly one notification for the player with a phone and none for the player without.
- An Android debug build with the plugin and no Firebase file.

**Not tested:**

- real delivery through Firebase or APNs;
- any phone;
- the iOS build;
- the TEST project.

## Files

- **Database:** `supabase/migrations/20270102140000_add_push_notifications.sql`.
- **Edge Function:**
  - `supabase/functions/push/index.ts` (Deno);
  - `supabase/functions/_shared/push/` (`config.ts`, `senders.ts`, `handler.ts`, `texts.ts`).
- **App:**
  - `src/services/push.ts`, `src/lib/push.ts`;
  - `src/components/PushSync.tsx`, `src/components/profile/NotificationSettings.tsx`;
  - `src/native/setup.ts` (taps), `src/services/auth.ts` (logout).
- **Texts:** `src/i18n/locales/*/notifications.ts`.
- **iOS:** `ios/App/App/AppDelegate.swift`.
- **Tests:** `tests/pushNotifications.test.ts`, `tests/pushHandler.test.ts`.
