/** Desktop dropdowns + mobile suite menu (GoPulse hamburger IA). */

import type { Route } from "./routes";

type NavItem = { route?: Route; href?: string; label: string; external?: boolean };

const STATS: NavItem[] = [
  { route: "blocks", label: "Blocks" },
  { route: "validators", label: "Validators" },
  { route: "bridge", label: "Bridge" },
  { route: "gas", label: "Gas" },
  { route: "activity", label: "Activity" },
  { route: "locked", label: "Locked" },
  { route: "leagues", label: "Leagues" },
  { route: "liquidity", label: "Liquidity" },
];

const COINS: NavItem[] = [
  { route: "home", label: "Coins" },
  { route: "stables", label: "Stables" },
  { route: "trends", label: "Trends" },
  { route: "bubbles", label: "Bubbles" },
  { route: "mint", label: "Mint" },
  { route: "fork", label: "Fork bag" },
];

const APPS: NavItem[] = [
  { href: "https://go.hex.com/", label: "HEX", external: true },
  { href: "https://app.pulsex.com/", label: "PulseX", external: true },
  { route: "portfolio", label: "Portfolio" },
];

function itemHtml(item: NavItem, active: Route): string {
  if (item.external && item.href) {
    return `<a href="${item.href}" rel="noopener noreferrer">${item.label}</a>`;
  }
  const route = item.route || "home";
  const hash = route === "home" ? "#coins" : `#${route}`;
  const on = active === route ? " is-on" : "";
  return `<a class="${on.trim()}" href="${hash}" data-route="${route}">${item.label}</a>`;
}

function dropdown(label: string, items: NavItem[], active: Route, openKey: string): string {
  const anyOn = items.some((i) => i.route && i.route === active);
  return `<div class="nav-drop${anyOn ? " has-on" : ""}" data-drop="${openKey}">
    <button type="button" class="nav-drop-btn${anyOn ? " is-on" : ""}" data-drop-toggle="${openKey}">${label} ▾</button>
    <div class="nav-drop-panel" role="menu">${items.map((i) => itemHtml(i, active)).join("")}</div>
  </div>`;
}

export function desktopNavHtml(active: Route): string {
  return `
    ${dropdown("Stats", STATS, active, "stats")}
    ${dropdown("Coins", COINS, active, "coins")}
    ${dropdown("Apps", APPS, active, "apps")}
    <a href="#portfolio" data-route="portfolio" class="${active === "portfolio" ? "is-on" : ""}">Portfolio</a>
    <a href="https://bridge.pulsechain.com/" rel="noopener noreferrer">Buy</a>
    <a href="https://app.pulsex.com/" rel="noopener noreferrer">Swap</a>
    <button type="button" class="nav-item" id="menu-toggle" title="Full suite">Menu</button>
  `;
}

export function mobileNavHtml(active: Route): string {
  const chips: NavItem[] = [
    { route: "home", label: "Coins" },
    { route: "portfolio", label: "Portfolio" },
    { route: "fork", label: "Fork" },
    { route: "gas", label: "Gas" },
    { route: "validators", label: "Validators" },
    { route: "mint", label: "Mint" },
    { route: "bridge", label: "Bridge" },
    { route: "leagues", label: "Leagues" },
    { href: "https://app.pulsex.com/", label: "Swap", external: true },
  ];
  return chips
    .map((c) => {
      if (c.external && c.href) {
        return `<a class="btn" href="${c.href}" rel="noopener noreferrer">${c.label}</a>`;
      }
      const route = c.route || "home";
      const hash = route === "home" ? "#coins" : `#${route}`;
      const on = active === route ? " is-on" : "";
      return `<a class="btn${on}" href="${hash}" data-route="${route}">${c.label}</a>`;
    })
    .join("");
}

export function suiteMenuHtml(active: Route): string {
  return `<div class="suite-menu card" id="suite-menu" hidden>
    <div class="suite-cols">
      <div>
        <h3>Stats</h3>
        ${STATS.map((i) => itemHtml(i, active)).join("")}
      </div>
      <div>
        <h3>Coins</h3>
        ${COINS.map((i) => itemHtml(i, active)).join("")}
      </div>
      <div>
        <h3>Apps</h3>
        ${APPS.map((i) => itemHtml(i, active)).join("")}
        <a href="https://bridge.pulsechain.com/" rel="noopener noreferrer">Buy PLS</a>
        <a href="https://app.pulsex.com/" rel="noopener noreferrer">Swap</a>
        <button type="button" class="suite-rpc" id="rpc-toggle" title="Custom RPC">Custom RPC</button>
      </div>
    </div>
  </div>`;
}
