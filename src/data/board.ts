import { displaySymbol, sectionFor, type BoardSection } from "../catalog";
import { SEED_TOKENS } from "./seeds";

export type BoardToken = {
  address: string;
  symbol: string;
  name: string;
  priceUsd: number | null;
  change: Partial<Record<"m5" | "h1" | "h24" | "h6" | "d7" | "d30", number | null>>;
  volumeUsd: number | null;
  liquidityUsd: number | null;
  marketCap: number | null;
  fdv: number | null;
  buys24h: number | null;
  sells24h: number | null;
  section: BoardSection;
  logoUrl: string | null;
  /** Mixed-case address from Dex when available (Piteas logos need EIP-55). */
  logoKey: string | null;
};

/** Empty-price seeds so first paint shows majors + boards before Dex returns. */
export function placeholderBoard(): BoardToken[] {
  return SEED_TOKENS.map((s) => {
    const address = s.address.toLowerCase();
    return {
      address,
      symbol: displaySymbol(address, s.symbol),
      name: s.name,
      priceUsd: null,
      change: {},
      volumeUsd: null,
      liquidityUsd: null,
      marketCap: null,
      fdv: null,
      buys24h: null,
      sells24h: null,
      section: s.section ?? sectionFor(address, s.symbol),
      logoUrl: null,
      logoKey: null,
    };
  });
}

type DexPair = {
  chainId?: string;
  priceUsd?: string;
  /** Base token priced in quote token (DexScreener). */
  priceNative?: string;
  priceChange?: {
    m5?: number;
    h1?: number;
    h6?: number;
    h24?: number;
  };
  volume?: { h24?: number };
  liquidity?: { usd?: number };
  marketCap?: number;
  fdv?: number;
  txns?: { h24?: { buys?: number; sells?: number } };
  baseToken?: { address?: string; symbol?: string; name?: string };
  quoteToken?: { address?: string; symbol?: string; name?: string };
  info?: { imageUrl?: string };
};

/** Extra discovery queries so the board is denser than curated seeds alone. */
const DISCOVER_QUERIES = [
  "PLSX",
  "HEX",
  "INC",
  "WPLS",
  "ATROPA",
  "BEAR",
  "PUMP",
  "MOST",
  "UFO",
  "SOLIDX",
  "DAI",
  "USDC",
  "USDT",
  "eHEX",
  "pDAI",
  "TBILL",
  "PRVX",
  "GAS",
  "BFF",
  "PRINT",
];

const MIN_DISCOVER_LIQ = 500;

/** One real ticker wins — kill lookalikes (ATR0PA, “Atropa from Ethereum”, …). */
const CANON_BY_SYMBOL: Record<string, string> = {
  ATROPA: "0xcc78a0acdf847a2c1714d2a925bb4477df5d48a6",
  ATR0PA: "0xcc78a0acdf847a2c1714d2a925bb4477df5d48a6",
  HEX: "0x2b591e99afe9f32eaa6214f7b7629768c40eeb39",
  PHEX: "0x2b591e99afe9f32eaa6214f7b7629768c40eeb39",
  EHEX: "0x57fde0a71132198bbec939b98976993d8d89d225",
  PLSX: "0x95b303987a60c71504d99aa1b13b4da07b0790ab",
  INC: "0x2fa878ab3f87cc1c9737fc071108f904c0b0c95d",
  WPLS: "0xa1077a294dde1b09bb078844df40758a5d0f9a27",
  PRVX: "0xf6f8db0aba00007681f8faf16a0fda1c9b030b11",
};

function normSymbol(sym: string): string {
  return sym.toUpperCase().replace(/0/g, "O").replace(/[^A-Z0-9]/g, "");
}

function isCanonImposter(address: string, symbol: string, name: string): boolean {
  const a = address.toLowerCase();
  const key = normSymbol(symbol);
  const canon = CANON_BY_SYMBOL[key] || CANON_BY_SYMBOL[symbol.toUpperCase()];
  if (canon && a !== canon) return true;
  // Name-spoof Atropa with a different ticker
  if (/atropa/i.test(name) && a !== CANON_BY_SYMBOL.ATROPA) return true;
  return false;
}

