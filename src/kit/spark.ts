/** Tiny SVG spark from ordered samples (oldest → newest). */

export function sparkPath(samples: Array<number | null | undefined>, w = 72, h = 28): string {
  const vals = samples.filter((n): n is number => typeof n === "number" && Number.isFinite(n));
  if (vals.length < 2) {
    return `<svg class="spark" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"></svg>`;
  }
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const span = max - min || 1;
  const step = w / (vals.length - 1);
  const pts = vals
    .map((v, i) => {
      const x = i * step;
      const y = h - ((v - min) / span) * (h - 4) - 2;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  const up = vals[vals.length - 1]! >= vals[0]!;
  const stroke = up ? "#3dd68c" : "#ff5c5c";
  return `<svg class="spark" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">
    <polyline fill="none" stroke="${stroke}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" points="${pts}"/>
  </svg>`;
}
