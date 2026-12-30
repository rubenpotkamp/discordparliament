# The Discord Parliament: web portal

Next.js (App Router), TypeScript and Tailwind CSS, deployed to Cloudflare Workers through `@opennextjs/cloudflare`. No database: all content is in typed files.

## Run locally

Requires Node 22.

```bash
npm install
cp .env.example .env.local
npm run dev          # http://localhost:3000
npm test && npm run typecheck
```

## Discord OAuth2 setup

1. Open https://discord.com/developers/applications and create an application.
2. Under **OAuth2**, copy the Client ID and Client Secret.
3. Under **OAuth2 > Redirects**, add each address you use, exactly, and save:
   - `http://localhost:3000/api/auth/callback` (`npm run dev`)
   - `http://localhost:8787/api/auth/callback` (`npm run preview`)
   - `https://YOUR-DOMAIN/api/auth/callback` (production)
4. Set `SITE_URL` to the matching origin, plus `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET` and `SESSION_SECRET`.

Cookies are marked `Secure`. Chrome and Firefox accept them on `http://localhost`; Safari may not, so test sign-in locally in one of the former.

## Updating the data

Edit the JSON files in `src/data/`, then redeploy.

| File | Contents |
| --- | --- |
| `term.json` | Term number, code, dates, seat total, allocation method, coalition. Set `isSampleData` to `false` when the data is real. |
| `parties.json` | Parties and votes. Seats are calculated from votes, not entered. |
| `offices.json` | Cabinet office holders |
| `docket.json` | Bills, amendments and motions |
| `decrees.json` | Gazette decrees |
| `constitution.json` | Articles, Rules of Order, enforcement and appeal paths |

A new docket entry needs `id`, `kind` (`bill`, `amendment` or `no-confidence`), `status` (`Tabled`, `In Debate`, `On the Floor`, `Passed`, `Rejected`, `Withdrawn`), `filed` (YYYY-MM-DD), `term` and a `body` matching the existing entry of the same kind. These files are not validated at run time, so run `npm test` and check the pages after editing.

No electoral threshold is applied. The constitution wording is a summary: replace it with the ratified text.

## Deploy to Cloudflare Workers

```bash
npx wrangler login
npx wrangler secret put DISCORD_CLIENT_SECRET
npx wrangler secret put SESSION_SECRET
npm run deploy
```

Set `SITE_URL`, `DISCORD_INVITE_URL` and `DISCORD_CLIENT_ID` as plain-text variables in the Cloudflare dashboard (Workers & Pages > the-discord-parliament > Settings > Variables and Secrets). `keep_vars` in `wrangler.jsonc` preserves them between deploys. The Worker name must match `name` in `wrangler.jsonc`.

To test in the Workers runtime first: `cp .env.example .dev.vars`, set `SITE_URL=http://localhost:8787`, then `npm run preview`.

If you use Cloudflare's Git builds, set the build command to `npx opennextjs-cloudflare build` and the deploy command to `npx opennextjs-cloudflare deploy`.

## Sign-in and roles

Sign-in requests only `identify` and stores a signed, seven-day `HttpOnly` cookie holding `id`, `username`, `global_name` and `avatar`. `GET /api/auth/me` returns that user or `null`.

It does **not** check server membership. `src/lib/roles.ts` returns no roles until the bot or database is connected; enforce every future privilege there, on the server. Sessions are stateless, so signing out clears that browser only; rotating `SESSION_SECRET` ends all sessions.

## Layout

| Path | Contents |
| --- | --- |
| `src/data/` | JSON content and typed loaders |
| `src/lib/` | Seat allocation, Discord Markdown, sessions, roles |
| `src/components/` | Interactive interface parts |
| `src/app/` | Pages and `/api/auth/*` routes |
| `src/app/globals.css` | Design tokens (colours, fonts) |
| `public/brand/` | `logo.png`, `banner.png`, `emblem.png` |
