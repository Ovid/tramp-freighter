# NPC Services Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Give the `docking`, `debt`, `trade` and `medical` NPC services a real effect, plus a voluntary cargo jettison, as agreed in `docs/plans/2026-11-30-npc-services-design.md`.

**Architecture:** Each effect lives in the manager that owns the data it touches, and reaches other managers through capability lambdas wired in `GameCoordinator`.
- `ShipManager` handles jettison.
- `NavigationManager.dock()` handles the arrival flag and the fee. It pays the fee through `DebtManager.chargeStationFee` and gets the gift from `NPCManager.giveOkonkwoGift`.
- `DebtManager.applyInterest` handles Cole's discount.
- `TradingManager.getSalePrice` handles Zara's bonus.

The UI reads results only through facade methods and hooks.

**Tech Stack:** React 18, Vitest, fast-check, plain JS with JSDoc checked by `npm run typecheck`.

---

## Read first

- `CLAUDE.md`: Bridge Pattern, the `markDirty()` rule, no `Math.random`, numbers belong in `src/game/constants.js`, round credits with `Math.ceil`, and TDD one RED test at a time.
- `src/game/state/capabilities.js`: every new capability must be added to that manager's `@typedef`, or `npm run typecheck` fails.
- `tests/test-utils.js`: `createRealGame()` returns a new game on the real starmap. Use it for every engine test below.
- Lint: `--max-warnings 0`, no `../` imports in `src`, and `numRuns` must be ≥ 100 in property tests.

Run a single test file with `npm test -- tests/unit/<file>`, keeping the `--`.

Commit messages: plain `-m` strings only. Never use heredocs or `$(`, because a hook blocks them. End each commit with a second `-m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"`.

Known facts used below:
- NPC ids: `chen_barnards` (4), `kim_tau_ceti` (31), `kowalski_alpha_centauri` (1), `cole_sol` (0), `osman_luyten` (34), `okonkwo_ross154` (11).
- `REPUTATION_BOUNDS`: `WARM_MIN` 10, `FRIENDLY_MIN` 30, `TRUSTED_MIN` 60, `FAMILY_MIN` 90.
- The tests set rep with `game.npcManager.getNPCState(id).rep = n`. The facade's `game.getNPCState(id)` returns a read-only view, and writing `.rep` through it throws a `TypeError`. Reading through the facade is fine.
- Father Okonkwo starts at rep 10, which is **Warm**: `NPC_INITIAL_REPUTATION.FRIENDLY` is 10, despite its name. The gift starts at Friendly (30), so a new player has to earn a little goodwill first. This is intended.
- Marcus Cole starts at rep −20, which is **Cold**, not Hostile.

---

### Task 1: Jettison (engine)

**Files:**
- Modify: `src/game/state/managers/ship.js` (add method after `moveToRegularCargo`)
- Modify: `src/game/state/game-coordinator.js` (facade, beside `moveToHiddenCargo` ~line 1552)
- Modify: `src/hooks/useShipActions.js`
- Modify: `tests/unit/domain-action-hooks.test.jsx` (`EXPECTED_METHODS` for `useShipActions`, plus the mock game near line 39)
- Test: `tests/unit/jettison-cargo.test.js`

**Step 1: Write the first failing test**

```js
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createRealGame } from '../test-utils.js';

describe('jettisonCargo', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createRealGame({ seed: 'jettison' });
    game.updateCargo([
      { good: 'grain', qty: 5, buyPrice: 10, buySystem: 0 },
      { good: 'ore', qty: 3, buyPrice: 20, buySystem: 0, missionId: 'm1' },
    ]);
  });

  afterEach(() => vi.restoreAllMocks());

  it('removes units from a trade stack with no refund', () => {
    const credits = game.getPlayer().credits;

    const result = game.jettisonCargo({ stackIndex: 0, qty: 2 });

    expect(result.success).toBe(true);
    expect(game.getShip().cargo[0].qty).toBe(3);
    expect(game.getPlayer().credits).toBe(credits);
  });
});
```

**Step 2: Run it, expect FAIL** (`game.jettisonCargo is not a function`)

`npm test -- tests/unit/jettison-cargo.test.js`

**Step 3: Minimal implementation**

In `ship.js`, add `import { TradingSystem } from '@game/game-trading.js';` with the other imports, then add:

```js
  /**
   * Throw cargo out of the airlock. Mission cargo is refused: abandoning
   * the mission is what removes it and applies its penalties.
   *
   * @param {{stackIndex: number, qty: number, hidden?: boolean}} args
   * @returns {{success: boolean, reason: string|null}}
   */
  jettisonCargo({ stackIndex, qty, hidden = false }) {
    const ship = this.capabilities.getOwnState();
    const hold = hidden ? ship.hiddenCargo : ship.cargo;
    const stack = Number.isInteger(stackIndex) ? hold[stackIndex] : undefined;

    if (!stack) {
      return { success: false, reason: 'Invalid cargo stack' };
    }
    if (stack.missionId) {
      return { success: false, reason: 'Abandon the mission instead' };
    }
    if (!isPositiveWholeNumber(qty)) {
      return { success: false, reason: INVALID_QTY_REASON };
    }
    if (qty > stack.qty) {
      return { success: false, reason: 'Not enough quantity in stack' };
    }

    const remaining = TradingSystem.removeFromCargoStack(hold, stackIndex, qty);
    if (hidden) {
      this.updateHiddenCargo(remaining);
    } else {
      this.capabilities.updateCargo(remaining);
    }
    this.capabilities.markDirty();
    return { success: true, reason: null };
  }
```

Facade in `game-coordinator.js`:

```js
  jettisonCargo(args) {
    return this.shipManager.jettisonCargo(args);
  }
```

**Step 4: Run, expect PASS.**

**Step 5: Add the remaining cases one at a time** (RED → GREEN each). Most should pass immediately; confirm each fails first by temporarily breaking the guard if needed:

```js
  it('refuses mission cargo', () => {
    expect(game.jettisonCargo({ stackIndex: 1, qty: 1 })).toEqual({
      success: false,
      reason: 'Abandon the mission instead',
    });
  });

  it.each([
    [{ stackIndex: 9, qty: 1 }, 'Invalid cargo stack'],
    [{ stackIndex: 0, qty: 0 }, 'Quantity must be a positive whole number'],
    [{ stackIndex: 0, qty: 6 }, 'Not enough quantity in stack'],
  ])('refuses %o', (args, reason) => {
    expect(game.jettisonCargo(args)).toEqual({ success: false, reason });
    expect(game.getShip().cargo[0].qty).toBe(5);
  });

  it('removes the whole stack when every unit goes', () => {
    game.jettisonCargo({ stackIndex: 0, qty: 5 });
    expect(game.getShip().cargo.map((s) => s.good)).toEqual(['ore']);
  });

  it('jettisons hidden cargo', () => {
    game.updateHiddenCargo([{ good: 'medicine', qty: 2, buyPrice: 5 }]);

    expect(
      game.jettisonCargo({ stackIndex: 0, qty: 2, hidden: true }).success
    ).toBe(true);
    expect(game.getHiddenCargo()).toEqual([]);
  });
```

