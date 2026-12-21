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

A static test pins the worst-case per-unit margin of every good on every
jump between safe-zone stations (Sol, Alpha Centauri, Barnard's Star) at
today's value: 24 entries, each named by jump and good. The worst case is
a conservative lower bound on what the game guarantees. A station's prices
are set only on arrival, and days pass without a jump only through
encounters and the emergency patch, so the real sale day is arrival plus
jump days plus any such delays. Treating buy and sell days as independent
across the cycle can only understate the margin. A change to any entry means
a price change reached a starting route (regions, station personality).
Changing an entry is Ovid's decision.

## Alternatives rejected

- **Rely on `make balance`**: the bands fail for reasons unrelated to how
  rich a route is, and the trader band has only an upper limit on payoff day.
- **Rearrange the regional table so the start pair doesn't stack**: it
  drops the spec's own example route, and only moves the problem.
- **One global cap at today's maximum**: the maximum is set by a route
  regions don't touch (Sol→Barnard's electronics), so it can't see a
  regional change.
- **Smaller regional factors**: they still guarantee the grain route and
  fail more bands.
