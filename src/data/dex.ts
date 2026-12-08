export type Quote = {
  address: string;
  priceUsd: number | null;
  change24h: number | null;
  volume24h: number | null;
  liquidityUsd: number | null;
  pairUrl: string | null;
  updatedAt: number;
};

type DexPair = {
  chainId?: string;
  url?: string;
  priceUsd?: string;
  priceChange?: { h24?: number };
  volume?: { h24?: number };
  liquidity?: { usd?: number };
  baseToken?: { address?: string };
  quoteToken?: { address?: string };
};

type DexResponse = { pairs?: DexPair[] | null };

const CACHE_MS = 45_000;
let cache: { at: number; byAddr: Map<string, Quote> } | null = null;

function pickBestPair(pairs: DexPair[], want: string): DexPair | null {
  const w = want.toLowerCase();
  const onPulse = pairs.filter((p) => (p.chainId || "").toLowerCase() === "pulsechain");
  const pool = onPulse.length ? onPulse : pairs;
  const matching = pool.filter((p) => {
    const base = (p.baseToken?.address || "").toLowerCase();
    const quote = (p.quoteToken?.address || "").toLowerCase();
    return base === w || quote === w;
  });
  const ranked = (matching.length ? matching : pool).slice();
  ranked.sort(
    (a, b) => (b.liquidity?.usd || 0) - (a.liquidity?.usd || 0),
  );
  return ranked[0] || null;
}

function toQuote(address: string, pair: DexPair | null): Quote {
  const price = pair?.priceUsd != null ? Number(pair.priceUsd) : NaN;
  return {
    address: address.toLowerCase(),
    priceUsd: Number.isFinite(price) ? price : null,
    change24h:
      typeof pair?.priceChange?.h24 === "number" ? pair.priceChange.h24 : null,
    volume24h:
      typeof pair?.volume?.h24 === "number" ? pair.volume.h24 : null,
    liquidityUsd:
      typeof pair?.liquidity?.usd === "number" ? pair.liquidity.usd : null,
    pairUrl: pair?.url || null,
    updatedAt: Date.now(),
  };
}

/** DexScreener allows up to 30 addresses per call. */
export async function fetchQuotes(
  addresses: string[],
  force = false,
): Promise<Map<string, Quote>> {
  const uniq = [...new Set(addresses.map((a) => a.toLowerCase()))];
  if (
    !force &&
    cache &&
    Date.now() - cache.at < CACHE_MS &&
    uniq.every((a) => cache!.byAddr.has(a))
  ) {
    return cache.byAddr;
  }

  const byAddr = new Map<string, Quote>();
  const chunkSize = 30;
  for (let i = 0; i < uniq.length; i += chunkSize) {
    const chunk = uniq.slice(i, i + chunkSize);
    const url = `https://api.dexscreener.com/latest/dex/tokens/${chunk.join(",")}`;
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`DexScreener ${res.status}`);
    }
    const body = (await res.json()) as DexResponse;
    const pairs = body.pairs || [];
    for (const addr of chunk) {
      byAddr.set(addr, toQuote(addr, pickBestPair(pairs, addr)));
    }
  }

  cache = { at: Date.now(), byAddr };
  return byAddr;
}
