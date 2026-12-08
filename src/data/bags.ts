/** Wallet bag check: PLS via custom RPC, tokens via Blockscout scan API. */

import { scanApiUrl } from "./endpoints";
import { ethGetBalance } from "./rpc";

export type BagToken = {
  address: string;
  symbol: string;
  name: string;
  balance: number;
  decimals: number;
  raw: string;
};

export type BagSnapshot = {
  address: string;
  pls: number;
  tokens: BagToken[];
  plsSource: "rpc" | "scan";
  rpcError?: string;
};

type ScanJson = {
  status?: string;
  message?: string;
  result?: unknown;
};

async function scanGet(params: Record<string, string>): Promise<ScanJson> {
  const q = new URLSearchParams(params).toString();
  const res = await fetch(scanApiUrl(q));
  if (!res.ok) throw new Error(`Blockscout ${res.status}`);
  return (await res.json()) as ScanJson;
}

function parseUnits(raw: string, decimals: number): number {
  const d = Math.max(0, Math.min(36, decimals || 18));
  if (!/^\d+$/.test(raw)) return 0;
  if (raw === "0") return 0;
  const padded = raw.padStart(d + 1, "0");
  const whole = padded.slice(0, -d) || "0";
  const frac = padded.slice(-d);
  return Number(`${whole}.${frac}`);
}

async function plsFromRpc(addr: string): Promise<number> {
  const wei = await ethGetBalance(addr);
  return parseUnits(wei, 18);
}

async function plsFromScan(addr: string): Promise<number> {
  const bal = await scanGet({
    module: "account",
    action: "balance",
    address: addr,
  });
  const wei = typeof bal.result === "string" ? bal.result : "0";
  return parseUnits(wei, 18);
}

export async function fetchBags(address: string): Promise<BagSnapshot> {
  const addr = address.trim().toLowerCase();
  if (!/^0x[a-f0-9]{40}$/.test(addr)) {
    throw new Error("Paste a PulseChain address (0x…)");
  }

  let pls = 0;
  let plsSource: "rpc" | "scan" = "rpc";
  let rpcError: string | undefined;

  try {
    pls = await plsFromRpc(addr);
  } catch (e) {
    rpcError = e instanceof Error ? e.message : "RPC balance failed";
    pls = await plsFromScan(addr);
    plsSource = "scan";
  }

  const list = await scanGet({
    module: "account",
    action: "tokenlist",
    address: addr,
  });

  const rows = Array.isArray(list.result) ? list.result : [];
  const tokens: BagToken[] = [];
  for (const row of rows) {
    const r = row as Record<string, string>;
    const contract = (r.contractAddress || r.contractaddress || "").toLowerCase();
    if (!contract) continue;
    const decimals = Number(r.decimals ?? 18);
    const raw = String(r.balance ?? "0");
    const balance = parseUnits(raw, decimals);
    if (!(balance > 0)) continue;
    tokens.push({
      address: contract,
      symbol: r.symbol || "???",
      name: r.name || r.symbol || "Token",
      balance,
      decimals,
      raw,
    });
  }

  tokens.sort((a, b) => b.balance - a.balance);
  return { address: addr, pls, tokens, plsSource, rpcError };
}
