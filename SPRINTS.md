# Sprints

## Sprint 1 — Career loop

Create a company, receive virtual capital, buy/sell assets, advance simulated time, inspect P&L/risk, and save/resume locally. Delivered in the starter slice; browser and domain tests cover the core workflow.

### Sprint 1 closeout

- Merged to `main` at `0284e8cb04678809279388a31dd5cc10531e583d` via PR #2.
- Main-branch CI passed: npm test and npm run lint (GitHub Actions run 49069479377).
- LAN-bound gameplay smoke test passed on 2026-12-13; see [LAN QA](docs/lan-qa-2026-12-13.md).

## Sprint 2 — Objectives and market explanations

Ready next sprint: add scenario objectives/progression and deterministic market-event explanations. Keep the simulation local-only, deterministic in tests, and compatible with existing save files.

### Sprint 2 — Player trading controls

Deterministic policy API merged; add player controls, configurable cash limits and regression tests. Genuine FinRL integration remains outstanding.
