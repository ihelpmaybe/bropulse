import { assetUrl } from "./endpoints";

const STORAGE_KEY = "bropulse.rpcUrl";

export const DEFAULT_RPC = "https://rpc.pulsechain.com";
export const PULSE_CHAIN_ID = 369;

type RpcFile = {
  pulsechain?: string[];
  ethereum?: string[];
};

let fileRpc: string | null = null;
let fileBoot: Promise<void> | null = null;

async function loadRpcFile(path: string): Promise<string | null> {
  try {
    const res = await fetch(path, { cache: "no-store" });
    if (!res.ok) return null;
    const body = (await res.json()) as RpcFile;
    const first = body.pulsechain?.find((u) => typeof u === "string" && u.trim());
    return first?.trim() || null;
  } catch {
    return null;
  }
}

/** Prefer gitignored local file, then shipped rpc.json (usually empty). */
export function bootRpcFiles(): Promise<void> {
  if (!fileBoot) {
    fileBoot = (async () => {
      fileRpc =
        (await loadRpcFile(assetUrl("rpc.local.json"))) ||
        (await loadRpcFile(assetUrl("rpc.json")));
    })();
  }
  return fileBoot;
}

export function getRpcUrl(): string {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)?.trim();
    if (saved) return saved;
  } catch {
    /* private mode */
  }
  if (fileRpc) return fileRpc;
  return DEFAULT_RPC;
}

export function setRpcUrl(url: string): void {
  const next = url.trim();
  if (!next) {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    return;
  }
  if (!/^https?:\/\//i.test(next)) {
    throw new Error("RPC must start with http:// or https://");
  }
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    throw new Error("Could not save RPC in this browser");
  }
}

export function resetRpcUrl(): void {
  setRpcUrl("");
}

type RpcResponse<T> = {
  jsonrpc?: string;
  id?: number;
  result?: T;
  error?: { message?: string; code?: number };
};

export async function rpcCall<T>(
  method: string,
  params: unknown[] = [],
  rpcUrl = getRpcUrl(),
): Promise<T> {
  const res = await fetch(rpcUrl, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: Date.now(),
      method,
      params,
    }),
  });
  if (!res.ok) throw new Error(`RPC HTTP ${res.status}`);
  const body = (await res.json()) as RpcResponse<T>;
  if (body.error) {
    throw new Error(body.error.message || `RPC error ${body.error.code}`);
  }
  if (body.result === undefined) throw new Error("RPC returned no result");
  return body.result;
}

export async function probeRpc(rpcUrl = getRpcUrl()): Promise<{
  ok: boolean;
  chainId?: number;
  error?: string;
}> {
  try {
    const hex = await rpcCall<string>("eth_chainId", [], rpcUrl);
    const chainId = Number.parseInt(hex, 16);
    if (!Number.isFinite(chainId)) {
      return { ok: false, error: "Bad chainId" };
    }
    return { ok: true, chainId };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "RPC probe failed",
    };
  }
}

export async function ethGetBalance(address: string): Promise<string> {
  return rpcCall<string>("eth_getBalance", [address, "latest"]);
}