(`game.updateHiddenCargo` is on the facade; DevAdminPanel uses it.)

**Step 6: Hook.** In `useShipActions.js` add
`jettisonCargo: (args) => game.jettisonCargo(args),`. In `domain-action-hooks.test.jsx` add `'jettisonCargo'` to the `useShipActions` `EXPECTED_METHODS` (alphabetical) and `jettisonCargo: vi.fn()` to the mock game. `useGameAction` spreads every domain hook, so also add `'jettisonCargo'` to `ALL_EXPECTED` in the "useGameAction backward compatibility" block of the same file; that list is exhaustive and fails without it. Run that test file and expect PASS.

**Step 7: Commit**

```bash
git add src/game/state/managers/ship.js src/game/state/game-coordinator.js src/hooks/useShipActions.js tests/unit/jettison-cargo.test.js tests/unit/domain-action-hooks.test.jsx
git commit -m "feat(ship): jettison trade and hidden cargo" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: Jettison (cargo manifest UI)

The manifest lists regular cargo only. The engine can jettison hidden cargo, and contraband is what a captain most wants to dump, so the manifest also gets a **Hidden compartment** list, shown only when that compartment holds something. Both lists reuse the same row renderer.

The manifest opens only from the station menu, so jettison works only while docked. This is deliberate. Redocking isn't an arrival and costs nothing, so a player in orbit can redock to jettison. And the manifest can't be opened during an encounter, so jettison can't be used to dodge an inspection. Don't add an orbit entry point.

**Files:**
- Modify: `src/features/cargo/CargoManifestPanel.jsx`
- Modify: `css/` — find the stylesheet that styles `.cargo-manifest-item` (`grep -rn "cargo-manifest-item" css`) and add minimal `.jettison-confirm` layout there
- Test: `tests/unit/cargo-manifest-panel.test.jsx`

**Step 1: Failing test.** In the existing test file, add a mock beside the others, above the component import:

```js
const mockJettison = vi.fn(() => ({ success: true, reason: null }));
vi.mock('../../src/hooks/useShipActions.js', () => ({
  useShipActions: () => ({ jettisonCargo: mockJettison }),
}));
```

Add `case 'hiddenCargoChanged': return mockHiddenCargo;` to the `useGameEvent` switch, add `let mockHiddenCargo = [];`, and reset it in `beforeEach`. Then:

```js
  it('jettisons the chosen quantity after an inline confirm', () => {
    mockCargo = [{ good: 'grain', qty: 5, buyPrice: 10, buySystem: 0 }];
    render(<CargoManifestPanel onClose={defaultOnClose} />);

    fireEvent.click(screen.getByRole('button', { name: 'Jettison Grain' }));
    fireEvent.change(screen.getByLabelText('Units to jettison'), {
      target: { value: '2' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Confirm jettison' }));

    expect(mockJettison).toHaveBeenCalledWith({
      stackIndex: 0,
      qty: 2,
      hidden: false,
    });
  });
```

**Step 2: Run, expect FAIL** (no Jettison button).

**Step 3: Implement.** In `CargoManifestPanel.jsx`:

```jsx
import { useMemo, useState } from 'react';
import { useShipActions } from '@hooks/useShipActions';

// A form, so Enter in the quantity field confirms. Each row's controls are
// named after its good, so a screen reader's button list can tell rows apart.
function JettisonControl({ stackIndex, maxQty, hidden, goodName }) {
  const { jettisonCargo } = useShipActions();
  const [open, setOpen] = useState(false);
  const [qty, setQty] = useState(maxQty);
  const [error, setError] = useState(null);

  if (!open) {
    return (
      <button
        type="button"
        className="jettison-btn"
        aria-label={`Jettison ${goodName}`}
        onClick={() => {
          setQty(maxQty);
          setError(null);
          setOpen(true);
        }}
      >
        Jettison
      </button>
    );
  }

  const confirm = (e) => {
    e.preventDefault();
    const result = jettisonCargo({ stackIndex, qty, hidden });
    if (result.success) {
      setOpen(false);
    } else {
      setError(result.reason);
    }
  };

  return (
    <form
      className="jettison-confirm"
      aria-label={`Jettison ${goodName}`}
      onSubmit={confirm}
    >
      <label>
        Units to jettison
        <input
          type="number"
          min={1}
          max={maxQty}
          value={qty}
          onChange={(e) => setQty(Number(e.target.value))}
        />
      </label>
      <button type="submit">Confirm jettison</button>
      <button type="button" onClick={() => setOpen(false)}>
        Cancel
      </button>
      {error && <div role="alert">{error}</div>}
    </form>
  );
}
```

The visible text stays "Jettison", and the accessible name adds the good. Testing Library matches on the accessible name, so tests query `'Jettison Grain'`.

`renderCargoItem(cargoEntry, index, hidden = false)`: after `.cargo-manifest-details`, render
`{!cargoEntry.missionId && <JettisonControl stackIndex={index} maxQty={cargoEntry.qty} hidden={hidden} goodName={formatCargoDisplayName(cargoEntry.good)} />}`.
`formatCargoDisplayName` is already imported in this file.
Make the key `${hidden ? 'h' : 'c'}-${index}`.

Read `const hiddenCargo = useGameEvent(EVENT_NAMES.HIDDEN_CARGO_CHANGED) ?? [];`. After the Cargo section, add:

```jsx
{hiddenCargo.length > 0 && (
  <div className="cargo-manifest-section">
    <h3>Hidden compartment</h3>
    <div className="cargo-manifest-list">
      {hiddenCargo.map((entry, index) => renderCargoItem(entry, index, true))}
    </div>
  </div>
)}
```

**Step 4: Run, expect PASS.** Then add, one at a time:
- no Jettison button on a stack with `missionId`
- a refusal (`mockJettison.mockReturnValueOnce({ success: false, reason: 'Nope' })`) shows `role="alert"` text "Nope"
- a hidden stack's confirm calls with `hidden: true`
- pressing Enter confirms: open the control, then `fireEvent.submit(screen.getByRole('form', { name: 'Jettison Grain' }))`, and expect `mockJettison` to have been called. A `<form>` has the `form` role only when it has an accessible name, which the `aria-label` gives it.
- two stacks give two distinctly named buttons (`'Jettison Grain'`, `'Jettison Ore'`)

**Step 5:** `npm run lint` (jsx-a11y), then commit:

```bash
git add src/features/cargo/CargoManifestPanel.jsx tests/unit/cargo-manifest-panel.test.jsx css/
git commit -m "feat(cargo): jettison button with inline confirm in the manifest" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 3: Arrival flag

**Files:**
- Modify: `src/game/state/managers/initialization.js` (`initializePlayerState`, add `pendingArrival: false`)
- Modify: `src/game/state/managers/navigation.js` (`executeJump`)
- Modify: `src/game/state/game-coordinator.js` (NavigationManager wiring, ~line 183)
- Modify: `src/game/state/capabilities.js` (`NavigationCapabilities`)
- Modify: `src/game/state/state-validators.js` (`addStateDefaults`)
- Test: `tests/unit/arrival-flag.test.js`

**Step 1: Failing test**

```js
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { addStateDefaults } from '@game/state/state-validators.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { createRealGame } from '../test-utils.js';

describe('pendingArrival', () => {
  let game;

  beforeEach(() => {
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(() => null),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
    });
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createRealGame({ navigation: true, seed: 'arrival' });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('is false on a new game', () => {
    expect(game.getPlayer().pendingArrival).toBe(false);
  });
});
```

**Step 2: FAIL** (`undefined`). **Step 3:** add `pendingArrival: false` to `initializePlayerState`. **Step 4:** PASS.

**Step 5: Next RED, set by a jump:**

```js
  it('is set by a completed jump', async () => {
    const dest = game.navigationSystem.getConnectedSystems(0)[0];
    await game.executeJump(dest);
    expect(game.getPlayer().pendingArrival).toBe(true);
  });
```

Implement:
- In the coordinator's NavigationManager `getOwnState`, add `pendingArrival: this.state.player.pendingArrival`.
- Add the capability `setPendingArrival: (value) => { this.state.player.pendingArrival = value; },`.
- In `executeJump`, inside the `try` right after `this.updateLocation(targetSystemId);`, add `this.capabilities.setPendingArrival(true);`.
- Add `@property {function(boolean): void} setPendingArrival` to `NavigationCapabilities` and mention `pendingArrival` in its `getOwnState` comment.

Don't set the flag in `updateLocation`. `devTeleport` and `markVictory` aren't jumps.

**Step 6: Next RED, cleared by the first dock, and a redock is not an arrival:**

```js
  it('is cleared by the first dock and a redock is not an arrival', async () => {
    const dest = game.navigationSystem.getConnectedSystems(0)[0];
    await game.executeJump(dest);

    expect(game.dock().arrival).not.toBeNull();
    expect(game.getPlayer().pendingArrival).toBe(false);
    game.undock();
    expect(game.dock().arrival).toBeNull();
  });
```

Implement in `NavigationManager.dock()`. Add this right after the `currentSystem` existence check:

```js
    const arrival = this.capabilities.getOwnState().pendingArrival
      ? this.processArrival()
      : null;
```

Change the return to `return { success: true, arrival };`, and add:

```js
  // Fees and gifts happen once per jump, not once per click of Dock
  processArrival() {
    this.capabilities.setPendingArrival(false);
    return { fee: 0, baseFee: 0, discount: 0, npcName: null, paid: 0, addedToDebt: 0, gift: null };
  }
```

Update the `dock()` JSDoc `@returns`. Task 4 replaces this stub body.

**Step 7: Next RED, an old save defaults to false:**

```js
  it('defaults to false when an old save lacks it', () => {
    const state = structuredClone(game.state);
    delete state.player.pendingArrival;
    expect(addStateDefaults(state, STAR_DATA).player.pendingArrival).toBe(false);
  });
```

Implement in `addStateDefaults`, next to the `lastBorrowDay` default:

```js
  // Pre-docking-fee saves: never charge a fee for a jump made before it existed
  if (typeof state.player.pendingArrival !== 'boolean') {
    state.player.pendingArrival = false;
  }
```

**Step 8:** `npm test` (full suite). Some tests may compare `game.dock()` to `{ success: true }` or snapshot the new-game player. Fix the assertions only; don't change behaviour. Then `npm run typecheck`, then commit:

```bash
git add -A src tests
git commit -m "feat(navigation): track arrival so per-arrival perks run once per jump" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 4: Docking fee, debt fallback and notification

**Files:**
- Modify: `src/game/constants.js` (add `DOCKING_CONFIG` next to `NPC_BENEFITS_CONFIG`)
- Modify: `src/game/state/managers/navigation.js` (export `calculateDockingFee`, fill in `processArrival`)
- Modify: `src/game/state/managers/debt.js` (add `chargeStationFee`)
- Modify: `src/game/state/game-coordinator.js` (navigation capabilities)
- Modify: `src/game/state/capabilities.js` (`NavigationCapabilities`)
- Create: `src/features/station/arrivalUtils.js`
- Modify: `src/App.jsx` (`handleDock`)
- Test: `tests/unit/docking-fee.test.js`, `tests/unit/arrival-utils.test.js`, `tests/property/docking-fee.property.test.js`

**Step 1: Constants**

```js
// Charged once per arrival, by the system's danger zone. Safe stations are
// busiest and charge most; frontier docks take what they can get.
export const DOCKING_CONFIG = {
  FEES: { safe: 25, contested: 15, dangerous: 5 },
};
```

**Step 2: Failing test, fee by zone**

```js
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DOCKING_CONFIG, NPC_BENEFITS_CONFIG } from '@game/constants.js';
import { createRealGame } from '../test-utils.js';

const SOL = 0;
const ALPHA_CENTAURI = 1;
const KOWALSKI = 'kowalski_alpha_centauri';

describe('docking fee', () => {
  let game;

  const arriveAndDock = (systemId) => {
    game.updateLocation(systemId);
    game.state.player.pendingArrival = true;
    return game.dock().arrival;
  };

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createRealGame({ seed: 'docking-fee' });
    game.state.player.credits = 1000;
  });

  afterEach(() => vi.restoreAllMocks());

  it('charges the zone fee from credits', () => {
    const fee = DOCKING_CONFIG.FEES[game.getDangerZone(SOL)];

    const arrival = arriveAndDock(SOL);

    expect(arrival).toMatchObject({ fee, baseFee: fee, discount: 0, paid: fee, addedToDebt: 0 });
    expect(game.getPlayer().credits).toBe(1000 - fee);
  });
});
```

**Step 3: FAIL** (fee 0). **Step 4: Implement.**

In `navigation.js` (import `DOCKING_CONFIG`):

```js
/**
 * @param {string} zone - 'safe', 'contested' or 'dangerous'
 * @param {number} discount - 0..1
 * @returns {number} Whole credits, rounded up
 */
