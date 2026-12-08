import { SECTION_LABELS, WPLS, type BoardSection } from "../catalog";
import type { BoardToken } from "../data/board";
import { money, pct } from "../format";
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

export function chipHtml(t: BoardToken): string {
  const ch = t.change.h24;
  const cls =
    ch == null || !Number.isFinite(ch) || ch === 0 ? "" : ch > 0 ? "up" : "down";
  return `<a class="chip" href="#token/${t.address}" data-route="token" data-token="${t.address}" title="${escapeHtml(t.name)} · ${t.address}">
    <div class="chip-top">
      <div class="chip-id">
        ${renderTokenLogo(t.address, t.symbol, t.logoUrl, "", t.logoKey)}
        <div>
          <div class="sym">${escapeHtml(t.symbol)}</div>
          ${t.name.toUpperCase() === t.symbol.toUpperCase() ? "" : `<div class="name">${escapeHtml(t.name)}</div>`}
        </div>
      </div>
      <div class="${cls}">${pct(ch)}</div>
    </div>
    <div class="px">${money(t.priceUsd)}</div>
    <div class="row">
      <span>Vol ${money(t.volumeUsd)}</span>
      <span>Liq ${money(t.liquidityUsd)}</span>
    </div>
  </a>`;
}

export function groupSections(
  tokens: BoardToken[],
): { id: BoardSection; rows: BoardToken[] }[] {
  const buckets: Record<BoardSection, BoardToken[]> = {
    popular: [],
    bridged: [],
    stables: [],
    memecoins: [],
    forked: [],
  };
  for (const t of tokens) {
    if (t.address === WPLS) continue;
    buckets[t.section].push(t);
  }
  const order: BoardSection[] = [
    "popular",
    "bridged",
    "stables",
    "memecoins",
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
}): void {
  const sections = groupSections(opts.tokens);
  const boards = sections
    .map(
      (sec) => `<section class="section" id="sec-${sec.id}">
        <div class="section-head">
          <h2>${SECTION_LABELS[sec.id]}</h2>
          <span class="muted">${sec.rows.length}</span>
        </div>
        <div class="board">${sec.rows.map(chipHtml).join("")}</div>
      </section>`,
    )
    .join("");

  const actions = `
    <button type="button" class="btn${opts.includeOa ? " is-on" : ""}" id="include-oa" title="Toggle Origin Address in market caps">Include OA</button>
    <button type="button" class="btn" id="show-coins">Show in Coins</button>
    <a class="btn" href="#fork" data-route="fork">Fork bag</a>
    <a class="btn" href="#portfolio" data-route="portfolio">Check bags</a>
  `;

  const majors = renderMajorsHome(
    {
      byAddr: opts.byAddr,
      window: opts.window,
      includeOa: opts.includeOa,
      sacUsd: SAC_USD,
    },
    WINDOWS,
    actions,
  );

  opts.host.innerHTML = `
    ${majors}
    <div class="toolbar" id="coins">
      <h2>Coins</h2>
      <p class="muted tight">Scroll the categories — same job as old GoPulse after the majors strip.</p>
    </div>
    ${boards || `<div class="card">${opts.tokens.length ? "No coins match that search." : "Waiting for coin board…"}</div>`}
  `;
}
