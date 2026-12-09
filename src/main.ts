import "./style.css";
import { LINKS, PHEX, WPLS } from "./catalog";
import { fetchRecentActivity, type ActivitySnapshot } from "./data/activity";
import { fetchBags, type BagSnapshot } from "./data/bags";
import { fetchBoard, placeholderBoard, type BoardToken } from "./data/board";
import { fetchTipSnapshot, type TipSnapshot } from "./data/chain";
import { fetchGasCompare, type GasCompare } from "./data/gas";
import { fetchHexLocked, type HexLocked } from "./data/hex";
import { fetchLeagues, leagueCores, type LeagueSnapshot } from "./data/leagues";
import { bootRpcFiles, getRpcUrl } from "./data/rpc";
import { qty, shortAddr } from "./format";
import { installLogoFallback, renderTokenLogo } from "./kit/logo";
import type { WindowKey } from "./kit/majors";
import { hashFor, parseHash, type Route } from "./routes";
import { desktopNavHtml, mobileNavHtml, suiteMenuHtml } from "./shell-nav";
import { rpcPanelHtml, wireRpcPanel } from "./ui/rpc-panel";
import { paintHomeView } from "./views/home";
import { paintPortfolioView } from "./views/portfolio";
import { paintSuiteRouteView } from "./views/suite-route";

type State = {
  route: Route;
  tokenAddr: string | null;
  tokens: BoardToken[];
  byAddr: Map<string, BoardToken>;
  q: string;
  window: WindowKey;
  includeOa: boolean;
  showUsd: boolean;
  status: string;
  error: string | null;
  loading: boolean;
  bagAddr: string;
  bag: BagSnapshot | null;
  bagError: string | null;
  bagLoading: boolean;
  forkAddr: string;
  forkBag: BagSnapshot | null;
  forkError: string | null;
  forkLoading: boolean;
  rpcOpen: boolean;
  rpcDraft: string;
  rpcMsg: string | null;
  rpcBusy: boolean;
  menuOpen: boolean;
  dropOpen: string | null;
  gas: GasCompare | null;
  gasLoading: boolean;
  gasError: string | null;
  tip: TipSnapshot | null;
  tipLoading: boolean;
  tipError: string | null;
  activity: ActivitySnapshot | null;
  activityLoading: boolean;
  hexLocked: HexLocked | null;
  hexLockedLoading: boolean;
  leagueAddr: string;
  leagues: LeagueSnapshot | null;
  leaguesLoading: boolean;
};

const boot = parseHash();
const bootTokens = placeholderBoard();
const state: State = {
  route: boot.route,
  tokenAddr: boot.tokenAddr,
  tokens: bootTokens,
  byAddr: new Map(bootTokens.map((t) => [t.address, t])),
  q: "",
  window: "h24",
  includeOa: false,
  showUsd: true,
  status: "Loading live quotes…",
  error: null,
  loading: true,
  bagAddr: "",
  bag: null,
  bagError: null,
  bagLoading: false,
  forkAddr: "",
  forkBag: null,
  forkError: null,
  forkLoading: false,
  rpcOpen: false,
  rpcDraft: getRpcUrl(),
  rpcMsg: null,
  rpcBusy: false,
  menuOpen: false,
  dropOpen: null,
  gas: null,
  gasLoading: false,
  gasError: null,
  tip: null,
  tipLoading: false,
  tipError: null,
  activity: null,
  activityLoading: false,
  hexLocked: null,
  hexLockedLoading: false,
  leagueAddr: PHEX,
  leagues: null,
  leaguesLoading: false,
};

const root = document.querySelector<HTMLDivElement>("#app");
if (!root) throw new Error("#app missing");

function tokenOf(addr: string): BoardToken | undefined {
  return state.byAddr.get(addr.toLowerCase());
}

function filteredTokens(): BoardToken[] {
  const needle = state.q.trim().toLowerCase();
  if (!needle) return state.tokens;
  return state.tokens.filter(
    (t) =>
      t.symbol.toLowerCase().includes(needle) ||
      t.name.toLowerCase().includes(needle) ||
      t.address.includes(needle),
  );
}

function paintStatus(): void {
  const el = document.querySelector("#status");
  if (!el) return;
  el.className = `status${state.error ? " error" : ""}`;
  el.textContent = state.error || state.status;
}

