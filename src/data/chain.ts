/** Thin chain tip / peer reads for Blocks + Validators faces. */

import { getRpcUrl, rpcCall } from "./rpc";

export type TipSnapshot = {
  blockNumber: number;
  timestamp: number | null;
  gasUsed: number | null;
  gasLimit: number | null;
  txCount: number | null;
  peerCount: number | null;
  clientVersion: string | null;
  rpcUrl: string;
  at: number;
  error?: string;
};

type BlockResult = {
  number?: string;
  timestamp?: string;
  gasUsed?: string;
  gasLimit?: string;
  transactions?: unknown[];
};

function hexNum(h: string | undefined): number | null {
  if (!h) return null;
  const n = Number.parseInt(h, 16);
  return Number.isFinite(n) ? n : null;
}

export async function fetchTipSnapshot(): Promise<TipSnapshot> {
  const rpcUrl = getRpcUrl();
  const base: TipSnapshot = {
    blockNumber: 0,
    timestamp: null,
    gasUsed: null,
    gasLimit: null,
    txCount: null,
    peerCount: null,
    clientVersion: null,
    rpcUrl,
    at: Date.now(),
  };

  try {
    const [block, peers, version] = await Promise.all([
      rpcCall<BlockResult>("eth_getBlockByNumber", ["latest", false], rpcUrl),
      rpcCall<string>("net_peerCount", [], rpcUrl).catch(() => null),
      rpcCall<string>("web3_clientVersion", [], rpcUrl).catch(() => null),
    ]);

    return {
      ...base,
      blockNumber: hexNum(block.number) ?? 0,
      timestamp: hexNum(block.timestamp),
      gasUsed: hexNum(block.gasUsed),
      gasLimit: hexNum(block.gasLimit),
      txCount: Array.isArray(block.transactions) ? block.transactions.length : null,
      peerCount: peers ? hexNum(peers) : null,
      clientVersion: version,
    };
  } catch (e) {
    return {
      ...base,
      error: e instanceof Error ? e.message : "Tip read failed",
    };
  }
}
