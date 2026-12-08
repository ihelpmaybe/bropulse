#!/usr/bin/env node
/** Local smoke — index, logos, scan proxy. Expects Vite on :5188. */
const base = process.env.BROPULSE_URL || "http://127.0.0.1:5188";

const paths = [
  "/",
  "/logos/pls.png",
  "/logos/hex.png",
  "/logos/atropa.png",
  "/logos/eusdt.png",
  "/logos/dai.png",
];

let failed = 0;
for (const p of paths) {
  const url = base + p;
  try {
    const res = await fetch(url);
    const ok = res.ok;
    console.log(`${ok ? "OK" : "FAIL"} ${res.status} ${p}`);
    if (!ok) failed += 1;
  } catch (e) {
    console.log(`FAIL 000 ${p} (${e.message})`);
    failed += 1;
  }
}

const scan =
  base +
  "/scan?module=account&action=balance&address=0x0000000000000000000000000000000000000001";
try {
  const res = await fetch(scan);
  console.log(`${res.ok ? "OK" : "FAIL"} ${res.status} /scan proxy`);
  if (!res.ok) failed += 1;
} catch (e) {
  console.log(`FAIL 000 /scan (${e.message})`);
  failed += 1;
}

if (failed) {
  console.error(`smoke failed: ${failed}`);
  process.exit(1);
}
console.log("smoke ok");