function brandMarkHtml(): string {
  return renderTokenLogo(
    WPLS,
    "BP",
    tokenOf(WPLS)?.logoUrl,
    "tok-logo-brand",
    tokenOf(WPLS)?.logoKey,
  );
}

function paintNavChrome(): void {
  const brand = document.querySelector(".brand");
  if (brand) brand.innerHTML = `${brandMarkHtml()}<span>BroPulse</span>`;
  const nav = document.querySelector("#main-nav");
  if (nav) nav.innerHTML = desktopNavHtml(state.route);
  const mobile = document.querySelector("#mobile-nav");
  if (mobile) mobile.innerHTML = mobileNavHtml(state.route);
  const menuHost = document.querySelector("#suite-menu-host");
  if (menuHost) {
    menuHost.innerHTML = suiteMenuHtml(state.route);
    const menu = document.querySelector<HTMLElement>("#suite-menu");
    if (menu) menu.hidden = !state.menuOpen;
  }
  document.querySelectorAll<HTMLElement>(".nav-drop").forEach((el) => {
    el.classList.toggle("is-open", state.dropOpen === el.dataset.drop);
  });
}

function paintHome(): void {
  const host = document.querySelector("#view");
  if (!host) return;
  paintHomeView({
    host,
    tokens: filteredTokens(),
    byAddr: state.byAddr,
    window: state.window,
    includeOa: state.includeOa,
    showUsd: state.showUsd,
  });
}

function paintPortfolio(): void {
  const host = document.querySelector("#view");
  if (!host) return;
  paintPortfolioView({
    host,
    bag: state.bag,
    bagAddr: state.bagAddr,
    bagError: state.bagError,
    bagLoading: state.bagLoading,
    byAddr: state.byAddr,
    rpc: {
      rpcDraft: state.rpcDraft,
      rpcMsg: state.rpcMsg,
      rpcBusy: state.rpcBusy,
    },
    onCheck: (addr) => {
      state.bagAddr = addr;
      void loadBags();
    },
    onRpcChange: (patch) => {
      if (patch.rpcDraft != null) state.rpcDraft = patch.rpcDraft;
      if (patch.rpcMsg !== undefined) state.rpcMsg = patch.rpcMsg;
      if (patch.rpcBusy != null) state.rpcBusy = patch.rpcBusy;
    },
    repaint: () => paintView(),
  });
}

function paintSuiteRoute(): void {
  const host = document.querySelector("#view");
  if (!host) return;
  paintSuiteRouteView(host, {
    route: state.route,
    tokenAddr: state.tokenAddr,
    tokens: filteredTokens(),
    byAddr: state.byAddr,
    gas: state.gas,
    gasLoading: state.gasLoading,
    gasError: state.gasError,
    tip: state.tip,
    tipLoading: state.tipLoading,
    tipError: state.tipError,
    forkAddr: state.forkAddr,
    forkBag: state.forkBag,
    forkLoading: state.forkLoading,
    forkError: state.forkError,
    leagues: state.leagues,
    leaguesLoading: state.leaguesLoading,
    leagueAddr: state.leagueAddr,
    activity: state.activity,
    activityLoading: state.activityLoading,
    hexLocked: state.hexLocked,
    hexLockedLoading: state.hexLockedLoading,
    paintHome,
    onForkSubmit: (addr) => {
      state.forkAddr = addr;
      void loadForkBag();
    },
    onLeaguePick: (addr) => {
      state.leagueAddr = addr;
      state.leagues = null;
      void loadLeagues(true);
    },
    onSuiteRefresh: () => {
      if (state.route === "gas") void loadGas();
      else if (state.route === "validators" || state.route === "blocks") void loadTip();
      else if (state.route === "activity") void loadActivity();
      else if (state.route === "locked") void loadHexLocked();
      else if (state.route === "leagues") void loadLeagues(true);
    },
  });
}

function paintRpcFloat(): void {
  const host = document.querySelector("#rpc-float");
  if (!host) return;
  if (!state.rpcOpen || state.route === "portfolio") {
    host.innerHTML = "";
    return;
  }
  host.innerHTML = rpcPanelHtml({
    rpcDraft: state.rpcDraft,
    rpcMsg: state.rpcMsg,
    rpcBusy: state.rpcBusy,
  });
  wireRpcPanel({
    getDraft: () => state.rpcDraft,
    setDraft: (v) => {
      state.rpcDraft = v;
    },
    setMsg: (v) => {
      state.rpcMsg = v;
    },
    setBusy: (v) => {
      state.rpcBusy = v;
    },
    getBusy: () => state.rpcBusy,
    repaint: () => paintView(),
  });
}