export function calculateDockingFee(zone, discount) {
  return Math.ceil(DOCKING_CONFIG.FEES[zone] * (1 - discount));
}
```

```js
  processArrival() {
    this.capabilities.setPendingArrival(false);
    const { currentSystem } = this.capabilities.getOwnState();
    const { discount, npcName } =
      this.capabilities.getBestServiceDiscount('docking');
    const zone = this.capabilities.getDangerZone(currentSystem);
    const fee = calculateDockingFee(zone, discount);
    const { paid, addedToDebt } = this.capabilities.chargeStationFee(fee);
    // baseFee lets the notice tell a real saving from one rounding swallowed
    const baseFee = DOCKING_CONFIG.FEES[zone];
    return { fee, baseFee, discount, npcName, paid, addedToDebt, gift: null };
  }
```

In `debt.js`:

```js
  /**
   * Charge a station fee. Credits cover what they can and the rest is added
   * to the debt, so docking never fails. This is a charge, not a loan: no
   * heat, no checkpoint change, and it doesn't count as borrowing.
   *
   * @param {number} fee - Whole credits
   * @returns {{paid: number, addedToDebt: number}}
   */
  chargeStationFee(fee) {
    const credits = this.capabilities.getCredits();
    const paid = Math.min(credits, fee);
    const addedToDebt = fee - paid;
    this.capabilities.updateCredits(credits - paid);
    if (addedToDebt > 0) {
      this.capabilities.updateDebt(this.getDebt() + addedToDebt);
      this.emitFinanceChanged();
    }
    this.capabilities.markDirty();
    return { paid, addedToDebt };
  }
