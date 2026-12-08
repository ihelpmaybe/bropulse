/** HEX global reads for Locked face (Pulse pHEX). */

import { PHEX } from "../catalog";
import { getRpcUrl, rpcCall } from "./rpc";

/** HEX.currentDay() */
const SEL_CURRENT_DAY = "0x5c9302c9";
/** HEX.globals() — first word = lockedHeartsTotal */
const SEL_GLOBALS = "0xc3124525";

export type HexLocked = {
  address: string;
  lockedHearts: number | null;
  currentDay: number | null;
  at: number;
  error?: string;
};

function parseWord(hex: string, index: number): bigint {
  const h = hex.startsWith("0x") ? hex.slice(2) : hex;
  const start = index * 64;
  const slice = h.slice(start, start + 64);
  if (slice.length < 64) return 0n;
  return BigInt("0x" + slice);
}

function heartsToHex(hearts: bigint): number {
  return Number(hearts) / 1e8;
}

async function ethCall(data: string): Promise<string> {
  return rpcCall<string>(
    "eth_call",
    [{ to: PHEX, data }, "latest"],
    getRpcUrl(),
  );
}

export async function fetchHexLocked(): Promise<HexLocked> {
  const base: HexLocked = {
    address: PHEX,
    lockedHearts: null,
    currentDay: null,
    at: Date.now(),
  };
  try {
    const [dayHex, globalsHex] = await Promise.all([
      ethCall(SEL_CURRENT_DAY),
      ethCall(SEL_GLOBALS),
    ]);
    return {
      ...base,
      currentDay: Number(parseWord(dayHex, 0)),
      lockedHearts: heartsToHex(parseWord(globalsHex, 0)),
    };
  } catch (e) {
    return {
      ...base,
      error: e instanceof Error ? e.message : "HEX locked read failed",
    };
  }
}
