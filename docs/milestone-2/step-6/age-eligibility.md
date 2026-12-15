# Age eligibility

Milestone 2, Step 6. Written on 15 December 2026.

Who can enter the 18+ area, how the database decides, and what's missing before anyone can. In short: **only a recent, strong age check, recorded by the trusted age-verification service, lets a player in.** Nothing a player types or ticks does. Today no such service is connected, so nobody can enter.

## Who can enter

All of these, checked by the database each time a player does anything in the area:

1. **The area is switched on** (`adult_area`), and so is discovery, which every match needs.
2. **The player's profile is finished,** and their account isn't suspended or banned.
3. **They're a verified adult**, as discovery already requires (Step 3), and their age check counts for the area:
   - it **passed**;
   - it's at **high assurance**, the setting `required_assurance`. In Step 2's terms, that's a document check, or a CPF number checked with the person's face, not an estimate from a photo alone;
   - it's **recent**: no more than 24 hours old (`check_valid_hours`, provisional), and not past the end its provider gave it;
   - no later record from the service says it **expired or was revoked**;
   - it's **newer than any open report**, from someone the player matched with, that they seem to be under 18.
4. **They agreed to the current guidelines** ([consent and boundaries](consent-and-boundaries.md#the-guidelines)).

An experience needs all of this from **both** players, every time either of them asks, accepts or sends a message. If anything stops being true part-way, for example the check runs out after 24 hours, nothing more can be sent. Either of them can still leave, and the experience closes as soon as either does.

## What never counts

- **A date of birth.** The one given at sign-up is only used to turn away anyone under 18 at that moment. It isn't even stored: the sign-up removes it ([Milestone 1](../../database.md#profiles)).
- **A CPF number on its own,** or any document number typed in. Brazil's data protection authority (ANPD) treats it as self-declaration.
- **A basic check**, such as an age estimate from a selfie. It's enough for discovery, but not for the area.
- **Anything the player does.** No player function records or changes an age check. Players can't write to the table of checks, and logged-out visitors can't either (see [security and privacy](security-and-privacy.md#the-review)). There's no "I'm over 18" button, and no setting a player can change.
- **The app stores' age signals alone.** Apple's Declared Age Range and Google Play's Age Signals can help, but are often based on what a person declared ([platform compliance](platform-compliance.md)). They'd be one layer, not the check.

## Where checks come from

Only from **the trusted age-verification service**, through Supabase's secret key, which writes a row in `public.age_verifications`: the provider, its reference, the method, the outcome, the assurance, when it was done and until when it counts. Step 2 created that table for this purpose, and Step 3 uses it for discovery. Nothing in the app can write to it.

**No service is connected yet.** Choosing one is [D5](../step-1/decisions-required.md#d5-age-assurance-method-and-provider). Until then:

- **For real players:** nobody has a check, so nobody can enter, even with the area switched on. The area's page says "Age verification isn't available in the app yet. When it is, you'll be able to start it here." The app has no button that pretends to start one.
- **In development and testing only:** made-up checks for made-up players, written as the service would write them. They're used by the automated tests (`recordAgeCheck` in `tests/database.ts`), the browser tests' simulated database on this computer, and, once you approve it, the test project's procedure, for `@example.com` accounts only ([validating on the test project](test-project-validation.md)). **Never on the live project, and never for a real player.**

## What the player sees

The area's page shows one state at a time, in this order:

| State               | When                                              | What it says                                                                                                                                                                                                                                                  |
| ------------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Finish your profile | No username or avatar yet                         | "Choose a username and an avatar, then come back.", with a link                                                                                                                                                                                               |
| Not open right now  | The area or discovery is off                      | "The 18+ area isn't available at the moment. Everything else in the game works as usual."                                                                                                                                                                     |
| Not available       | The account is suspended or banned                | "Your account can't use the 18+ area right now." Nothing more, as for suspensions elsewhere.                                                                                                                                                                  |
| Age to be confirmed | No check that counts for the area                 | That a trusted service must confirm they're 18 or over, with a strong check; that a date of birth or a CPF on its own isn't enough, and nobody can confirm it for themselves; that it isn't available yet; and that a confirmation counts for a limited time. |
| Read the guidelines | Checked, but not agreed to the current guidelines | The guidelines, with the tick box. Or that they've changed, or that the player left and can come back.                                                                                                                                                        |
| Inside              | Everything above                                  | "Age confirmed until 16 December 2026", and the area.                                                                                                                                                                                                         |

Every state shows who can enter and the privacy notes, so a player who can't enter knows why, without being told anything about anyone else.

## How long a check counts

**24 hours, for now.** The ECA Digital (Art. 9, §1) asks for reliable age checks "a cada acesso do usuário" (at each access), and bars self-declaration. What "each access" means in practice isn't defined. The ANPD's guide suggests a reusable verified credential, and asking for a password or a code again after some inactivity. So:

- The area asks for a check no more than 24 hours old: `check_valid_hours` in `private.experience_settings`, from 1 hour to a year, or empty for as long as the check itself lasts.
- Once it runs out, the player is asked to confirm their age again. Experiences they're in stop accepting messages until they do.
- **This is provisional, and a question for the lawyer** ([platform compliance](platform-compliance.md#questions-for-the-lawyer)). The right answer may be a check at every session, or a reusable credential from the provider. The setting can change without an app update. Anything more, such as checking at each session, would need the provider integration first.

## A report that someone seems under 18

When a player reports a match as seeming to be under 18, which they can do from a match, a conversation or an experience:

- every experience the reported player is in **closes at once**. The other players see only that it ended;
- they're **paused from the area**: their check no longer counts, so they're shown "Your age needs to be confirmed";
- a **new strong check, made after the report**, lets them back in. So does a moderator closing the report.

Nothing else changes for them until a moderator decides: they're not told who reported them, or that anyone did, and the rest of the app works as before. Reports from players who never matched with them don't count, so a stranger can't pause someone. Moderators see these reports first ([security and privacy](security-and-privacy.md#reports-and-moderation)).

## What the provider integration will need

Not built in this step, as the brief said. For [D5](../step-1/decisions-required.md#d5-age-assurance-method-and-provider), once a provider is chosen:

- **A server function** that receives the provider's result, checks that it really came from the provider, and writes the check with the secret key. The app never writes it.
- **Mapping the provider's methods to `basic` and `high`**, with the ANPD's conditions for each. For an estimate, an age buffer (its example is 5 years) and a liveness check. For a document, a liveness check. In every case, the check tied to the account or session.
- **No documents kept:** Decree 12.880 (Art. 24, §3) requires document images to be deleted "immediately and irreversibly". The app keeps only the result, as it already does.
- **A way to start it** from the area's page, in place of "isn't available in the app yet".
- **An end-to-end test** on a separate project with made-up accounts, and on real phones ([manual tests](../manual-tests.md)).
