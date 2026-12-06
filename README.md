# GeoLens MVP

The Week 4 build of GeoLens: one Russia–Ukraine explainer where readers see each side's account, how sure we are of every claim, and the source behind it.

- **Must 1 · FR-03 Competing accounts:** the editor adds each side's account; readers see them side by side.
- **Must 2 · FR-04 Verification status:** every claim shows Confirmed, Disputed, Unverified or Unknown, as a word and an icon.
- **Must 3 · FR-05 Source references:** numbered sources with publisher, date and a working link.

Stack: Next.js (App Router, plain CSS) and a Neon Postgres database.

## Run it

Needs Node 24.

```sh
npm install
npm run dev
```

Open http://localhost:3000.

## Where things are

| Folder | What is in it |
|---|---|
| `app/` | The pages and components |
| `app/globals.css` | The design tokens and component styles from `design/` |
| `design/` | Tokens, components and the four screen designs from Assignments 5 and 6 |
| `docs/PRD.md` | Product requirements |

Secrets go in `.env.local`, which git ignores. Never commit real keys.
