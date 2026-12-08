# Security

## Reporting

If you find a vulnerability in BroPulse, open a private GitHub security advisory on the repository when it is public, or email the maintainer listed on the hub site. Do not file public issues for exploitable findings.

## Scope

- This app is a **read-only** PulseChain suite face (quotes, bags, suite views).
- Custom RPC URLs are stored in **browser localStorage** only and are used for `eth_getBalance`-style reads.
- No wallet connect, signing, or seed handling ships in this tree.

## Practice

- Exact dependency pins + lockfile; Dependabot PRs are reviewed — never automerged.
- Do not paste private keys, seeds, or RPC auth tokens into issues or the UI.
