import type { BoardSection } from "../catalog";

export type Seed = {
  address: string;
  symbol: string;
  name: string;
  section?: BoardSection;
};

/** Curated Pulse seeds (real addresses) so the home board scrolls in categories. */
export const SEED_TOKENS: Seed[] = [
  { address: "0xa1077a294dde1b09bb078844df40758a5d0f9a27", symbol: "WPLS", name: "Wrapped Pulse", section: "wrapped" },
  { address: "0x95b303987a60c71504d99aa1b13b4da07b0790ab", symbol: "PLSX", name: "PulseX", section: "popular" },
  { address: "0x2fa878ab3f87cc1c9737fc071108f904c0b0c95d", symbol: "INC", name: "Incentive", section: "popular" },
  { address: "0x2b591e99afe9f32eaa6214f7b7629768c40eeb39", symbol: "pHEX", name: "HEX (Pulse)", section: "popular" },
  { address: "0x57fde0a71132198bbec939b98976993d8d89d225", symbol: "eHEX", name: "HEX from Ethereum", section: "bridged" },
  { address: "0xefd766ccb38eaf1dfd701853bfce31359239f305", symbol: "DAI", name: "DAI (bridged)", section: "stables" },
  { address: "0x15d38573d2feeb82e7ad5187ab8c1d52810b1f07", symbol: "eUSDC", name: "USD Coin", section: "stables" },
  { address: "0x0cb6f5a34ad42ec934882a05265a7d5f59b51a2f", symbol: "eUSDT", name: "Tether USD", section: "stables" },
  { address: "0x0deed1486bc52aa0d3e6f8849cec5add6598a162", symbol: "USDL", name: "USDL", section: "stables" },
  { address: "0xeb6b7932da20c6d7b3a899d5887d86dfb09a6408", symbol: "PXDC", name: "PXDC", section: "stables" },
  { address: "0x02dcdd04e3f455d838cd1249292c58f3b79e3c3c", symbol: "WETH", name: "Wrapped Ether", section: "wrapped" },
  { address: "0xb17d901469b9208b17d916112988a3fed19b5ca1", symbol: "eWBTC", name: "Wrapped BTC", section: "wrapped" },
  { address: "0x6b175474e89094c44da98b954eedeac495271d0f", symbol: "pDAI", name: "Forked DAI", section: "forked" },
  { address: "0x2260fac5e5542a773aa44fbcfedf7c193bc2c599", symbol: "pWBTC", name: "Forked WBTC", section: "forked" },
  { address: "0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2", symbol: "pWETH", name: "Forked WETH", section: "forked" },
  { address: "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48", symbol: "pUSDC", name: "Forked USDC", section: "forked" },
  { address: "0xdac17f958d2ee523a2206206994597c13d831ec7", symbol: "pUSDT", name: "Forked USDT", section: "forked" },
  { address: "0xcc78a0acdf847a2c1714d2a925bb4477df5d48a6", symbol: "ATROPA", name: "Atropa", section: "memecoins" },
  { address: "0xd6c31ba0754c4383a41c0e9df042c62b5e918f6d", symbol: "BEAR", name: "Teddy Bear", section: "memecoins" },
  { address: "0xec4252e62c6de3d655ca9ce3afc12e553ebba274", symbol: "PUMP", name: "PUMP.tires", section: "memecoins" },
  { address: "0xe33a5ae21f93acec5cfc0b7b0fdbb65a0f0be5cc", symbol: "MOST", name: "MostWanted", section: "memecoins" },
  { address: "0xf6f8db0aba00007681f8faf16a0fda1c9b030b11", symbol: "PRVX", name: "ProveX", section: "popular" },
  { address: "0x1c81b4358246d3088ab4361ab755f3d8d4dd62d2", symbol: "Finvesta", name: "Finvesta", section: "popular" },
  { address: "0x463413c579d29c26d59a65312657dfce30d545a1", symbol: "TBILL", name: "Treasury Bill", section: "memecoins" },
  { address: "0x94534eeee131840b1c0f61847c572228bdfdde93", symbol: "pTGC", name: "The Grays Currency", section: "memecoins" },
  { address: "0x8da17db850315a34532108f0f5458fc0401525f6", symbol: "SOLIDX", name: "Solid X", section: "popular" },
  { address: "0x456548a9b56efbbd89ca0309edd17a9e20b04018", symbol: "UFO", name: "UFO", section: "memecoins" },
  { address: "0x042b48a98b37042d58bc8defeeb7ca4ec76e6106", symbol: "GAS", name: "GAS Money", section: "memecoins" },
  { address: "0xe35a842eb1edca4c710b6c1b1565ce7df13f5996", symbol: "BFF", name: "BFF", section: "memecoins" },
  { address: "0x770cfa2fb975e7bcaedde234d92c3858c517adca", symbol: "PRINT", name: "PDAI Printer", section: "memecoins" },
  { address: "0x2401e09ace92c689570a802138d6213486407b24", symbol: "5NOV", name: "5th of November", section: "memecoins" },
  { address: "0xbbea78397d4d4590882efcc4820f03074ab2ab29", symbol: "XUSD", name: "XUSD", section: "forked" },
];
