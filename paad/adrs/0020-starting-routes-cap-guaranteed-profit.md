# ADR 0020: The starting routes cap guaranteed profit

Date: 2026-12-21
Status: Accepted

## Context

Prices are deterministic apart from a ±15% wave per star, and the wave is
nearly in phase between neighbouring stars. Any price factor that differs
from star to star can therefore make a jump profitable on every day of the
cycle. The cultural regions spec (`docs/superpowers/specs/2026-12-21-cultural-regions-design.md`)
showed this. With ×0.85/×1.15 regional factors, 29 jump-and-good pairs
become guaranteed profits. One is Centauri → Sol grain, a safe route from
the start, at −23 a unit in the worst case before and +18 after. The
balance bots didn't measure it. Their trader band failed on stalls instead,
and that band sits at its stall limit already.

## Decision

A static test caps the worst-case per-unit margin of every good on every
jump between safe-zone stations (Sol, Alpha Centauri, Barnard's Star). The
worst case models how the game prices: prices are fixed at arrival, so any
delay between buying and selling counts, and a worn engine adds a day.
Any new price factor (regions, station personality) has to pass it. Raising
the cap is Ovid's decision.

## Alternatives rejected

- **Rely on `make balance`**: the bands fail for reasons unrelated to how
  rich a route is, and the trader band has only an upper limit on payoff day.
- **Rearrange the regional table so the start pair doesn't stack**: it
  drops the spec's own example route, and only moves the problem.
- **Smaller regional factors**: they still guarantee the grain route and
  fail more bands.
