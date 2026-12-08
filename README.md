# BroPulse

PulseChain coin board + bag check — the **old GoPulse suite job** (pre–June 2026), not Liberty’s current gopulse.com and not OpenPulsechain’s site.

## What it does

- **Home:** WPLS hero, majors, then scrollable PulseX token grids (popular / bridged / stables / memes / forked)
- **Portfolio:** paste an address → PLS + PRC-20 bags (Blockscout) with board prices
- Suite routes: gas, validators, blocks, fork bag, leagues, activity, locked, bubbles, stables, trends, token face
- Deep-links: Buy → bridge, Swap → PulseX, HEX → go.hex.com
- Custom RPC (browser-local): Menu → Custom RPC / Portfolio panel — PLS bag reads use it
- Shared ihelpmaybe footer on the face (`data-ihmb-site=bropulse`) when the hub footer scripts load

## Run

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:5188/`

Dev/preview proxies:

- `/pulsex` → PulseX subgraph
- `/scan` → scan.pulsechain.com API

Optional Custom RPC: paste in Menu, or use gitignored `rpc.local.json` if you add one — shipped `rpc.json` stays empty/public.

## Teach

Course kit under [`teach/`](./teach/COURSE.md) — slides, speech, instructor notes.

## Not this

- OpenPulsechain as the product face
- In-app swap executor
- Pixel clone of closed GoPulse Next.js
- Always-on shared host (local Vite until Pages is published)

## License

MIT for this chrome. Upstream data: DexScreener / PulseX subgraph / Blockscout — follow their terms. Not financial advice.
