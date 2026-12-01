# ADR 0005: Cargo stacks merge only within one buy system

Date: 2026-12-01
Status: Accepted

## Context

`TradingSystem.recordCargoPurchase` merged a purchase into any stack with the
same good and buy price, keeping that stack's `buySystem`, `buySystemName`
and `buyDate`. Zara Osman's sell bonus (`docs/plans/2026-11-30-npc-services-design.md`)
pays more for stacks whose `buySystem` differs from the current system. With
the old rule, goods bought at Luyten's Star could join a stack imported at the
same price and be sold straight back with the bonus, as often as the player
liked, because prices are fixed for the whole visit.

## Decision

Cargo stacks merge only when `buySystem` matches as well. This applies to
purchases (`recordCargoPurchase`: good, price and `buySystem`) and to every
`addToCargoArray` merge (hidden-hold moves and gifts: good, price, `missionId`
and `buySystem`). Otherwise the cargo starts a new stack.

## Alternatives rejected

- **Check `buyDate` in `getSalePrice`**: a merged stack keeps the old
  `buyDate`, so the check can't see the new goods.
- **Accept the loop because a price match is rare**: the player can set up a
  match on purpose, and once they have one the loop never runs out.

## Consequences

- The same good at the same price from two systems shows as two stacks in
  the trade panel and the manifest.
- A stack's "Purchased at" is now always true for every unit in it.
- A purchase alone isn't enough to guard: moving a stack bought at Luyten's
  Star into the hidden hold and back would otherwise merge it into an
  imported stack. Any new code that merges stacks must match `buySystem`
  too.
- Stacks with no `buySystem` (some older test fixtures) still merge with each
  other, because `undefined === undefined`.