function pickPair(pairs: DexPair[], want: string): DexPair | null {
  const w = want.toLowerCase();
  // Prefer PulseChain, but never invent a quote from an unrelated fat pair.
  const pulse = pairs.filter((p) => (p.chainId || "").toLowerCase() === "pulsechain");
  const pool = pulse.length ? pulse : pairs;
  const hit = pool.filter((p) => {
    const b = (p.baseToken?.address || "").toLowerCase();
    const q = (p.quoteToken?.address || "").toLowerCase();
    return b === w || q === w;
  });
  if (!hit.length) return null;
  const ranked = hit.slice();
  ranked.sort((a, b) => (b.liquidity?.usd || 0) - (a.liquidity?.usd || 0));
  return ranked[0] || null;
}

/** Dex `priceUsd` is always the base token. Quote-side needs priceUsd / priceNative. */
function priceUsdForToken(addr: string, pair: DexPair | undefined): number | null {
  if (!pair) return null;
  const a = addr.toLowerCase();
  const base = (pair.baseToken?.address || "").toLowerCase();
  const quote = (pair.quoteToken?.address || "").toLowerCase();
  const raw = pair.priceUsd != null ? Number(pair.priceUsd) : NaN;
  if (!Number.isFinite(raw) || raw <= 0) return null;
  if (base === a) return raw;
  if (quote === a) {
    const native = pair.priceNative != null ? Number(pair.priceNative) : NaN;
    if (!Number.isFinite(native) || native <= 0) return null;
    return raw / native;
  }
  return null;
}

async function dexQuotes(addresses: string[]): Promise<Map<string, DexPair>> {
  const out = new Map<string, DexPair>();
  const uniq = [...new Set(addresses.map((a) => a.toLowerCase()))];
  // Dex truncates pair payloads on large multi-token calls — keep chunks small,
  // then refill misses one address at a time so boards never inherit a fat neighbor.
  for (let i = 0; i < uniq.length; i += 10) {
    const chunk = uniq.slice(i, i + 10);
    const res = await fetch(
      `https://api.dexscreener.com/latest/dex/tokens/${chunk.join(",")}`,
    );
    if (!res.ok) throw new Error(`DexScreener ${res.status}`);
    const body = (await res.json()) as { pairs?: DexPair[] | null };
    const pairs = body.pairs || [];
    for (const addr of chunk) {
      const best = pickPair(pairs, addr);
      if (best) out.set(addr, best);
    }
  }
  const missing = uniq.filter((a) => !out.has(a));
  await Promise.all(
    missing.map(async (addr) => {
      try {
        const res = await fetch(
          `https://api.dexscreener.com/latest/dex/tokens/${addr}`,
        );
        if (!res.ok) return;
        const body = (await res.json()) as { pairs?: DexPair[] | null };
        const best = pickPair(body.pairs || [], addr);
        if (best) out.set(addr, best);
      } catch {
        /* soft-fail one address */
      }
    }),
  );
  return out;
}

async function discoverPulseAddresses(): Promise<
  { address: string; symbol: string; name: string }[]
> {
  const best = new Map<
    string,
    { address: string; symbol: string; name: string; liq: number }
  >();

  await Promise.all(
    DISCOVER_QUERIES.map(async (q) => {
      try {
        const res = await fetch(
          `https://api.dexscreener.com/latest/dex/search?q=${encodeURIComponent(q)}`,
        );
        if (!res.ok) return;
        const body = (await res.json()) as { pairs?: DexPair[] | null };
        for (const p of body.pairs || []) {
          if ((p.chainId || "").toLowerCase() !== "pulsechain") continue;
          const addr = (p.baseToken?.address || "").toLowerCase();
          const sym = p.baseToken?.symbol || "";
          const name = p.baseToken?.name || sym;
          const liq = p.liquidity?.usd || 0;
          if (!addr || !sym || liq < MIN_DISCOVER_LIQ) continue;
          if (isCanonImposter(addr, sym, name)) continue;
          // Prefer exact ticker match for short queries (stops random name hits)
          const qNorm = normSymbol(q);
          if (qNorm.length >= 3 && normSymbol(sym) !== qNorm && !normSymbol(name).includes(qNorm)) {
            continue;
          }
          const prev = best.get(addr);
          if (!prev || liq > prev.liq) {
            best.set(addr, { address: addr, symbol: sym, name, liq });
          }
        }
      } catch {
        /* soft-fail one query */
      }
    }),
  );

  return [...best.values()].map(({ address, symbol, name }) => ({
    address,
    symbol,
    name,
  }));
}