```

NavigationManager capabilities in the coordinator:

```js
      getDangerZone: (systemId) => this.dangerManager.getDangerZone(systemId),
      getBestServiceDiscount: (serviceType) =>
        this.getBestServiceDiscount(serviceType),
      chargeStationFee: (fee) => this.debtManager.chargeStationFee(fee),
```

These are lambdas, so it doesn't matter that `debtManager` is built later. Add all three to the `NavigationCapabilities` typedef.

**Step 5: PASS.** Then add these RED → GREEN, one at a time:

```js
  it('discounts only at the docking NPC’s own station', () => {
    game.npcManager.getNPCState(KOWALSKI).rep = 30; // Friendly
    const discount = NPC_BENEFITS_CONFIG.TIER_DISCOUNTS.friendly;
    const base = DOCKING_CONFIG.FEES[game.getDangerZone(ALPHA_CENTAURI)];

    const there = arriveAndDock(ALPHA_CENTAURI);
    expect(there.fee).toBe(Math.ceil(base * (1 - discount)));
    expect(there.npcName).toMatch(/Kowalski/);

    expect(arriveAndDock(SOL).discount).toBe(0);
  });

  it('adds a shortfall to debt without heat, checkpoint or borrowing', () => {
    const fee = DOCKING_CONFIG.FEES[game.getDangerZone(SOL)];
    game.state.player.credits = 3;
    const debt = game.getPlayer().debt;
    const before = structuredClone(game.state.player.finance);

    const arrival = arriveAndDock(SOL);

    expect(arrival).toMatchObject({ paid: 3, addedToDebt: fee - 3 });
    expect(game.getPlayer().credits).toBe(0);
    expect(game.getPlayer().debt).toBe(debt + fee - 3);
    const { heat, nextCheckpoint, totalBorrowed } = game.state.player.finance;
    expect({ heat, nextCheckpoint, totalBorrowed }).toEqual({
      heat: before.heat,
      nextCheckpoint: before.nextCheckpoint,
      totalBorrowed: before.totalBorrowed,
    });
  });

  it('reopens a cleared debt', () => {
    game.state.player.debt = 0;
    game.state.player.credits = 0;

    const arrival = arriveAndDock(SOL);

    expect(game.getPlayer().debt).toBe(arrival.fee);
  });
```

**Step 6: Property test** `tests/property/docking-fee.property.test.js`:

```js
import { describe, expect, it, vi } from 'vitest';
import * as fc from 'fast-check';

import { DOCKING_CONFIG, NPC_BENEFITS_CONFIG } from '@game/constants.js';
import { calculateDockingFee } from '@game/state/managers/navigation.js';
import { createRealGame } from '../test-utils.js';

/**
 * Feature: npc-services, Property: docking fee bounds and accounting
 * The fee is never negative or above the zone base, and credits paid plus
 * debt added always equal the fee.
 */
describe('Property: docking fee', () => {
  const zones = Object.keys(DOCKING_CONFIG.FEES);
  const discounts = Object.values(NPC_BENEFITS_CONFIG.TIER_DISCOUNTS);

  it('stays within 0..base', () => {
    fc.assert(
      fc.property(fc.constantFrom(...zones), fc.constantFrom(...discounts), (zone, d) => {
        const fee = calculateDockingFee(zone, d);
        expect(fee).toBeGreaterThanOrEqual(0);
        expect(fee).toBeLessThanOrEqual(DOCKING_CONFIG.FEES[zone]);
        expect(Number.isInteger(fee)).toBe(true);
      }),
      { numRuns: 100 }
    );
  });

  it('is fully accounted for', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const game = createRealGame({ seed: 'fee-property' });
    fc.assert(
      fc.property(fc.nat(100), fc.nat(50), fc.nat(1000), (credits, fee, debt) => {
        game.state.player.credits = credits;
        game.state.player.debt = debt;

        const { paid, addedToDebt } = game.debtManager.chargeStationFee(fee);

        expect(paid + addedToDebt).toBe(fee);
        expect(game.getPlayer().credits).toBe(credits - paid);
        expect(game.getPlayer().debt).toBe(debt + addedToDebt);
      }),
      { numRuns: 100 }
    );
    vi.restoreAllMocks();
  });
});
```

Run it and expect PASS.

**Step 7: Notification text, failing test** `tests/unit/arrival-utils.test.js`:

```js
import { describe, expect, it } from 'vitest';

import { describeArrival } from '@features/station/arrivalUtils.js';

const base = { fee: 0, baseFee: 0, discount: 0, npcName: null, paid: 0, addedToDebt: 0, gift: null };

describe('describeArrival', () => {
  it('says nothing when not an arrival', () => {
    expect(describeArrival(null)).toEqual({ fee: null, gift: null });
  });

  it('names the fee and who discounted it', () => {
    expect(
      describeArrival({
        ...base,
        fee: 14,
        baseFee: 15,
        paid: 14,
        discount: 0.1,
        npcName: 'Dr. Sarah Kim',
      }).fee
    ).toBe('Docking fee ₡14 (10% off via Dr. Sarah Kim).');
  });

  it('claims no discount that rounding swallowed', () => {
    // Warm at a contested station: ceil(15 * 0.95) is still 15
    expect(
      describeArrival({
        ...base,
        fee: 15,
        baseFee: 15,
        paid: 15,
        discount: 0.05,
        npcName: 'Dr. Sarah Kim',
      }).fee
    ).toBe('Docking fee ₡15.');
  });

  it('reports a shortfall added to debt', () => {
    expect(
      describeArrival({ ...base, fee: 15, baseFee: 15, paid: 6, addedToDebt: 9 }).fee
    ).toBe('Docking fee ₡15. ₡9 added to your debt.');
  });
});
```

Implement `src/features/station/arrivalUtils.js`:

```js
/**
 * The notices for an arrival at a station. The gift gets its own notice, so
 * the money message stays short and Father Okonkwo's line has time to be
 * read.
 *
 * @param {Object|null} arrival - dock().arrival
 * @returns {{fee: string|null, gift: string|null}}
 */
