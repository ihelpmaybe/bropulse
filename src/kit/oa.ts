/**
 * Origin Address (OA) handling — GoPulse-style Include OA.
 * PLS/PLSX use published share estimates (OA wallets not separable from sacrifice).
 * HEX uses the known ORIGIN_ADDR share of supply when we lack a live OA bag read.
 */

export const HEX_ORIGIN = "0x9A6a414D6F3497c05E3b1De90520765fA1E07c03";

/** Fraction of total supply treated as OA when Include OA is off. */
export const OA_SUPPLY_SHARE: Record<string, number> = {
  // WPLS / PLS board
  "0xa1077a294dde1b09bb078844df40758a5d0f9a27": 0.8759,
  // PLSX
  "0x95b303987a60c71504d99aa1b13b4da07b0790ab": 0.8633,
  // INC — measured ~0 on PLSCharts
  "0x2fa878ab3f87cc1c9737fc071108f904c0b0c95d": 0,
  // pHEX
  "0x2b591e99afe9f32eaa6214f7b7629768c40eeb39": 0.0312,
  // eHEX
  "0x57fde0a71132198bbec939b98976993d8d89d225": 0.0854,
};

export function oaShare(address: string): number {
  return OA_SUPPLY_SHARE[address.toLowerCase()] ?? 0;
}

/** Market cap / supply for display given Include OA toggle. */
export function displayMcap(
  address: string,
  rawMcap: number | null,
  includeOa: boolean,
): number | null {
  if (rawMcap == null || !Number.isFinite(rawMcap)) return null;
  if (includeOa) return rawMcap;
  const share = oaShare(address);
  if (!(share > 0) || share >= 1) return rawMcap;
  return rawMcap * (1 - share);
}
