# Putting Multiplayergame for dating online

This takes the app from this folder to a web address that players can use. Do the steps in order. The app hasn't been deployed yet, so nothing here has been tried on a real host.

You need:

- an account with a web host
- a domain name that you can change the DNS records of
- an account with an email provider
- access to the Supabase project's dashboard

Wherever this says `your-address`, use your own, such as `play.example.com`.

## 1. Change the database password

**Done on 15 December 2026.** The old password had been shared in a chat, so you reset it. If a password is ever shared again, reset it the same way.

In the Supabase dashboard, open the database settings and choose **Reset database password**. The app doesn't use this password, so nothing in it has to change. Keep the new one in a password manager, not in this folder.

## 2. Set up Supabase

Change these in the dashboard. Supabase moves its settings around now and then, so look nearby if one isn't where this says.

| Setting                    | Where                                        | Change it to                                                                                                                            |
| -------------------------- | -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Site URL                   | Authentication > URL Configuration           | `https://your-address`                                                                                                                  |
| Redirect URLs              | Authentication > URL Configuration           | `https://your-address/**`. Remove the `localhost` ones. For the Android and iOS apps, also `com.multiplayergamefordating.app://app/**`. |
| Confirm email              | Authentication > Sign In / Providers > Email | On                                                                                                                                      |
| Minimum password length    | Authentication > Sign In / Providers > Email | 8                                                                                                                                       |
| Password requirements      | Authentication > Sign In / Providers > Email | Lowercase, uppercase letters and digits                                                                                                 |
| Secure password change     | Authentication > Sign In / Providers > Email | On                                                                                                                                      |
| Leaked password protection | Authentication > Sign In / Providers > Email | On, if your plan includes it                                                                                                            |
| Allow public access        | Realtime > Settings                          | Off. The app only uses private channels.                                                                                                |
| Enforce SSL                | Database settings                            | On                                                                                                                                      |
| Two-factor login           | Your own Supabase account                    | On. Anyone who gets into this account can read every player's data.                                                                     |

To develop on your own computer after removing `localhost` from the redirect URLs, use a second Supabase project.

> **Confirm email is off for now.** It was turned off on 13 December 2026 so the app could be tested with two players before email is set up. Two test players exist, with the `+jogador1` and `+jogador2` Gmail addresses (their full addresses are under **Authentication > Users**; they are left out here because this file goes into Git). Before anyone else uses the app: turn **Confirm email** back on, and delete both test players, with **Perfil > Excluir conta** in the app or under **Authentication > Users**. While it's off, anyone can register with an address that isn't theirs.

