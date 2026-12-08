/** GoPulse-era suite routes (hash). */

export type Route =
  | "home"
  | "portfolio"
  | "fork"
  | "gas"
  | "validators"
  | "blocks"
  | "bridge"
  | "leagues"
  | "mint"
  | "stables"
  | "trends"
  | "activity"
  | "locked"
  | "liquidity"
  | "bubbles"
  | "token";

export const ROUTE_TITLES: Record<Route, string> = {
  home: "Coins",
  portfolio: "Portfolio",
  fork: "Fork bag",
  gas: "Gas",
  validators: "Validators",
  blocks: "Blocks",
  bridge: "Bridge",
  leagues: "Leagues",
  mint: "Mint",
  stables: "Stables",
  trends: "Trends",
  activity: "Activity",
  locked: "Locked",
  liquidity: "Liquidity",
  bubbles: "Bubbles",
  token: "Token",
};

const HASH_TO_ROUTE: Record<string, Route> = {
  coins: "home",
  home: "home",
  portfolio: "portfolio",
  bags: "portfolio",
  fork: "fork",
  forked: "fork",
  airdrop: "fork",
  gas: "gas",
  validators: "validators",
  blocks: "blocks",
  bridge: "bridge",
  leagues: "leagues",
  mint: "mint",
  stables: "stables",
  trends: "trends",
  activity: "activity",
  locked: "locked",
  liquidity: "liquidity",
  bubbles: "bubbles",
  token: "token",
};

export type ParsedHash = { route: Route; tokenAddr: string | null };

export function parseHash(hash = location.hash): ParsedHash {
  const raw = hash.replace(/^#\/?/, "");
  const [head, ...rest] = raw.split(/[/?&]/);
  const key = (head || "coins").toLowerCase();
  if (key === "token") {
    const addr = (rest[0] || "").toLowerCase();
    return {
      route: "token",
      tokenAddr: /^0x[a-f0-9]{40}$/.test(addr) ? addr : null,
    };
  }
  return { route: HASH_TO_ROUTE[key] ?? "home", tokenAddr: null };
}

export function hashFor(route: Route, tokenAddr?: string): string {
  if (route === "home") return "#coins";
  if (route === "token" && tokenAddr) return `#token/${tokenAddr.toLowerCase()}`;
  return `#${route}`;
}

export function isSuiteRoute(route: Route): boolean {
  return route !== "home" && route !== "portfolio";
}