function rowFromPair(
  addr: string,
  symbolHint: string,
  nameHint: string,
  pair: DexPair | undefined,
  sectionHint?: BoardSection,
): BoardToken {
  const isBase = pair?.baseToken?.address?.toLowerCase() === addr;
  const isQuote = pair?.quoteToken?.address?.toLowerCase() === addr;
  const baseSym = isBase
    ? pair?.baseToken?.symbol
    : isQuote
      ? pair?.quoteToken?.symbol
      : undefined;
  const baseName = isBase
    ? pair?.baseToken?.name
    : isQuote
      ? pair?.quoteToken?.name
      : undefined;
  const symbol = displaySymbol(addr, baseSym || symbolHint);
  const name = baseName || nameHint;
  const price = priceUsdForToken(addr, pair);
  const logoUrl =
    typeof pair?.info?.imageUrl === "string" && pair.info.imageUrl
      ? pair.info.imageUrl
      : null;
  const logoKey = isBase
    ? pair?.baseToken?.address || null
    : isQuote
      ? pair?.quoteToken?.address || null
      : null;
  // Dex priceChange / marketCap / fdv describe the *base* token only.
  const chOk = isBase;
  return {
    address: addr,
    symbol,
    name,
    priceUsd: Number.isFinite(price as number) ? price : null,
    change: {
      m5: chOk && typeof pair?.priceChange?.m5 === "number" ? pair.priceChange.m5 : null,
      h1: chOk && typeof pair?.priceChange?.h1 === "number" ? pair.priceChange.h1 : null,
      h6: chOk && typeof pair?.priceChange?.h6 === "number" ? pair.priceChange.h6 : null,
      h24: chOk && typeof pair?.priceChange?.h24 === "number" ? pair.priceChange.h24 : null,
      d7: null,
      d30: null,
    },
    volumeUsd: typeof pair?.volume?.h24 === "number" ? pair.volume.h24 : null,
    liquidityUsd:
      typeof pair?.liquidity?.usd === "number" ? pair.liquidity.usd : null,
    marketCap: chOk && typeof pair?.marketCap === "number" ? pair.marketCap : null,
    fdv: chOk && typeof pair?.fdv === "number" ? pair.fdv : null,
    buys24h:
      typeof pair?.txns?.h24?.buys === "number" ? pair.txns.h24.buys : null,
    sells24h:
      typeof pair?.txns?.h24?.sells === "number" ? pair.txns.h24.sells : null,
    section: sectionHint || sectionFor(addr, symbol),
    logoUrl,
    logoKey,
  };
}

/** Live board: curated seeds + DexScreener Pulse discovery, merged + quoted. */
export async function fetchBoard(): Promise<BoardToken[]> {
  const seeds = SEED_TOKENS;
  const discovered = await discoverPulseAddresses();

  const byAddr = new Map<
    string,
    { address: string; symbol: string; name: string; section?: BoardSection }
  >();
  for (const s of seeds) {
    byAddr.set(s.address.toLowerCase(), {
      address: s.address.toLowerCase(),
      symbol: s.symbol,
      name: s.name,
      section: s.section,
    });
  }
  for (const d of discovered) {
    const a = d.address.toLowerCase();
    if (isCanonImposter(a, d.symbol, d.name)) continue;
    if (!byAddr.has(a)) {
      byAddr.set(a, { address: a, symbol: d.symbol, name: d.name });
    }
  }

  const list = [...byAddr.values()];
  const quotes = await dexQuotes(list.map((s) => s.address));
  const rows = list.map((s) =>
    rowFromPair(s.address, s.symbol, s.name, quotes.get(s.address), s.section),
  );

  // Final collapse: one row per canon ticker
  const seenCanon = new Set<string>();
  const collapsed: BoardToken[] = [];
  for (const r of rows) {
    const key = normSymbol(r.symbol);
    const canon = CANON_BY_SYMBOL[key];
    if (canon) {
      if (r.address.toLowerCase() !== canon) continue;
      if (seenCanon.has(key)) continue;
      seenCanon.add(key);
    }
    collapsed.push(r);
  }

  collapsed.sort((a, b) => (b.liquidityUsd || 0) - (a.liquidityUsd || 0));
  return collapsed;
}
