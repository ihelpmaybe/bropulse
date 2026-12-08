/** Holder sample + rough sea-creature buckets (GoPulse /leagues job). */

import { PHEX, PLSX, INC, PRVX, WPLS } from "../catalog";
import { scanV2Url } from "./endpoints";

export type LeagueName =
  | "poseidon"
  | "whale"
  | "shark"
  | "dolphin"
  | "squid"
  | "turtle";

export type LeagueBucket = {
  name: LeagueName;
  count: number;
  minUsd: number;
};

export type HolderRow = {
  address: string;
  balance: number;
  usd: number | null;
};

export type LeagueSnapshot = {
  token: string;
  symbol: string;
  priceUsd: number | null;
  holders: HolderRow[];
  buckets: LeagueBucket[];
  at: number;
  error?: string;
};

const CORE: { symbol: string; address: string }[] = [
  { symbol: "WPLS", address: WPLS },
  { symbol: "PLSX", address: PLSX },
  { symbol: "HEX", address: PHEX },
  { symbol: "INC", address: INC },
  { symbol: "PRVX", address: PRVX },
];

/** USD floors — approximate community tiers, not official. */
const TIERS: { name: LeagueName; minUsd: number }[] = [
  { name: "poseidon", minUsd: 1_000_000 },
  { name: "whale", minUsd: 100_000 },
  { name: "shark", minUsd: 10_000 },
  { name: "dolphin", minUsd: 1_000 },
  { name: "squid", minUsd: 100 },
  { name: "turtle", minUsd: 0 },
];

function parseUnits(raw: string, decimals: number): number {
  const d = Math.max(0, Math.min(36, decimals || 18));
  if (!/^\d+$/.test(raw)) return 0;
  if (raw === "0") return 0;
  const padded = raw.padStart(d + 1, "0");
  const whole = padded.slice(0, -d) || "0";
  const frac = padded.slice(-d);
  return Number(`${whole}.${frac}`);
}

type V2Holder = {
  address?: { hash?: string };
  value?: string;
  token?: { decimals?: string };
};

async function scanHoldersV2(
  token: string,
): Promise<{ address: string; value: string; decimals: number }[]> {
  const res = await fetch(scanV2Url(`tokens/${token}/holders`));
  if (!res.ok) throw new Error(`Scan holders ${res.status}`);
  const body = (await res.json()) as { items?: V2Holder[] };
  const items = Array.isArray(body.items) ? body.items : [];
  return items
    .map((row) => {
      const address = (row.address?.hash || "").toLowerCase();
      const value = String(row.value || "0");
      const decimals = Number(row.token?.decimals ?? (token === PHEX.toLowerCase() ? 8 : 18));
      return { address, value, decimals };
    })
    .filter((r) => r.address);
}

function bucketize(holders: HolderRow[]): LeagueBucket[] {
  const counts: Record<LeagueName, number> = {
    poseidon: 0,
    whale: 0,
    shark: 0,
    dolphin: 0,
    squid: 0,
    turtle: 0,
  };
  for (const h of holders) {
    const usd = h.usd ?? 0;
    const tier = TIERS.find((t) => usd >= t.minUsd) || TIERS[TIERS.length - 1];
    counts[tier.name] += 1;
  }
  return TIERS.map((t) => ({
    name: t.name,
    minUsd: t.minUsd,
    count: counts[t.name],
  }));
}

export function leagueCores(): { symbol: string; address: string }[] {
  return CORE.slice();
}

export async function fetchLeagues(
  address: string,
  symbol: string,
  priceUsd: number | null,
): Promise<LeagueSnapshot> {
  const token = address.toLowerCase();
  try {
    const holdersRaw = await scanHoldersV2(token);
    const holders: HolderRow[] = holdersRaw.map((h) => {
      const balance = parseUnits(h.value, h.decimals);
      const usd =
        priceUsd != null && Number.isFinite(priceUsd) ? balance * priceUsd : null;
      return { address: h.address, balance, usd };
    });
    return {
      token,
      symbol,
      priceUsd,
      holders,
      buckets: bucketize(holders),
      at: Date.now(),
    };
  } catch (e) {
    return {
      token,
      symbol,
      priceUsd,
      holders: [],
      buckets: TIERS.map((t) => ({ name: t.name, minUsd: t.minUsd, count: 0 })),
      at: Date.now(),
      error: e instanceof Error ? e.message : "Leagues failed",
    };
  }
}
