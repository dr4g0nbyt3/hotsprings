import type { APIRoute } from 'astro';
import { fetchTopHolders } from '../../lib/solana';

export const prerender = false;

const RPC = import.meta.env.SOLANA_RPC || 'https://api.mainnet-beta.solana.com';
const MINT = import.meta.env.CAPYBRO_MINT || '9aVojM9SHJupzuyG8B1jx9QFt3yiJ7bqmhfzTNXgpump';

let cache: { at: number; body: string } | null = null;
const TTL_MS = 60_000;

export const GET: APIRoute = async () => {
  if (cache && Date.now() - cache.at < TTL_MS) {
    return new Response(cache.body, {
      headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=60' },
    });
  }

  try {
    const holders = await fetchTopHolders(RPC, MINT, 20);
    const body = JSON.stringify({
      mint: MINT,
      holders,
      updatedAt: new Date().toISOString(),
    });
    cache = { at: Date.now(), body };
    return new Response(body, {
      headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=60' },
    });
  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: err?.message ?? 'rpc_error', holders: [] }),
      { status: 502, headers: { 'content-type': 'application/json' } },
    );
  }
};
