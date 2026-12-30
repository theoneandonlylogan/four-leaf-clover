# Four-Leaf Clover

Phone-first daily trivia: four fill-in-the-blank questions each calendar day in **America/New_York**. A judge checks that an answer is real and on-topic, then **Wikimedia pageviews** (not a model’s “how rare it feels”) become 0–100 points on a log curve.

Clover labels, rarest → most common: **Four-leaf**, **Shamrock**, **Clover**, **Weed**. Invalid answers score 0.

## Run locally

```bash
npm install
npm test
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Leave `DATABASE_URL` unset so the app uses PGlite in `.pglite/` (gitignored). Sign in with any email, or:

- **demo@clover.local** / **cloverleaf**

## Env vars

None are required for a local playable app.

| Variable | When you need it |
| --- | --- |
| `DATABASE_URL` | Postgres in production. Unset locally. |
| `DATABASE_URL_UNPOOLED` | Direct URL for `npm run build` migrations if you use a pooler. |
| `SESSION_PASSWORD` | 32+ character iron-session secret. Required in production. Local default is built in. |
| `OPENAI_API_KEY` | Optional. Improves nickname / messy-spelling judging only. Never used for points. |
| `OPENAI_MODEL` | Optional. Defaults to `gpt-4o-mini`. |
| `NEXT_PUBLIC_APP_URL` | Optional public origin for share links. |

Copy `.env.example` if you want a template. Do not commit real secrets.

## Deploy

Postgres-backed Next.js app. On Vercel (or similar): set `DATABASE_URL` and `SESSION_PASSWORD`, then deploy. `npm run build` applies `migrations/*.sql`. The first request seeds 21 days of puzzles if the table is empty.

Cursor published apps: `cursor-app.json` declares Postgres. The platform sets `DATABASE_URL`.

## Rules freeze

- Timezone: America/New_York. Streak counts only if you submit **today** before midnight ET.
- Missed days are playable later for fun, no streak credit.
- Frequency is cached per Wikipedia entity and **pinned on the answer row** at submit time.
- Share cards show score, streak, date, and four clover labels — never the answers.
