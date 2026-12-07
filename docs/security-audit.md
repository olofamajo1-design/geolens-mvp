# GeoLens — Security audit

Assignment 8, Task 4 · 7 December 2026

The AI agent audited the project in Planning mode without changing files. I then checked each finding against
the code myself before deciding. Two findings were fixed straight away; the rest are marked below.

## Findings

| # | Finding (and file) | Severity | Decision | Fixed? | How? |
|---|---|---|---|---|---|
| 1 | Someone could become an editor by signing up first with an editor's email: editor rights depend only on the email matching `EDITOR_EMAILS`, and sign-up is open (`lib/auth/server.js`, `app/auth/actions.js`) | High | Fix now | In progress | Create both editor accounts myself in the Neon console (Better Auth → Create user), so nobody else can claim those emails. Neon can't restrict sign-ups yet ("coming soon"). |
| 2 | A missing `APP_DATABASE_URL` silently fell back to `DATABASE_URL`, the owner connection that skips Row Level Security (`lib/db.js`) | Medium | Fix now | Yes | The app now uses `APP_DATABASE_URL` only and stops with a clear error if it is missing. |
| 3 | Sign-up showed the auth service's raw error text, which could leak internal wording or reveal which emails have accounts (`app/auth/actions.js`) | Medium | Fix now | Yes | The browser gets a fixed message; the real error goes to the server log. |
| 4 | A huge source number such as `1e21` crashed the editor page (`app/editor/actions.js`) | Low | Fix now | Yes | Source numbers must be whole numbers from 1 to 999 in every form. |
| 5 | Sign-up fields had no maximum length (`app/auth/actions.js`) | Low | Fix now | Yes | Name ≤ 100, email ≤ 254, password ≤ 128 characters. |
| 6 | Source links had no length cap, and a `javascript:` link added outside the app would have been rendered (`app/editor/actions.js`, `app/sources/page.jsx`) | Low | Fix now | Yes | Links are capped at 2,000 characters, and the Sources page only shows links that start with `https://`. |
| 7 | `schema.sql` was not in the repo, so the database could not be rebuilt from it | Low | Fix now | Yes | Added `db/schema.sql`. |
| 8 | Anyone can create an account (`/auth/sign-up`, `/api/auth`) | Low | Fix before launch | No | They get no editing rights. Turn off public sign-up in Neon Auth once Neon offers it. |
| 9 | No security headers, so another site could frame the sign-in and editor pages | Low | Fix before launch | No | Add `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff` and `Referrer-Policy` headers. |
| 10 | Row Level Security trusts the app to say who is asking (`set_config` in `lib/db.js`) | Low | Not relevant now (accepted) | — | Safe while `APP_DATABASE_URL` stays server-only: never in a `NEXT_PUBLIC_` variable or a log. |
| 11 | Sign-in rate limiting is unverified | Low | Fix before launch | No | Check Neon Auth's settings for a limit on failed sign-ins. |
| 12 | The database password was pasted into an AI chat on 6 December | Medium | Fix before launch | No | Reset the `neondb_owner` password in Neon before going online, and update `DATABASE_URL`. |

Checks that passed: no real secrets anywhere in the code or the git history; `.env.local` is ignored by git and has
never been committed; every editor action checks the editor first; Row Level Security is on for all three tables,
and the app role can't bypass it or delete anything; no `NEXT_PUBLIC_` variables; every query is parameterised;
no payments, webhooks or uploads exist yet.

## Human check

| Check | Result |
|---|---|
| Open a protected page while signed out | *(to test in a browser: /editor should send me to the sign-in page)* |
| Try to read another user's data | *(to test in a browser)* Published claims are public by design; changing another editor's claim should be refused by Row Level Security |
| Call one of my API routes directly without signing in | *(to test)* Every save action checks for a signed-in editor first and returns "You must be signed in with an editor account" |
| npm audit: what it reported, and what I did | 7 December 2026: 0 vulnerabilities. Nothing to fix; I did not run `npm audit fix --force`. |
