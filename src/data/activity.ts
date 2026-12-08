/** Recent tip blocks for the Activity face. */

import { getRpcUrl, rpcCall } from "./rpc";

export type ActivityBlock = {
  number: number;
  timestamp: number;
  txCount: number;
  gasUsed: number;
  miner: string | null;
};

export type ActivitySnapshot = {
  blocks: ActivityBlock[];
  rpcUrl: string;
  at: number;
  error?: string;
};

type RawBlock = {
  number?: string;
  timestamp?: string;
  gasUsed?: string;
  miner?: string;
  transactions?: unknown[];
};

function hexNum(h: string | undefined): number {
  if (!h) return 0;
  return Number.parseInt(h, 16) || 0;
}

export async function fetchRecentActivity(count = 16): Promise<ActivitySnapshot> {
  const rpcUrl = getRpcUrl();
  try {
    const tipHex = await rpcCall<string>("eth_blockNumber", [], rpcUrl);
    const tip = Number.parseInt(tipHex, 16);
    if (!Number.isFinite(tip)) throw new Error("Bad tip");

    const nums = Array.from({ length: count }, (_, i) => tip - i).filter((n) => n >= 0);
    const blocks = await Promise.all(
      nums.map(async (n) => {
        const raw = await rpcCall<RawBlock>(
          "eth_getBlockByNumber",
          [`0x${n.toString(16)}`, false],
          rpcUrl,
        );
        return {
          number: hexNum(raw.number) || n,
          timestamp: hexNum(raw.timestamp),
          txCount: Array.isArray(raw.transactions) ? raw.transactions.length : 0,
          gasUsed: hexNum(raw.gasUsed),
          miner: raw.miner || null,
        } satisfies ActivityBlock;
      }),
    );

    return { blocks, rpcUrl, at: Date.now() };
  } catch (e) {
    return {
      blocks: [],
      rpcUrl,
      at: Date.now(),
      error: e instanceof Error ? e.message : "Activity read failed",
    };
  }
}
