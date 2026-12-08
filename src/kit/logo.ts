/** Token logos — local pack, Dex token CDN, Piteas checksum, then Dex pair image. */

import { assetUrl } from "../data/endpoints";

/** EIP-55 forms that exist on piteasio/app-tokens (lowercase 404s). */
const CHECKSUM: Record<string, string> = {
  "0x2b591e99afe9f32eaa6214f7b7629768c40eeb39":
    "0x2b591e99afE9f32eAA6214f7B7629768c40Eeb39",
  "0x95b303987a60c71504d99aa1b13b4da07b0790ab":
    "0x95B303987A60C71504D99Aa1b13B4DA07b0790ab",
  "0x2fa878ab3f87cc1c9737fc071108f904c0b0c95d":
    "0x2fa878Ab3F87CC1C9737Fc071108F904c0B0C95d",
  "0x57fde0a71132198bbec939b98976993d8d89d225":
    "0x57fde0a71132198BBeC939B98976993d8D89D225",
  "0xefd766ccb38eaf1dfd701853bfce31359239f305":
    "0xefD766CcB38EaF1dfd701853BFCe31359239F305",
  "0x6b175474e89094c44da98b954eedeac495271d0f":
    "0x6B175474E89094C44Da98b954EedeAC495271d0F",
  "0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2":
    "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",
  "0x2260fac5e5542a773aa44fbcfedf7c193bc2c599":
    "0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599",
  "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48":
    "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
  "0xdac17f958d2ee523a2206206994597c13d831ec7":
    "0xdAC17F958D2ee523a2206206994597C13D831ec7",
  "0x15d38573d2feeb82e7ad5187ab8c1d52810b1f07":
    "0x15D38573d2feeb82e7ad5187aB8c1D52810B1f07",
  "0x0cb6f5a34ad42ec934882a05265a7d5f59b51a2f":
    "0x0Cb6f5a34Ad42ec934882A05265A7d5F59B51A2f",
  "0x02dcdd04e3f455d838cd1249292c58f3b79e3c3c":
    "0x02Ddd04e3F455D838cd1249292C58f3B79e3C3C",
  "0xb17d901469b9208b17d916112988a3fed19b5ca1":
    "0xb17D901469B9208B17d916112988A3FeD19b5cA1",
  "0xcc78a0acdf847a2c1714d2a925bb4477df5d48a6":
    "0xCc78A0acDF847A2C1714D2A925bB4477df5d48a6",
};

/** Bundled faces — preferred over remote (no hotlink / 422). */
const LOCAL_KEYS: Record<string, string> = {
  "0xa1077a294dde1b09bb078844df40758a5d0f9a27": "logos/pls.png",
  "0x95b303987a60c71504d99aa1b13b4da07b0790ab": "logos/plsx.png",
  "0x2fa878ab3f87cc1c9737fc071108f904c0b0c95d": "logos/inc.png",
  "0x2b591e99afe9f32eaa6214f7b7629768c40eeb39": "logos/hex.png",
  "0x57fde0a71132198bbec939b98976993d8d89d225": "logos/ehex.png",
  "0xf6f8db0aba00007681f8faf16a0fda1c9b030b11": "logos/prvx.png",
  "0xefd766ccb38eaf1dfd701853bfce31359239f305": "logos/dai.png",
  "0x15d38573d2feeb82e7ad5187ab8c1d52810b1f07": "logos/eusdc.png",
  "0x0cb6f5a34ad42ec934882a05265a7d5f59b51a2f": "logos/eusdt.png",
  "0x02dcdd04e3f455d838cd1249292c58f3b79e3c3c": "logos/weth.png",
  "0xb17d901469b9208b17d916112988a3fed19b5ca1": "logos/ewbtc.png",
  "0xcc78a0acdf847a2c1714d2a925bb4477df5d48a6": "logos/atropa.png",
  "0x6b175474e89094c44da98b954eedeac495271d0f": "logos/pdai.png",
  "0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2": "logos/pweth.png",
  "0x2260fac5e5542a773aa44fbcfedf7c193bc2c599": "logos/pwbtc.png",
  "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48": "logos/pusdc.png",
  "0xdac17f958d2ee523a2206206994597c13d831ec7": "logos/pusdt.png",
  "0xd6c31ba0754c4383a41c0e9df042c62b5e918f6d": "logos/bear.png",
  "0xec4252e62c6de3d655ca9ce3afc12e553ebba274": "logos/pump.png",
  "0x8da17db850315a34532108f0f5458fc0401525f6": "logos/solidx.png",
  "0x1c81b4358246d3088ab4361ab755f3d8d4dd62d2": "logos/finvesta.png",
};

function localLogo(address: string): string | undefined {
  const key = LOCAL_KEYS[address.toLowerCase()];
  return key ? assetUrl(key) : undefined;
}

function dexDdUrl(address: string): string {
  return `https://dd.dexscreener.com/ds-data/tokens/pulsechain/${address.toLowerCase()}.png`;
}

function piteasUrl(address: string): string | null {
  const lower = address.toLowerCase();
  const mixed =
    CHECKSUM[lower] || (/[A-F]/.test(address.slice(2)) ? address : null);
  if (!mixed) return null;
  return `https://raw.githubusercontent.com/piteasio/app-tokens/main/token-logo/${mixed}.png`;
}

export function logoCandidates(
  address: string,
  dexUrl: string | null | undefined,
  checksumHint?: string | null,
): string[] {
  const lower = address.toLowerCase();
  const out: string[] = [];
  const local = localLogo(lower);
  if (local) out.push(local);
  out.push(dexDdUrl(lower));
  const pit =
    (checksumHint && piteasUrl(checksumHint)) || piteasUrl(address);
  if (pit) out.push(pit);
  // Pair CMS often 422s / ugly — last resort only
  if (dexUrl && !dexUrl.includes("cdn.dexscreener.com/cms/")) out.push(dexUrl);
  return [...new Set(out.filter(Boolean))];
}

/** Logo only — no initials text (avoids PLS/HEX printed three times). */
export function renderTokenLogo(
  address: string,
  _symbol: string,
  dexUrl: string | null | undefined,
  sizeClass = "",
  checksumHint?: string | null,
): string {
  const candidates = logoCandidates(address, dexUrl, checksumHint);
  const first = candidates[0] || "";
  const rest = candidates.slice(1).join("|");
  const size = sizeClass.trim();
  return `<span class="tok-logo-wrap" data-fallbacks="${escapeAttr(rest)}">
    <img class="tok-logo${size ? ` ${escapeAttr(size)}` : ""}" src="${escapeAttr(first)}" alt="" width="34" height="34" decoding="async"
      onerror="window.__bpLogoFail&&window.__bpLogoFail(this)" />
    <span class="tok-logo-fallback" hidden aria-hidden="true"></span>
  </span>`;
}

function escapeAttr(s: string): string {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;");
}

export function installLogoFallback(): void {
  const w = window as unknown as {
    __bpLogoFail?: (img: HTMLImageElement) => void;
  };
  if (w.__bpLogoFail) return;
  w.__bpLogoFail = (img: HTMLImageElement) => {
    const wrap = img.closest<HTMLElement>("[data-fallbacks]");
    if (!wrap) {
      img.hidden = true;
      return;
    }
    const queue = (wrap.dataset.fallbacks || "").split("|").filter(Boolean);
    if (queue.length) {
      const next = queue.shift()!;
      wrap.dataset.fallbacks = queue.join("|");
      img.src = next;
      return;
    }
    img.hidden = true;
    const fb = wrap.querySelector<HTMLElement>(".tok-logo-fallback");
    if (fb) fb.hidden = false;
  };
}
