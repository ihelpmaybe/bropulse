export function money(n: number | null | undefined, digits = 2): string {
  if (n == null || !Number.isFinite(n)) return "—";
  const abs = Math.abs(n);
  if (abs >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (abs >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (abs >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
  if (abs >= 1) return `$${n.toFixed(digits)}`;
  if (abs >= 0.01) return `$${n.toFixed(4)}`;
  if (abs >= 1e-6) return `$${n.toPrecision(4)}`;
  return `$${n.toExponential(2)}`;
}

/** Compact PLS amount (no $) for Show-in-PLS mode. */
export function moneyPls(n: number | null | undefined, digits = 2): string {
  if (n == null || !Number.isFinite(n)) return "—";
  const abs = Math.abs(n);
  const body = (() => {
    if (abs >= 1e9) return `${(n / 1e9).toFixed(2)}B`;
    if (abs >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
    if (abs >= 1e3) return `${(n / 1e3).toFixed(1)}K`;
    if (abs >= 1) return n.toFixed(digits);
    if (abs >= 0.01) return n.toFixed(4);
    if (abs >= 1e-6) return n.toPrecision(4);
    return n.toExponential(2);
  })();
  return `${body} PLS`;
}

/** USD face, or convert USD→PLS when showUsd is false. */
export function moneyUnit(
  usd: number | null | undefined,
  plsUsd: number | null | undefined,
  showUsd: boolean,
  digits = 2,
): string {
  if (showUsd) return money(usd, digits);
  if (usd == null || !Number.isFinite(usd) || plsUsd == null || !(plsUsd > 0)) {
    return "—";
  }
  return moneyPls(usd / plsUsd, digits);
}

export function qty(n: number | null | undefined): string {
  if (n == null || !Number.isFinite(n)) return "—";
  const abs = Math.abs(n);
  if (abs >= 1e9) return `${(n / 1e9).toFixed(2)}B`;
  if (abs >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
  if (abs >= 1e3) return `${(n / 1e3).toFixed(2)}K`;
  if (abs >= 1) return n.toFixed(4);
  if (abs >= 1e-4) return n.toFixed(6);
  return n.toExponential(2);
}

export function pct(n: number | null | undefined): string {
  if (n == null || !Number.isFinite(n)) return "—";
  const sign = n > 0 ? "+" : "";
  return `${sign}${n.toFixed(2)}%`;
}

export function shortAddr(a: string): string {
  return `${a.slice(0, 6)}…${a.slice(-4)}`;
}