export function describeArrival(arrival) {
  const notices = { fee: null, gift: null };
  if (!arrival) return notices;
  const parts = [];
  if (arrival.fee > 0) {
    // A discount that rounding swallowed saved nothing, so don't claim it
    const via =
      arrival.npcName && arrival.fee < arrival.baseFee
        ? ` (${Math.round(arrival.discount * 100)}% off via ${arrival.npcName})`
        : '';
    parts.push(`Docking fee ₡${arrival.fee}${via}.`);
  }
  if (arrival.addedToDebt > 0) {
    parts.push(`₡${arrival.addedToDebt} added to your debt.`);
  }
  if (parts.length > 0) notices.fee = parts.join(' ');
  return notices;
}
```

If lint flags `100` as a magic number, add `PERCENT_MULTIPLIER` to `constants.js`. Grep first, because one may already exist: `grep -n "PERCENT" src/game/constants.js`.

**Step 8: Wire into `App.jsx` `handleDock`:**

```js
      const { arrival } = game.dock();
      const notices = describeArrival(arrival);
      if (showInfo && notices.fee) showInfo(notices.fee);
```

Import `describeArrival` from the station feature's `arrivalUtils.js`, following the import style App.jsx already uses (it imports features with relative `./features/...` paths).

**Step 9:** `npm test`, `npm run typecheck`, `npm run lint`, then commit:

```bash
git add -A src tests
git commit -m "feat(docking): zone-based docking fee, discounted by docking NPCs, shortfall to debt" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 5: Cole's interest discount

**Files:**
- Modify: `src/game/state/managers/debt.js`
- Modify: `src/game/state/game-coordinator.js` (DebtManager wiring ~line 513)
- Modify: `src/game/state/capabilities.js` (`DebtCapabilities`)
- Modify: `src/features/finance/FinancePanel.jsx` (~line 108)
- Test: `tests/unit/cole-interest-discount.test.js`

**Step 1: Failing test**

```js
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { COLE_DEBT_CONFIG, NPC_BENEFITS_CONFIG } from '@game/constants.js';
import { createRealGame } from '../test-utils.js';

describe("Cole's interest discount", () => {
  let game;

  const accrue = () => {
    game.state.player.debt = 1000;
    game.state.player.finance.lastInterestDay = 0;
    game.state.player.daysElapsed = COLE_DEBT_CONFIG.INTEREST_PERIOD_DAYS;
    const rate = game.debtManager.getInterestRate();
    game.debtManager.applyInterest();
    return { interest: game.getPlayer().debt - 1000, rate };
  };

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createRealGame({ seed: 'cole-interest' });
  });

  afterEach(() => vi.restoreAllMocks());

  it('charges full interest without goodwill', () => {
    game.npcManager.getNPCState('cole_sol').rep = 0;
    const { interest, rate } = accrue();
    expect(interest).toBe(Math.ceil(1000 * rate));
  });

  it('reduces interest by Cole’s tier discount', () => {
    game.npcManager.getNPCState('cole_sol').rep = 30; // Friendly
    const { interest, rate } = accrue();
    expect(interest).toBe(
      Math.ceil(1000 * rate * (1 - NPC_BENEFITS_CONFIG.TIER_DISCOUNTS.friendly))
    );
  });
});
```

**Step 2:** the first test passes already. That's fine: it's the regression guard. The second must FAIL.

**Step 3: Implement.** Coordinator DebtManager capability:

```js
      getServiceDiscount: (npcId, serviceType) =>
        this.npcManager.getServiceDiscount(npcId, serviceType),
```

Add it to `DebtCapabilities`. In `debt.js`:

```js
  // Interest builds wherever the player is, so Cole's goodwill isn't tied
  // to docking at Sol
  getInterestDiscount() {
    return this.capabilities.getServiceDiscount(
      COLE_DEBT_CONFIG.COLE_NPC_ID,
      'debt'
    ).discount;
  }
```

In `applyInterest`:
`const interest = Math.ceil(debt * this.getInterestRate() * (1 - this.getInterestDiscount()));`

**Step 4:** PASS. **Step 5: RED, `getDebtInfo` exposes it:**

```js
  it('reports the discount in getDebtInfo', () => {
    game.npcManager.getNPCState('cole_sol').rep = 30;
    expect(game.getDebtInfo().interestDiscount).toBe(
      NPC_BENEFITS_CONFIG.TIER_DISCOUNTS.friendly
    );
  });
```

Add `interestDiscount: this.getInterestDiscount(),` to `getDebtInfo()`.

**Step 6: Finance panel.** In the Interest `info-row` value, after the period text:

