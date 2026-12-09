import { PHEX, WPLS } from "../catalog";
import type { BoardToken } from "../data/board";
import type { ActivitySnapshot } from "../data/activity";
import type { BagSnapshot } from "../data/bags";
import type { TipSnapshot } from "../data/chain";
import type { GasCompare } from "../data/gas";
import type { HexLocked } from "../data/hex";
import type { LeagueSnapshot } from "../data/leagues";
import { leagueCores } from "../data/leagues";
import type { Route } from "../routes";
import { chipHtml } from "./home";
import {
  paintActivityView,
  paintBlocksView,
  paintBridgeView,
  paintBubblesView,
  paintForkView,
  paintGasView,
  paintLeaguesView,
  paintLockedView,
  paintMintView,
  paintSectionBoard,
  paintTokenView,
  paintTrendsView,
  paintValidatorsView,
} from "./suite";

export type SuitePaintCtx = {
  route: Route;
  tokenAddr: string | null;
  tokens: BoardToken[];
  byAddr: Map<string, BoardToken>;
  gas: GasCompare | null;
  gasLoading: boolean;
  gasError: string | null;
  tip: TipSnapshot | null;
  tipLoading: boolean;
  tipError: string | null;
  forkAddr: string;
  forkBag: BagSnapshot | null;
  forkLoading: boolean;
  forkError: string | null;
  leagues: LeagueSnapshot | null;
  leaguesLoading: boolean;
  leagueAddr: string;
  activity: ActivitySnapshot | null;
  activityLoading: boolean;
  hexLocked: HexLocked | null;
  hexLockedLoading: boolean;
  onForkSubmit: (addr: string) => void;
  onLeaguePick: (addr: string) => void;
  onSuiteRefresh: () => void;
  paintHome: () => void;
};

export function paintSuiteRouteView(host: Element, ctx: SuitePaintCtx): void {
  const tokenOf = (addr: string) => ctx.byAddr.get(addr.toLowerCase());

  switch (ctx.route) {
    case "gas": {
      const plsUsd = tokenOf(WPLS)?.priceUsd ?? null;
      const ethUsd =
        tokenOf("0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2")?.priceUsd ??
        tokenOf("0x02dcdd04e3f455d838cd1249292c58f3b79e3c3c")?.priceUsd ??
        null;
      host.innerHTML = paintGasView(
        ctx.gas,
        ctx.gasLoading,
        ctx.gasError,
        plsUsd,
        ethUsd,
      );
      break;
    }
    case "validators":
      host.innerHTML = paintValidatorsView(ctx.tip, ctx.tipLoading, ctx.tipError);
      break;
    case "blocks":
      host.innerHTML = paintBlocksView(ctx.tip, ctx.tipLoading, ctx.tipError);
      break;
    case "fork":
      host.innerHTML = paintForkView({
        addr: ctx.forkAddr,
        bag: ctx.forkBag,
        loading: ctx.forkLoading,
        error: ctx.forkError,
        byAddr: ctx.byAddr,
      });
      document.querySelector("#fork-form")?.addEventListener("submit", (e) => {
        e.preventDefault();
        const input = document.querySelector<HTMLInputElement>("#fork-addr");
        ctx.onForkSubmit(input?.value || "");
      });
      break;
    case "mint":
      host.innerHTML = paintMintView();
      break;
    case "bridge":
      host.innerHTML = paintBridgeView(ctx.tokens);
      break;
    case "leagues":
      host.innerHTML = paintLeaguesView({
        snap: ctx.leagues,
        loading: ctx.leaguesLoading,
        cores: leagueCores(),
        active: ctx.leagueAddr,
        logoOf: (a) => tokenOf(a)?.logoUrl ?? null,
      });
      break;
    case "token":
      host.innerHTML = paintTokenView(
        ctx.tokenAddr ? tokenOf(ctx.tokenAddr) || null : null,
        ctx.tokenAddr,
      );
      break;
    case "stables":
      host.innerHTML = paintSectionBoard("stables", "stables", ctx.tokens);
      break;
    case "trends":
      host.innerHTML = paintTrendsView(ctx.tokens);
      break;
    case "activity":
      host.innerHTML = paintActivityView(ctx.activity, ctx.activityLoading);
      break;
    case "locked":
      host.innerHTML = paintLockedView(
        ctx.hexLocked,
        ctx.hexLockedLoading,
        tokenOf(PHEX)?.priceUsd ?? null,
      );
      break;
    case "liquidity": {
      const ranked = [...ctx.tokens]
        .filter((t) => (t.liquidityUsd || 0) > 0)
        .sort((a, b) => (b.liquidityUsd || 0) - (a.liquidityUsd || 0))
        .slice(0, 36);
      host.innerHTML = `
        <section class="suite">
          <header class="suite-head"><h2>Liquidity</h2>
          <p class="muted">Highest liquidity on the live board — open a chip for the token face.</p></header>
          <div class="board">${ranked.map((t) => chipHtml(t)).join("") || `<div class="card muted">No quotes yet.</div>`}</div>
        </section>`;
      break;
    }
    case "bubbles":
      host.innerHTML = paintBubblesView(ctx.tokens);
      break;
    default:
      ctx.paintHome();
  }

  document.querySelector("#suite-refresh")?.addEventListener("click", () => {
    ctx.onSuiteRefresh();
  });

  document.querySelectorAll<HTMLButtonElement>("[data-league]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const addr = btn.dataset.league;
      if (addr) ctx.onLeaguePick(addr);
    });
  });
}
