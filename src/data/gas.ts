/** Live Pulse vs ETH gas compare (GoPulse /gas job). */

import { getRpcUrl, rpcCall } from "./rpc";

const ETH_RPC = "https://ethereum-rpc.publicnode.com";
const TRANSFER_GAS = 21_000;

export type ChainGas = {
  label: string;
  gasPriceWei: bigint;
  gasPriceGwei: number;
  transferNative: number;
  error?: string;
};

export type GasCompare = {
  pulse: ChainGas;
  eth: ChainGas;
  cheaperFactor: number | null;
  tipBlock: number | null;
  at: number;
};

function weiToGwei(wei: bigint): number {
  return Number(wei) / 1e9;
}

async function readGas(
  label: string,
  rpcUrl: string,
): Promise<ChainGas> {
  try {
    const hex = await rpcCall<string>("eth_gasPrice", [], rpcUrl);
    const gasPriceWei = BigInt(hex);
    const gasPriceGwei = weiToGwei(gasPriceWei);
    const transferNative = Number(gasPriceWei * BigInt(TRANSFER_GAS)) / 1e18;
    return { label, gasPriceWei, gasPriceGwei, transferNative };
  } catch (e) {
    return {
      label,
      gasPriceWei: 0n,
      gasPriceGwei: NaN,
      transferNative: NaN,
      error: e instanceof Error ? e.message : "gas read failed",
    };
  }
}

async function tipBlock(rpcUrl: string): Promise<number | null> {
  try {
    const hex = await rpcCall<string>("eth_blockNumber", [], rpcUrl);
    return Number.parseInt(hex, 16);
  } catch {
    return null;
  }
}

export async function fetchGasCompare(): Promise<GasCompare> {
  const pulseUrl = getRpcUrl();
  const [pulse, eth, tip] = await Promise.all([
    readGas("PulseChain", pulseUrl),
    readGas("Ethereum", ETH_RPC),
    tipBlock(pulseUrl),
  ]);

  let cheaperFactor: number | null = null;
  if (
    Number.isFinite(pulse.gasPriceGwei) &&
    Number.isFinite(eth.gasPriceGwei) &&
    pulse.gasPriceGwei > 0
  ) {
    cheaperFactor = eth.gasPriceGwei / pulse.gasPriceGwei;
  }

  return {
    pulse,
    eth,
    cheaperFactor,
    tipBlock: tip,
    at: Date.now(),
  };
}
