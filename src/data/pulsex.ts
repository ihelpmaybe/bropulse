/** PulseX subgraph (local Vite proxy or public Graph endpoint). */

import { pulsexUrl } from "./endpoints";

export type PulseToken = {
  address: string;
  symbol: string;
  name: string;
  priceUsd: number | null;
  volumeUsd: number;
  liquidityUsd: number;
  txCount: number;
};

type GqlToken = {
  id: string;
  symbol: string;
  name: string;
  derivedUSD: string;
  tradeVolumeUSD: string;
  totalLiquidity: string;
  txCount: string;
};

const QUERY = `{
  tokens(first: 120, orderBy: tradeVolumeUSD, orderDirection: desc) {
    id
    symbol
    name
    derivedUSD
    tradeVolumeUSD
    totalLiquidity
    txCount
  }
}`;

export async function fetchTopTokens(): Promise<PulseToken[]> {
  const res = await fetch(pulsexUrl(), {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ query: QUERY }),
  });
  if (!res.ok) throw new Error(`PulseX subgraph ${res.status}`);
  const body = (await res.json()) as {
    data?: { tokens?: GqlToken[] };
    errors?: { message: string }[];
  };
  if (body.errors?.length) throw new Error(body.errors[0]?.message || "subgraph error");
  const rows = body.data?.tokens || [];
  return rows.map((t) => {
    const derived = Number(t.derivedUSD);
    const liqUnits = Number(t.totalLiquidity);
    const price = Number.isFinite(derived) ? derived : null;
    const liqUsd =
      price != null && Number.isFinite(liqUnits) ? price * liqUnits : 0;
    return {
      address: t.id.toLowerCase(),
      symbol: t.symbol || "???",
      name: t.name || t.symbol || "Unknown",
      priceUsd: price,
      volumeUsd: Number(t.tradeVolumeUSD) || 0,
      liquidityUsd: Number.isFinite(liqUsd) ? liqUsd : 0,
      txCount: Number(t.txCount) || 0,
    };
  });
}
