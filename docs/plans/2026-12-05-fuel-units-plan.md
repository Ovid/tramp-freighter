# Fuel Units Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Show fuel everywhere as a whole-number count in the unit "fuel" (for example "120 / 150" or "-15 fuel") instead of units printed with "%".

**Architecture:** Fuel is already stored in units. Two game-logic changes make it always whole: jump cost rounds up once in `calculateFuelCostWithCondition`, and loading rounds the saved value. Refuel's capacity check becomes exact. Everything else is display: strings change from "N%" to "N", "N fuel" or "N / capacity", and the display-layer `Math.round` calls go. The design is `docs/plans/2026-12-05-fuel-units-design.md`. Read it first.

**Tech Stack:** React 18, Vitest, @testing-library/react, fast-check, JSDoc checked by `tsc`.

---

## Ground rules for every task

- Work on branch `ovid/fuel-units`.
- TDD: one failing test, watch it fail, write the minimal code, watch it pass. Never write two failing tests at once.
- Old tests that pin the old "%" strings or fractional costs will break as you go. They aren't new tests: update them in the same task, to the new string. Find them with the grep in each task.
- Run a single file with `npm test -- tests/unit/foo.test.js`. Always put `--` before the args.
- Commit messages are plain `-m` strings with no `$(`, backticks or heredocs; a hook blocks them. End each commit with `-m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"`.
- Numbers live in `src/game/constants.js` (lint `no-magic-numbers`).
- Comments say why, not what. Never mention task numbers. Use the writing-comments skill before editing comments or JSDoc.
- Before the last commit of each task, run `npm test` and `npm run lint`. The full `make all` runs in Task 12.

---

### Task 1: Jump cost is a whole number, rounded up once

**Files:**
- Modify: `src/game/game-navigation.js:62-117`
- Create: `tests/property/whole-fuel-jump-cost.property.test.js`
- Test: `tests/unit/fuel-cost-display.test.js`

**Step 1: Write the failing unit test**

Sol (0) to Sirius (7) is 8.622095 LY, so the raw cost is 27.244. Rounding up gives 28; `Math.round` would give 27, so this test tells ceil from round. Append to `tests/unit/fuel-cost-display.test.js`, inside the outer `describe`:

```js
  describe('whole-number jump cost', () => {
    it('rounds a fractional jump cost up (Sol to Sirius, raw 27.24)', () => {
      const validation = navigationSystem.validateJump(0, 7, 100);
      expect(validation.fuelCost).toBe(28);
    });
  });
```

**Step 2: Run it and watch it fail**

Run: `npm test -- tests/unit/fuel-cost-display.test.js`
Expected: FAIL, `expected 27.244190638986453 to be 28`.

**Step 3: Implement**

In `calculateFuelCostWithCondition`, replace `return cost;` with:

```js
    // Rounded once, after every multiplier: rounding per step would compound.
    // No near-whole snap as with ceilCredits: star distances are never whole,
    // and no real jump times any fuel multiplier lands within float error of
    // a whole number.
    return Math.ceil(cost);
```

Fix the JSDoc on `calculateFuelCost` and `calculateFuelCostWithCondition`: `@returns {number} Fuel cost in units`, and for the second one "rounded up to a whole unit". `calculateFuelCost` itself stays raw, because it's the input to the multipliers.

**Step 4: Run it and watch it pass**

Run: `npm test -- tests/unit/fuel-cost-display.test.js`
Expected: the new test passes. Existing tests in that file that use `toBeCloseTo(baseCost * multiplier, 1)` may now fail by up to 1. Change each to the true expectation, `toBe(Math.ceil(baseCost * multiplier))`, keeping its multiplier.

**Step 5: Write the property test**

Create `tests/property/whole-fuel-jump-cost.property.test.js`:

