/** Local Vite proxies vs public APIs (GitHub Pages has no proxy). */

function isLoopbackHost(): boolean {
  const h = location.hostname;
  return h === "127.0.0.1" || h === "localhost" || h === "[::1]";
}

/** Etherscan-style Blockscout API (`/api?...`). */
export function scanApiUrl(query: string): string {
  const q = query.replace(/^\?/, "");
  if (isLoopbackHost()) return `/scan?${q}`;
  return `https://api.scan.pulsechain.com/api?${q}`;
}

/** Blockscout REST v2 path under `/api/v2/...`. */
export function scanV2Url(path: string): string {
  const p = path.replace(/^\//, "");
  if (isLoopbackHost()) return `/scan-v2/${p}`;
  return `https://api.scan.pulsechain.com/api/v2/${p}`;
}

/** PulseX subgraph GraphQL endpoint. */
export function pulsexUrl(): string {
  if (isLoopbackHost()) return "/pulsex";
  return "https://graph.pulsechain.com/subgraphs/name/pulsechain/pulsexv2";
}

export function assetUrl(path: string): string {
  const base = import.meta.env.BASE_URL || "/";
  return `${base}${path.replace(/^\//, "")}`;
}