function paintView(): void {
  paintNavChrome();
  if (state.route === "portfolio") paintPortfolio();
  else if (state.route === "home") paintHome();
  else paintSuiteRoute();
  paintStatus();
  paintRpcFloat();
}

function ensureSuiteData(route: Route): void {
  if (route === "gas" && !state.gas && !state.gasLoading) void loadGas();
  if (
    (route === "validators" || route === "blocks") &&
    !state.tip &&
    !state.tipLoading
  ) {
    void loadTip();
  }
  if (route === "activity" && !state.activity && !state.activityLoading) {
    void loadActivity();
  }
  if (route === "locked" && !state.hexLocked && !state.hexLockedLoading) {
    void loadHexLocked();
  }
  if (route === "leagues" && !state.leagues && !state.leaguesLoading) {
    void loadLeagues();
  }
}

function setRoute(route: Route, tokenAddr?: string | null): void {
  state.route = route;
  state.tokenAddr =
    route === "token" ? tokenAddr?.toLowerCase() || state.tokenAddr : null;
  state.menuOpen = false;
  state.dropOpen = null;
  const hash =
    route === "token" && state.tokenAddr
      ? hashFor("token", state.tokenAddr)
      : hashFor(route);
  if (location.hash !== hash) location.hash = hash;
  ensureSuiteData(route);
  paintView();
}

function mountShell(): void {
  installLogoFallback();
  document.body.dataset.ihmbSite = "bropulse";
  document.body.classList.toggle("is-board-loading", state.loading);
  root!.innerHTML = `
  <div class="shell">
    <h1 class="sr-only">BroPulse</h1>
    <header class="topbar">
      <a class="brand" href="#coins" data-route="home" aria-label="BroPulse home">
        ${brandMarkHtml()}
        <span>BroPulse</span>
      </a>
      <nav class="nav" id="main-nav" aria-label="Main"></nav>
      <label class="search search-end">
        <span aria-hidden="true">⌕</span>
        <input id="q" type="search" placeholder="Search…" autocomplete="off" />
      </label>
    </header>
    <nav class="mobile-nav" id="mobile-nav" aria-label="Mobile"></nav>
    <nav id="suite-menu-host" aria-label="Suite menu"></nav>
    <aside id="rpc-float" aria-label="Custom RPC"></aside>
    <main id="view-main" class="view-main" tabindex="-1">
      <div id="view"></div>
      <p class="status" id="status" role="status"></p>
      <p class="nfa">PulseChain suite (Stats · Coins · Apps). Buy → bridge, Swap → PulseX. Fork bag = state-fork airdrops. Custom RPC stays in this browser. Shared footer may count page visits for the operator — no wallets or seeds leave this page. Not financial advice.</p>
    </main>
  </div>`;

  root!.onclick = (e) => {
    const el = e.target as HTMLElement | null;
    if (!el) return;

    const dropToggle = el.closest<HTMLElement>("[data-drop-toggle]");
    if (dropToggle?.dataset.dropToggle) {
      e.preventDefault();
      const key = dropToggle.dataset.dropToggle;
      state.dropOpen = state.dropOpen === key ? null : key;
      paintNavChrome();
      return;
    }

    if (el.closest("#menu-toggle")) {
      e.preventDefault();
      state.menuOpen = !state.menuOpen;
      state.dropOpen = null;
      paintNavChrome();
      return;
    }

    if (el.closest("#rpc-toggle")) {
      e.preventDefault();
      state.menuOpen = false;
      state.rpcOpen = !state.rpcOpen;
      state.rpcDraft = getRpcUrl();
      paintNavChrome();
      paintRpcFloat();
      if (state.route === "portfolio") paintPortfolio();
      return;
    }

    if (el.closest("[data-chart]")) {
      e.stopPropagation();
      return;
    }

    const routeLink = el.closest<HTMLAnchorElement>("[data-route]");
    if (routeLink?.dataset.route) {
      e.preventDefault();
      const r = routeLink.dataset.route as Route;
      const tok =
        routeLink.dataset.token ||
        (r === "token"
          ? routeLink.getAttribute("href")?.split("/")[1] || null
          : null);
      setRoute(r, tok);
      return;
    }

    if (!el.closest(".nav-drop") && state.dropOpen) {
      state.dropOpen = null;
      paintNavChrome();
    }

    const tf = el.closest<HTMLButtonElement>("[data-window]");
    if (tf?.dataset.window) {
      e.preventDefault();
      state.window = tf.dataset.window as WindowKey;
      paintHome();
      paintStatus();
      return;
    }

    if (el.closest("#include-oa")) {
      e.preventDefault();
      state.includeOa = !state.includeOa;
      state.status = state.includeOa
        ? "Include OA — market caps use full supply"
        : "Exclude OA — market caps drop Origin Address share";
      paintHome();
      paintStatus();
      return;
    }

    if (el.closest("#show-usd")) {
      e.preventDefault();
      state.showUsd = !state.showUsd;
      state.status = state.showUsd
        ? "Showing USD amounts"
        : "Showing PLS amounts";
      paintHome();
      paintStatus();
      return;
    }

    if (el.closest("#show-coins")) {
      e.preventDefault();
      document.querySelector("#coins")?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const qInput = document.querySelector<HTMLInputElement>("#q");
  qInput?.addEventListener("input", (e) => {
    state.q = (e.target as HTMLInputElement).value;
    if (
      ["home", "stables", "trends", "bubbles", "leagues", "liquidity"].includes(
        state.route,
      )
    ) {
      paintView();
    }
  });
  qInput?.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    void runOmniSearch(state.q);
  });

  window.addEventListener("hashchange", () => {
    const next = parseHash();
    if (next.route !== state.route || next.tokenAddr !== state.tokenAddr) {
      state.route = next.route;
      state.tokenAddr = next.tokenAddr;
      state.menuOpen = false;
      state.dropOpen = null;
      ensureSuiteData(next.route);
      paintView();
    }
  });

  paintView();
  ensureSuiteData(state.route);
  paintRpcFloat();
}

