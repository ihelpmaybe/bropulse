import {
  INC,
  PHEX,
  PLSX,
  SECTION_LABELS,
  WPLS,
  type BoardSection,
} from "../catalog";
import type { BoardToken } from "../data/board";
import { moneyUnit, pct } from "../format";
import { renderTokenLogo } from "../kit/logo";
import { renderMajorsHome, type WindowKey } from "../kit/majors";
import { escapeHtml } from "../util/html";

export const SAC_USD = 0.0001;

export const WINDOWS: { id: WindowKey; label: string }[] = [
  { id: "m5", label: "5m" },
  { id: "h1", label: "1h" },
  { id: "h24", label: "24h" },
  { id: "d7", label: "7d" },
  { id: "d30", label: "30d" },
];

/** Dense GoPulse-style tile: logo + ticker + % only. */
export function chipHtml(
  t: BoardToken,
  opts?: { showUsd?: boolean; plsUsd?: number | null },
): string {
  const ch = t.change.h24;
  const cls =
    ch == null || !Number.isFinite(ch) || ch === 0 ? "" : ch > 0 ? "up" : "down";
  const showUsd = opts?.showUsd !== false;
  const px = moneyUnit(t.priceUsd, opts?.plsUsd ?? null, showUsd);
  return `<a class="coin-tile" href="#token/${t.address}" data-route="token" data-token="${t.address}" title="${escapeHtml(t.name)} · ${t.address}">
    ${renderTokenLogo(t.address, t.symbol, t.logoUrl, "tok-logo-tile", t.logoKey)}
    <div class="coin-tile-meta">
      <div class="sym">${escapeHtml(t.symbol)}</div>
      <div class="tile-px">${px}</div>
      <div class="${cls}">${pct(ch)}</div>
    </div>
  </a>`;
}

export function groupSections(
  tokens: BoardToken[],
): { id: BoardSection; rows: BoardToken[] }[] {
  const buckets: Record<BoardSection, BoardToken[]> = {
    popular: [],
    wrapped: [],
    bridged: [],
    memecoins: [],
    stables: [],
    perpetuals: [],
    forked: [],
  };
  const majorsOnly = new Set(
    [PLSX, INC, PHEX].map((a) => a.toLowerCase()),
  );
  for (const t of tokens) {
    // Majors strip owns PLS / PLSX / INC / HEX — WPLS still listed under Wrapped.
    if (t.address === WPLS) {
      buckets.wrapped.push(t);
      continue;
    }
    if (majorsOnly.has(t.address)) continue;
    buckets[t.section].push(t);
  }
  const order: BoardSection[] = [
    "popular",
    "wrapped",
    "bridged",
    "memecoins",
    "stables",
    "perpetuals",
    "forked",
  ];
  return order
    .map((id) => ({ id, rows: buckets[id] }))
    .filter((s) => s.rows.length > 0);
}

export function paintHomeView(opts: {
  host: Element;
  tokens: BoardToken[];
  byAddr: Map<string, BoardToken>;
  window: WindowKey;
  includeOa: boolean;
  showUsd: boolean;
}): void {
  const plsUsd = opts.byAddr.get(WPLS)?.priceUsd ?? null;
  const sections = groupSections(opts.tokens);
  const boards = sections
    .map(
      (sec) => `<section class="section" id="sec-${sec.id}">
        <div class="section-head">
          <h2>${SECTION_LABELS[sec.id]}</h2>
        </div>
        <div class="board board-tiles">${sec.rows
          .map((t) =>
            chipHtml(t, { showUsd: opts.showUsd, plsUsd }),
          )
          .join("")}</div>
      </section>`,
    )
    .join("");

  // Archive home: Include/Exclude OA + Show in USD / Show in PLS.
  const oaLabel = opts.includeOa ? "Exclude OA" : "Include OA";
  const unitLabel = opts.showUsd ? "Show in PLS" : "Show in USD";
  const actions = `
    <button type="button" class="btn${opts.includeOa ? " is-on" : ""}" id="include-oa" title="Origin Address in market caps">${oaLabel}</button>
    <button type="button" class="btn${!opts.showUsd ? " is-on" : ""}" id="show-usd" title="Toggle USD vs PLS amounts">${unitLabel}</button>
    <button type="button" class="btn" id="show-coins">Show coins</button>
  `;

  const majors = renderMajorsHome(
    {
      byAddr: opts.byAddr,
      window: opts.window,
      includeOa: opts.includeOa,
      showUsd: opts.showUsd,
      sacUsd: SAC_USD,
    },
    WINDOWS,
    actions,
  );

  opts.host.innerHTML = `
    ${majors}
    <div class="toolbar" id="coins"></div>
    ${boards || `<div class="card">${opts.tokens.length ? "No coins match that search." : "Waiting for coin board…"}</div>`}
  `;
}
