# Economy Balance Log

Results of `make balance` (bots playing the real game, `tests/balance/`)
against the bands in `docs/superpowers/specs/2026-12-21-economy-balance-design.md`.
Spreads read p10 / median / p90. Net worth is credits plus cargo at the local
sale price minus debt. Payoff day counts only the careers that paid Cole off.

---

## 2026-12-21: Baseline on current constants

**Commit:** 3b834260 (bots added, game unchanged). **Seeds:** 30 per bot (`balance-0`…`balance-29`), 300 days.

| Bot | Runs | Payoff day | Paid off | Net worth 60 | Net worth 150 | Net worth 300 | Debt 150 | Stalls | Cole draws (total, median) |
|---|---|---|---|---|---|---|---|---|---|
| mixed | 30 | 259 / 259 / 259 | 3% | -93943 / -80556 / -69087 | -82436 / -61247 / -39749 | -64709 / -29046 / -61 | 37679 / 70524 / 90392 | 0 | 0, 0 |
| courier | 30 | — / — / — | 0% | -91118 / -80433 / -74550 | -81840 / -68368 / -48621 | -117203 / -50376 / -11008 | 50291 / 68368 / 81840 | 2 | 83, 1 |
| trader | 30 | — / — / — | 0% | -116656 / -101419 / -96305 | -142256 / -121583 / -109565 | — / — / — | 110390 / 122645 / 142256 | 30 | 247, 6 |

Missed bands:

- mixed: median payoff never within 300 days, want 120–150; 0% paid off by day 200, want 80%
- courier: debt at 150 is 68,368, want 100,000 ± 15% (missions pay down a third of the debt: more than "afloat")
- trader: net worth at 60 is -101,419, below the start (-92,520); never pays off; every career stalls (broke, then idle)

**Reading:** as measured in the spec, the courier out-earns the trader:
missions alone repay about 32,000 by day 150, while a trader starting from
5,000 credits loses money from day one. Trading adds little to the mixed bot
(-61k net worth at 150 against the courier's -68k).

**Bot fixes made before this baseline** (each a thing no sensible player does):
jobs accepted in three directions at once (now: one route only); full repairs
that starved trading money (now: worn systems mended to 70); paying Cole the
money needed for fuel and repairs (now: upkeep kept back); mending after
refuelling, which left critical systems unaffordable; planning trades on prices
a market event had inflated (now: events taken out of remembered prices).

---

## 2026-12-21: Cost-based mission pay (markup 1.0)

**Change:** cargo and passenger pay follow the route's cost (base fuel per
jump at the destination's fuel price, docking at the destination, interest on
the starting debt in transit), grossed up for the 5% lien; illegal runs ×1.6.
`CARGO_RUN_BASE_FEE`, `CARGO_RUN_ILLEGAL_BASE_FEE`, `PASSENGER_BASE_FEE` and
`HOP_MULTIPLIERS` removed. **Seeds:** 30 per bot, 300 days.

| Bot | Runs | Payoff day | Paid off | Net worth 60 | Net worth 150 | Net worth 300 | Debt 150 | Stalls | Cole draws (total, median) |
|---|---|---|---|---|---|---|---|---|---|
| mixed | 30 | 235 / 272 / 299 | 47% | -86088 / -75828 / -66500 | -66822 / -45518 / -22590 | -26412 / 1393 / 36921 | 31297 / 53828 / 72453 | 0 | 0, 0 |
| courier | 30 | 248 / 295 / 299 | 13% | -83807 / -77789 / -67867 | -81788 / -58045 / -40386 | -124978 / -20578 / 2366 | 36065 / 58158 / 75845 | 2 | 94, 1 |
| trader | 30 | — / — / — | 0% | -116656 / -101419 / -96305 | -142256 / -121583 / -109565 | — / — / — | 110390 / 122645 / 142256 | 30 | 247, 6 |

Board pay from 40 seeded new-game boards at Sol (median, legal and illegal together):

| Job | Before | After |
|---|---|---|
| Cargo, 1 hop | 2,625 | 1,695 |
| Cargo, 2 hops | ~2,756 | 4,264 |
| Cargo, 3 hops | ~3,544 | 6,203 |
| Passenger, 1 / 2 / 3 hops | — | 2,233 / 4,256 / 6,103 |

**Reading:** one-hop jobs now pay less, but two- and three-hop jobs pay far
more than the old hop multipliers gave, and both job-taking bots prefer the
best-paid jobs, so the courier repays more than before (debt 58k at day 150
against 68k), the opposite of "afloat". The interest term and stacking (three
jobs on one route, each paying the whole route) push multi-hop pay up. The
trader is unchanged: it takes no jobs. Next: Task 8 (static sweep), then
Task 9 tunes the markups and price gaps.