async function loadBoard(): Promise<void> {
  state.loading = true;
  document.body.classList.add("is-board-loading");
  state.error = null;
  state.status = state.tokens.length
    ? "Refreshing live quotes…"
    : "Loading coin board…";
  paintStatus();
  try {
    const tokens = await fetchBoard();
    state.tokens = tokens;
    state.byAddr = new Map(tokens.map((t) => [t.address, t]));
    const priced = tokens.filter((t) => t.priceUsd != null).length;
    state.status = `Live · ${priced}/${tokens.length} quotes · DexScreener · ${new Date().toLocaleTimeString()}`;
  } catch (e) {
    state.error = e instanceof Error ? e.message : "Board fetch failed";
    state.status = "";
  } finally {
    state.loading = false;
    document.body.classList.remove("is-board-loading");
    paintView();
  }
}

async function loadBags(): Promise<void> {
  state.bagLoading = true;
  state.bagError = null;
  paintPortfolio();
  try {
    state.bag = await fetchBags(state.bagAddr);
  } catch (e) {
    state.bag = null;
    state.bagError = e instanceof Error ? e.message : "Bag check failed";
  } finally {
    state.bagLoading = false;
    paintPortfolio();
  }
}

async function loadForkBag(): Promise<void> {
  state.forkLoading = true;
  state.forkError = null;
  paintSuiteRoute();
  try {
    state.forkBag = await fetchBags(state.forkAddr);
  } catch (e) {
    state.forkBag = null;
    state.forkError = e instanceof Error ? e.message : "Fork bag check failed";
  } finally {
    state.forkLoading = false;
    paintSuiteRoute();
  }
}

async function loadGas(): Promise<void> {
  state.gasLoading = true;
  state.gasError = null;
  if (state.route === "gas") paintSuiteRoute();
  try {
    state.gas = await fetchGasCompare();
    state.status = `Gas · Pulse ${state.gas.pulse.gasPriceGwei.toFixed(0)} gwei · ${new Date().toLocaleTimeString()}`;
  } catch (e) {
    state.gasError = e instanceof Error ? e.message : "Gas compare failed";
  } finally {
    state.gasLoading = false;
    if (state.route === "gas") paintSuiteRoute();
    paintStatus();
  }
}

async function loadTip(): Promise<void> {
  state.tipLoading = true;
  state.tipError = null;
  if (state.route === "validators" || state.route === "blocks") paintSuiteRoute();
  try {
    state.tip = await fetchTipSnapshot();
    if (state.tip.error) state.tipError = state.tip.error;
    else {
      state.status = `Tip · block ${state.tip.blockNumber.toLocaleString()} · ${new Date().toLocaleTimeString()}`;
    }
  } catch (e) {
    state.tipError = e instanceof Error ? e.message : "Tip read failed";
  } finally {
    state.tipLoading = false;
    if (state.route === "validators" || state.route === "blocks") paintSuiteRoute();
    paintStatus();
  }
}