```js
import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { SHIP_CONFIG } from '../../src/game/constants.js';
import { createRealGame } from '../test-utils.js';

// Feature: fuel units. Property: a jump costs a whole number of fuel, the
// raw cost rounded up, never more than one unit above it.
describe('Whole-number jump fuel cost (fuel units)', () => {
  const fuelQuirks = Object.keys(SHIP_CONFIG.QUIRKS).filter(
    (id) => SHIP_CONFIG.QUIRKS[id].effects.fuelConsumption !== undefined
  );
  const penalties = SHIP_CONFIG.ENGINE_CONDITION_PENALTIES;
  const efficientDrive =
    SHIP_CONFIG.UPGRADES.efficient_drive.effects.fuelConsumption;

  it('is whole, at least the raw cost, and less than raw + 1', () => {
    const game = createRealGame({ navigation: true });
    const nav = game.navigationSystem;
    const applyQuirks = game.applyQuirkModifiers.bind(game);

    fc.assert(
      fc.property(
        fc.double({ min: 0.1, max: 25, noNaN: true }),
        fc.integer({ min: 0, max: 100 }),
        fc.subarray(fuelQuirks),
        fc.constantFrom(1, efficientDrive),
        (distance, engine, quirks, upgrade) => {
          let raw = nav.calculateFuelCost(distance);
          if (engine < penalties.THRESHOLD) {
            raw *= penalties.FUEL_PENALTY_MULTIPLIER;
          }
          for (const q of quirks) {
            raw *= SHIP_CONFIG.QUIRKS[q].effects.fuelConsumption;
          }
          raw *= upgrade;

          const cost = nav.calculateFuelCostWithCondition(
            distance,
            engine,
            applyQuirks,
            quirks,
            upgrade
          );

          expect(Number.isInteger(cost)).toBe(true);
          expect(cost).toBeGreaterThanOrEqual(raw);
          expect(cost).toBeLessThan(raw + 1);
        }
      ),
      { numRuns: 200 }
    );
  });
});
```

Check that `SHIP_CONFIG.UPGRADES.efficient_drive` is the right path (`grep -n "efficient_drive" src/game/constants.js`) and adjust it if not. This test passes straight away, because Step 3 already made it true; it's a guard, not a red step. To confirm it can fail, temporarily change `Math.ceil` to `Math.round`, watch it fail, then revert.

**Step 6: Fix the other tests that broke**

Run: `npm test`
Expected failures, in tests that compare a jump cost to a raw float or print it with "%". Likely candidates: `tests/property/fuel-cost-display.property.test.js`, `tests/integration/jump-execution-safety-net.integration.test.js`, `tests/unit/wormhole-rendering.test.js`, `tests/property/wormhole-color-updates.property.test.js`. Change each expectation to the rounded-up value. Leave the SystemPanel "%" strings for Task 8.

**Step 7: Commit**

```bash
git add src/game/game-navigation.js tests
git commit -m "feat(navigation): a jump costs a whole number of fuel, rounded up" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: Loading a save rounds fractional fuel

**Files:**
- Modify: `src/game/state/state-validators.js:766-776`
- Test: `tests/unit/state-validators.test.js`

**Step 1: Write the failing test**

Inside `describe('addStateDefaults', ...)` in `tests/unit/state-validators.test.js`, add:

```js
    describe('fuel', () => {
      const loadWithFuel = (fuel, upgrades = []) => {
        const state = JSON.parse(JSON.stringify(createTestGame().state));
        state.ship.fuel = fuel;
        state.ship.upgrades = upgrades;
        return addStateDefaults(state, TEST_STAR_DATA).ship;
      };

      it('rounds fractional fuel from an older save to a whole unit', () => {
        expect(loadWithFuel(75.6).fuel).toBe(76);
      });

      it('still clamps fuel to the recomputed capacity', () => {
        expect(loadWithFuel(149.6).fuel).toBe(SHIP_CONFIG.FUEL_CAPACITY);
        expect(loadWithFuel(149.6, ['extended_tank']).fuel).toBe(150);
      });
    });
