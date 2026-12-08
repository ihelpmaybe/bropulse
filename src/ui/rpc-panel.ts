import {
  DEFAULT_RPC,
  PULSE_CHAIN_ID,
  getRpcUrl,
  probeRpc,
  resetRpcUrl,
  setRpcUrl,
} from "../data/rpc";
import { escapeHtml } from "../util/html";

export type RpcUiState = {
  rpcDraft: string;
  rpcMsg: string | null;
  rpcBusy: boolean;
};

export function rpcPanelHtml(s: RpcUiState): string {
  return `
    <div class="rpc-panel card" id="rpc-panel">
      <div class="rpc-head">
        <strong>Custom RPC</strong>
        <span class="muted">Saved in this browser only · PulseChain ${PULSE_CHAIN_ID}</span>
      </div>
      <form class="rpc-form" id="rpc-form">
        <input id="rpc-url" type="url" spellcheck="false" placeholder="${DEFAULT_RPC}" value="${escapeHtml(s.rpcDraft)}" autocomplete="off" />
        <button class="btn btn-accent" type="submit" ${s.rpcBusy ? "disabled" : ""}>Save</button>
        <button class="btn" type="button" id="rpc-test" ${s.rpcBusy ? "disabled" : ""}>Test</button>
        <button class="btn" type="button" id="rpc-reset" ${s.rpcBusy ? "disabled" : ""}>Default</button>
      </form>
      <p class="muted tight">Active: ${escapeHtml(getRpcUrl())}</p>
      ${s.rpcMsg ? `<p class="status${/^(OK|Saved|Reset)/.test(s.rpcMsg) ? "" : " error"}">${escapeHtml(s.rpcMsg)}</p>` : ""}
    </div>
  `;
}

export function wireRpcPanel(opts: {
  getDraft: () => string;
  setDraft: (v: string) => void;
  setMsg: (v: string | null) => void;
  setBusy: (v: boolean) => void;
  getBusy: () => boolean;
  repaint: () => void;
}): void {
  const draft = document.querySelector<HTMLInputElement>("#rpc-url");
  draft?.addEventListener("input", () => {
    opts.setDraft(draft.value);
  });

  document.querySelector("#rpc-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.querySelector<HTMLInputElement>("#rpc-url");
    try {
      setRpcUrl(input?.value || "");
      opts.setDraft(getRpcUrl());
      opts.setMsg(`Saved · ${getRpcUrl()}`);
    } catch (err) {
      opts.setMsg(err instanceof Error ? err.message : "Save failed");
    }
    opts.repaint();
  });

  document.querySelector("#rpc-test")?.addEventListener("click", () => {
    void (async () => {
      const input = document.querySelector<HTMLInputElement>("#rpc-url");
      const url =
        (input?.value || opts.getDraft() || DEFAULT_RPC).trim() || DEFAULT_RPC;
      opts.setBusy(true);
      opts.setMsg("Probing…");
      opts.repaint();
      const probe = await probeRpc(url);
      opts.setBusy(false);
      if (!probe.ok) {
        opts.setMsg(probe.error || "Probe failed");
      } else if (probe.chainId !== PULSE_CHAIN_ID) {
        opts.setMsg(`OK but chainId ${probe.chainId} (expected ${PULSE_CHAIN_ID})`);
      } else {
        opts.setMsg(`OK · chainId ${probe.chainId}`);
      }
      opts.repaint();
    })();
  });

  document.querySelector("#rpc-reset")?.addEventListener("click", () => {
    resetRpcUrl();
    opts.setDraft(DEFAULT_RPC);
    opts.setMsg(`Reset to ${DEFAULT_RPC}`);
    opts.repaint();
  });
}
