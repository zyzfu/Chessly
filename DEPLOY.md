# Chessly deployment (Cloudflare Pages + Durable Objects)

Chessly now uses WebSockets backed by a Cloudflare Durable Object for live lobby updates. Moves still pass through the existing `/api/lobby` endpoint for server-side `chess.js` validation, then the Pages Function broadcasts the updated authoritative position to both connected players. The browser no longer polls every 650ms.

## 1. Deploy the realtime Durable Object Worker (once, then whenever `realtime/` changes)

From the repository root:

```bash
cd realtime
npm install
npx wrangler login
npx wrangler deploy
```

The `realtime/wrangler.toml` file binds the existing KV namespace as `GAMES`. Confirm its ID matches the `GAMES` namespace used by your Pages project. The first deployment creates the Durable Object class and its SQLite migration.

## 2. Configure Cloudflare Pages

The root `wrangler.toml` includes the external Durable Object binding named `GAME_ROOMS`, pointing to the deployed Worker `chessly-realtime`. Keep the existing `GAMES` KV binding too. If you manage bindings in the Cloudflare dashboard instead of the config file, add a Durable Object namespace binding with:

- Variable name: `GAME_ROOMS`
- Durable Object class: `GameRoom`
- Script name: `chessly-realtime`

Keep the existing KV binding named `GAMES`.

## 3. Build and deploy Pages

- Build command: `npm run build`
- Build output directory: `dist`
- Root directory: `/` (repository root)

Push the updated repository to GitHub and let Cloudflare Pages deploy. Deploy the `chessly-realtime` Worker before testing the Pages site.

## 4. Test

Open the same lobby on two separate browsers/devices. The browser should show `Live connection established.` Moves are rendered locally immediately, validated by the server, and pushed to the other browser over the open WebSocket. If a socket drops, Chessly reconnects and fetches the latest lobby snapshot.

## Notes

- The KV namespace ID in both Wrangler configs must refer to the same namespace. The included ID is the one present in the supplied project archive; verify it in your Cloudflare dashboard before deployment.
- Durable Objects provide the live push channel. KV remains the lobby snapshot store for the existing REST API. For high concurrency, the next architectural step would be moving the authoritative game state and move validation fully into the Durable Object.
