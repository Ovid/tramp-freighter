# ADR 0018: A check takes the same inputs as its action

Date: 2026-12-15
Status: Accepted

## Context

Panels enable a button with the game's check and then call the action.
`check-matches-action.property.test.js` pins each check to its action. It can
only do that when both take the same inputs.

`validateRefuel(currentFuel, amount, credits, pricePerUnit)` took a price.
`RefuelPanel` worked out the discounted price itself and passed it in, then
called `refuel(amount, discount)`, which worked out the price again. Two
copies of the formula could drift apart: Confirm would then be on for a
refuel the game refuses, or off for one it allows. The caller also chose the
discount, so any caller could claim one the player hadn't earned.

## Decision

A check takes the inputs its action takes and reads everything else from game
state, including anything derived from game state such as a price or an NPC
discount. `validateRefuel(amount)` matches `refuel(amount)`, and
`validateRepair(systemType, amount)` matches `repairShipSystem(systemType,
amount)`. The refuel, repair and info broker managers look up the discount
themselves through `getBestServiceDiscount` (0d9a3d72), and the refuel check
and action both price through `RefuelManager.prices()`. A panel may read the
discount to show it, but never passes it back.

## Alternatives rejected

- **Keep the price argument and test with discounts**: the test would hold a
  third copy of the formula, and a change to the panel's copy still passes.
- **Pass the discount from the caller, as `(amount, discount)`**: check and
  action agree, but the game trusts a number the UI supplies.

## Consequences

- A new check whose arguments differ from its action's is a review flag.
- A value the game can derive is never a parameter of a check or an action.