```jsx
{debtInfo.interestDiscount > 0 &&
  ` (−${Math.round(debtInfo.interestDiscount * 100)}%, Cole's goodwill)`}
```

The panel does no arithmetic beyond display rounding. If a FinancePanel test mocks `getDebtInfo` with a fixed object (`grep -rln FinancePanel tests`), add `interestDiscount: 0` to that mock and add one test asserting the goodwill text appears when it's `0.1`.

**Step 7:** `npm test`, `npm run typecheck`, then commit:

```bash
git add -A src tests
git commit -m "feat(debt): Cole's goodwill discounts interest" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 6: Zara's sell bonus on imported goods

**Files:**
- Modify: `src/game/state/managers/trading.js`
- Modify: `src/game/game-trading.js` (`recordCargoPurchase` stack matching)
- Modify: `tests/unit/game-trading.test.js` (the consolidation test at ~line 87)
- Modify: `src/game/state/game-coordinator.js` (TradingManager wiring ~line 131, plus facade beside `sellGood` ~line 1442)
- Modify: `src/game/state/capabilities.js` (`TradingCapabilities`)
- Modify: `src/hooks/useTradeActions.js`
- Modify: `src/features/trade/TradePanel.jsx` (~line 277)
- Modify: `tests/unit/domain-action-hooks.test.jsx`, `tests/unit/trade-panel-a11y.test.jsx` (mock gains `getSalePrice`), plus any other test that mocks `useTradeActions` (`grep -rln "useTradeActions" tests`)
- Test: `tests/unit/zara-sell-bonus.test.js`

**Step 1: Failing test**

```js
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { NPC_BENEFITS_CONFIG } from '@game/constants.js';
import { createRealGame } from '../test-utils.js';

const SOL = 0;
const LUYTENS_STAR = 34;
const bonus = NPC_BENEFITS_CONFIG.TIER_DISCOUNTS.friendly;

describe("Zara's import bonus", () => {
  let game;
  let price;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createRealGame({ seed: 'zara' });
    game.state.player.debt = 0; // no withholding
    game.npcManager.getNPCState('osman_luyten').rep = 30; // Friendly
    game.updateLocation(LUYTENS_STAR);
    price = game.getCurrentSystemPrices().grain;
    game.updateCargo([
      { good: 'grain', qty: 5, buyPrice: 1, buySystem: SOL },
      { good: 'grain', qty: 5, buyPrice: 2, buySystem: LUYTENS_STAR },
      { good: 'grain', qty: 5, buyPrice: 3, buySystem: SOL, missionId: 'm1' },
      { good: 'grain', qty: 5, buyPrice: 4 },
    ]);
  });

  afterEach(() => vi.restoreAllMocks());

  it('pays more for goods bought elsewhere', () => {
    expect(game.getSalePrice(0)).toBe(Math.floor(price * (1 + bonus)));
  });
});
```

**Step 2: FAIL. Step 3: Implement** in `trading.js`:

```js
  /**
   * The per-unit price sellGood pays for a stack here. A trade NPC's
   * goodwill raises it for goods bought at another system. Goods bought
   * here never qualify, so buy-and-resell can't loop.
   *
   * @param {number} stackIndex - Index in the ship's regular cargo
   * @returns {number} Credits per unit, rounded down
   */
  getSalePrice(stackIndex) {
    const stack = this.capabilities.getShipCargo()[stackIndex];
    const marketPrice = this.getCurrentSystemPrices()[stack.good];
    const imported =
      stack.buySystem !== undefined &&
      stack.buySystem !== this.capabilities.getCurrentSystem() &&
      !stack.missionId;
    if (!imported || !Number.isFinite(marketPrice)) return marketPrice;
    const { discount } = this.capabilities.getBestServiceDiscount('trade');
    return Math.floor(marketPrice * (1 + discount));
  }
```

Hidden cargo can't be sold through `sellGood` (it indexes regular cargo only), so the "not hidden" rule needs no code.

Coordinator TradingManager capability:
`getBestServiceDiscount: (serviceType) => this.getBestServiceDiscount(serviceType),`
(add to `TradingCapabilities`). Facade:

```js
  getSalePrice(stackIndex) {
    return this.tradingManager.getSalePrice(stackIndex);
  }
```

**Step 4:** PASS. **Step 5: RED → GREEN, one at a time:**

```js
  it.each([
    [1, 'bought here'],
    [2, 'mission cargo'],
    [3, 'no buySystem'],
  ])('gives no bonus to stack %i (%s)', (index) => {
    expect(game.getSalePrice(index)).toBe(price);
  });

  it('gives no bonus away from Luyten’s Star', () => {
    game.updateLocation(SOL);
    expect(game.getSalePrice(3)).toBe(game.getCurrentSystemPrices().grain);
    game.updateCargo([{ good: 'grain', qty: 1, buyPrice: 1, buySystem: LUYTENS_STAR }]);
    expect(game.getSalePrice(0)).toBe(game.getCurrentSystemPrices().grain);
  });

  it('sellGood pays exactly getSalePrice', () => {
    const quoted = game.getSalePrice(0);
    const before = game.getPlayer().credits;

    const result = game.sellGood(0, 2);

    expect(result.totalRevenue).toBe(2 * quoted);
    expect(game.getPlayer().credits).toBe(before + 2 * quoted);
  });
```

The last one fails until `sellGood` uses it. In `sellGood`, replace `const salePrice = this.getCurrentSystemPrices()[stack.good];` with `const salePrice = this.getSalePrice(stackIndex);`. Leave `validateSell` alone: it checks the raw market price exists. Cole's withholding still applies to `totalRevenue`.

**Step 5b: Close the merge loop. RED first:**

```js
  it('a purchase here never joins an imported stack, so it earns no bonus', () => {
    game.updateCargo([
      { good: 'grain', qty: 5, buyPrice: price, buySystem: SOL },
    ]);

    game.buyGood('grain', 3);

    const stacks = game.getShip().cargo;
    expect(stacks).toHaveLength(2);
    expect(stacks[1]).toMatchObject({ qty: 3, buySystem: LUYTENS_STAR });
    expect(game.getSalePrice(1)).toBe(price);
  });
```

Without this, `TradingSystem.recordCargoPurchase` merges on good and price only and keeps the old stack's `buySystem`. Goods bought here could then join a stack imported at the same price, and sell straight back with the bonus, as often as the player likes. The test fails because the cargo has one stack of 8.

Implement in `recordCargoPurchase` (`src/game/game-trading.js`): add `&& stack.buySystem === systemId` to the `findIndex` match, and update the comments above it (the JSDoc's "Stack consolidation" paragraph and the inline comment) to say stacks merge only when good, price **and** system match. In `tests/unit/game-trading.test.js`, change "consolidates into existing stack with matching good and price" to buy at system 3 (the existing stack's system), so it still checks that a merge keeps the original metadata. Then add "creates a separate stack when the buy system differs", which buys at 7 and expects two stacks. Run `npm test` in full: a test elsewhere may rely on the old cross-system merge. Fix the assertion only if the new behaviour is the right one.

**Step 5c: The same loop through the hidden hold. RED first:**

```js
  it('a stack bought here stays separate after a trip through the hidden hold', () => {
    game.state.ship.upgrades = ['smuggler_panels'];
    game.updateCargo([
      { good: 'grain', qty: 5, buyPrice: price, buySystem: SOL },
      { good: 'grain', qty: 3, buyPrice: price, buySystem: LUYTENS_STAR },
    ]);

    game.moveToHiddenCargo(1, 3);
    game.moveToRegularCargo(0, 3);

    expect(game.getShip().cargo).toHaveLength(2);
    expect(game.getSalePrice(1)).toBe(price);
  });
```

`ShipManager._transfer` merges through `addToCargoArray`, which matches on good, `buyPrice` and `missionId` only. Moving a stack bought here into the hidden hold and back would merge it into the imported stack. Implement it by adding `&& stack.buySystem === sourceStack.buySystem` to the `findIndex` in `addToCargoArray` (`src/game/state/managers/ship.js`), and update its comment. Existing tests whose stacks have no `buySystem` still merge, because `undefined === undefined`. Add a case to `tests/unit/add-to-cargo-array-public.test.js`: two stacks that differ only in `buySystem` stay separate. If `game.state.ship.upgrades` isn't how this repo gives the ship a hidden hold, copy the setup that `tests/unit/ship-manager.test.js` uses for the same thing.

**Step 6: Panel.** In `useTradeActions.js` add `getSalePrice: (stackIndex) => game.getSalePrice(stackIndex),`, and update `domain-action-hooks.test.jsx`: the `useTradeActions` `EXPECTED_METHODS`, `ALL_EXPECTED` in the "useGameAction backward compatibility" block (exhaustive, so it fails without the new key), and `getSalePrice: vi.fn()` in the mock game. In `TradePanel.jsx`:
- Cargo row: `const currentPrice = getSalePrice(index);` (was `currentSystemPrices[stack.good]`). Profit text then reflects the bonus.
- Above `#cargo-stacks`, using `getBestServiceDiscount` from `useNPCActions` (`src/hooks/useNPCActions.js`):

```jsx
{tradeBonus.discount > 0 && (
  <div className="trade-bonus-note">
    {tradeBonus.npcName} pays +{Math.round(tradeBonus.discount * 100)}% for imports
  </div>
)}
```

with `const tradeBonus = getBestServiceDiscount('trade');`. Leave the hidden-cargo rows (~line 404) on the raw market price. Hidden goods must be moved to the hold before they can be sold.

Add `getSalePrice: (i) => <same as the mock's price for that stack>` to `trade-panel-a11y.test.jsx`'s `useTradeActions` mock. Mock `useNPCActions` there too if the panel didn't already use it.

**Step 7:** `npm test`, `npm run lint`, `npm run typecheck`, then commit:

```bash
git add -A src tests
git commit -m "feat(trade): Zara pays more for imported goods at Luyten's Star" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 7: Father Okonkwo's medicine gift

**Files:**
- Modify: `src/game/constants.js` (add `OKONKWO_GIFT_CONFIG`, and `ARRIVAL_GIFT_DURATION` in `NOTIFICATION_CONFIG`)
- Modify: `src/App.jsx` (`handleDock` shows the gift notice)
- Modify: `src/game/state/managers/npc.js`
- Modify: `src/game/state/managers/navigation.js` (`processArrival`)
- Modify: `src/game/state/game-coordinator.js` (NPCManager and NavigationManager wiring)
- Modify: `src/game/state/capabilities.js` (`NPCCapabilities`, `NavigationCapabilities`)
- Modify: `src/features/station/arrivalUtils.js`
- Test: `tests/unit/okonkwo-gift.test.js`, extend `tests/unit/arrival-utils.test.js`

**Step 1: Constants**

```js
// Free medicine on arrival at Ross 154. Below Friendly there is no entry,
// and so no gift. Each tier lists its larger gifts and their chances; any
// other roll gives 1 unit.
export const OKONKWO_GIFT_CONFIG = {
  EXTRA_ODDS: {
    friendly: [],
    trusted: [{ qty: 2, chance: 0.25 }],
    family: [
      { qty: 3, chance: 0.25 },
      { qty: 2, chance: 0.25 },
    ],
  },
  LINES: {
    GAVE: [
      'They call it hoarding. I call it mercy. Carry it to someone who needs it, and keep it out of the inspectors’ sight.',
      'Take this. The sick do not ask which zone they were born in.',
      'A little medicine for the road. Go with God, and go carefully.',
    ],
    GAVE_EXTRA: [
      'More than usual today. The Lord provides, and so, it seems, do the donors.',
      'Take what we can spare. Someone out there needs it more than our shelves do.',
    ],
    NO_ROOM: [
      'I had medicine for you, but your hold is full. Next time, make a little room for mercy.',
      'No space? Then the supplies stay here, where they will do good all the same.',
    ],
  },
};
```

**Step 2: Failing test**

```js
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { OKONKWO_GIFT_CONFIG } from '@game/constants.js';
import { createRealGame } from '../test-utils.js';

const ROSS_154 = 11;
const OKONKWO = 'okonkwo_ross154';
const { LINES } = OKONKWO_GIFT_CONFIG;
const medicine = (game) =>
  game.getShip().cargo.filter((s) => s.good === 'medicine' && s.buyPrice === 0);

describe("Father Okonkwo's gift", () => {
  let game;

  const arrive = (day = 10) => {
    game.state.player.daysElapsed = day;
    game.updateLocation(ROSS_154);
    game.state.player.pendingArrival = true;
    return game.dock().arrival.gift;
  };

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createRealGame({ seed: 'okonkwo' });
    game.state.player.credits = 1000;
    game.updateCargo([]);
  });

  afterEach(() => vi.restoreAllMocks());

  it('gives one unit of free imported medicine at Friendly', () => {
    game.npcManager.getNPCState(OKONKWO).rep = 30;

    const gift = arrive();

    expect(gift.qty).toBe(1);
    expect(LINES.GAVE).toContain(gift.line);
    expect(medicine(game)).toEqual([
      expect.objectContaining({ qty: 1, buySystem: ROSS_154 }),
    ]);
  });
});
```

**Step 3: FAIL** (`gift` is null). **Step 4: Implement.**

`npc.js`: import `OKONKWO_GIFT_CONFIG` from constants. Add `FATHER_OKONKWO` to the existing `ALL_NPCS` import from `@game/data/npc-data.js`, and `buildEncounterSeed` and `pickRandomFrom` to the existing `SeededRandom` import.

```js
  /**
   * Father Okonkwo's arrival gift of medicine. It's charity, so reputation
   * doesn't change. Seeded by day and system, so reloading can't reroll it.
   *
   * @param {number} systemId - Arrival system
   * @param {Object} narrativeFlags - Flags that reveal hidden NPCs
   * @returns {{qty: number, line: string}|null} null when he gives nothing
   *   and has nothing to say
   */
  giveOkonkwoGift(systemId, narrativeFlags) {
    const present = getNPCsAtSystem(systemId, narrativeFlags).some(
      (npc) => npc.id === FATHER_OKONKWO.id
    );
    if (!present) return null;

    const tier = this.getRepTier(this.getNPCRep(FATHER_OKONKWO.id));
    const extraOdds = OKONKWO_GIFT_CONFIG.EXTRA_ODDS[tier.name.toLowerCase()];
    if (!extraOdds) return null;

    const day = this.capabilities.getDaysElapsed();
    const rng = new SeededRandom(
      buildEncounterSeed(day, systemId, 'okonkwo_gift')
    );
    const roll = rng.next();
    let threshold = 0;
    const extra = extraOdds.find(({ chance }) => roll < (threshold += chance));
    const qty = Math.min(
      extra ? extra.qty : 1,
      this.capabilities.getCargoRemaining()
    );

    const { GAVE, GAVE_EXTRA, NO_ROOM } = OKONKWO_GIFT_CONFIG.LINES;
    const lines = qty === 0 ? NO_ROOM : qty > 1 ? GAVE_EXTRA : GAVE;
    const line = pickRandomFrom(lines, () => rng.next());

    if (qty > 0) {
      const cargo = this.capabilities.getShipCargo().map((s) => ({ ...s }));
      const system = this.capabilities.starData.find((s) => s.id === systemId);
      this.capabilities.addToCargoArray(
        cargo,
        {
          good: 'medicine',
          buyPrice: 0,
          buySystem: systemId,
          buySystemName: system.name,
          buyDate: day,
        },
        qty
      );
      this.capabilities.updateCargo(cargo);
      this.capabilities.markDirty();
    }
    return { qty, line };
  }
