# Chessly on Cloudflare Pages (without wrangler.toml)

## Build settings
- Framework preset: React (Vite) or None
- Build command: `npm run build`
- Build output directory: `dist`
- Root directory: `/` (or leave blank)

## Required KV binding
The multiplayer API needs a Cloudflare KV namespace binding named `GAMES`. Since this project intentionally has no `wrangler.toml`, add the binding in the Cloudflare dashboard:

1. Open Workers & Pages -> your `chessly` Pages project -> Settings.
2. Find Functions -> KV namespace bindings (wording may vary).
3. Add a binding with Variable name `GAMES`.
4. Select the KV namespace you created (for example `CHESSLY_GAMES`).
5. Save, then trigger a new deployment.

The binding name must be exactly `GAMES` because the Pages Function reads `env.GAMES`.

## Deploy
Upload these project files to the root of your GitHub repository and commit. Cloudflare Pages should build automatically.


## Multiplayer update
The updated `/functions/api/lobby.js` uses the existing `GAMES` KV binding for private rooms and the matchmaking queue. No additional binding is needed. The queue is best-effort because Cloudflare KV is eventually consistent; for large-scale competitive matchmaking, use a Durable Object coordinator.
After replacing the files, commit and wait for Cloudflare Pages to deploy. Test with two different browsers/devices (not just two tabs in the same session).
