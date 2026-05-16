export type Holder = {
  owner: string;
  amount: string;
  uiAmount: number;
  decimals: number;
};

// A regular Solana wallet's program owner is the System Program.
// PDAs (bonding curves, liquidity pools, vaults, multisigs) are owned by
// the program that derived them. We filter out anything that isn't System.
const SYSTEM_PROGRAM = '11111111111111111111111111111111';

type LargestAccount = {
  address: string;
  amount: string;
  decimals: number;
  uiAmount: number;
  uiAmountString: string;
};

async function rpc(url: string, method: string, params: unknown[]): Promise<any> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  });
  if (!res.ok) throw new Error(`RPC ${method} HTTP ${res.status}`);
  const json: any = await res.json();
  if (json.error) throw new Error(`RPC ${method}: ${json.error.message}`);
  return json.result;
}

export async function fetchTopHolders(
  rpcUrl: string,
  mint: string,
  limit = 20,
): Promise<Holder[]> {
  const largest = (await rpc(rpcUrl, 'getTokenLargestAccounts', [
    mint,
    { commitment: 'confirmed' },
  ])) as { value: LargestAccount[] };

  const accounts = largest.value ?? [];
  if (accounts.length === 0) return [];

  // Step 1: resolve token-account → owner wallet
  const tokenAccountAddrs = accounts.map((a) => a.address);
  const tokenAccountInfos = (await rpc(rpcUrl, 'getMultipleAccounts', [
    tokenAccountAddrs,
    { encoding: 'jsonParsed', commitment: 'confirmed' },
  ])) as {
    value: Array<{ data: { parsed: { info: { owner: string } } } } | null>;
  };

  const candidates: Holder[] = [];
  for (let i = 0; i < accounts.length; i++) {
    const owner = tokenAccountInfos.value[i]?.data?.parsed?.info?.owner;
    if (!owner) continue;
    candidates.push({
      owner,
      amount: accounts[i].amount,
      uiAmount: accounts[i].uiAmount,
      decimals: accounts[i].decimals,
    });
  }

  if (candidates.length === 0) return [];

  // Step 2: check which owners are real wallets (System Program) vs PDAs.
  // Uninitialized addresses (null result) are also valid wallets — they own
  // a token account but have no SOL of their own yet.
  const ownerInfos = (await rpc(rpcUrl, 'getMultipleAccounts', [
    candidates.map((c) => c.owner),
    { encoding: 'base64', commitment: 'confirmed' },
  ])) as { value: Array<{ owner: string } | null> };

  const holders: Holder[] = [];
  for (let i = 0; i < candidates.length; i++) {
    const info = ownerInfos.value[i];
    const isWallet = info === null || info.owner === SYSTEM_PROGRAM;
    if (!isWallet) continue;
    // skip dust / empty token accounts
    if (!candidates[i].uiAmount || candidates[i].uiAmount < 1) continue;
    holders.push(candidates[i]);
    if (holders.length >= limit) break;
  }

  return holders;
}

// Stable hash → 0..n-1, used to pick capybara variations per wallet
export function pickIndex(seed: string, modulo: number): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h) % modulo;
}

export function shortAddr(addr: string, head = 4, tail = 4): string {
  if (addr.length <= head + tail + 1) return addr;
  return `${addr.slice(0, head)}…${addr.slice(-tail)}`;
}

export function formatAmount(n: number): string {
  if (n >= 1_000_000_000) return (n / 1_000_000_000).toFixed(2) + 'B';
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(2) + 'M';
  if (n >= 1_000) return (n / 1_000).toFixed(2) + 'K';
  return n.toFixed(2);
}
