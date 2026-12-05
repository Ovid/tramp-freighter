# Fuel units design

Date: 2026-12-05. Brainstormed from `scratch/fuel-units.md`.

## Problem

The game stores fuel in units, but most screens print those units followed
by "%". On the base ship (100 units) the two match. The Extended Fuel Tank
(+50, capacity 150) breaks them apart: the HUD reads 100% while the encounter
panels read "Fuel Reserves: 150%", a jump that costs "15%" takes 10% of the
tank, and the refuel screen talks about "150% capacity".

Closes `docs/backlog.md` "Fuel costs read as percent but are units", which
absorbed `paad/code-reviews/backlog.md` entry `0f59a4ec`, and "Refuel shows
current plus maximum over 100%". Replaces the "+50%" stopgap proposed on
`ovid/effects`.

## Decisions

- **Fuel is a count, in the unit "fuel".** "15 fuel", "-10 fuel". Where the
  label already says Fuel, the number stands alone ("Fuel Reserves: 120").
  "Units" was rejected because cargo already uses it.
- **Percent of the tank was rejected.** It makes costs fractional, makes
  refuel price depend on tank size, and moves every low-fuel threshold when
  the tank grows. Every game-logic fuel threshold already counts units
  (`event-conditions.js`, `distress.js`, `wormholes.js`, the encounter
  panels).
- **The desktop HUD keeps its bar** and its text becomes "120 / 150".
- **The mobile collapsed chip** reads "Fuel 120" and is ranked and coloured by
  units, like every other fuel display.
- **Fuel is always a whole number.** Costs round up where they are
  calculated, so the displayed fuel and cost are the true values.
- **Real percentages keep "%":** fuel-consumption multipliers ("Fuel
  consumption: -20%"), hull, engine, life support.
- **Refuel is priced per unit**, as today; only the labels change.

## Whole-number fuel

- `calculateFuelCostWithCondition` (`src/game/game-navigation.js`) applies
  every multiplier, then rounds up once with plain `Math.ceil`. Rounding per
  step would compound.
- No near-whole snapping, unlike `ceilCredits`. Star distances are never
  whole, and a scan of every wormhole in `WORMHOLE_DATA` against every
  engine, quirk and upgrade multiplier combination (1,400 cases) found no
  product within 1e-6 of a whole number. Revisit if a fuel multiplier that
  isn't a short decimal, like 1.32, is added.
- Every other fuel change is already whole: encounter costs are integer
  constants, the cheap-fuel event fills to a fixed value, refuel amounts come
  from a slider capped by `Math.floor` affordability, and fill-to-capacity
  sets capacity.
- `state-validators.js` rounds fuel (`Math.round`) on load, next to the
  existing capacity clamp. Storage stays in units: no migration, no version
  bump.
- Delete `NAVIGATION_CONFIG.FUEL_CAPACITY_EPSILON`; the refuel capacity check
  becomes exact.
- Player-visible effect: a jump costs up to one unit more than before.

## Screens

| Where | Today | After |
|---|---|---|
| `ShipStatus.jsx` | bar + "80%" | bar + "120 / 150"; aria "120 of 150 fuel" |
| `MobileHUD.jsx` chip | "Fuel 80%", ranked by share | "Fuel 120", ranked by units; other chips keep "%" |
| `RefuelPanel.jsx` | "Current Fuel: N%", "Price per %", "N%", "Max (N%)" | "Current Fuel: 120 / 150", "Price per fuel", "40 fuel", "Max (30 fuel)" |
| `refuel.js` error | "Cannot refuel beyond 150% capacity" | "Cannot refuel beyond 150 fuel capacity" |
| `SystemPanel.jsx` | "Fuel Cost: 25%", list "25% fuel" | "Fuel Cost: 25", list "25 fuel" |
| `CombatPanel.jsx` | "Fuel Reserves: N%", "-15% fuel", Dump "10% fuel" | "120", "-15 fuel", "10 fuel" |
| `PirateEncounterPanel.jsx` | "N%", "-15% fuel" | "120", "-15 fuel" |
| `DistressCallPanel.jsx` | "N%", "-15%" | "120", "-15 fuel" |
| `InspectionPanel.jsx` | "-5% fuel" | "-5 fuel" |
| `OutcomePanel.jsx` | "+N%" / "-N%" | "+N fuel" / "-N fuel"; fuel gets its own branch in `formatResourceChange` |
| `narrativeUtils.js` | "2% fuel" | "2 fuel" |
| `ship-effects.js` | Dump Cargo "+5%" | "+5" via `amount`; capacity "+50" unchanged |
| `DevAdminPanel.jsx` | "Fuel (%):" | "Fuel:" |

"120 / 150" appears only where tank size matters: the HUD and the refuel
panel.

Remove the display-layer `Math.round(fuel)` and `Math.round(fuelCost)` calls;
keep the `?? 100` fallbacks. Fix comments and JSDoc that call fuel a
percentage in touched files. Rename `pricePerPercent` to `pricePerUnit`
everywhere, including the exported `getFuelPricePerPercent`
(`src/game/utils/navigation-formulas.js`), which becomes
`getFuelPricePerUnit` along with its callers (`narrative-events.js`,
`refuel.js`) and `tests/unit/navigation-formulas-safety-net.test.js`.

No shared fuel formatter: it would only append " fuel".

## Testing

Update the existing tests that pin fuel "%" strings or fractional jump costs
(about 26 files match; some only in comments).

New tests, one red-green cycle each:

1. Jump cost property: whole number, `>=` raw cost, `<` raw cost + 1, over
   random distance, engine condition, quirks and upgrade multiplier. Plus a
   unit case on a real star pair whose raw cost is fractional, asserting it
   rounds up.
2. Load rounds fractional fuel (75.6 → 76) and still clamps to capacity.
3. Refuel one unit past capacity is rejected.
4. With capacity 150 and fuel 120, the HUD shows "120 / 150" and the combat
   panel "Fuel Reserves: 120".
5. Mobile chip at capacity 150: fuel 60 reads "Fuel 60" and is "ok"; fuel
   20 ranks below hull 30 and is "critical". The chip shows only the lowest
   resource, and the others top out at 100, so fuel above 100 never shows.

Done means `make all` passes and a UAT run with the Extended Tank fitted
(jump, combat encounter, refuel) shows every fuel number agreeing with the
HUD.