async function loadActivity(): Promise<void> {
  state.activityLoading = true;
  if (state.route === "activity") paintSuiteRoute();
  try {
    state.activity = await fetchRecentActivity(16);
    if (!state.activity.error && state.activity.blocks[0]) {
      state.status = `Activity · tip ${state.activity.blocks[0].number.toLocaleString()} · ${new Date().toLocaleTimeString()}`;
    }
  } catch (e) {
    state.activity = {
      blocks: [],
      rpcUrl: getRpcUrl(),
      at: Date.now(),
      error: e instanceof Error ? e.message : "Activity failed",
    };
  } finally {
    state.activityLoading = false;
    if (state.route === "activity") paintSuiteRoute();
    paintStatus();
  }
}

async function loadLeagues(force = false): Promise<void> {
  if (state.leaguesLoading) return;
  if (state.leagues && !force) return;
  state.leaguesLoading = true;
  if (state.route === "leagues") paintSuiteRoute();
  const core =
    leagueCores().find(
      (c) => c.address.toLowerCase() === state.leagueAddr.toLowerCase(),
    ) || leagueCores()[2];
  state.leagueAddr = core.address;
  const price = tokenOf(core.address)?.priceUsd ?? null;
  try {
    state.leagues = await fetchLeagues(core.address, core.symbol, price);
    if (!state.leagues.error) {
      state.status = `Leagues · ${core.symbol} · top ${state.leagues.holders.length} · ${new Date().toLocaleTimeString()}`;
    }
  } catch (e) {
    state.leagues = {
      token: core.address,
      symbol: core.symbol,
      priceUsd: price,
      holders: [],
      buckets: [],
      at: Date.now(),
      error: e instanceof Error ? e.message : "Leagues failed",
    };
  } finally {
    state.leaguesLoading = false;
    if (state.route === "leagues") paintSuiteRoute();
    paintStatus();
  }
}

async function loadHexLocked(): Promise<void> {
  state.hexLockedLoading = true;
  if (state.route === "locked") paintSuiteRoute();
  try {
    state.hexLocked = await fetchHexLocked();
    if (!state.hexLocked.error && state.hexLocked.lockedHearts != null) {
      state.status = `Locked · ${qty(state.hexLocked.lockedHearts)} HEX · day ${state.hexLocked.currentDay}`;
    }
  } catch (e) {
    state.hexLocked = {
      address: PHEX,
      lockedHearts: null,
      currentDay: null,
      at: Date.now(),
      error: e instanceof Error ? e.message : "HEX locked failed",
    };
  } finally {
    state.hexLockedLoading = false;
    if (state.route === "locked") paintSuiteRoute();
    paintStatus();
  }
}

async function runOmniSearch(raw: string): Promise<void> {
  const q = raw.trim();
  if (!q) return;
  if (/^\d+$/.test(q)) {
    window.location.assign(LINKS.scanBlock(Number(q)));
    return;
  }
  if (/^0x[a-fA-F0-9]{64}$/.test(q)) {
    window.location.assign(`${LINKS.scan}tx/${q}`);
    return;
  }
  if (/^0x[a-fA-F0-9]{40}$/.test(q)) {
    const addr = q.toLowerCase();
    if (state.byAddr.has(addr)) {
      setRoute("token", addr);
      state.status = `Token · ${shortAddr(addr)}`;
      paintStatus();
      return;
    }
    window.location.assign(LINKS.scanAddress(addr));
    return;
  }
  const needle = q.toLowerCase();
  const hit = state.tokens.find(
    (t) =>
      t.symbol.toLowerCase() === needle ||
      t.symbol.toLowerCase().includes(needle) ||
      t.name.toLowerCase().includes(needle),
  );
  if (hit) {
    setRoute("token", hit.address);
    state.status = `Matched ${hit.symbol}`;
    paintStatus();
    return;
  }
  state.status = `No board match for “${q}” — try Dex or Scan`;
  paintStatus();
  window.location.assign(
    `https://dexscreener.com/search?q=${encodeURIComponent(q)}`,
  );
}

void bootRpcFiles().finally(() => {
  mountShell();
  void loadBoard();
  setInterval(() => void loadBoard(), 90_000);
});
