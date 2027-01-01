# Chessly Chess

A no-account chess site with shareable five-character lobby codes, local play, board themes, piece themes, and responsive layout.

## Deploy to Cloudflare Pages

1. Create a KV namespace in the Cloudflare dashboard: **Workers & Pages → KV → Create namespace**. Name it `CHESSLY_GAMES`.
2. Replace `REPLACE_WITH_YOUR_KV_NAMESPACE_ID` in `wrangler.toml` with the namespace ID.
3. Push this folder to a GitHub repository.
4. In **Workers & Pages → Create → Pages → Connect to Git**, select the repository.
5. Set build command to `npm run build` and build output directory to `dist`.
6. Deploy. The `functions/api/lobby.js` Pages Function handles lobby requests.

For local development, run `npm install` then `npm run dev`. The API requires a Cloudflare Pages environment with the `GAMES` KV binding, so online lobbies only work after deployment or with a configured Pages local environment.

## Notes

- No user accounts or personal profiles are collected. Lobby codes are temporary and expire after eight hours.
- This starter uses Cloudflare KV for lobby state and browser polling. KV is eventually consistent and does not provide transactional move locking, so this is suitable as a starter/demo, not a high-stakes competitive chess server. For stronger multiplayer consistency, migrate the lobby state to Durable Objects.
- The project uses `chess.js` for legal move validation, check, checkmate, castling, en passant, and promotion.
