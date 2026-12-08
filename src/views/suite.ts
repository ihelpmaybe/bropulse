/** Thin suite faces: gas, validators, fork bag, mint, blocks, bridge, leagues, stubs. */

import {
  FORK_AIRDROP,
  LINKS,
  PHEX,
  SECTION_LABELS,
  isForkAirdrop,
  type BoardSection,
} from "../catalog";
import type { ActivitySnapshot } from "../data/activity";
import type { BagSnapshot } from "../data/bags";
import type { TipSnapshot } from "../data/chain";
import type { GasCompare } from "../data/gas";
import type { BoardToken } from "../data/board";
import type { HexLocked } from "../data/hex";
import { money, pct, qty, shortAddr } from "../format";
import { renderTokenLogo } from "../kit/logo";
import type { Route } from "../routes";
import { ROUTE_TITLES } from "../routes";

function esc(s: string): string {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function pageHead(title: string, blurb: string): string {
  return `<header class="suite-head">
    <h2>${esc(title)}</h2>
    <p class="muted">${esc(blurb)}</p>
  </header>`;
}

function linkRow(links: { href: string; label: string; note?: string }[]): string {
  return `<div class="suite-links">${links
    .map(
      (l) => `<a class="suite-link card" href="${l.href}" rel="noopener noreferrer">
        <strong>${esc(l.label)}</strong>
        ${l.note ? `<span class="muted">${esc(l.note)}</span>` : ""}
        <span class="ext">↗</span>
      </a>`,
    )
    .join("")}</div>`;
}

function gweiLabel(n: number): string {
  if (!Number.isFinite(n)) return "—";
  if (n >= 1000) return `${(n / 1000).toFixed(2)}k gwei`;
  if (n >= 1) return `${n.toFixed(2)} gwei`;
  return `${n.toPrecision(3)} gwei`;
}

export function paintGasView(
  gas: GasCompare | null,
  loading: boolean,
  err: string | null,
  plsUsd: number | null,
  ethUsd: number | null,
): string {
  const pulse = gas?.pulse;
  const eth = gas?.eth;
  const pulseUsdCost =
    pulse && plsUsd != null && Number.isFinite(plsUsd)
      ? pulse.transferNative * plsUsd
      : null;
  const ethUsdCost =
    eth && ethUsd != null && Number.isFinite(ethUsd)
      ? eth.transferNative * ethUsd
      : null;
  const usdFactor =
    pulseUsdCost != null &&
    ethUsdCost != null &&
    pulseUsdCost > 0 &&
    Number.isFinite(pulseUsdCost) &&
    Number.isFinite(ethUsdCost)
      ? ethUsdCost / pulseUsdCost
      : null;
  const factorTxt =
    usdFactor != null
      ? `${usdFactor.toFixed(0)}× cheaper in USD (simple transfer)`
      : gas?.cheaperFactor != null && Number.isFinite(gas.cheaperFactor)
        ? `gwei ratio ${gas.cheaperFactor.toFixed(2)}× (use USD row — Pulse gwei scale differs)`
        : "—";

  return `
    <section class="suite">
      ${pageHead("Gas compare", "Live PulseChain vs Ethereum gas — same job as old GoPulse /gas.")}
      ${err ? `<p class="status error">${esc(err)}</p>` : ""}
      <div class="suite-grid">
        <article class="card suite-stat">
          <span class="muted">PulseChain</span>
          <strong>${loading ? "…" : gweiLabel(pulse?.gasPriceGwei ?? NaN)}</strong>
          <span class="muted">21k ≈ ${loading ? "…" : qty(pulse?.transferNative ?? null)} PLS · ${money(pulseUsdCost)}</span>
          ${pulse?.error ? `<span class="status error">${esc(pulse.error)}</span>` : ""}
        </article>
        <article class="card suite-stat">
          <span class="muted">Ethereum</span>
          <strong>${loading ? "…" : gweiLabel(eth?.gasPriceGwei ?? NaN)}</strong>
          <span class="muted">21k ≈ ${loading ? "…" : qty(eth?.transferNative ?? null)} ETH · ${money(ethUsdCost)}</span>
          ${eth?.error ? `<span class="status error">${esc(eth.error)}</span>` : ""}
        </article>
        <article class="card suite-stat">
          <span class="muted">Compare</span>
          <strong>${loading ? "…" : factorTxt}</strong>
          <span class="muted">Tip block ${gas?.tipBlock != null ? gas.tipBlock.toLocaleString() : "—"}</span>
        </article>
      </div>
      <p class="muted tight">Pulse uses your custom RPC. ETH reads publicnode. USD uses WPLS + WETH board prices when known.</p>
      <button type="button" class="btn" id="suite-refresh" ${loading ? "disabled" : ""}>Refresh gas</button>
    </section>`;
}

export function paintValidatorsView(
  tip: TipSnapshot | null,
  loading: boolean,
  err: string | null,
): string {
  const age =
    tip?.timestamp != null
      ? `${Math.max(0, Math.floor(Date.now() / 1000 - tip.timestamp))}s ago`
      : "—";
  return `
    <section class="suite">
      ${pageHead(
        "Validators",
        "Network tip + where people run validators worldwide. No fake globe — live RPC + official launch pads.",
      )}
      ${err ? `<p class="status error">${esc(err)}</p>` : ""}
      <div class="suite-grid">
        <article class="card suite-stat">
          <span class="muted">Latest block</span>
          <strong>${loading ? "…" : tip?.blockNumber ? tip.blockNumber.toLocaleString() : "—"}</strong>
          <span class="muted">${age}</span>
        </article>
        <article class="card suite-stat">
          <span class="muted">Peers (RPC)</span>
          <strong>${loading ? "…" : tip?.peerCount != null ? tip.peerCount.toLocaleString() : "—"}</strong>
          <span class="muted">${tip?.clientVersion ? esc(tip.clientVersion) : "client unknown"}</span>
        </article>
        <article class="card suite-stat">
          <span class="muted">Block gas</span>
          <strong>${loading ? "…" : tip?.gasUsed != null ? tip.gasUsed.toLocaleString() : "—"}</strong>
          <span class="muted">limit ${tip?.gasLimit != null ? tip.gasLimit.toLocaleString() : "—"}</span>
        </article>
      </div>
      ${linkRow([
        {
          href: LINKS.launchpad,
          label: "Official staking launchpad",
          note: "launchpad.pulsechain.com — deposit & validator onboarding",
        },
        {
          href: LINKS.validatorsStore,
          label: "ValidatorStore",
          note: "Hosted validators worldwide",
        },
        {
          href: LINKS.graffiti,
          label: "Graffiti leaderboard",
          note: "What validators are painting on blocks",
        },
        {
          href: LINKS.docsValidators,
          label: "Run a node (official compose)",
          note: "pulsechain-mainnet GitLab",
        },
      ])}
      <button type="button" class="btn" id="suite-refresh" ${loading ? "disabled" : ""}>Refresh tip</button>
    </section>`;
}

export function paintBlocksView(
  tip: TipSnapshot | null,
  loading: boolean,
  err: string | null,
): string {
  const scan =
    tip?.blockNumber != null && tip.blockNumber > 0
      ? LINKS.scanBlock(tip.blockNumber)
      : LINKS.scan;
  return `
    <section class="suite">
      ${pageHead("Blocks", "Live tip from your RPC — open Scan for history.")}
      ${err ? `<p class="status error">${esc(err)}</p>` : ""}
      <div class="suite-grid">
        <article class="card suite-stat">
          <span class="muted">Block</span>
          <strong>${loading ? "…" : tip?.blockNumber?.toLocaleString() || "—"}</strong>
        </article>
        <article class="card suite-stat">
          <span class="muted">Tx in tip</span>
          <strong>${loading ? "…" : tip?.txCount != null ? String(tip.txCount) : "—"}</strong>
        </article>
        <article class="card suite-stat">
          <span class="muted">RPC</span>
          <strong class="small-strong">${esc(tip?.rpcUrl || "—")}</strong>
        </article>
      </div>
      <p><a class="btn btn-accent" href="${scan}" rel="noopener noreferrer">Open on Scan ↗</a>
      <button type="button" class="btn" id="suite-refresh" ${loading ? "disabled" : ""}>Refresh</button></p>
    </section>`;
}

export function paintForkView(opts: {
  addr: string;
  bag: BagSnapshot | null;
  loading: boolean;
  error: string | null;
  byAddr: Map<string, BoardToken>;
}): string {
  const { addr, bag, loading, error, byAddr } = opts;
  const known = FORK_AIRDROP.map((t) => {
    const bal = bag?.tokens.find((x) => x.address === t.address.toLowerCase());
    const px = byAddr.get(t.address.toLowerCase())?.priceUsd ?? null;
    const usd = bal && px != null ? bal.balance * px : null;
    return { ...t, bal: bal?.balance ?? null, usd };
  });

  const extra =
    bag?.tokens.filter(
      (t) =>
        isForkAirdrop(t.address) &&
        !FORK_AIRDROP.some((f) => f.address.toLowerCase() === t.address),
    ) || [];

  const rows = known
    .map((t) => {
      const board = byAddr.get(t.address.toLowerCase());
      return `<tr>
        <td><div class="chip-id">${renderTokenLogo(t.address, t.symbol, board?.logoUrl, "", board?.logoKey)}<div>
          <a href="#token/${t.address}" data-route="token" data-token="${t.address}">${esc(t.symbol)}</a>
          ${t.name.toUpperCase() === t.symbol.toUpperCase() ? "" : `<div class="name">${esc(t.name)}</div>`}</div></div></td>
        <td class="num">${t.bal == null ? (bag ? "0" : "—") : qty(t.bal)}</td>
        <td class="num">${money(t.usd)}</td>
        <td><a class="btn" href="${LINKS.scanToken(t.address)}" rel="noopener noreferrer">Scan</a></td>
      </tr>`;
    })
    .join("");

  const extraRows = extra
    .map((t) => {
      const px = byAddr.get(t.address)?.priceUsd ?? null;
      const usd = px != null ? px * t.balance : null;
      return `<tr>
        <td>${esc(t.symbol)}<div class="name">${esc(t.name)}</div></td>
        <td class="num">${qty(t.balance)}</td>
        <td class="num">${money(usd)}</td>
        <td><a class="btn" href="${LINKS.scanToken(t.address)}" rel="noopener noreferrer">Scan</a></td>
      </tr>`;
    })
    .join("");

  return `
    <section class="suite">
      ${pageHead(
        "Fork bag / airdrops",
        "PulseChain copied Ethereum state at launch. Paste an address to see classic forked bags (pDAI, pWETH, pWBTC, pUSDC, pUSDT).",
      )}
      <form class="bag-form" id="fork-form">
        <input id="fork-addr" type="text" spellcheck="false" placeholder="0x…" value="${esc(addr)}" autocomplete="off" />
        <button class="btn btn-accent" type="submit" ${loading ? "disabled" : ""}>${loading ? "Reading…" : "Check fork bag"}</button>
      </form>
      ${error ? `<p class="status error">${esc(error)}</p>` : ""}
      ${
        bag
          ? `<p class="muted">Wallet <a href="${LINKS.scanAddress(bag.address)}" rel="noopener noreferrer">${shortAddr(bag.address)}</a>
             · native PLS ${qty(bag.pls)}</p>`
          : ""
      }
      <div class="table-wrap card">
        <table>
          <thead><tr><th>Fork token</th><th class="num">Balance</th><th class="num">Value</th><th></th></tr></thead>
          <tbody>${rows}${extraRows}</tbody>
        </table>
      </div>
      <p class="muted tight">These are state-fork copies — not bridge deposits. Bridged assets live under Bridge / Bridged on Coins.</p>
    </section>`;
}

export function paintMintView(): string {
  return `
    <section class="suite">
      ${pageHead(
        "Mint / launch a coin",
        "Old GoPulse had a mint face. BroPulse opens battle-tested launchers — we do not run a fake mint contract.",
      )}
      ${linkRow([
        {
          href: LINKS.mintPortal,
          label: "PulseX tokens portal",
          note: "Create / manage pairs the PulseX way",
        },
        {
          href: LINKS.mintPulseX,
          label: "Add liquidity on PulseX",
          note: "Often the next step after a new PRC-20",
        },
        {
          href: LINKS.scan,
          label: "Verify on Scan",
          note: "Publish source after deploy",
        },
      ])}
      <p class="muted tight">Deploying a token still needs your wallet + a factory you trust. Not financial advice.</p>
    </section>`;
}

export function paintBridgeView(tokens: BoardToken[]): string {
  const bridged = tokens.filter((t) => t.section === "bridged").slice(0, 24);
  const chips = bridged
    .map(
      (t) => `<a class="chip" href="#token/${t.address}" data-route="token" data-token="${t.address}">
        <div class="chip-top"><div class="chip-id">${renderTokenLogo(t.address, t.symbol, t.logoUrl, "", t.logoKey)}<div><div class="sym">${esc(t.symbol)}</div></div></div>
        <div class="${(t.change.h24 || 0) > 0 ? "up" : (t.change.h24 || 0) < 0 ? "down" : ""}">${pct(t.change.h24)}</div></div>
        <div class="px">${money(t.priceUsd)}</div>
      </a>`,
    )
    .join("");
  return `
    <section class="suite">
      ${pageHead(
        "Bridge",
        "Move value onto Pulse — official bridge — plus live bridged coin quotes from the board.",
      )}
      ${linkRow([
        { href: LINKS.buy, label: "Official PulseChain bridge", note: "bridge.pulsechain.com" },
        { href: LINKS.liberty, label: "Liberty / current gopulse.com", note: "Post-sale on-ramp face (not the old suite)" },
      ])}
      <div class="section-head"><h3>Bridged on the board</h3><span class="muted">${bridged.length}</span></div>
      <div class="board">${chips || `<div class="card muted">No bridged quotes yet — hit Refresh.</div>`}</div>
    </section>`;
}

export function paintLeaguesView(opts: {
  snap: import("../data/leagues").LeagueSnapshot | null;
  loading: boolean;
  cores: { symbol: string; address: string }[];
  active: string;
  logoOf?: (addr: string) => string | null;
}): string {
  const { snap, loading, cores, active, logoOf } = opts;
  const tabs = cores
    .map((c) => {
      const on = c.address.toLowerCase() === active.toLowerCase() ? " is-on" : "";
      return `<button type="button" class="btn league-tab${on}" data-league="${c.address}">
        ${renderTokenLogo(c.address, c.symbol, logoOf?.(c.address) ?? null, "tok-logo-sm", c.address)}
        <span>${esc(c.symbol)}</span>
      </button>`;
    })
    .join("");

  const buckets = (snap?.buckets || [])
    .map(
      (b) => `<article class="card suite-stat">
        <span class="muted">${esc(b.name)} · ≥ ${money(b.minUsd)}</span>
        <strong>${loading ? "…" : b.count}</strong>
      </article>`,
    )
    .join("");

  const holders = (snap?.holders || [])
    .slice(0, 25)
    .map(
      (h, i) => `<tr>
        <td class="num">${i + 1}</td>
        <td><a href="${LINKS.scanAddress(h.address)}" rel="noopener noreferrer">${shortAddr(h.address)}</a></td>
        <td class="num">${qty(h.balance)}</td>
        <td class="num">${money(h.usd)}</td>
      </tr>`,
    )
    .join("");

  return `
    <section class="suite">
      ${pageHead(
        "Leagues",
        "Sea-creature buckets from Scan top holders + board price (sample of top 50 — not the full holder set).",
      )}
      <div class="gp-actions">${tabs}</div>
      ${snap?.error ? `<p class="status error">${esc(snap.error)}</p>` : ""}
      <div class="suite-grid">${buckets}</div>
      <div class="table-wrap card">
        <table>
          <thead><tr><th>#</th><th>Holder</th><th class="num">Balance</th><th class="num">USD</th></tr></thead>
          <tbody>${loading ? `<tr><td colspan="4" class="muted">Loading holders…</td></tr>` : holders || `<tr><td colspan="4" class="muted">No holders returned.</td></tr>`}</tbody>
        </table>
      </div>
      <p class="muted tight">${snap ? `${esc(snap.symbol)} · top ${snap.holders.length} · ${money(snap.priceUsd)}` : ""}</p>
      <button type="button" class="btn" id="suite-refresh" ${loading ? "disabled" : ""}>Refresh leagues</button>
    </section>`;
}

export function paintTokenView(t: BoardToken | null, addr: string | null): string {
  if (!addr) {
    return `<section class="suite">${pageHead("Token", "Paste or open a token from the board.")}</section>`;
  }
  if (!t) {
    return `
      <section class="suite">
        ${pageHead("Token", addr)}
        <p class="muted">Not on the live board yet — open Scan / DexScreener.</p>
        ${linkRow([
          { href: LINKS.scanToken(addr), label: "Scan token", note: addr },
          { href: LINKS.dexChart(addr), label: "DexScreener chart", note: "PulseChain pair" },
        ])}
        <p><a class="btn" href="#coins" data-route="home">Back to Coins</a></p>
      </section>`;
  }
  const ch = t.change.h24;
  return `
    <section class="suite">
      <header class="suite-head token-head">
        ${renderTokenLogo(t.address, t.symbol, t.logoUrl, "tok-logo-xl", t.logoKey)}
        <div>
          <h2>${esc(t.symbol)}</h2>
          ${t.name.toUpperCase() === t.symbol.toUpperCase() ? "" : `<p class="muted">${esc(t.name)}</p>`}
        </div>
      </header>
      <div class="suite-grid">
        <article class="card suite-stat"><span class="muted">Price</span><strong>${money(t.priceUsd, 6)}</strong><span class="${(ch || 0) > 0 ? "up" : (ch || 0) < 0 ? "down" : ""}">${pct(ch)}</span></article>
        <article class="card suite-stat"><span class="muted">Liquidity</span><strong>${money(t.liquidityUsd)}</strong></article>
        <article class="card suite-stat"><span class="muted">Volume 24h</span><strong>${money(t.volumeUsd)}</strong></article>
        <article class="card suite-stat"><span class="muted">Market cap</span><strong>${money(t.marketCap ?? t.fdv)}</strong></article>
        <article class="card suite-stat"><span class="muted">Buys / sells</span><strong>${t.buys24h ?? "—"} / ${t.sells24h ?? "—"}</strong></article>
        <article class="card suite-stat"><span class="muted">Section</span><strong>${esc(t.section)}</strong></article>
      </div>
      ${linkRow([
        { href: LINKS.dexChart(t.address), label: "Chart on DexScreener", note: "Candles + trades" },
        { href: LINKS.scanToken(t.address), label: "Token on Scan", note: "Holders · contract" },
        { href: LINKS.swap, label: "Trade on PulseX", note: "Swap" },
      ])}
      <p class="muted tight">${esc(t.address)}</p>
      <p><a class="btn" href="#coins" data-route="home">Back to Coins</a>
      <a class="btn" href="#leagues" data-route="leagues">Leagues</a></p>
    </section>`;
}

export function paintSectionBoard(
  route: Route,
  section: BoardSection,
  tokens: BoardToken[],
): string {
  const rows = tokens.filter((t) => t.section === section);
  const chips = rows
    .map(
      (t) => `<a class="chip" href="#token/${t.address}" data-route="token" data-token="${t.address}">
        <div class="chip-top"><div class="chip-id">${renderTokenLogo(t.address, t.symbol, t.logoUrl, "", t.logoKey)}<div><div class="sym">${esc(t.symbol)}</div>${t.name.toUpperCase() === t.symbol.toUpperCase() ? "" : `<div class="name">${esc(t.name)}</div>`}</div></div>
        <div class="${(t.change.h24 || 0) > 0 ? "up" : (t.change.h24 || 0) < 0 ? "down" : ""}">${pct(t.change.h24)}</div></div>
        <div class="px">${money(t.priceUsd)}</div>
        <div class="row"><span>Vol ${money(t.volumeUsd)}</span><span>Liq ${money(t.liquidityUsd)}</span></div>
      </a>`,
    )
    .join("");
  return `
    <section class="suite">
      ${pageHead(ROUTE_TITLES[route], SECTION_LABELS[section])}
      <div class="board">${chips || `<div class="card muted">Nothing in ${SECTION_LABELS[section]} yet.</div>`}</div>
    </section>`;
}

export function paintTrendsView(tokens: BoardToken[]): string {
  const ranked = [...tokens]
    .filter((t) => t.change.h24 != null && Number.isFinite(t.change.h24))
    .sort((a, b) => Math.abs(b.change.h24 || 0) - Math.abs(a.change.h24 || 0))
    .slice(0, 30);
  const chips = ranked
    .map(
      (t) => `<a class="chip" href="#token/${t.address}" data-route="token" data-token="${t.address}">
        <div class="chip-top"><div class="chip-id">${renderTokenLogo(t.address, t.symbol, t.logoUrl, "", t.logoKey)}<div><div class="sym">${esc(t.symbol)}</div></div></div>
        <div class="${(t.change.h24 || 0) >= 0 ? "up" : "down"}">${pct(t.change.h24)}</div></div>
        <div class="px">${money(t.priceUsd)}</div>
        <div class="row"><span>Vol ${money(t.volumeUsd)}</span></div>
      </a>`,
    )
    .join("");
  return `
    <section class="suite">
      ${pageHead("Trends", "Biggest |24h| movers on the live board.")}
      <div class="board">${chips || `<div class="card muted">Waiting on quotes…</div>`}</div>
    </section>`;
}

export function paintStubView(
  route: Route,
  blurb: string,
  links: { href: string; label: string; note?: string }[],
): string {
  return `
    <section class="suite">
      ${pageHead(ROUTE_TITLES[route], blurb)}
      ${linkRow(links)}
    </section>`;
}

export function paintActivityView(
  snap: ActivitySnapshot | null,
  loading: boolean,
): string {
  const rows = (snap?.blocks || [])
    .map((b) => {
      const age =
        b.timestamp > 0
          ? `${Math.max(0, Math.floor(Date.now() / 1000 - b.timestamp))}s`
          : "—";
      return `<tr>
        <td><a href="${LINKS.scanBlock(b.number)}" rel="noopener noreferrer">${b.number.toLocaleString()}</a></td>
        <td class="num">${b.txCount}</td>
        <td class="num">${b.gasUsed.toLocaleString()}</td>
        <td class="num">${age}</td>
        <td class="muted">${b.miner ? shortAddr(b.miner) : "—"}</td>
      </tr>`;
    })
    .join("");

  return `
    <section class="suite">
      ${pageHead(
        "Activity",
        "Latest blocks from your RPC — tx count, gas used, proposer. Same job as old GoPulse /activity (table, not fancy charts yet).",
      )}
      ${snap?.error ? `<p class="status error">${esc(snap.error)}</p>` : ""}
      <div class="table-wrap card">
        <table>
          <thead><tr><th>Block</th><th class="num">Txs</th><th class="num">Gas used</th><th class="num">Age</th><th>Miner</th></tr></thead>
          <tbody>${loading ? `<tr><td colspan="5" class="muted">Loading…</td></tr>` : rows || `<tr><td colspan="5" class="muted">No blocks.</td></tr>`}</tbody>
        </table>
      </div>
      <button type="button" class="btn" id="suite-refresh" ${loading ? "disabled" : ""}>Refresh activity</button>
      <a class="btn" href="${LINKS.scan}" rel="noopener noreferrer">Open Scan ↗</a>
    </section>`;
}

export function paintLockedView(
  hex: HexLocked | null,
  loading: boolean,
  hexPrice: number | null,
): string {
  const lockedUsd =
    hex?.lockedHearts != null && hexPrice != null
      ? hex.lockedHearts * hexPrice
      : null;
  return `
    <section class="suite">
      ${pageHead(
        "Locked",
        "pHEX hearts locked in stakes — live from your RPC (HEX.globals). Other protocols stay on Scan / HEX app.",
      )}
      ${hex?.error ? `<p class="status error">${esc(hex.error)}</p>` : ""}
      <div class="suite-grid">
        <article class="card suite-stat">
          <span class="muted">HEX day</span>
          <strong>${loading ? "…" : hex?.currentDay != null ? hex.currentDay.toLocaleString() : "—"}</strong>
        </article>
        <article class="card suite-stat">
          <span class="muted">Locked HEX</span>
          <strong>${loading ? "…" : qty(hex?.lockedHearts ?? null)}</strong>
          <span class="muted">${money(lockedUsd)}</span>
        </article>
        <article class="card suite-stat">
          <span class="muted">Contract</span>
          <strong class="small-strong"><a href="${LINKS.scanToken(PHEX)}" rel="noopener noreferrer">${shortAddr(PHEX)}</a></strong>
        </article>
      </div>
      ${linkRow([
        { href: LINKS.hex, label: "HEX stakes app", note: "go.hex.com" },
        { href: LINKS.scanToken(PHEX), label: "pHEX on Scan", note: "Contract + holders" },
      ])}
      <button type="button" class="btn" id="suite-refresh" ${loading ? "disabled" : ""}>Refresh locked</button>
    </section>`;
}

export function paintBubblesView(tokens: BoardToken[]): string {
  const pool = tokens
    .filter((t) => (t.liquidityUsd || 0) > 0 || (t.marketCap || 0) > 0)
    .slice(0, 40);
  const max = Math.max(
    1,
    ...pool.map((t) => t.liquidityUsd || t.marketCap || 1),
  );
  const bubbles = pool
    .map((t, i) => {
      const size = t.liquidityUsd || t.marketCap || 1;
      const r = 28 + Math.sqrt(size / max) * 72;
      const col = (i % 8) * 12 + 4;
      const row = Math.floor(i / 8) * 18 + 8;
      const ch = t.change.h24;
      const tone =
        ch == null || !Number.isFinite(ch) || ch === 0
          ? "flat"
          : ch > 0
            ? "up"
            : "down";
      return `<a class="bubble ${tone}" href="#token/${t.address}" data-route="token" data-token="${t.address}"
        style="width:${r}px;height:${r}px;left:${col}%;top:${row}%"
        title="${esc(t.symbol)} · liq ${money(t.liquidityUsd)} · ${pct(ch)}">
        ${renderTokenLogo(t.address, t.symbol, t.logoUrl, "tok-logo-bubble", t.logoKey)}
        <span class="bubble-pct">${pct(ch)}</span>
      </a>`;
    })
    .join("");

  return `
    <section class="suite">
      ${pageHead(
        "Bubbles",
        "Liquidity-sized bubbles from the live board — GoPulse had a sibling bubble face; this is our kit version.",
      )}
      <div class="bubble-stage card">${bubbles || `<p class="muted">Waiting on board quotes…</p>`}</div>
      <p class="muted tight">${pool.length} coins · size ∝ liquidity · green/red = 24h</p>
    </section>`;
}
