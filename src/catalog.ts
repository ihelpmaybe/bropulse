/** Identity helpers + deep links. Live boards come from PulseX. */

export const WPLS = "0xa1077a294dde1b09bb078844df40758a5d0f9a27";
export const PLSX = "0x95b303987a60c71504d99aa1b13b4da07b0790ab";
export const INC = "0x2fa878ab3f87cc1c9737fc071108f904c0b0c95d";
export const PHEX = "0x2b591e99afe9f32eaa6214f7b7629768c40eeb39";
export const PRVX = "0xf6f8db0aba00007681f8faf16a0fda1c9b030b11";
export const EHEX = "0x57fde0a71132198bbec939b98976993d8d89d225";
export const BRIDGED_DAI = "0xefd766ccb38eaf1dfd701853bfce31359239f305";
export const FORK_DAI = "0x6b175474e89094c44da98b954eedeac495271d0f";
export const EUSDC = "0x15d38573d2feeb82e7ad5187ab8c1d52810b1f07";
export const EUSDT = "0x0cb6f5a34ad42ec934882a05265a7d5f59b51a2f";
export const EWBTC = "0xb17d901469b9208b17d916112988a3fed19b5ca1";
export const WETH = "0x02dcdd04e3f455d838cd1249292c58f3b79e3c3c";
export const USDL = "0x0deed1486bc52aa0d3e6f8849cec5add6598a162";

export type BoardSection =
  | "popular"
  | "wrapped"
  | "bridged"
  | "memecoins"
  | "stables"
  | "perpetuals"
  | "forked";

export const SECTION_LABELS: Record<BoardSection, string> = {
  popular: "Popular Coins",
  wrapped: "Wrapped",
  bridged: "Bridged",
  memecoins: "Memecoins",
  stables: "Stablecoins",
  perpetuals: "Perpetuals",
  forked: "Forked",
};

/** Wrapped / native wrappers shown under Wrapped (GoPulse home). */
const WRAPPED = new Set(
  [WPLS, WETH, EWBTC, "0x8a810ea8b121d40c3eeb7d6ba79550ed0ed4fcc7"].map((a) =>
    a.toLowerCase(),
  ),
);

const BRIDGED = new Set(
  [EHEX, BRIDGED_DAI, EUSDC, EUSDT, "0x57fde0a71132198bbec939b98976993d8d89d225"].map(
    (a) => a.toLowerCase(),
  ),
);

const STABLES = new Set(
  [BRIDGED_DAI, EUSDC, EUSDT, USDL, "0xeb6b7932da20c6d7b3a899d5887d86dfb09a6408"].map(
    (a) => a.toLowerCase(),
  ),
);

const MAJORS = new Set(
  [WPLS, PLSX, INC, PHEX, PRVX].map((a) => a.toLowerCase()),
);

/** State-fork airdrop copies (same addresses as Eth mainnet at Pulse launch). */
export const FORK_AIRDROP: { address: string; symbol: string; name: string }[] = [
  { address: FORK_DAI, symbol: "pDAI", name: "Forked DAI" },
  {
    address: "0x2260fac5e5542a773aa44fbcfedf7c193bc2c599",
    symbol: "pWBTC",
    name: "Forked WBTC",
  },
  {
    address: "0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2",
    symbol: "pWETH",
    name: "Forked WETH",
  },
  {
    address: "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48",
    symbol: "pUSDC",
    name: "Forked USDC",
  },
  {
    address: "0xdac17f958d2ee523a2206206994597c13d831ec7",
    symbol: "pUSDT",
    name: "Forked USDT",
  },
];

const FORKED = new Set(FORK_AIRDROP.map((t) => t.address.toLowerCase()));

export function isForkAirdrop(address: string): boolean {
  return FORKED.has(address.toLowerCase());
}

export function sectionFor(address: string, symbol: string): BoardSection {
  const a = address.toLowerCase();
  const sym = symbol.toUpperCase();
  if (FORKED.has(a) || a === FORK_DAI) return "forked";
  if (STABLES.has(a) || ["USDC", "USDT", "DAI", "USDL", "PXDC"].includes(sym)) {
    return "stables";
  }
  if (WRAPPED.has(a) || ["WPLS", "WETH", "WBTC", "EWBTC", "WBNB"].includes(sym)) {
    return "wrapped";
  }
  if (
    BRIDGED.has(a) ||
    (sym.startsWith("E") &&
      ["EHEX", "EUSDC", "EUSDT", "EWBTC", "EICSA"].includes(sym))
  ) {
    return "bridged";
  }
  if (["LOAN", "PXDC"].includes(sym) && /perp|loan/i.test(symbol)) {
    return "perpetuals";
  }
  if (MAJORS.has(a)) return "popular";
  if (/[^\w]/.test(symbol) || symbol.length <= 2) return "memecoins";
  return "popular";
}

export const LINKS = {
  swap: "https://app.pulsex.com/",
  swapAlt: "https://piteas.io/",
  /** On-ramp / bridge for Buy. Swap owns PulseX. */
  buy: "https://bridge.pulsechain.com/",
  hex: "https://go.hex.com/",
  scan: "https://scan.pulsechain.com/",
  launchpad: "https://launchpad.pulsechain.com/",
  validatorsStore: "https://validatorstore.com/",
  graffiti: "https://pulsechain-graffiti-leaderboard.vercel.app/",
  docsValidators: "https://gitlab.com/pulsechaincom/pulsechain-mainnet",
  mintPulseX: "https://app.pulsex.com/#/add/v2",
  mintPortal: "https://tokens.pulsex.com/",
  liberty: "https://gopulse.com/",
  dexChart: (address: string) =>
    `https://dexscreener.com/pulsechain/${address}`,
  scanToken: (address: string) =>
    `https://scan.pulsechain.com/token/${address}`,
  scanAddress: (address: string) =>
    `https://scan.pulsechain.com/address/${address}`,
  scanBlock: (n: number) => `https://scan.pulsechain.com/block/${n}`,
} as const;

export function displaySymbol(address: string, symbol: string): string {
  const a = address.toLowerCase();
  if (a === PHEX) return "pHEX";
  if (a === EHEX) return "eHEX";
  if (a === BRIDGED_DAI) return "DAI";
  if (a === FORK_DAI) return "pDAI";
  if (a === EUSDC) return "eUSDC";
  if (a === EUSDT) return "eUSDT";
  if (a === EWBTC) return "eWBTC";
  return symbol;
}
