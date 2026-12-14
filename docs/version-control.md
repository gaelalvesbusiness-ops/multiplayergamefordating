# Version control

Written on 14 December 2026. For whoever looks after the repository: for now, the developer.

**The project folder is a private, local Git repository**, made on 14 December 2026, with its first commit: Milestone 1, and Milestone 2 up to Step 3. **Nothing has been uploaded anywhere.** Putting it in a private repository online, on GitHub or elsewhere, waits for your approval: see [putting it online](#putting-it-online).

**Never make the repository public,** and don't publish the code anywhere else. It's the client's product.

## What's left out

`.gitignore` leaves these out, so `git add` never picks them up:

| Left out                                                                   | Why                                                                                         |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `.env` and `.env.*`, except `.env.example`                                 | `.env.local` holds this computer's Supabase address and publishable key                     |
| `android/keystore.properties`, and `*.jks`, `*.keystore` anywhere          | The Android release key's location and its passwords. The key itself is outside the folder. |
| `*.p8`, `*.p12`, `*.pem`, `*.mobileprovision` anywhere                     | Apple's keys, certificates and profiles, if one is ever saved here                          |
| `*.dump`, `*.backup`, `backups/`                                           | Database backups, which hold players' personal data                                         |
| `supabase/.temp`, `supabase/.branches`                                     | The Supabase CLI's working files, which can name the linked project                         |
| `node_modules`, `dist`, `android/app/build`, logs, editor and system files | Downloaded or built again from the code                                                     |

## What was checked before the first commit

On 14 December 2026, before anything was committed:

- **What Git would take.** `git status --short --untracked-files=all` listed 487 files. None of them is `.env.local`, `android/keystore.properties`, a build, `node_modules`, a backup or the CLI's working files. `git check-ignore` named the rule that leaves out each of `.env.local`, `.env.testproject.local`, `android/keystore.properties`, `supabase/.temp`, `dist`, `android/app/build`, a `.jks`, a `.dump` and a `.backup` file. A search of the whole folder, `node_modules` aside, found no signing key, Apple key, `.pem` or `.key` file, or backup: the only environment and key files in it are `.env.local` and `android/keystore.properties`, both left out, and `.env.example`.
- **By name, once added.** Of the files added, the only one whose name looks like an environment file or a key is `.env.example`, which holds no values.
- **Inside the files.** Every file added was searched for: the actual values in `.env.local` and `android/keystore.properties`, without showing them; Supabase secret, `service_role` and publishable keys; access tokens; database connection strings with a password; private keys; and passwords written out. No key, token, connection string or password was found, and neither of the two signing passwords. The searches did turn up some lines, all checked by hand: the key's alias, `release`, which isn't secret and is named throughout the Android docs; the word "password" in labels, translations and code; and `android/app/build.gradle`, which only names where the signing passwords are read from. `tests/forms.test.ts` makes a fake key on purpose, to check that the app refuses it, but builds it as it runs, so the search didn't flag it.
- **No database password.** None of the files has a connection string with a password in it, or a password written out. The database password itself isn't kept on this computer, so it couldn't be searched for by its value. It was shared in a chat before, so change it anyway: [deployment, step 1](deployment.md#1-change-the-database-password).
- **No personal data.** [Deployment](deployment.md) named the two test players' Gmail addresses. They were taken out before the first commit, because they'd stay in the history. No other real email address is in the files, and neither is the Supabase project's ID.
- **Large files.** One: the 3-minute demo video, `docs/multiplayergame-for-dating-demo.mp4`, 35 MB, under GitHub's 100 MB limit. It was recorded with made-up players.
- **One link.** `ios/App/CapApp-SPM/symlinks/capacitor-ios` points into `node_modules`. Capacitor makes it, and expects it to be committed; `npx cap sync` makes it again if it's missing.

[Gitleaks](https://github.com/gitleaks/gitleaks), a secret scanner, wasn't installed on this computer, so the search above was done instead. Run it yourself before putting the repository online: see step 1 below.

The commits are signed with the name and email in Git's global settings on this computer. If they should be someone else's, change them before anything goes online:

```powershell
git config user.name "<your name>"
git config user.email "<your email, or GitHub's noreply address from Settings > Emails>"
git commit --amend --reset-author --no-edit
```

## Every commit from now on

```powershell
git status
git add -A
git status --short
git commit -m "<what changed>"
```

Read `git status --short` before committing. The same rules apply: no `.env` files, keys, passwords or backups. If something shouldn't be there, `git restore --staged <file>` takes it out again, and it belongs in `.gitignore`.

## What must never go in

Not in the repository, a commit message, an issue or a pull request:

- the **database password**;
- the Supabase **secret key** or **`service_role` key**, which can do anything to the database;
- `.env.local`, and any other `.env` file but `.env.example`;
- `android/keystore.properties` and the Android release key (`release.jks`);
- Apple's API key (the `.p8` file), certificates and their passwords;
- Supabase, Codemagic, GitHub or Vercel access tokens;
- database backups.

They belong where they're used: `.env.local` on this computer, the host's environment variables for the two `VITE_` values, Codemagic's own settings for signing, and a password manager for the rest. The app itself only ever needs the project's address and publishable key; the README explains [why](../README.md).

## Putting it online

Only once you've approved it. Hosting the web app from Git ([deployment](deployment.md#4-deploy-the-app)) and building the iOS app at Codemagic ([native apps](native-apps.md)) both need it.

### 1. Search for secrets once more

```powershell
winget install Gitleaks.Gitleaks
gitleaks git .
```

Open a new PowerShell window after installing, so it's found. It scans every commit, and should end with "no leaks found". If it names a file, look at what it found, without pasting it anywhere. The test that builds a fake key on purpose may be named: that one's expected. Older versions use `gitleaks detect --source .` instead of `gitleaks git .`.

### 2. Make the private repository

On [github.com](https://github.com), with two-factor authentication on for your account:

1. **New repository.** Choose a name, and **Private**.
2. Don't add a README, `.gitignore` or licence: the project has its own.
3. **Create repository.** GitHub shows the address, ending in `.git`.

GitLab and Bitbucket work the same way, and Codemagic accepts all three.

### 3. Send the code

```powershell
git remote add origin https://github.com/<you>/<name>.git
git push -u origin main
```

Or, with the [GitHub CLI](https://cli.github.com), which makes the private repository and sends the code in one go, instead of steps 2 and 3:

```powershell
gh auth login
gh repo create <name> --private --source . --remote origin --push
```

### 4. Check it on GitHub

- The repository's name has a **Private** label beside it.
- Logged out, or in an Incognito window, its address says the page can't be found.
- `.env.local` and `android/keystore.properties` aren't among the files.
- Under **Settings > Code security**, turn on **secret scanning** and **push protection** if your plan offers them for private repositories. Push protection refuses a push that contains a known kind of key.

### Afterwards

- **Who can see it.** Add people under **Settings > Collaborators**, only those who need it. When Codemagic or a host asks for access, give it this repository only, not all of yours.
- **The client.** Step 1 recommended a repository owned by the client, or with the client as an owner, with the checks running on every change ([D22](milestone-2/step-1/decisions-required.md#d22-version-control)). That's for you and the client to agree. GitHub can transfer a repository under **Settings > Danger zone**, and it stays private.

## If a secret gets in

Even in a private repository, treat it as exposed.

1. **Change it first:** the database password under **Project Settings > Database**, a secret key under **Project Settings > API Keys**, an access token wherever it was made. Deleting the file isn't enough: it stays in the history.
2. Then remove it from the history. While nothing has gone online, that's simplest: ask the developer.
3. If the Android release key or its passwords get in, tell the developer before anything else: an app already registered with Google has to keep the same key.
