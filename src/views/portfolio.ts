import { LINKS, WPLS } from "../catalog";
import type { BagSnapshot } from "../data/bags";
import type { BoardToken } from "../data/board";
import { money, qty, shortAddr } from "../format";
import { escapeHtml } from "../util/html";
import { rpcPanelHtml, wireRpcPanel, type RpcUiState } from "../ui/rpc-panel";

export function paintPortfolioView(opts: {
  host: Element;
  bag: BagSnapshot | null;
  bagAddr: string;
  bagError: string | null;
  bagLoading: boolean;
  byAddr: Map<string, BoardToken>;
  rpc: RpcUiState;
  onCheck: (addr: string) => void;
  onRpcChange: (patch: Partial<RpcUiState>) => void;
  repaint: () => void;
}): void {
  const tokenOf = (addr: string) => opts.byAddr.get(addr.toLowerCase());
  const bag = opts.bag;
  let rows = "";
  if (bag) {
    const plsUsd = (tokenOf(WPLS)?.priceUsd || 0) * bag.pls;
    const tokenRows = bag.tokens
      .map((t) => {
        const px = tokenOf(t.address)?.priceUsd ?? null;
        const usd = px != null ? px * t.balance : null;
        return `<tr>
          <td><a href="${LINKS.dexChart(t.address)}" rel="noopener noreferrer">${escapeHtml(t.symbol)}</a>
            <div class="name">${escapeHtml(t.name)}</div></td>
          <td class="num">${qty(t.balance)}</td>
          <td class="num">${money(px)}</td>
          <td class="num">${money(usd)}</td>
        </tr>`;
      })
      .join("");

    rows = `
      <div class="bag-summary card">
        <div><span class="muted">Wallet</span><strong><a href="${LINKS.scanAddress(bag.address)}" rel="noopener noreferrer">${shortAddr(bag.address)}</a></strong></div>
        <div><span class="muted">PLS (${bag.plsSource})</span><strong>${qty(bag.pls)}</strong> <span class="muted">${money(plsUsd)}</span></div>
        <div><span class="muted">Tokens</span><strong>${bag.tokens.length}</strong></div>
      </div>
      ${bag.rpcError ? `<p class="status error">RPC PLS failed (${escapeHtml(bag.rpcError)}) — used Blockscout fallback.</p>` : ""}
      <div class="table-wrap card">
        <table>
          <thead><tr><th>Token</th><th class="num">Balance</th><th class="num">Price</th><th class="num">Value</th></tr></thead>
          <tbody>
            <tr>
              <td>PLS<div class="name">Native</div></td>
              <td class="num">${qty(bag.pls)}</td>
              <td class="num">${money(tokenOf(WPLS)?.priceUsd ?? null)}</td>
              <td class="num">${money(plsUsd)}</td>
            </tr>
            ${tokenRows || `<tr><td colspan="4" class="muted">No PRC-20 balances returned.</td></tr>`}
          </tbody>
        </table>
      </div>`;
  }

  opts.host.innerHTML = `
    <section class="portfolio">
      <h2>Check your bags</h2>
      <p class="muted">Paste a PulseChain address. PLS reads your RPC; token list from Blockscout. Prices from the coin board when known.
        Want the state-fork airdrop face? <a href="#fork" data-route="fork">Fork bag</a>.</p>
      ${rpcPanelHtml(opts.rpc)}
      <form class="bag-form" id="bag-form">
        <input id="bag-addr" type="text" spellcheck="false" placeholder="0x…" value="${escapeHtml(opts.bagAddr)}" autocomplete="off" />
        <button class="btn btn-accent" type="submit" ${opts.bagLoading ? "disabled" : ""}>${opts.bagLoading ? "Reading…" : "Check bags"}</button>
      </form>
      ${opts.bagError ? `<p class="status error">${escapeHtml(opts.bagError)}</p>` : ""}
      ${rows}
    </section>
  `;

  wireRpcPanel({
    getDraft: () => opts.rpc.rpcDraft,
    setDraft: (v) => opts.onRpcChange({ rpcDraft: v }),
    setMsg: (v) => opts.onRpcChange({ rpcMsg: v }),
    setBusy: (v) => opts.onRpcChange({ rpcBusy: v }),
    getBusy: () => opts.rpc.rpcBusy,
    repaint: opts.repaint,
  });

  document.querySelector("#bag-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.querySelector<HTMLInputElement>("#bag-addr");
    opts.onCheck(input?.value || "");
  });
}