```

**Step 2: Run it and watch it fail**

Run: `npm test -- tests/unit/state-validators.test.js -t "fuel"`
Expected: FAIL, `expected 75.6 to be 76`. The clamp test may already pass for the base ship; that's fine, because the round test is the red one.

**Step 3: Implement**

In the capacity block of `addStateDefaults`, before the clamp:

```js
    // Saves from before fuel was whole can hold fractional fuel
    if (typeof state.ship.fuel === 'number') {
      state.ship.fuel = Math.round(state.ship.fuel);
    }
    // Clamp fuel to the recalculated max so we never persist fuel > capacity
    if (state.ship.fuel > caps.fuelCapacity) {
```

Don't bump `SAVE_FORMAT_VERSION`, because storage stays in units.

**Step 4: Run it and watch it pass**

Run: `npm test -- tests/unit/state-validators.test.js`
Expected: PASS.

**Step 5: Commit**

```bash
git add src/game/state/state-validators.js tests/unit/state-validators.test.js
git commit -m "feat(save): loading rounds fractional fuel to a whole unit" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 3: Refuel's capacity check is exact

**Files:**
- Modify: `src/game/state/managers/refuel.js:35-70,115-120`
- Modify: `src/game/constants.js:143-148` (delete `FUEL_CAPACITY_EPSILON` and its comment)
- Modify: `src/features/refuel/refuelUtils.js:24-37` (`ceil` → `floor`, and its JSDoc)
- Test: `tests/unit/refuel-manager.test.js`, `tests/unit/finance-boundary-tests.test.js`, `tests/unit/config-objects-structure.test.js`, `tests/unit/refuel-capacity.test.js`

**Step 1: Write the failing test**

In `tests/unit/refuel-manager.test.js`, add to the validation `describe`:

```js
    it('rejects refuelling one unit past capacity', () => {
      gsm.state.ship.fuel = SHIP_CONFIG.FUEL_CAPACITY;
      gsm.state.player.credits = 100000;
      const result = gsm.refuel(1);
      expect(result.success).toBe(false);
      expect(result.reason).toBe(
        `Cannot refuel beyond ${SHIP_CONFIG.FUEL_CAPACITY} fuel capacity`
      );
    });
```

**Step 2: Run it and watch it fail**

Run: `npm test -- tests/unit/refuel-manager.test.js -t "one unit past"`
Expected: FAIL, `success` is `true` because the epsilon lets 101 through.

**Step 3: Implement**

In `validateRefuel`:

```js
    if (currentFuel + amount > maxFuel) {
      return {
        valid: false,
        reason: `Cannot refuel beyond ${maxFuel} fuel capacity`,
        cost: totalCost,
      };
    }
```

Remove the "Use epsilon" comment and the `NAVIGATION_CONFIG` import if nothing else uses it. In `refuel()`, keep `Math.min(currentFuel + amount, maxFuel)` as a guard, but reword its comment: the clamp is a guard now, not a float fix. Make the JSDoc say "units", not "percentage points", in this file.

Delete `FUEL_CAPACITY_EPSILON` and its comment from `NAVIGATION_CONFIG` in `src/game/constants.js`.

In `refuelUtils.js`, change `calculateMaxCapacity` from `Math.ceil` to `Math.floor`. Rounding up only worked because the epsilon absorbed the overage. With an exact check, `ceil` would offer a Max (1 at fuel 99.5) that `validateRefuel` rejects. `floor` keeps the helper and the validator on one rule. Make it a red step of its own: first change one fractional expectation in `tests/unit/refuel-capacity.test.js` (`calculateMaxCapacity(99.5, 100)` → `0`), watch it fail, then switch to `floor`. Update the JSDoc and drop the sentence about "the validation epsilon in GameCoordinator".

**Step 4: Fix the tests that pinned the epsilon**

`grep -rn "FUEL_CAPACITY_EPSILON\|epsilon" tests/unit/refuel-manager.test.js tests/unit/finance-boundary-tests.test.js tests/unit/config-objects-structure.test.js`

- `config-objects-structure.test.js:105`: delete the assertion.
- `finance-boundary-tests.test.js` around line 137: the "beyond epsilon" test becomes "refuel of 1 at max capacity fails". The "within epsilon succeeds but clamped" test now expects failure, so rewrite it to assert `success === false` and that fuel is unchanged.
- `refuel-manager.test.js:73-90`: same treatment. The "accepts within epsilon" test becomes a rejection, or delete it if the new test covers it.
- `refuel-capacity.test.js`: every fractional-fuel case now expects the floored room (99.5, 99.9, 99.1 and 149.5 → 0; 50.5 → 49; 75.3 → 24; 25.7 → 74), in `calculateMaxCapacity`, `calculateMaxRefuel` and the integration table. Reword the test names and comments that say "reach 100%" from a fraction: Max no longer overshoots to fill.
- The "fuel at 99.5% and amount 1%" test in `finance-boundary-tests.test.js` now expects rejection.

**Step 5: Run and commit**

Run: `npm test -- tests/unit/refuel-manager.test.js tests/unit/finance-boundary-tests.test.js tests/unit/config-objects-structure.test.js tests/unit/refuel-capacity.test.js`
Expected: PASS.

```bash
git add src tests
git commit -m "fix(refuel): capacity check is exact and states the limit in fuel" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 4: Rename "price per percent" to "price per unit"

Pure rename, no behaviour change, so no new test. The existing suite is the check.

**Files:** find them all with
`grep -rln "PricePerPercent\|pricePerPercent\|PRICE_PER_PERCENT" src tests`

**Step 1: Rename**

- `getFuelPricePerPercent` → `getFuelPricePerUnit` (`src/game/utils/navigation-formulas.js:38` and every importer: `narrative-events.js`, `refuel.js`, `tests/unit/navigation-formulas-safety-net.test.js`).
- Parameters and locals `pricePerPercent` → `pricePerUnit` (`refuelUtils.js`, `refuel.js`, `game-coordinator.js:1735-1740`, `useShipActions.js` if present).
- `FUEL_PRICING_CONFIG.*.PRICE_PER_PERCENT` → `PRICE_PER_UNIT` in `constants.js` and every reader, tests included.
- In the same files, JSDoc that says "per percentage point" becomes "per unit of fuel".

A careful `sed` is fine, for example
`grep -rl "PricePerPercent" src tests | xargs sed -i '' 's/PricePerPercent/PricePerUnit/g'`, and the same for `pricePerPercent` and `PRICE_PER_PERCENT`. Read the diff afterwards.

**Step 2: Verify**

Run: `npm test && npm run typecheck && npm run lint`
Expected: all pass. `grep -rn "PricePerPercent\|pricePerPercent\|PRICE_PER_PERCENT" src tests` prints nothing. `REPAIR_CONFIG.COST_PER_PERCENT` stays as it is: repairs restore a real percentage of hull, engine and life support.

**Step 3: Commit**

```bash
git add src tests
git commit -m "refactor(refuel): fuel is priced per unit, and the names say so" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 5: Desktop HUD shows "120 / 150"

**Files:**
- Modify: `src/features/hud/ShipStatus.jsx:32-70`
- Test: `tests/unit/ship-status-component.unit.test.jsx`

**Step 1: Write the failing test**

Add to `tests/unit/ship-status-component.unit.test.jsx`:

```jsx
  it('shows fuel as units of capacity with the Extended Fuel Tank', () => {
    game.state.player.credits = 1000000;
    act(() => {
      game.purchaseUpgrade('extended_tank');
      game.updateFuel(120);
    });
    render(
      <GameProvider game={game}>
        <ShipStatus />
      </GameProvider>
    );

    const meter = screen.getByRole('meter', { name: 'Fuel' });
    expect(meter.querySelector('.condition-text').textContent).toBe(
      '120 / 150'
    );
    expect(meter).toHaveAttribute('aria-valuenow', '120');
    expect(meter).toHaveAttribute('aria-valuemax', '150');
    expect(meter).toHaveAttribute('aria-valuetext', '120 of 150 fuel');
  });
```

If `purchaseUpgrade` fails (for example because you must be docked), check `validateUpgradePurchase` in `src/game/state/managers/ship.js` and set up what it needs. `tests/unit/use-game-event-fresh-payload.test.jsx:39` already calls it successfully.

**Step 2: Run it and watch it fail**

Run: `npm test -- tests/unit/ship-status-component.unit.test.jsx`
Expected: FAIL, the text is `80%`.

**Step 3: Implement**

```jsx
  const safeFuelCapacity = fuelCapacity > 0 ? fuelCapacity : 100;
  const safeFuel = fuel ?? safeFuelCapacity;
  const fuelBarPercent = toPercent(safeFuel / safeFuelCapacity);
```

```jsx
        <div
          className={styles.fuelBarContainer}
          role="meter"
          aria-label="Fuel"
          aria-valuenow={safeFuel}
          aria-valuemin={0}
          aria-valuemax={safeFuelCapacity}
          aria-valuetext={`${safeFuel} of ${safeFuelCapacity} fuel`}
        >
          <div className={styles.fuelBar} style={{ width: `${fuelBarPercent}%` }} />
          <span className={styles.conditionText}>
            {safeFuel} / {safeFuelCapacity}
          </span>
        </div>
```

The bar width keeps "%", because it really is a share of the tank.

**Step 4: Run, fix the old tests, commit**

Run: `npm test -- tests/unit/ship-status-component.unit.test.jsx tests/unit/ship-status-null-safety.test.jsx tests/property/hud-fuel-updates.property.test.jsx tests/property/hud-condition-bar-display.property.test.js tests/integration/hud-animation-state.integration.test.jsx`
Update the old `${Math.round(fuel)}%` expectations to `${fuel} / ${capacity}`. On the base ship that's "100 / 100".

```bash
git add src/features/hud/ShipStatus.jsx tests
git commit -m "feat(hud): fuel reads as units of capacity, like 120 / 150" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 6: Mobile chip shows and ranks fuel in units

**Files:**
- Modify: `src/features/hud/MobileHUD.jsx:20-38,95-103`
- Test: `tests/unit/mobile-hud.test.jsx`

The design's test 5 asks for "fuel 120 at capacity 150 reads Fuel 120". The chip only shows the lowest resource, and hull, engine and life support never go above 100, so fuel 120 never shows. This task tests a case that can be seen instead: fuel 60 of 150 with everything else at 70 or more. Today that reads "Fuel 40%" in amber; afterwards it reads "Fuel 60" and isn't flagged, because 60 units is "fair".

**Step 1: Make the mock configurable, then write the failing test**

Change the `useGameEvent` mock in `tests/unit/mobile-hud.test.jsx` to read from a variable that tests can override:

```jsx
const DEFAULT_EVENTS = {
  shipNameChanged: 'Test Ship',
  creditsChanged: 500,
  fuelChanged: 80,
  shipConditionChanged: { hull: 70, engine: 90, lifeSupport: 15 },
};
let mockEvents = DEFAULT_EVENTS;
vi.mock('../../src/hooks/useGameEvent', () => ({
  useGameEvent: (eventName) => mockEvents[eventName] ?? null,
}));
```

Reset `mockEvents = DEFAULT_EVENTS` in `beforeEach`. Then add:

```jsx
  describe('fuel chip with the Extended Fuel Tank', () => {
    const withFuel = (fuel, hull) => {
      mockEvents = {
        ...DEFAULT_EVENTS,
        fuelChanged: fuel,
        fuelCapacityChanged: 150,
        shipConditionChanged: { hull, engine: 90, lifeSupport: 90 },
      };
    };

    it('shows fuel in units and judges it by units', () => {
      withFuel(60, 70);
      renderMobileHUD();
      const chip = screen.getByText('Fuel 60');
      expect(chip).toHaveClass('ok');
    });

    it('ranks low fuel by units against hull', () => {
      withFuel(20, 30);
      renderMobileHUD();
      const chip = screen.getByText('Fuel 20');
      expect(chip).toHaveClass('critical');
      expect(screen.queryByText(/Hull/)).toBeNull();
    });
  });
```

Check the event names (`fuelCapacityChanged`) against `EVENT_NAMES` in `src/game/constants.js`. In tests, CSS module classes keep their source names (`classNameStrategy: 'non-scoped'`). The severity classes are `ok`, `warning` and `critical`.

**Step 2: Run it and watch it fail**

Run: `npm test -- tests/unit/mobile-hud.test.jsx`
Expected: FAIL, no element with the text "Fuel 60" (it reads "Fuel 40%").

**Step 3: Implement**

```jsx
function getWorstResources(fuel, fuelCapacity, condition) {
  const safeFuelCap = fuelCapacity > 0 ? fuelCapacity : 100;
  // Fuel counts units, like every game rule about it; the others are percent
  const resources = [
    { name: 'Fuel', value: fuel ?? safeFuelCap, unit: '' },
    { name: 'Hull', value: Math.round(condition?.hull ?? 100), unit: '%' },
    { name: 'Engine', value: Math.round(condition?.engine ?? 100), unit: '%' },
    {
      name: 'Life Sup',
      value: Math.round(condition?.lifeSupport ?? 100),
      unit: '%',
    },
  ];
```

Render `{r.name} {r.value}{r.unit}`. Remove the `toPercent` import if it's now unused. Update the JSDoc on `getWorstResources`.

**Step 4: Run and commit**

Run: `npm test -- tests/unit/mobile-hud.test.jsx tests/unit/hud-mobile-switch.test.jsx`
Expected: PASS. The existing "Life Sup 15%" test still passes.

```bash
git add src/features/hud/MobileHUD.jsx tests/unit/mobile-hud.test.jsx
git commit -m "feat(hud): mobile fuel chip shows and ranks fuel in units" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 7: Encounter panels speak in fuel

**Files:**
- Modify: `src/features/danger/CombatPanel.jsx:238,310-311,399`
- Modify: `src/features/danger/PirateEncounterPanel.jsx:203,292`
- Modify: `src/features/danger/DistressCallPanel.jsx:173,284`
- Modify: `src/features/danger/InspectionPanel.jsx:457`
- Test: `tests/unit/combat-panel.test.jsx`

**Step 1: Write the failing test**

In `tests/unit/combat-panel.test.jsx`, import the mocked hook and override fuel for one test:

```jsx
import { useGameEvent } from '../../src/hooks/useGameEvent.js';
```

```jsx
  it('shows fuel reserves as units, past 100 with the Extended Tank', () => {
    const base = useGameEvent.getMockImplementation();
    vi.mocked(useGameEvent).mockImplementation((name) =>
      name === 'fuelChanged' ? 120 : base(name)
    );
    renderWithContext();
    const label = screen.getByText('Fuel Reserves:');
    expect(label.parentElement).toHaveTextContent('Fuel Reserves:120');
    vi.mocked(useGameEvent).mockImplementation(base);
  });
```

Read the markup around `CombatPanel.jsx:230-240` and adjust `label.parentElement` to whichever element holds both the label and the value.

**Step 2: Run it and watch it fail**

Run: `npm test -- tests/unit/combat-panel.test.jsx -t "fuel reserves as units"`
Expected: FAIL, the text reads `Fuel Reserves:120%`.

**Step 3: Implement**

| File | Old | New |
|---|---|---|
| `CombatPanel.jsx:238` | `{Math.round(fuel ?? 100)}%` | `{fuel ?? 100}` |
| `CombatPanel.jsx:310-311` | `-{...SUCCESS_FUEL_COST}%` then `fuel,` | `-{...SUCCESS_FUEL_COST} fuel,` |
| `CombatPanel.jsx:399` | `{...fuelCost}% fuel` | `{...fuelCost} fuel` |
| `PirateEncounterPanel.jsx:203` | `{Math.round(fuel ?? 100)}%` | `{fuel ?? 100}` |
| `PirateEncounterPanel.jsx:292` | `-${...}% fuel` | `-${...} fuel` |
| `DistressCallPanel.jsx:173` | `{Math.round(fuel ?? 100)}%` | `{fuel ?? 100}` |
| `DistressCallPanel.jsx:284` | `-{...FUEL_COST}%` | `-{...FUEL_COST} fuel` |
| `InspectionPanel.jsx:457` | `-{...FUEL_COST}% fuel` | `-{...FUEL_COST} fuel` |

Keep the engine and hull "%" next to them, because those are real percentages. Read each line before changing it; the line numbers are from 2026-12-05.

**Step 4: Fix the old tests and commit**

`grep -rln "% fuel\|Fuel Reserves" tests` and update: `combat-panel.test.jsx:249`, `pirate-panel-outcome-text.test.jsx`, `inspection-flee-preview.test.jsx`, `tests/property/combat-resolution-outcomes.property.test.js` and `distress-call-outcomes.property.test.js` (if they pin the panel text).

Run: `npm test`
Expected: PASS.

```bash
git add src/features/danger tests
git commit -m "feat(danger): encounter panels state fuel in units" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 8: System panel shows jump cost in fuel

**Files:**
- Modify: `src/features/navigation/SystemPanel.jsx:346,429,454,458`
- Test: `tests/property/system-panel.property.test.jsx` or `tests/integration/system-panel-a11y.integration.test.jsx`, whichever already renders the "Fuel Cost" row

**Step 1: Write the failing test**

Find the existing test that asserts the "Fuel Cost" row or the connected-systems list (`grep -rn "Fuel Cost\|% fuel" tests/property/system-panel.property.test.jsx tests/integration/system-panel-a11y.integration.test.jsx tests/integration/navigation-ux.integration.test.jsx`). Change one of its expectations to the new text, for example from `/\d+% fuel/` to `/\d+ fuel/` with a `not.toMatch(/% fuel/)`. That changed assertion is the red test.

**Step 2: Run it and watch it fail**

**Step 3: Implement**

- Line 346: `{Math.round(validation.fuelCost)}%` → `{validation.fuelCost}`
- Line 429: `const fuelPercent = Math.round(system.fuelCost);` → delete it and use `system.fuelCost`
- Lines 454 and 458: `{fuelPercent}% fuel` → `{system.fuelCost} fuel`

**Step 4: Fix the remaining SystemPanel expectations, run `npm test`, commit**

```bash
git add src/features/navigation/SystemPanel.jsx tests
git commit -m "feat(navigation): system panel states jump cost in fuel" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 9: Refuel panel labels

**Files:**
- Modify: `src/features/refuel/RefuelPanel.jsx:128,131,149,157`
- Test: `tests/unit/refuel-extended-tank-slider-max.test.jsx` (it already sets up the Extended Tank)

**Step 1: Write the failing test**

Add to `tests/unit/refuel-extended-tank-slider-max.test.jsx`, using its existing setup with fuel set to 120:

```jsx
  it('labels fuel in units of capacity', () => {
    // existing setup: Extended Tank fitted; set fuel to 120 before render
    expect(screen.getByText('120 / 150')).toBeInTheDocument();
    expect(screen.getByText('Price per fuel:')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Max (30 fuel)' })).toBeInTheDocument();
  });
```

Read the file's setup first. Credits must cover 30 units, or the Max button shows a smaller number.

**Step 2: Run it and watch it fail**

**Step 3: Implement**

- Line 128: `{Math.round(fuel)}%` → `{fuel} / {fuelCapacity}`. Render `fuelCapacity` directly, as `calculateMaxRefuel` already receives it. Don't add a fallback: `event-state-map.js` always supplies it, and the panel only opens while docked.
- Line 131: `Price per %:` → `Price per fuel:`
- Line 149: `{amount}%` → `{amount} fuel`
- Line 157: `Max ({maxRefuel}%)` → `Max ({maxRefuel} fuel)`

**Step 4: Fix the old tests, run, commit**

`grep -rln "Price per %\|Max (" tests` and update `refuel-discount-slider-max.test.jsx`, `refuel-local-state.property.test.jsx`, `refuel-default-amount.test.jsx` and `refuel-validation-message.test.jsx` as needed.

```bash
git add src/features/refuel tests
git commit -m "feat(refuel): refuel panel counts fuel in units" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 10: Outcome, narrative, ship-effect and dev-admin strings

**Files:**
- Modify: `src/features/danger/OutcomePanel.jsx:356-374`
- Modify: `src/features/narrative/narrativeUtils.js:16`
- Modify: `src/game/utils/ship-effects.js:94-98`
- Modify: `src/features/dev-admin/DevAdminPanel.jsx:598`
- Test: `tests/unit/narrative-utils.test.js`, `tests/unit/ship-effects-catalogue.test.js`, plus an OutcomePanel test (`grep -rln "OutcomePanel" tests/unit`)

Each sub-step is its own red-green cycle. Change one existing assertion, watch it fail, implement, watch it pass.

**10a. Narrative cost.** In `narrative-utils.test.js`, change the expectation for `{ fuel: 2 }` from `'2% fuel'` to `'2 fuel'`. Watch it fail. In `narrativeUtils.js:16`, use `` `${costs.fuel} fuel` ``.

**10b. Outcome panel.** In the OutcomePanel test, assert that a fuel change of -15 renders `-15 fuel` (and +10 renders `+10 fuel`). Watch it fail. Add a branch before the percent fallback:

```js
  if (resource === 'fuel') {
    return `${change >= 0 ? '+' : ''}${change} fuel`;
  }

  // Percentages of a whole: hull, engine, life support
  return `${change >= 0 ? '+' : ''}${change}%`;
```

**10c. Dump Cargo effect label.** In `ship-effects-catalogue.test.js`, change the Dump Cargo expectation from `"+5%"` to `"+5"`. Watch it fail. In `ship-effects.js`, use `label: amount('Dump Cargo fuel cost'),` and delete the comment above it.

**10d. Dev admin label.** `DevAdminPanel.jsx:598`: `Fuel (%):` → `Fuel:`. Update `dev-admin-input-sync.test.jsx` if it queries by that label text. This is a label-only change, so the updated query is the test.

**Commit:**

```bash
git add src tests
git commit -m "feat(ui): outcomes, narrative costs and ship effects state fuel in units" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 11: Sweep the comments that call fuel a percentage

**Step 1: Find them**

`grep -rniE "fuel percentage|fuel.{0,20}\(0-100\)|percentage points|% fuel|fuel %" src`

Expected hits include `game-navigation.js:282` and its neighbours, `wormholes.js:27`, `state.js:113,173`, `refuel.js:128` (the CRITICAL BUG message uses `${currentFuel}%`), `combat.js:265`, `distress.js:108`, `constants.js:1625,1808`, `refuelUtils.js`, and `useGameEvent.js:48`.

**Step 2: Fix them**

Use the writing-comments skill. "Fuel percentage" becomes "fuel in units". In the `refuel.js` error message, drop the `%`. Leave `fuelConsumption` multipliers ("+5%") alone, because those are real percentages.

**Step 3: Verify and commit**

Run: `npm test && npm run lint && npm run typecheck`

```bash
git add src
git commit -m "docs(code): comments and JSDoc describe fuel in units" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 12: Full check and UAT

**Step 1:** Run `make all`. It must pass, including the CSS lints, build, knip and dup. knip may now flag `toPercent` or `NAVIGATION_CONFIG` imports; remove whatever it reports as unused.

**Step 2: Final grep**

`grep -rnE "\}%\s*fuel|fuel\}%|Fuel \(%\)|Price per %" src` prints nothing.

**Step 3: UAT** with the ovid-uat skill. Start a game, buy the Extended Fuel Tank, then:
1. Jump. The SystemPanel cost before the jump equals the HUD drop, and both are whole numbers.
2. Trigger a pirate or combat encounter through Dev Admin. "Fuel Reserves" matches the HUD's first number, and a 15-fuel escape lowers the HUD by 15.
3. Refuel. "Current Fuel" reads "N / 150", Max is "(150 - N fuel)", and the HUD reaches 150 / 150.
4. At a phone width, the collapsed chip reads "Fuel N" when fuel is the lowest resource.

Don't use Dev Admin "Repair All" to top up. It sets fuel to 100, which is a known backlog bug.

**Step 4:** Commit any UAT notes. If UAT finds out-of-scope bugs, add them to `docs/backlog.md` as you go.
