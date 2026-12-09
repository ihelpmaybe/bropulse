/**
 * Pulse ticker majors — GoPulse-era home strip.
 * Chart opens via the ↗ button (DexScreener), not fake sparklines.
 */

import { EHEX, LINKS, PHEX, PLSX, INC, WPLS } from "../catalog";
import type { BoardToken } from "../data/board";
import { money, moneyUnit, pct, qty } from "../format";
import { renderTokenLogo } from "./logo";
import { displayMcap } from "./oa";

export type WindowKey = "m5" | "h1" | "h24" | "d7" | "d30";

export type MajorsModel = {
  byAddr: Map<string, BoardToken>;
  window: WindowKey;
  includeOa: boolean;
  showUsd: boolean;
  sacUsd: number;
};

function escapeHtml(s: string): string {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function deltaClass(n: number | null | undefined): string {
  if (n == null || !Number.isFinite(n) || n === 0) return "";
  return n > 0 ? "up" : "down";
}

function changeFor(t: BoardToken | undefined, window: WindowKey): number | null {
  if (!t) return null;
  if (window === "m5") return t.change.m5 ?? null;
  if (window === "h1") return t.change.h1 ?? t.change.h6 ?? null;
  if (window === "h24") return t.change.h24 ?? null;
  return t.change.h24 ?? null;
}

function compactCount(n: number | null | undefined): string {
  if (n == null || !Number.isFinite(n)) return "—";
  if (n >= 1000) return `${(n / 1000).toFixed(n >= 10000 ? 0 : 2)}K`.replace(/\.00K/, "K");
  return String(Math.round(n));
}

function sacMultiple(price: number | null, sacUsd: number): string {
  if (price == null || !(price > 0) || !(sacUsd > 0)) return "—";
  return `${(price / sacUsd).toFixed(3).replace(/\.?0+$/, "")}x Sac`;
}

function tokenOf(model: MajorsModel, addr: string): BoardToken | undefined {
  return model.byAddr.get(addr.toLowerCase());
}

function logoFor(t: BoardToken | undefined, addr: string, sym: string): string {
  return renderTokenLogo(addr, sym, t?.logoUrl, "tok-logo-lg", t?.logoKey);
}

function supplyFrom(t: BoardToken | undefined, mcap: number | null): number | null {
  if (!t?.priceUsd || !(t.priceUsd > 0)) return null;
  const cap = mcap ?? t.fdv;
  if (cap == null || !(cap > 0)) return null;
  return cap / t.priceUsd;
}

function plsPerToken(
  model: MajorsModel,
  t: BoardToken | undefined,
): { pls: number | null; ratio: string } {
  const pls = tokenOf(model, WPLS)?.priceUsd ?? null;
  const px = t?.priceUsd ?? null;
  if (pls == null || px == null || !(pls > 0) || !(px > 0)) {
    return { pls: null, ratio: "" };
  }
  const n = px / pls;
  const ratio = n >= 1 ? `1:${n.toFixed(n >= 100 ? 0 : 2)}` : `${n.toPrecision(3)} PLS`;
  return { pls: n, ratio };
}

function chartBtn(addr: string): string {
  return `<a class="gp-chart-btn" href="${LINKS.dexChart(addr)}" rel="noopener noreferrer" title="Open chart" data-chart="1" aria-label="Open chart">↗</a>`;
}

export function renderTimeframePills(
  window: WindowKey,
  windows: { id: WindowKey; label: string }[],
): string {
  return windows
    .map(
      (w) =>
        `<button type="button" class="tf${window === w.id ? " is-on" : ""}" data-window="${w.id}">${w.label}</button>`,
    )
    .join("");
}

function plsUsdOf(model: MajorsModel): number | null {
  return tokenOf(model, WPLS)?.priceUsd ?? null;
}

function unit(
  model: MajorsModel,
  usd: number | null | undefined,
  digits = 2,
): string {
  return moneyUnit(usd, plsUsdOf(model), model.showUsd, digits);
}

export function renderPlsStrip(model: MajorsModel): string {
  const pls = tokenOf(model, WPLS);
  const ch = changeFor(pls, model.window);
  const rawCap = pls?.marketCap ?? pls?.fdv ?? null;
  const mcap = displayMcap(WPLS, rawCap, model.includeOa);
  const supply = supplyFrom(pls, rawCap);
  // PLS strip stays USD-first for Sac multiple; mcap/liq follow unit toggle.
  const px = model.showUsd
    ? money(pls?.priceUsd ?? null, 6)
    : "1 PLS";
  return `<div class="gp-pls">
    <a class="gp-pls-hit" href="#token/${WPLS}" data-route="token" data-token="${WPLS}">
      <div class="gp-token">
        ${logoFor(pls, WPLS, "PLS")}
        <div>
          <div class="sym">PLS</div>
          <div class="name">Pulse</div>
        </div>
      </div>
      <div class="usdOuter">
        <div class="px">${px}</div>
        <div class="sac">${sacMultiple(pls?.priceUsd ?? null, model.sacUsd)}</div>
      </div>
      <div class="${deltaClass(ch)} big">${pct(ch)}</div>
      <div class="gp-stat">
        <span>Market Cap${model.includeOa ? "" : " · ex OA"}</span>
        <strong>${unit(model, mcap)}</strong>
      </div>
      <div class="gp-stat">
        <span>Supply</span>
        <strong>${qty(supply)}</strong>
      </div>
    </a>
    ${chartBtn(WPLS)}
  </div>`;
}

export function renderMajorCard(
  model: MajorsModel,
  addr: string,
  title: string,
  subtitle: string,
  opts?: { hex?: boolean },
): string {
  const t = tokenOf(model, addr);
  const ch = changeFor(t, model.window);
  const rawCap = t?.marketCap ?? t?.fdv ?? null;
  const mcap = displayMcap(addr, rawCap, model.includeOa);
  const supply = supplyFrom(t, rawCap);
  const { pls, ratio } = plsPerToken(model, t);
  const ehex = opts?.hex ? tokenOf(model, EHEX) : undefined;
  const ehexPx = ehex?.priceUsd ?? null;
  const ehexRatio =
    ehexPx != null && t?.priceUsd != null && t.priceUsd > 0
      ? `1:${(ehexPx / t.priceUsd).toFixed(2)}`
      : "";

  let priceMeta = "";
  if (opts?.hex) {
    priceMeta = `<div class="gp-price-meta">${pls != null ? `${qty(pls)} PLS` : "—"} · <span class="ehex">incl. eHEX: ${unit(model, ehexPx)}</span></div>`;
  } else if (title === "PLSX") {
    priceMeta = `<div class="gp-price-meta">${pls != null ? `${qty(pls)} PLS${ratio ? ` (${ratio})` : ""}` : "—"} · ${sacMultiple(t?.priceUsd ?? null, model.sacUsd)}</div>`;
  } else {
    priceMeta = `<div class="gp-price-meta">${pls != null ? `${qty(pls)} PLS` : "—"}</div>`;
  }

  const footer = opts?.hex
    ? `<div class="gp-liq">eHEX: ${unit(model, ehexPx)}${ehexRatio ? ` (${ehexRatio})` : ""} · Liquidity: ${unit(model, t?.liquidityUsd ?? null)}</div>`
    : `<div class="gp-liq">Liquidity: ${unit(model, t?.liquidityUsd ?? null)}</div>`;

  const pxLabel = model.showUsd
    ? money(t?.priceUsd ?? null)
    : pls != null
      ? `${qty(pls)} PLS`
      : "—";

  return `<div class="gp-major">
    <div class="gp-major-top">
      <a class="gp-token" href="#token/${addr}" data-route="token" data-token="${addr}">
        ${logoFor(t, addr, title)}
        <div>
          <div class="sym">${escapeHtml(title)}</div>
          ${subtitle && subtitle.toUpperCase() !== title.toUpperCase() ? `<div class="name">${escapeHtml(subtitle)}</div>` : ""}
        </div>
      </a>
      ${chartBtn(addr)}
    </div>
    <a class="gp-major-body" href="#token/${addr}" data-route="token" data-token="${addr}">
      <div class="gp-price-row">
        <div>
          <div class="px">${pxLabel}</div>
          ${priceMeta}
        </div>
        <div class="${deltaClass(ch)} big">${pct(ch)}</div>
      </div>
      <div class="gp-flow">
        <div><span>Sells</span><strong>${compactCount(t?.sells24h)}</strong></div>
        <div class="vol"><span>Volume</span><strong>${unit(model, t?.volumeUsd ?? null)}</strong></div>
        <div><span>Buys</span><strong>${compactCount(t?.buys24h)}</strong></div>
      </div>
      <div class="gp-stats">
        <div><span>Market Cap${model.includeOa ? "" : " · ex OA"}</span><strong>${unit(model, mcap)}</strong></div>
        <div><span>Supply</span><strong>${qty(supply)}</strong></div>
      </div>
      ${footer}
    </a>
  </div>`;
}

export function renderMajorsRow(model: MajorsModel): string {
  // Archive home majors = PLSX · INC · HEX (ProveX stays on Popular board).
  return `<div class="gp-majors">
    ${renderMajorCard(model, PLSX, "PLSX", "PulseX")}
    ${renderMajorCard(model, INC, "INC", "Incentive")}
    ${renderMajorCard(model, PHEX, "HEX", "HEX", { hex: true })}
  </div>`;
}

export function renderMajorsHome(
  model: MajorsModel,
  windows: { id: WindowKey; label: string }[],
  actionsHtml: string,
): string {
  return `<div class="gp-home">
    <div class="tf-row">
      <div class="tf-pills" aria-label="Timeframe">${renderTimeframePills(model.window, windows)}</div>
    </div>
    ${renderPlsStrip(model)}
    ${renderMajorsRow(model)}
    <div class="gp-actions">${actionsHtml}</div>
  </div>`;
}