```

If lint objects to the nested ternary or to `threshold +=` inside `find`, rewrite it as a plain `for` loop. Don't disable the rule.

Coordinator NPCManager wiring: add `starData: this.starData`. NavigationManager wiring:

```js
      giveArrivalGift: (systemId) =>
        this.npcManager.giveOkonkwoGift(systemId, this.getNarrativeFlags()),
```

Add both to their typedefs. In `processArrival`, replace `gift: null` with `gift: this.capabilities.giveArrivalGift(currentSystem)`. The fee is charged first, then the gift.

**Step 5:** PASS. **Step 6: RED → GREEN, one at a time:**

```js
  it('gives nothing below Friendly', () => {
    game.npcManager.getNPCState(OKONKWO).rep = 29;
    expect(arrive()).toBeNull();
    expect(medicine(game)).toEqual([]);
  });

  it('gives nothing elsewhere', () => {
    game.npcManager.getNPCState(OKONKWO).rep = 90;
    game.updateLocation(0);
    game.state.player.pendingArrival = true;
    expect(game.dock().arrival.gift).toBeNull();
  });

  it.each([
    [30, [1]],
    [60, [1, 2]],
    [90, [1, 2, 3]],
  ])('at rep %i gives exactly the tier quantities', (rep, allowed) => {
    game.npcManager.getNPCState(OKONKWO).rep = rep;
    const seen = new Set();
    for (let day = 1; day <= 200; day++) {
      game.updateCargo([]);
      seen.add(arrive(day).qty);
    }
    expect([...seen].sort()).toEqual(allowed);
  });

  it('cannot be rerolled by reloading the same day', () => {
    game.npcManager.getNPCState(OKONKWO).rep = 90;
    const first = arrive(42);
    game.updateCargo([]);
    expect(arrive(42)).toEqual(first);
  });

  it('gives what fits, and nothing with a no-room line when full', () => {
    game.npcManager.getNPCState(OKONKWO).rep = 90;
    const capacity = game.getCargoRemaining();
    game.updateCargo([{ good: 'grain', qty: capacity, buyPrice: 1 }]);

    const gift = arrive();

    expect(gift.qty).toBe(0);
    expect(LINES.NO_ROOM).toContain(gift.line);
    expect(medicine(game)).toEqual([]);

    game.updateCargo([{ good: 'grain', qty: capacity - 1, buyPrice: 1 }]);
    for (let day = 1; day <= 50; day++) {
      expect(arrive(day).qty).toBeLessThanOrEqual(1);
      game.updateCargo([{ good: 'grain', qty: capacity - 1, buyPrice: 1 }]);
    }
  });

  it('does not change his reputation', () => {
    game.npcManager.getNPCState(OKONKWO).rep = 60;
    arrive();
    expect(game.getNPCState(OKONKWO).rep).toBe(60);
  });