**Check your plan.** Supabase [pauses free projects](https://supabase.com/docs/guides/platform/free-project-pausing) after a week without much activity, which would take the app offline, and [doesn't back them up](https://supabase.com/docs/guides/deployment/going-into-prod). Use a paid plan once you have real players.

## 3. Set up email

Players can't join without email: they have to open a link before they can log in. Supabase's built-in email is only for trying things out. It [sends two emails an hour](https://supabase.com/docs/guides/auth/rate-limits), counting everyone, and [only to members of your Supabase team](https://supabase.com/docs/guides/auth/auth-smtp). So you need an email provider.

### Choose a provider

|                  | Resend                                                                                                            | Brevo                                                                                           |
| ---------------- | ----------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Free plan        | 100 emails a day, 3,000 a month                                                                                   | 300 emails a day                                                                                |
| Without a domain | [Only emails you](https://resend.com/docs/knowledge-base/403-error-resend-dev-domain), which is enough for a test | [Its guide](https://developers.brevo.com/docs/supabase-smtp-integration) says that you need one |
| Click tracking   | Off unless you turn it on                                                                                         | On, and there may be no way to turn it off for free                                             |

**Resend is the better choice.** Click tracking rewrites links, and [that can break the ones in these emails](https://supabase.com/docs/guides/auth/auth-smtp).

You need a domain before a friend can register. A [subdomain](https://resend.com/docs/add-a-domain), such as `mail.your-domain`, is best.

### With Resend

1. Create an account at [resend.com](https://resend.com). To test without a domain, use the email address you'll register in the app with, and skip to step 4.
2. Open **Domains**, then **Add Domain**. It shows some DNS records: add them wherever you manage your domain. If that's Cloudflare, turn off its proxy for any CNAME records.
3. Wait until the domain says **Verified**. It usually takes 15 minutes, but can take three days. Leave click and open tracking off.
4. Open **API Keys**, then **Create API Key**. Choose **Sending access**. Copy the key, because it's only shown once.

### With Brevo

1. Create an account at [brevo.com](https://www.brevo.com).
2. Open **Senders, Domains & Dedicated IPs**. Add your domain, and the DNS records it shows. This can take two days.
3. In the same place, add a sender on that domain, such as `no-reply@mail.your-domain`.
4. Open **Settings > SMTP & API**, and choose **Generate SMTP key** on the **SMTP** tab. Copy it, along with the login shown there.

### In Supabase

Open [Authentication > Emails > SMTP Settings](https://supabase.com/dashboard/project/_/auth/smtp), turn on **Enable custom SMTP**, fill this in and save:

| Field            | Resend                                                          | Brevo                                 |
| ---------------- | --------------------------------------------------------------- | ------------------------------------- |
| Sender email     | `no-reply@mail.your-domain`, or `onboarding@resend.dev` to test | The sender you added, exactly         |
| Sender name      | Multiplayergame for dating                                      | Multiplayergame for dating            |
| Host             | `smtp.resend.com`                                               | `smtp-relay.brevo.com`                |
| Port             | 465                                                             | 587                                   |
| Minimum interval | 60                                                              | 60                                    |
| Username         | `resend`                                                        | The login from step 4                 |
| Password         | Your API key                                                    | Your SMTP key, which isn't an API key |

The password only ever goes in this form. Never put it in this folder, in your host's settings or in a variable that starts with `VITE_`.

Supabase then sends up to 30 emails an hour. Raise that under **Authentication > Rate Limits** only if you need to.

Supabase's standard emails are in English. Under [Authentication > Emails > Templates](https://supabase.com/dashboard/project/_/auth/templates), replace **Confirm signup** and **Reset password** with these, so players get them in Portuguese. Keep `{{ .ConfirmationURL }}` as the link: the app depends on it.

**Confirm signup.** Subject: `Confirme seu e-mail`

```html
<h2>Confirme seu e-mail</h2>
<p>
  Que bom ter você no Multiplayergame for dating! Toque no link abaixo para confirmar seu e-mail e
  terminar de criar sua conta.
</p>
<p><a href="{{ .ConfirmationURL }}">Confirmar meu e-mail</a></p>
<p>
  O link vale por uma hora e só funciona uma vez. Se você não criou uma conta, é só ignorar este
  e-mail.
</p>
```

**Reset password.** Subject: `Escolha uma nova senha`

```html
<h2>Escolha uma nova senha</h2>
<p>Recebemos um pedido para redefinir a senha da sua conta no Multiplayergame for dating.</p>
<p><a href="{{ .ConfirmationURL }}">Escolher uma nova senha</a></p>
<p>
  O link vale por uma hora e só funciona uma vez. Se não foi você quem pediu, é só ignorar este
  e-mail: sua senha continua a mesma.
</p>
```

### How the links work

| Email          | Where its link leads                    | If it has expired or been used                                                          |
| -------------- | --------------------------------------- | --------------------------------------------------------------------------------------- |
| Confirm signup | `https://your-address/login`, logged in | The login page says so. Logging in offers **Enviar um novo link** if it's still needed. |
| Reset password | `https://your-address/reset-password`   | That page says so, and offers **Pedir um novo link**.                                   |

Links last an hour unless you change **Email OTP expiration**. Some company email systems open every link to scan it, which uses it up. Players who run into that can ask for a new link, or use a personal address.

### Check that it works

Nobody has tested real email yet. Try it on your own computer first, before you change the Site URL in [step 2](#2-set-up-supabase):

1. Run `npm run dev`, and leave it running. The links lead to http://localhost:5173, so open them on that computer.
2. Register **once**, with your own address. The app says to check your email.
3. In Supabase, open **Authentication > Users**. Your address is there, waiting to be confirmed.
4. Open the link in the email. You should be logged in. In Supabase, your address is now confirmed, and **Table Editor > profiles** has one row.
5. Log out, then log in with your password.
6. Log out again, choose **Esqueceu sua senha?**, and use the link in that email to set a new one.

If you register twice before opening the link, **the first password is the one that counts**.

Once there's a domain, check the rest with an address that isn't in your Supabase team:

- [ ] Registering sends an email, and it isn't in the spam folder
- [ ] Its link opens the app, logged in, and the address bar shows no secrets
- [ ] The same link doesn't work a second time, and the app says why
- [ ] Logging in before confirming is refused, and **Enviar um novo link** sends one that works
- [ ] **Esqueceu sua senha?** sends an email, and its link lets you choose a new password
- [ ] The new password works and the old one doesn't
- [ ] A reset link that's more than an hour old is refused
- [ ] Registering with an address that already has an account gives nothing away

### If it doesn't work

In Supabase, **Logs > Auth** says what happened to each request. Resend lists what it sent under **Emails**, and Brevo under **Transactional > Email logs**.

| What you see                                  | What it means                                                                                                                                                       |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| "We've reached our hourly limit"              | If custom SMTP is off, it's the built-in limit, so turn it on. If it's on, check the number under **Authentication > Rate Limits**.                                 |
| "There's a problem with our email"            | The provider refused. Check each SMTP field, and that the domain is verified. With `onboarding@resend.dev`, it only accepts the address of your own Resend account. |
| "We can't send email to that address yet"     | Custom SMTP is off, so Supabase only sends to your team                                                                                                             |
| "Check your email", but nothing comes         | It's in the spam folder, or that address already has an account                                                                                                     |
| The link opens a page that can't be reached   | The app isn't running at that address. Start it, then ask for a new link.                                                                                           |
| "That confirmation link has expired"          | It's over an hour old, was already opened, or isn't the newest one                                                                                                  |
| It's confirmed, but the password doesn't work | You registered twice, so it's the first one. Choose **Esqueceu sua senha?**                                                                                         |

## 4. Deploy the app

The app is a folder of static files, so it runs on any host that serves them over HTTPS.

Most hosts build it from a Git repository. This folder isn't in one yet, so put it in a **private** one first, as [version control](version-control.md) explains step by step. Check that `.env.local` isn't included: `.gitignore` leaves it out.

| What the host asks for | Value           |
| ---------------------- | --------------- |
| Build command          | `npm run build` |
| Output folder          | `dist`          |
| Node.js version        | 22.22 or newer  |

### Environment variables

| Variable                        | Value                                                             |
| ------------------------------- | ----------------------------------------------------------------- |
| `VITE_SUPABASE_URL`             | The project URL, from **Connect** in the Supabase dashboard       |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | The **publishable** key, from the same place. Never a secret key. |

Set both on the host **before** it builds, because they're built into the app. If one changes, build again. The website needs no others.

The Android and iOS apps can also use `VITE_PUBLIC_APP_URL`, the website's address, for the invitation links they make. See [the native apps guide](native-apps.md#invitation-links).

If they're missing, the build prints a warning and visitors see "We'll be right back". If one holds a secret Supabase key, the build stops.

### On Netlify or Vercel

Connect the repository and add the two variables. [netlify.toml](../netlify.toml), [public/\_headers](../public/_headers) and [public/\_redirects](../public/_redirects), or [vercel.json](../vercel.json), do the rest.

**Without Git,** use Netlify. Run `npm run build`, which takes the variables from `.env.local`. Then drag the `dist` folder, and nothing else, to [Netlify Drop](https://app.netlify.com/drop). Log in there, or it deletes the site again. To update the app, build it and drag the folder to the same site's **Deploys** page.

### On Cloudflare Pages

Connect the repository, then set the build command, output folder and variables. It uses [public/\_headers](../public/_headers) too, but delete the `/assets/*` rule from it: Pages [answers with the home page](https://developers.cloudflare.com/pages/configuration/serving-pages/) when a file is missing, and that rule would have browsers remember the mistake for a year.

### On your own server

It has to do four things:

1. Use HTTPS, and send `http://` visitors there.
2. Serve `index.html` for any address that isn't a file. Otherwise, reloading a page such as `/play` gives a 404. Missing files in `/assets/` should still be a 404.
3. Send the headers below.
4. Let browsers keep `/assets/` for a year, because those names change whenever the files do, but check for a new `index.html` every time.

This does all four in nginx. It's an example that hasn't been tested:

```nginx
server {
  listen 80;
  server_name your-address;
  return 301 https://$host$request_uri;
}

server {
  listen 443 ssl;
  server_name your-address;
  # Add ssl_certificate and ssl_certificate_key here.

  root /var/www/multiplayergame-for-dating/dist;

  add_header Content-Security-Policy "frame-ancestors 'none'" always;
  add_header Permissions-Policy "camera=(), geolocation=(), microphone=()" always;
  add_header Referrer-Policy "no-referrer" always;
  add_header Strict-Transport-Security "max-age=31536000" always;
  add_header X-Content-Type-Options "nosniff" always;
  add_header X-Frame-Options "DENY" always;

  location /assets/ {
    try_files $uri =404;
    expires 1y;
  }

  location / {
    try_files $uri /index.html;
    expires -1;
  }
}
```

### What the headers do

| Header                                       | Why                                                                      |
| -------------------------------------------- | ------------------------------------------------------------------------ |
| `Content-Security-Policy`, `X-Frame-Options` | Stop other sites showing the app in a frame to trick players into clicks |
| `Permissions-Policy`                         | Turns off the camera, location and microphone, which the app never uses  |
| `Referrer-Policy`                            | Doesn't tell other sites which page a player came from                   |
| `Strict-Transport-Security`                  | Has browsers insist on HTTPS for a year                                  |
| `X-Content-Type-Options`                     | Stops browsers guessing what kind of file something is                   |

The rest of the content security policy is built into `index.html`, because it depends on the Supabase address. Don't add a second one on the host.

## 5. Test it

At the real address, with two people on two phones:

**The site**

- [ ] `http://your-address` goes to `https://`, and the padlock shows no warnings
- [ ] Reloading `/play`, and any made-up address, shows the app rather than the host's error page
- [ ] The headers are there. [securityheaders.com](https://securityheaders.com) can check.
- [ ] The browser's console shows no errors

**Accounts**

- [ ] Everything under [Check that it works](#check-that-it-works) for email
- [ ] Someone under 18 can't register
- [ ] `password1` is refused
- [ ] Logging out, then pressing Back, shows nothing private
- [ ] Deleting an account asks for the password, then logs out, and that login stops working

**Playing**

- [ ] Both players can register, confirm their email and finish their profile
- [ ] One sends an invitation from their phone, and the other opens it and accepts
- [ ] Both end up in the same room, and see each other's name and avatar
- [ ] The game starts once both are ready
- [ ] Each card shows up on both phones within a second or two, and only one player can press the button
- [ ] Locking a phone for a minute, then unlocking it, catches up
- [ ] Turning on airplane mode says there's a connection problem, and turning it off carries on
- [ ] Finishing, playing again and closing the room all work for both
- [ ] The invitation link doesn't work for a third person

**Devices:** repeat the last list on at least one iPhone and one Android phone. Check that nothing is hidden by the notch, the home bar or the keyboard.

**The next morning,** check that the clean-up ran. This should say `succeeded`:

```sql
select status, start_time from cron.job_run_details order by start_time desc limit 1;
```

## Updating the app

1. Run `npm run check`, `npm test` and `npm run build`.
2. If there are new migrations, [apply them](#applying-migrations) first. Write them so that the old version of the app keeps working, because players may have it open.
3. Deploy, then test.

Players get the new version the next time they load a page.

### Applying migrations

A new Supabase project needs all of the files in `supabase/migrations`, and an existing one needs whichever are new. The same commands do both:

```sh
npx supabase@3 login
npx supabase@3 link
npx supabase@3 db push --remote --dry-run
npx supabase@3 db push --remote
```

The third lists what's about to run. Back up first if any of it changes or deletes data: use **Database > Backups** on a paid plan, or `pg_dump` otherwise.

In a new project, also do everything in [step 2](#2-set-up-supabase).

## Undoing a change

### The app

Choose the previous deployment on your host and publish it again. It takes effect straight away, and the database isn't affected. Players who can't open a screen afterwards should reload the page.

### The database

For the live project, apply Steps 6 and 7 with [their guide](milestone-2/step-7/applying-migrations.md), which checks each step and was rehearsed on the test project.

Migrations only go forwards. To undo one, write a new migration that reverses it. Each file from `limit_game_actions.sql` on says how at the top. Put the app back first if it needs what you're removing.

Data that has been deleted only comes back from a backup.

### If a secret gets out

| What                   | What to do                                                                        |
| ---------------------- | --------------------------------------------------------------------------------- |
| Database password      | Reset it, as in [step 1](#1-change-the-database-password). Players won't notice.  |
| Supabase secret key    | Replace it in **Project Settings > API Keys**. The app doesn't use one.           |
| SMTP password          | Make a new one with the email provider, then update the SMTP settings in Supabase |
| Publishable key or URL | Nothing. They're public, and the database's rules protect the data.               |

## If something's wrong

| What you see                         | Likely cause                                                                                          |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| "We'll be right back"                | The two variables weren't set when the app was built. Set them, then build again.                     |
| A 404 when reloading a page          | The host isn't serving `index.html` for unknown addresses                                             |
| Email links lead to `localhost`      | The Site URL or redirect URLs are wrong                                                               |
| Emails don't arrive                  | See [If it doesn't work](#if-it-doesnt-work)                                                          |
| "We couldn't reach the server"       | The Supabase project is paused, or `VITE_SUPABASE_URL` is wrong                                       |
| Moves take about 5 seconds to arrive | Live updates can't connect, so the app is checking instead. Look for WebSocket errors in the console. |

## Checklist

- [x] Database password changed (15 December 2026)
- [ ] Supabase settings changed, with **Confirm email** back on
- [ ] Test players deleted
- [ ] Supabase plan chosen
- [ ] Email set up and tested
- [ ] Privacy policy and terms written, and linked from the app
- [ ] App deployed over HTTPS, with its headers
- [ ] Everything in [step 5](#5-test-it) passes
