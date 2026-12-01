# Passenger Satisfaction and Choice Costs Design

## Problem

- Passenger satisfaction only scales the fare on delivery, and in play only a
  few narrative choices move it. `updatePassengerSatisfaction` (delay, combat,
  low life support) exists and is tested, but nothing in the game calls it.
- `passenger_family_children`: "Give them some snacks." (₡10, +10) is strictly
  worse than "Show them the cockpit." (free, +15).
- `NarrativeEventPanel` shows only `choice.text`, so costs in `effects.costs`
  are hidden unless the author wrote them into the text. The wreckage choice
  (2% fuel), refreshments (₡20) and snacks (₡10) cost the player without
  warning.

## Goals

- Wire in the three satisfaction drops.
- Rebalance snacks against the cockpit.
- Show narrative choice costs from `effects.costs`, and tell the player when
  passenger satisfaction changes, without crowding the dialogue.

## Satisfaction Drops

`updatePassengerSatisfaction(event)` applies to every active passenger, like
`modifyAllPassengerSatisfaction`. Each passenger loses `impact × weight` for
their type. It calls `markDirty()`, which it does not do today.

`PASSENGER_CONFIG.SATISFACTION_IMPACTS` doubles: `DELAY: 20`, `COMBAT: 30`,
`LOW_LIFE_SUPPORT: 10`.

| Drop | Fires from | When |
|---|---|---|
| delay | `OutcomeManager.applyCosts` | `costs.days > 0`: distress Respond (2 days) and Loot (1), engine "Call for help" (2), any future day cost |
| delay | `RepairManager` emergency patch | always (3 days; it moves time forward outside the outcome path) |
| combat | `OutcomeManager.apply` | the outcome carries a combat marker, which `CombatManager.resolveCombatChoice` sets when `costs.hull > 0`, and `NegotiationManager.resolveCannotPayPirates` sets when its ship damage lands on the hull |
| low life support | jump completion | life support below `LIFE_SUPPORT_THRESHOLD` (50) after the jump; once per jump |

- **Delay is a flat drop per event**, whatever the number of days. Days are
  already felt through the deadline (fastest route + 3 days). The drop makes
  "help a stranger or keep your passenger happy" a real choice.
- **Combat means pirate hull damage only.** That covers the combat choices
  and the hull hit pirates deal when the player can't pay their demand. Hull
  damage from customs (Flee) and a mechanical hull breach does not count, nor
  does pirate damage to the engine or life support. Resolvers stay pure: the
  resolver marks the outcome, and `OutcomeManager` applies the drop.
- **Each hull-damage outcome drops once.** A failed flee followed by a fight
  is two exchanges of fire and drops twice, with a toast after each; the
  player's choice on the combat panel sits between them. No encounter path
  produces more than two.
- Only scientists and families have a safety weight, so combat (6 points)
  affects only them.

Drop sizes after doubling:

| Passenger | Delay | Combat | Low life support (per jump) |
|---|---|---|---|
| refugee | 16 | 0 | 2 |
| business | 12 | 0 | 4 |
| wealthy | 6 | 0 | 7 |
| scientist | 10 | 6 | 3 |
| family | 8 | 6 | 4 |

## What the Player Sees

### Cost tag on narrative choices

- `NarrativeEventPanel` shows a small, dim, right-aligned tag on a choice whose
  `effects.costs` includes credits (`₡10`), fuel (`2% fuel`) or days
  (`2 days`). Several costs are joined with `·`. Other keys, such as
  `passengerSatisfaction`, are not shown.
- A pure `formatChoiceCosts(costs)` builds the text, and the panel renders it.
- The tag is inside the button, so screen readers announce it with the choice.
- On a narrow button the tag wraps under the text.
- The cheap-fuel choice drops its hand-written `(₡N)`, since the tag now shows
  the price.

### Satisfaction toast

- The satisfaction functions emit `passengerSatisfactionChanged` with a
  `reason`. They emit only when at least one passenger actually changed.
- `App.jsx` shows a toast worded by cause, with no numbers, following the
  exotic-matter scanner pattern:
  - delay: "Your passengers are unhappy about the delay."
  - combat: "The fighting frightened your passengers."
  - low life support: "Your passengers are uncomfortable. Life support is
    low."
  - narrative choice: "Your passengers are happier." / "Your passengers are
    less happy."
- Exact values stay in the Cargo Manifest and the Job Complete screen.

## Snacks Rebalance

| Choice | Cost | Satisfaction |
|---|---|---|
| Show them the cockpit. | free | +10 |
| Give them some snacks. | ₡10 | +18 |
| Ignore it. | — | −5 |

Neither choice should always win. From the starting 50, both reach the 60
band (1.15× fare), so the free cockpit is the better pick. After any single
drop a family sits at 42 (delay), 44 (combat) or 46 (low life support); only
snacks reaches 60 from there, so it earns back its ₡10 (a family fare is at
least ₡100). Satisfaction at 62 or more works the same way at the 80 band
(1.3×).

## Cleanup

- Remove `updatePassengerSatisfaction` from `useMissionActions` and its
  pass-through test. The UI never triggers a drop.
- Update `docs/plans/2026-02-20-passenger-system-design.md` to define "delay".

## Testing

TDD, one failing test at a time, in the existing test files:

- The drop applies to every active passenger by weight, leaves other missions
  alone, clamps at 0, and marks the save dirty.
- The event is emitted with its reason only when a passenger changed; combat
  with only a business passenger emits nothing.
- `OutcomeManager.apply` drops on `costs.days > 0` and not otherwise.
- Emergency patch drops once.
- `resolveCombatChoice` marks outcomes with hull damage and only those; the
  marked outcome drops satisfaction when applied.
- `resolveCannotPayPirates` marks its outcome when it damages the hull, and
  not when it damages the engine or life support or kidnaps a passenger.
- A jump drops below 50% life support, not at 50% or above.
- `formatChoiceCosts`: credits, fuel, days, joined costs, empty for no costs
  or satisfaction-only costs.
- The panel renders the tag inside the button.
- The `App` listener shows the right toast for each reason.
- Snacks and cockpit values; the cheap-fuel choice text has no `₡`.

After implementation: `npm run all`, then UAT. Do a distress Respond with a
passenger aboard and check the toast and the Cargo Manifest. Check the choice
tags at desktop width and at about 570px.

## Out of Scope

- Satisfaction numbers on choice buttons.
- Per-passenger toasts.
- A delay drop that scales with days.
- Safety weights for refugee, business and wealthy passengers.