```

Loops of 200 days are enough: missing a 25% outcome 200 times in a row has probability ~1e-25.

**Step 7: Notification.** Add to `arrival-utils.test.js`:

```js
  it('quotes Father Okonkwo with the gift', () => {
    expect(describeArrival({ ...base, gift: { qty: 2, line: 'Go well.' } }).gift).toBe(
      'Father Okonkwo gives you 2 units of medicine: "Go well."'
    );
  });

  it('quotes him when there was no room', () => {
    expect(describeArrival({ ...base, gift: { qty: 0, line: 'No space.' } }).gift).toBe(
      'Father Okonkwo: "No space."'
    );
  });
```

In `describeArrival`, before the `return`:

```js
  if (arrival.gift) {
    const { qty, line } = arrival.gift;
    notices.gift =
      qty > 0
        ? `Father Okonkwo gives you ${pluralizeUnit(qty)} of medicine: "${line}"`
        : `Father Okonkwo: "${line}"`;
  }
```

Import `pluralizeUnit` from `@game/utils/string-utils.js`. It returns `'1 unit'` or `'2 units'`, which matches the expected strings above.

The default info notice lasts 3 s, too short for one of his lines. Add `ARRIVAL_GIFT_DURATION: 8000, // milliseconds: long enough to read one of Father Okonkwo's lines` to `NOTIFICATION_CONFIG` in `constants.js`. In `App.jsx` `handleDock`, after the fee notice:

```js
      if (showInfo && notices.gift) {
        showInfo(notices.gift, NOTIFICATION_CONFIG.ARRIVAL_GIFT_DURATION);
      }
```

Add `NOTIFICATION_CONFIG` to App.jsx's existing constants import. The notification queue shows the two notices one after the other.

**Step 8:** `npm test`, `npm run typecheck`, `npm run lint`, then commit:

```bash
git add -A src tests
git commit -m "feat(npc): Father Okonkwo gives seeded medicine on arrival at Ross 154" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 8: Make the tierBenefits strings true

**Files:** Modify `src/game/data/npc-data.js` only. No test, because the strings are not shown to the player.

Change only the strings that misdescribe these services:

| NPC | Tier | New `benefit` |
|---|---|---|
| Wei Chen | friendly | `'10% off docking fees at Barnard\'s Star (5% Warm, up to 20% Family)'` |
| Marcus Cole | friendly | `'10% off debt interest (5% Warm, up to 20% Family)'` |
| Dr. Sarah Kim | friendly | `'10% off docking fees at Tau Ceti (5% Warm, up to 20% Family)'` |
| Zara Osman | trusted | `'Pays 15% more for imported goods at Luyten\'s Star (5% Warm, up to 20% Family)'` |
| Station Master Kowalski | family | `'20% off docking fees at Alpha Centauri (5% from Warm)'` |
| Father Okonkwo | friendly | `'Free medicine on each arrival at Ross 154 (more at Trusted and Family)'` |

Other tier perks that also look unimplemented, such as "Priority docking", are out of scope. List them in the final report instead of editing them.

Run `npm test`, then commit:

```bash
git add src/game/data/npc-data.js
git commit -m "docs(npc): tier benefit text matches the implemented services" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 9: Final verification

1. `npm run all`: it must finish clean (lint, format, typecheck, tests, knip, dup). Fix anything it reports. Knip flags unused exports: `calculateDockingFee` is used by the property test and `processArrival`, so it's fine.
2. Manual check with `npm run dev` (or the `run` skill):
   - Jump somewhere and dock: a fee notice appears. Undock and redock: no notice.
   - At ₡0, the notice says the fee was added to your debt.
   - Dock at Ross 154 after a jump with Father Okonkwo at rep 30 or more (set it in the Dev Admin panel, because he starts at 10, which is Warm): the fee notice appears, then a separate medicine notice with his line that stays long enough to read. Below 30, there's no gift.
   - Dock at Tau Ceti after a jump with Dr. Kim at Warm (rep 10–29): the notice reads "Docking fee ₡15." with no "% off".
   - At Luyten's Star, hold a stack imported at the same price as Luyten's Star's, then buy more of that good: it shows as a separate stack with no import bonus.
   - In the manifest, a screen reader (or the accessibility tree) names each row's button "Jettison <good>".
   - Open the cargo manifest: jettison 1 unit with the keyboard only (Tab, Enter, type a number, Enter).
3. Report the results. If any manual check couldn't be run, say so.

## Known edges, deliberately left alone

- A fee that reopens a cleared debt keeps the old `lastInterestDay` and `nextCheckpoint`, so interest or a checkpoint may land on the next tick. Borrowing after payoff already behaves this way. The design says a fee doesn't move the checkpoint.
  Changed since: each day that passes without debt restarts both periods (`nextCheckpoint` from 2026-12-14, `lastInterestDay` from 2026-12-24). Debt reopened on the day the old one was cleared can still meet the old dates, on purpose: otherwise paying off and borrowing again would restart both periods with no day passing.
- Old saves give every cargo stack a `buySystem` (the current system) during migration in `normalizeCargoStack`. Those stacks qualify for Zara's bonus everywhere except the system the save was made in. This is harmless, and the design's "no `buySystem`" rule still covers stacks that really lack one.
