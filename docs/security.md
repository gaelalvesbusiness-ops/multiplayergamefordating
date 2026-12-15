# Security

> Milestone 2's security review, across Steps 1 to 7, is in [the final validation](milestone-2/final-validation/security-review.md).

Anyone can read and change the app's code in their own browser. So the database makes every decision that matters, and it works out who's asking from their session, never from an id that the app sends.

## What's protecting players

| Risk                                     | What stops it                                                                                                  |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Reading other players' data              | Row level security on every table. A friend's username and avatar are only visible in an open room they share. |
| Cheating                                 | Players can't change games directly. Database functions check every move.                                      |
| Guessing or stealing an invitation       | Links hold a random 256-bit secret, work once, and last 24 hours. The database only keeps a hash.              |
| Listening to someone else's live updates | Private channels, with rules about who can join. The messages carry no data.                                   |
| Deleting someone else's account          | The function can only delete the account that's asking, within five minutes of its password being entered.     |
| Flooding the app with requests           | Limits on invitations, moves and profile edits. Supabase limits login attempts and emails.                     |
| Slipping code into a page                | React escapes everything, and the content security policy only lets the app's own code run.                    |
| Other sites showing the app in a frame   | Headers that [your host sends](deployment.md#what-the-headers-do)                                              |
| Someone's link logging you in as them    | The app refuses a link for a different account while someone is logged in                                      |
| A new table or function being left open  | They start out private until a migration grants access                                                         |
| A secret key ending up in the app        | The build stops if it finds one                                                                                |

## What's kept, and what isn't

| Where                | What                                                                                                                                  |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Supabase             | Email address, hashed password, username, avatar, invitations, rooms and games. See [how long](database.md#how-long-things-are-kept). |
| The player's browser | Their session, until they log out. Links to invitations they've made, until they close the tab.                                       |
| Nowhere              | Dates of birth. They're checked when someone registers, then discarded.                                                               |

Saying you're over 18 is **self-declared age screening**. It isn't proof of age or identity.

## Secrets

| Secret               | Where it belongs                       | In the app? |
| -------------------- | -------------------------------------- | ----------- |
| Database password    | Your password manager                  | No          |
| SMTP password        | Supabase's SMTP settings               | No          |
| Supabase secret keys | Nowhere. The app doesn't need one.     | No          |
| Publishable key, URL | `.env.local`, and your host's settings | Yes: public |

## Settings that only you can change

Checked on 10 December 2026, from outside where possible. [The deployment guide](deployment.md) explains how to change them.

| Setting                | Now                               | Why it matters                                                                                               | Change it            |
| ---------------------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------ | -------------------- |
| **Database password**  | The one that was shared in a chat | Whoever has it can read and change everything                                                                | **Before deploying** |
| Password rules         | Supabase accepts `abcdef`         | The app asks for more, but someone can go around it and choose a weak password for themselves                | Before deploying     |
| Enforce SSL            | Off                               | The database also accepts connections that aren't encrypted. The app's always are.                           | Before deploying     |
| Realtime public access | On                                | Anyone with the publishable key can use up your quota on public channels. They carry none of the app's data. | Before deploying     |
| Site URL               | `http://localhost:5173`           | Email links have to lead to your address. Links to other people's addresses are already refused.             | When deploying       |
| Secure password change | Can't be seen from outside        | If it's off, someone with an unlocked phone can change the password without knowing it                       | When deploying       |

## Known limits

These were weighed up, and left as they are.

| What                                                                                                | Why                                                                                                                           |
| --------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| After logging out, a copy of the session's token would keep working for up to an hour               | It's how Supabase tokens work. Someone would need to have copied it first. A shorter JWT expiry in the dashboard reduces it.  |
| Someone who's logged out, and opens a stranger's email link, is logged in to the stranger's account | Switching to PKCE links would stop this, but then reset links would only work on the device that asked for them. Your choice. |
| Supabase's reply to a registration may reveal that an address already has an account                | The app doesn't show it, but someone could read the reply. Check again once SMTP is set up.                                   |
| Requests that fail don't count towards the limits                                                   | They change nothing, and counting them would mean saving something each time. Supabase's own limits still apply.              |

## Keeping it safe

- Run `npm audit` every month, and update what it reports.
- Run `npm test` after every migration. It checks the access rules on every table.
- Look at **Advisors** in the Supabase dashboard now and then. It's expected to mention that players can run `security definer` functions: that's how this app works.
- Never put real players' data in tests or screenshots.
