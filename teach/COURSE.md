# BroPulse — course

Class for people who will run or teach BroPulse: open the suite, read majors, check a bag, set Custom RPC.  
Not financial advice. No invented prices or yield.

**Mascot:** none yet — list on the board mascot need roster until art ships.

| Artifact | What |
|----------|------|
| [bropulse-school.pptx](./bropulse-school.pptx) | Slideshow (also opens in Google Slides) |
| [SPEECH.md](./SPEECH.md) | Spoken walkthrough — advance on each slide |
| [TEACH-OTHERS.md](./TEACH-OTHERS.md) | How to teach this class |
| [GOOGLE-SLIDES.md](./GOOGLE-SLIDES.md) | Import the deck into Google Slides |
| [../README.md](../README.md) | Product + local run |

## Class length

~15–25 minutes + one bag-check drill.

## Outcomes

Learner can:

1. Start BroPulse locally (`npm run dev` → `http://127.0.0.1:5188/`).  
2. Name the home job: PLS strip → majors → category boards.  
3. Open Portfolio, paste an address, read PLS + tokens.  
4. Set Custom RPC from Menu (browser-local).  
5. Stay honest: quotes from Dex / scan — not advice.

## Session plan

| # | Block | Material |
|---|--------|----------|
| 1 | What BroPulse is | Slides 1 · live home |
| 2 | Majors + coin boards | Slides 2 · timeframe pills |
| 3 | Portfolio bag check | Slides 3 · `#portfolio` |
| 4 | Custom RPC + limits | Slides 4 · Menu → RPC |
| 5 | One drill | Slides 5 · paste a known address |

## Rebuild the PPTX (maintainers)

```bash
cd bropulse
python teach/build_deck.py
```

## Honest product model

BroPulse is a **local Vite desk** until Pages is published. Teach the local run path. Do not invent an always-on shared server.
