# Capybro Hot Spring 🌸

Single-page hot spring filled with the top $CAPYBRO holders — each wallet is
rendered as a cute cartoon capybara soaking in a steaming onsen. Holders are
pulled live from Solana.

- Token: **$CAPYBRO** on Solana
- Mint: `9aVojM9SHJupzuyG8B1jx9QFt3yiJ7bqmhfzTNXgpump`
- Stack: Astro 4 (hybrid SSR) + Tailwind + Netlify adapter

## Local dev

```bash
npm install
npm run dev
```

Then open `http://localhost:4321/` (or `:4322` if `:4321` is busy).

## Required: a Solana RPC that allows `getTokenLargestAccounts`

The free public Solana RPC at `api.mainnet-beta.solana.com` rate-limits
`getTokenLargestAccounts` immediately. Every free public RPC tested
(publicnode, ankr, drpc, onfinality, rpcpool) **also** blocks this method
without an API key.

You need a Helius (or QuickNode / Triton) endpoint. Helius has a generous
free tier — sign up at <https://helius.dev>, then set:

```
SOLANA_RPC=https://mainnet.helius-rpc.com/?api-key=YOUR_KEY
```

Locally: copy `.env.example` to `.env` and paste the URL in.

On Netlify: **Site settings → Environment variables → Add variable**, key
`SOLANA_RPC`, value the Helius URL.

## Deploy (Netlify via GitHub)

1. Push this repo to GitHub (`https://github.com/dr4g0nbyt3/hotsprings`).
2. In Netlify: **Add new site → Import from GitHub →** pick `hotsprings`.
3. Build settings are auto-detected from `netlify.toml`:
   - Build command: `npm run build`
   - Publish directory: `dist`
4. Add the `SOLANA_RPC` env var (see above).
5. Deploy. The `/api/holders.json` endpoint runs as a Netlify Function.

## How it works

- `src/lib/solana.ts` calls `getTokenLargestAccounts` then
  `getMultipleAccounts` to resolve token-account addresses to wallet owners.
- Known pool / bonding-curve program addresses (pump.fun, Raydium V4/CLMM,
  Meteora) are filtered so liquidity pools don't show up as capybaras.
- `src/pages/api/holders.json.ts` is a hybrid SSR endpoint with a 60s in-memory
  cache. It returns the top 20 real holders.
- `src/pages/index.astro` fetches the endpoint client-side, deterministically
  picks a capybara fur color + optional yuzu hat per wallet (hash of the
  address), and places them in a 5×4 grid with gentle jitter so the pool
  looks naturally scattered.
- Auto-refreshes every 2 minutes.

## Tuning

- **Show more than 20 holders**: edit `limit` in
  `src/pages/api/holders.json.ts` and the `slice(0, 20)` in `index.astro`.
  With ~50+ holders you'll want to shrink each capy and tweak the grid math.
- **Different fur palette**: edit `FUR_PALETTE` in `src/pages/index.astro`.
- **Different yuzu rate**: change `pickIndex(h.owner + 'yuzu', 5) === 0`
  (currently ~20% of capys have a yuzu fruit hat).

## Files

```
src/
  layouts/Base.astro         # html shell + fonts
  components/
    Capybara.astro           # SVG component (server-rendered version)
    Steam.astro              # animated steam puffs
  lib/solana.ts              # RPC helpers + hash utilities
  pages/
    index.astro              # the onsen page
    api/holders.json.ts      # SSR endpoint: top-20 holders
public/favicon.svg           # capybara-in-onsen favicon
astro.config.mjs             # hybrid + Netlify adapter
netlify.toml                 # Netlify build config
tailwind.config.mjs          # onsen color palette + animations
```
