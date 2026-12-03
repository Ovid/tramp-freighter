# Job Cargo and Pirate Losses Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Pirate tribute spares job cargo, Dump Cargo does not, and a delivery
job completes only with its full quantity aboard.

**Architecture:** One per-stack rounding helper in `cargo-space.js` is shared
by the loss in `outcome.js`, the pirates' cargo-or-cash check, and the Dump
Cargo warning, so the three can never disagree. The completion check in
`mission.js` changes from "a stack exists" to "the stacks add up". Old saves
are grandfathered in `addStateDefaults`.

**Tech Stack:** Plain JS + JSDoc (checked by `tsc`), React 18, Vitest,
Testing Library.

**Design:** `docs/plans/2026-12-03-job-cargo-pirate-loss-design.md`.
**ADR:** `paad/adrs/0010-pirates-spare-job-cargo-player-choices-do-not.md`.

---

## Ground rules for the engineer

- Read `CLAUDE.md` first. TDD is required: one failing test, watch it fail,
  minimal code, watch it pass, commit. Never batch failing tests.
- `npm test -- <file>` runs one file. The `--` matters.
- Commit messages are plain `-m` strings. No heredocs, no `$(...)`, no
  backticks: a hook blocks them. End every message with
  `-m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"`.
- Magic numbers belong in `src/game/constants.js`. Literal `100` is allowed.
- Job cargo is any stack with a `missionId`. Trade cargo is every other
  stack.
- Comments explain why, not what. Use the writing-comments skill before
  adding any.
- Run `make all` (not `npm run all`) in the last task. It also runs
  `lint-css` and the build.

---

### Task 1: One rounding rule for percentage losses

The loss in `outcome.js` computes `Math.floor(qty * (percent / 100))`. Float
division gives wrong answers for some inputs (`100 * 0.29` is
`28.999999999999996`). Move the rule into a shared helper with integer math
first, so later tasks reuse it.

**Files:**
- Modify: `src/game/utils/cargo-space.js` (add `percentLossUnits` after `hasTradeCargo`, ~line 41)
- Modify: `src/game/state/managers/outcome.js:135-145`
- Test: `tests/unit/cargo-space-job-cargo.test.js` (create)

**Step 1: Write the failing test**

```js
import { describe, it, expect } from 'vitest';
import { percentLossUnits } from '@game/utils/cargo-space.js';

describe('percentLossUnits', () => {
  it('rounds the share of a stack down', () => {
    expect(percentLossUnits(7, 20)).toBe(1);
    expect(percentLossUnits(4, 20)).toBe(0);
    expect(percentLossUnits(15, 50)).toBe(7);
  });

  it('does not lose a unit to float error', () => {
    expect(percentLossUnits(100, 29)).toBe(29);
  });
});
```

**Step 2: Run it and watch it fail**

Run: `npm test -- tests/unit/cargo-space-job-cargo.test.js`
Expected: FAIL. `percentLossUnits` is not exported.

**Step 3: Minimal implementation**

In `src/game/utils/cargo-space.js`:

```js
/**
 * Units a percentage loss takes from one stack. Rounds down, so a share
 * smaller than one unit takes nothing. Integer math, so 29% of 100 is 29.
 *
 * @param {number} qty
 * @param {number} percent
 * @returns {number}
 */
export function percentLossUnits(qty, percent) {
  return Math.floor((qty * percent) / 100);
}
```

In `src/game/state/managers/outcome.js`, import it
(`import { percentLossUnits } from '@game/utils/cargo-space.js';`) and
replace the `cargoPercent` branch:

```js
    } else if (costs.cargoPercent) {
      const percent = costs.cargoPercent;
      caps.updateCargo(
        state.ship.cargo
          .map((item) => ({
            ...item,
            qty: item.qty - percentLossUnits(item.qty, percent),
          }))
          .filter((item) => item.qty > 0)
      );
    }
```

(`Math.max(0, …)` is gone: the loss can't be larger than `qty` for any
`percent` up to 100.)

**Step 4: Run tests**

Run: `npm test -- tests/unit/cargo-space-job-cargo.test.js tests/unit/apply-encounter-outcome.test.js`
Expected: PASS.

**Step 5: Commit**

```bash
git add src/game/utils/cargo-space.js src/game/state/managers/outcome.js tests/unit/cargo-space-job-cargo.test.js
git commit -m "refactor(cargo): share one integer rounding rule for percentage losses" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: Percentage losses spare job stacks unless the cost opts in

**Files:**
- Modify: `src/game/state/game-state.d.ts:528-543` (`OutcomeCosts`)
- Modify: `src/game/state/managers/outcome.js` (the branch from Task 1)
- Modify: `src/game/state/managers/combat.js:340-347` (`resolveDumpCargo`)
- Modify: `tests/unit/negotiation-outcomes.test.js:4-17` (`HANDLED_COST_FIELDS`)
- Test: `tests/unit/apply-encounter-outcome.test.js`, `tests/unit/combat-manager-coverage.test.js`

**Step 1: Write the failing test**

Add a `describe` to `tests/unit/apply-encounter-outcome.test.js`, using the
file's existing `gsm` (a `createTestGame()`):

```js
  describe('job cargo and percentage loss', () => {
    const jobStack = { good: 'prohibited_tech', qty: 7, buyPrice: 0, missionId: 'job_1' };

    it('spares job stacks and takes its share of trade stacks', () => {
      gsm.updateCargo([{ good: 'food', qty: 10, buyPrice: 50 }, { ...jobStack }]);

      gsm.applyEncounterOutcome({ costs: { cargoPercent: 20 } });

      const cargo = gsm.state.ship.cargo;
      expect(cargo.find((c) => c.good === 'food').qty).toBe(8);
      expect(cargo.find((c) => c.missionId === 'job_1').qty).toBe(7);
    });
  });
```

**Step 2: Run it and watch it fail**

Run: `npm test -- tests/unit/apply-encounter-outcome.test.js`
Expected: FAIL. The job stack is 6, not 7.

**Step 3: Minimal implementation**

In `OutcomeCosts` in `game-state.d.ts`, below `cargoPercent`:

```ts
  /** Lets cargoPercent take job cargo too; only choices the player makes set it */
  includeJobCargo?: boolean;
```

In `outcome.js`:

```js
    } else if (costs.cargoPercent) {
      const percent = costs.cargoPercent;
      caps.updateCargo(
        state.ship.cargo
          .map((item) =>
            item.missionId && !costs.includeJobCargo
              ? item
              : { ...item, qty: item.qty - percentLossUnits(item.qty, percent) }
          )
          .filter((item) => item.qty > 0)
      );
    }
```

**Step 4: Run the test and watch it pass**

Run: `npm test -- tests/unit/apply-encounter-outcome.test.js`
Expected: PASS.

**Step 5: Dump Cargo opts in (test first)**

In `tests/unit/combat-manager-coverage.test.js`, inside
`describe('resolveDumpCargo')`:

```js
    it('jettisons job cargo too', () => {
      expect(manager.resolveDumpCargo().costs.includeJobCargo).toBe(true);
    });
```

Run: `npm test -- tests/unit/combat-manager-coverage.test.js`. It fails.
Then add `includeJobCargo: true,` to the `costs` in `resolveDumpCargo`
(`combat.js`). Run it again: PASS.

Add one more case to the `apply-encounter-outcome` describe from Step 1, and
watch it pass:

```js
    it('takes its share of job stacks when the cost opts in', () => {
      gsm.updateCargo([{ ...jobStack }]);

      gsm.applyEncounterOutcome({ costs: { cargoPercent: 50, includeJobCargo: true } });

      expect(gsm.state.ship.cargo[0].qty).toBe(4);
    });
```

Add `'includeJobCargo'` to `HANDLED_COST_FIELDS` in
`tests/unit/negotiation-outcomes.test.js`, so the list keeps naming every
field `applyCosts` handles.

**Step 6: Run the full suite**

Run: `npm test`
Expected: PASS. If a test expected tribute to cut a `missionId` stack, it was
testing the bug. Change it to expect the stack untouched.

**Step 7: Commit**

```bash
git add src/game/state/game-state.d.ts src/game/state/managers/outcome.js src/game/state/managers/combat.js tests/unit/apply-encounter-outcome.test.js tests/unit/combat-manager-coverage.test.js tests/unit/negotiation-outcomes.test.js
git commit -m "fix(danger): pirate tribute spares job cargo; Dump Cargo does not" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 3: A delivery job needs its full quantity aboard

`hasMissionCargo` (`mission.js:501-506`) is used by both `completionBlocker`
and `failMissionsDueToCargoLoss`, so this one change fixes completion and
failure together.

**Files:**
- Modify: `src/game/state/managers/mission.js:499-506`
- Test: `tests/unit/mission-cargo-loss-penalties.test.js`

**Step 1: Write the failing test**

Append to `tests/unit/mission-cargo-loss-penalties.test.js`:

```js
describe('job cargo must be aboard in full', () => {
  let gsm;

  const job = () => ({
    id: 'job_1',
    type: 'delivery',
    title: 'Crates to Sol',
    missionCargo: { good: 'unmarked_crates', quantity: 7 },
    requirements: { destination: gsm.state.player.currentSystem, deadline: 10 },
    rewards: { credits: 200 },
    penalties: { failure: {} },
  });

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    gsm = createTestGame();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('blocks completion when the job is short', () => {
    gsm.state.missions.active = [job()];
    gsm.state.ship.cargo = [
      { good: 'unmarked_crates', qty: 6, buyPrice: 0, missionId: 'job_1' },
    ];

    expect(gsm.missionManager.completionBlocker(gsm.state.missions.active[0])).not.toBeNull();
  });
});
```

**Step 2: Run it and watch it fail**

Run: `npm test -- tests/unit/mission-cargo-loss-penalties.test.js`
Expected: FAIL. The blocker is `null`.

**Step 3: Minimal implementation**

Replace `hasMissionCargo` in `mission.js`:

```js
  // Smuggled mission cargo in the hidden compartment still counts, and a
  // job split between the hold and the compartment counts as one
  /** @param {Mission} mission */
  hasMissionCargo(mission) {
    const aboard = [
      ...this.capabilities.getShipCargo(),
      ...this.capabilities.getShipHiddenCargo(),
    ]
      .filter((c) => c.missionId === mission.id)
      .reduce((total, c) => total + c.qty, 0);
    return aboard >= (mission.missionCargo?.quantity ?? 0) && aboard > 0;
  }
```

Update both callers to pass the mission rather than its ID:
`this.hasMissionCargo(mission)` in `completionBlocker` (~line 146) and in
`failMissionsDueToCargoLoss` (~line 545). Grep for other callers:
`grep -rn "hasMissionCargo" src tests`. Update any test that passes an ID.

**Step 4: Run the test and watch it pass**

Run: `npm test -- tests/unit/mission-cargo-loss-penalties.test.js`
Expected: PASS.

**Step 5: Add the remaining cases one at a time, each watched to pass**

Add these to the same `describe`. Each should pass right away, since they
pin behavior the implementation already has:

```js
  it('allows a full job split between the hold and the hidden compartment', () => {
    gsm.state.missions.active = [job()];
    gsm.state.ship.cargo = [
      { good: 'unmarked_crates', qty: 4, buyPrice: 0, missionId: 'job_1' },
    ];
    gsm.state.ship.hiddenCargo = [
      { good: 'unmarked_crates', qty: 3, buyPrice: 0, missionId: 'job_1' },
    ];

    expect(gsm.missionManager.completionBlocker(gsm.state.missions.active[0])).toBeNull();
  });

  it('fails a job Dump Cargo leaves short and lists it', () => {
    gsm.state.missions.active = [job()];
    gsm.state.ship.cargo = [
      { good: 'unmarked_crates', qty: 7, buyPrice: 0, missionId: 'job_1' },
    ];

    const result = gsm.applyEncounterOutcome({
      costs: { cargoPercent: 50, includeJobCargo: true },
    });

    expect(result.failedJobs).toEqual(['Crates to Sol']);
    expect(gsm.state.missions.active).toHaveLength(0);
    expect(gsm.state.ship.cargo).toEqual([]);
  });
```

**Step 6: Run the full suite**

Run: `npm test`
Expected: PASS. A failure is almost always a fixture whose stack `qty` is
less than its `missionCargo.quantity` only by accident. Make them match.
Don't change a test whose point is a short job.

**Step 7: Commit**

```bash
git add src/game/state/managers/mission.js tests/
git commit -m "fix(missions): a delivery job needs its full cargo aboard" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 4: Pirates take cargo only when their share comes to a unit

**Files:**
- Modify: `src/game/utils/cargo-space.js:35-41` (`hasTradeCargo`)
- Modify: `src/game/state/managers/negotiation.js` (`hasTradeCargoForPirates` ~274, `resolveAcceptDemand` ~289, `resolveCounterProposal` ~131)
- Modify: `src/features/danger/NegotiationPanel.jsx:66`, `src/features/danger/PirateEncounterPanel.jsx:62` (pass the percent)
- Modify: `tests/property/cargo-space.property.test.js:58,72-75`, `tests/unit/passenger-cargo-pirate.test.js:139-153`
- Test: `tests/unit/cargo-space-job-cargo.test.js`, `tests/unit/negotiation-manager.test.js`

**Step 1: Write the failing test**

Append to `tests/unit/cargo-space-job-cargo.test.js` (import
`hasTradeCargo` too):

```js
describe('hasTradeCargo', () => {
  const job = { good: 'prohibited_tech', qty: 50, buyPrice: 0, missionId: 'job_1' };

  it('does not count job cargo', () => {
    expect(hasTradeCargo([job], 20)).toBe(false);
  });

  it('needs a trade stack big enough to lose a unit at the percent', () => {
    expect(hasTradeCargo([job, { good: 'grain', qty: 4, buyPrice: 10 }], 20)).toBe(false);
    expect(hasTradeCargo([job, { good: 'grain', qty: 5, buyPrice: 10 }], 20)).toBe(true);
    expect(hasTradeCargo([{ good: 'grain', qty: 9, buyPrice: 10 }], 10)).toBe(false);
  });
});
```

**Step 2: Run it and watch it fail**

Run: `npm test -- tests/unit/cargo-space-job-cargo.test.js`
Expected: FAIL. The job-only hold returns `true`.

**Step 3: Minimal implementation**

```js
/**
 * Whether the pirates' share of the trade goods comes to at least one
 * unit. Job cargo never pays tribute, and a share rounded down to nothing
 * pays nothing, so either case leaves the pirates demanding credits.
 *
 * @param {ReadonlyArray<{qty: number, missionId?: string}>|null|undefined} cargo
 * @param {number} percent - The share of each stack the pirates would take
 * @returns {boolean}
 */
export function hasTradeCargo(cargo, percent) {
  return (cargo ?? []).some(
    (stack) => !stack.missionId && percentLossUnits(stack.qty, percent) > 0
  );
}
```

`hasTradeCargo` now needs the `percentLossUnits` defined below it. A function
declaration is hoisted, so the order is fine.

In `negotiation.js`:

```js
  /**
   * @param {number} percent - The share of cargo this outcome would take
   * @returns {boolean} Whether that share of the trade cargo is worth taking
   */
  hasTradeCargoForPirates(percent) {
    return hasTradeCargo(this.capabilities.getShipCargo(), percent);
  }
```

In `resolveAcceptDemand`, compute the percent once and use it for both the
check and the cost:

```js
    const demandPercent =
      encounter?.demandPercent ??
      PIRATE_CREDIT_DEMAND_CONFIG.CARGO_DEMAND_PERCENT;
    if (this.hasTradeCargoForPirates(demandPercent)) {
      return {
        success: true,
        costs: { cargoPercent: demandPercent },
        ...
```

In `resolveCounterProposal`:
`if (this.hasTradeCargoForPirates(COUNTER_PROPOSAL.SUCCESS_CARGO_PERCENT)) {`.

In both panels, pass the demand percent. `NegotiationPanel.jsx` computes
`demandPercent` further down (~line 84). Move that `const` above
`hasTradeCargo` and use `hasTradeCargoFor(cargo, demandPercent)`. In
`PirateEncounterPanel.jsx`, add the same `demandPercent` const
(`encounter.demandPercent ?? PIRATE_CREDIT_DEMAND_CONFIG.CARGO_DEMAND_PERCENT`)
above line 62, use it there, and replace the three inline copies of that
expression in the JSX with `demandPercent`.

Update the old callers in tests. In
`tests/property/cargo-space.property.test.js`, `hasTradeCargo(undefined)`
passes `20`. Rewrite the empty-stack test so it doesn't just gain a `20`:
one unit at 20% rounds down to nothing, so `qty: 1` is now `false`.

```js
  it('empty stacks are not trade cargo', () => {
    expect(hasTradeCargo([{ good: 'ore', qty: 0, buyPrice: 5 }], 20)).toBe(false);
    // One unit at 20% rounds down to nothing; five is the first that pays
    expect(hasTradeCargo([{ good: 'ore', qty: 5, buyPrice: 5 }], 20)).toBe(true);
  });
```

Never make this test pass by loosening `hasTradeCargo` back to `qty > 0`.
That would make tribute free for a token unit of cargo.
`hasTradeCargoForPirates()` in `tests/unit/passenger-cargo-pirate.test.js`
passes `PIRATE_CREDIT_DEMAND_CONFIG.CARGO_DEMAND_PERCENT` (already imported
there; check).

**Step 4: Run tests**

Run: `npm test -- tests/unit/cargo-space-job-cargo.test.js tests/property/cargo-space.property.test.js tests/unit/passenger-cargo-pirate.test.js`
Expected: PASS.

**Step 5: Pin the negotiation outcomes (one at a time, each watched)**

In `tests/unit/negotiation-manager.test.js`, add:

```js
  describe('job cargo and tribute', () => {
    const jobStack = { good: 'prohibited_tech', qty: 50, buyPrice: 0, missionId: 'job_1' };

    it('demands credits from a hold with only job cargo', () => {
      gsm.state.ship.cargo = [jobStack];
      const result = gsm.negotiationManager.resolveAcceptDemand(mockEncounter);
      expect(result.costs.cargoPercent).toBeUndefined();
    });

    it('demands credits when the trade stack is too small to lose a unit', () => {
      gsm.state.ship.cargo = [jobStack, { good: 'grain', qty: 4, buyPrice: 10 }];
      const result = gsm.negotiationManager.resolveAcceptDemand(mockEncounter);
      expect(result.costs.cargoPercent).toBeUndefined();
    });

    it('takes credits on a won counter-offer when the stack is under 10 units', () => {
      gsm.state.ship.cargo = [{ good: 'grain', qty: 9, buyPrice: 10 }];
      const result = gsm.negotiationManager.resolveCounterProposal(mockEncounter, gsm.state, 0);
      expect(result.success).toBe(true);
      expect(result.costs.cargoPercent).toBeUndefined();
      expect(result.costs.credits).toBeGreaterThan(0);
    });
  });
```

**Step 6: Run the full suite**

Run: `npm test`
Expected: PASS. A fixture with a few units of trade cargo that expected
`cargoPercent` now gets credits. Give it enough units (10 or more) unless the
test is about a small hold.

**Step 7: Commit**

```bash
git add src/ tests/
git commit -m "fix(danger): pirates demand credits when their cargo share is under a unit" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 5: Panel text follows the counter-offer's own percent

A won counter-offer takes 10%, not the demand's 20%. With 5 to 9 units, the
pirates would take cargo on the demand but credits on the counter-offer. Both
panels describe the counter-offer with the demand's flag.

**Files:**
- Modify: `src/features/danger/NegotiationPanel.jsx` (`counterSuccessText` ~92)
- Modify: `src/features/danger/PirateEncounterPanel.jsx` (counter-offer success text ~299)
- Modify: both panels' "You have no trade cargo" strings, and `tests/unit/negotiation-empty-hold-text.test.jsx:69`
- Modify: `src/game/state/managers/negotiation.js` (`resolveAcceptDemand` credit description and doc comment), `src/game/constants.js` (`PIRATE_CREDIT_DEMAND_CONFIG` doc comment)
- Test: `tests/unit/negotiation-job-cargo-text.test.jsx` (create)

**Step 1: Write the failing test**

Use a real game, as `tests/unit/combat-panel-modifiers.test.jsx` does:

```jsx
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { GameProvider } from '@context/GameContext.jsx';
import { NegotiationPanel } from '@features/danger/NegotiationPanel.jsx';
import { PirateEncounterPanel } from '@features/danger/PirateEncounterPanel.jsx';

import { createRealGame } from '../test-utils.js';

const encounter = { id: 'p1', type: 'pirate', threatLevel: 'moderate', demandPercent: 20 };

function renderWithCargo(Panel, cargo) {
  const game = createRealGame();
  game.state.ship.cargo = cargo;
  return render(
    <GameProvider game={game}>
      <Panel encounter={encounter} onChoice={vi.fn()} onClose={vi.fn()} />
    </GameProvider>
  );
}

// 5-9 units: the demand takes cargo, a won counter-offer takes credits
const smallHold = [{ good: 'grain', qty: 6, buyPrice: 10 }];

describe('tribute text with a small hold', () => {
  afterEach(cleanup);

  it('NegotiationPanel describes a credit counter-offer', () => {
    const { container } = renderWithCargo(NegotiationPanel, smallHold);
    expect(container.textContent).toContain('Reduced credit demand');
  });

  it('PirateEncounterPanel describes a credit counter-offer', () => {
    const { container } = renderWithCargo(PirateEncounterPanel, smallHold);
    expect(container.textContent).toContain('Success: Reduced credit demand');
  });
});
```

If `createRealGame` needs a `seed` or a `useGameEvent` initial value is
missing for `cargoChanged`, see how `combat-panel-modifiers.test.jsx` handles
it and match it.

**Step 2: Run it and watch it fail**

Run: `npm test -- tests/unit/negotiation-job-cargo-text.test.jsx`
Expected: FAIL. Both panels show the 10%-cargo text.

**Step 3: Minimal implementation**

In both panels, next to `hasTradeCargo`:

```js
  const counterTakesCargo = hasTradeCargoFor(
    cargo,
    NEGOTIATION_CONFIG.COUNTER_PROPOSAL.SUCCESS_CARGO_PERCENT
  );
```

Use `counterTakesCargo` instead of `hasTradeCargo` for the counter-offer
success text only (`counterSuccessText` in `NegotiationPanel`; the
`consequence success` div in `PirateEncounterPanel`'s counter-offer option).

Now "You have no trade cargo" is false for a hold with 3 units of grain.
Change every copy (2 in `PirateEncounterPanel`, 1 in `NegotiationPanel`;
`grep -rn "no trade cargo" src`) so it reads "You have too little trade
cargo", e.g. `'You have too little trade cargo, so the pirates are demanding
credits.'`. Update the expected string in
`tests/unit/negotiation-empty-hold-text.test.jsx:69` the same way.

The outcome screen makes the same claim. `resolveAcceptDemand` in
`negotiation.js` returns `No cargo to plunder. Pirates demanded … in credits
instead.` The outcome panel renders it, and after a failed medicine claim it
is repeated. Change it to something true while cargo is still aboard, e.g.
`` `The pirates have no use for your cargo. They demanded ${formatCredits(creditDemand)} in credits instead.` ``.
Also fix the two doc comments that say "no trade cargo": the one on
`PIRATE_CREDIT_DEMAND_CONFIG` in `src/game/constants.js` and the one on
`resolveAcceptDemand`. Use the writing-comments skill for them. Check with
`grep -rn "no trade cargo\|No cargo to plunder" src`.

**Step 4: Run tests**

Run: `npm test -- tests/unit/negotiation-job-cargo-text.test.jsx tests/unit/negotiation-empty-hold-text.test.jsx`
Expected: PASS.

**Step 5: Add a job-only hold case and watch it pass**

```jsx
  it('a hold with only job cargo gets the credit demand text', () => {
    const { container } = renderWithCargo(PirateEncounterPanel, [
      { good: 'prohibited_tech', qty: 50, buyPrice: 0, missionId: 'job_1' },
    ]);
    expect(container.textContent).toContain('the pirates are demanding credits');
  });
```

**Step 6: Commit**

```bash
git add src/features/danger/NegotiationPanel.jsx src/features/danger/PirateEncounterPanel.jsx src/game/state/managers/negotiation.js src/game/constants.js tests/unit/negotiation-job-cargo-text.test.jsx tests/unit/negotiation-empty-hold-text.test.jsx
git commit -m "fix(danger): describe the counter-offer by its own cargo share" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 6: A failed medicine claim falls back to the credit demand

`resolveMedicineClaim` (`negotiation.js` ~198-210) returns `cargoPercent`
without checking. With 3 units of medicine, the pirates would take nothing.

**Files:**
- Modify: `src/game/state/managers/negotiation.js` (`resolveMedicineClaim` failure branch)
- Test: `tests/unit/negotiation-manager.test.js` (`describe('medicine_claim')`, ~169)

**Step 1: Write the failing test**

```js
    it('demands credits on a failed claim when the medicine is too little to take', () => {
      gsm.state.ship.cargo = [{ good: 'medicine', qty: 3, buyPrice: 30 }];

      const result = gsm.negotiationManager.resolveMedicineClaim(mockEncounter, gsm.state, 0.99);

      expect(result.success).toBe(false);
      expect(result.costs.cargoPercent).toBeUndefined();
    });
```

**Step 2: Run it and watch it fail**

Run: `npm test -- tests/unit/negotiation-manager.test.js`
Expected: FAIL. `cargoPercent` is 20.

**Step 3: Minimal implementation**

Replace the failure branch:

```js
    } else {
      const demandPercent =
        encounter.demandPercent ??
        PIRATE_CREDIT_DEMAND_CONFIG.CARGO_DEMAND_PERCENT;
      if (!this.hasTradeCargoForPirates(demandPercent)) {
        const demand = this.resolveAcceptDemand(encounter);
        return {
          ...demand,
          success: false,
          description: `Pirates acknowledged your medicine but still demanded payment. ${demand.description}`,
        };
      }
      return {
        success: false,
        costs: { cargoPercent: demandPercent },
        rewards: {},
        description:
          'Pirates acknowledged your medicine but still demanded payment.',
      };
    }
```

`resolveAcceptDemand` repeats the cargo check, finds no cargo worth taking,
and returns the credit demand, or the kidnapping or damage branch when the
player can't pay.

**Step 4: Run the full suite**

Run: `npm test`
Expected: PASS. The existing medicine tests use 5 units at 20%, which is
exactly one unit, so they still get `cargoPercent`.

**Step 5: Commit**

```bash
git add src/game/state/managers/negotiation.js tests/unit/negotiation-manager.test.js
git commit -m "fix(danger): a failed medicine claim demands credits when the cargo share is nothing" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 7: Dump Cargo warns which jobs it would fail

**Files:**
- Modify: `src/game/utils/cargo-space.js` (add `jobsFailedByPercentLoss`)
- Modify: `src/features/danger/CombatPanel.jsx` (Dump Cargo option, ~322-358)
- Test: `tests/unit/cargo-space-job-cargo.test.js`, `tests/unit/combat-panel-job-warning.test.jsx` (create)

**Step 1: Write the failing test**

```js
describe('jobsFailedByPercentLoss', () => {
  const jobs = [
    { id: 'job_1', title: 'Crates to Sol', missionCargo: { good: 'unmarked_crates', quantity: 7 } },
    { id: 'job_2', title: "Cole's package", missionCargo: { good: 'sealed_package', quantity: 1 } },
    { id: 'pax_1', title: 'Passenger', type: 'passenger' },
  ];

  it('returns the titles of jobs the loss would leave short', () => {
    const cargo = [
      { good: 'unmarked_crates', qty: 7, buyPrice: 0, missionId: 'job_1' },
      { good: 'sealed_package', qty: 1, buyPrice: 0, missionId: 'job_2' },
    ];
    expect(jobsFailedByPercentLoss(cargo, jobs, 50)).toEqual(['Crates to Sol']);
  });

  it('returns an empty list when no job would lose a unit', () => {
    expect(jobsFailedByPercentLoss([], jobs, 50)).toEqual([]);
  });
});
```

**Step 2: Run it and watch it fail**

Run: `npm test -- tests/unit/cargo-space-job-cargo.test.js`
Expected: FAIL. Not exported.

**Step 3: Minimal implementation**

```js
/**
 * Titles of the jobs a percentage loss of the hold would fail: any unit
 * lost from a job's stack leaves the job short. The hidden compartment is
 * never hit, so only the hold is passed.
 *
 * @param {ReadonlyArray<{qty: number, missionId?: string}>|null|undefined} cargo
 * @param {ReadonlyArray<{id: string, title: string}>|null|undefined} activeJobs
 * @param {number} percent
 * @returns {string[]}
 */
export function jobsFailedByPercentLoss(cargo, activeJobs, percent) {
  const hit = new Set(
    (cargo ?? [])
      .filter(
        (stack) => stack.missionId && percentLossUnits(stack.qty, percent) > 0
      )
      .map((stack) => stack.missionId)
  );
  return (activeJobs ?? [])
    .filter((job) => hit.has(job.id))
    .map((job) => job.title);
}
```

**Step 4: Run tests**

Run: `npm test -- tests/unit/cargo-space-job-cargo.test.js`
Expected: PASS.

**Step 5: Panel test (failing first)**

Create `tests/unit/combat-panel-job-warning.test.jsx`, modeled on
`tests/unit/combat-panel-modifiers.test.jsx`:

```jsx
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { GameProvider } from '@context/GameContext.jsx';
import { CombatPanel } from '@features/danger/CombatPanel.jsx';

import { createRealGame } from '../test-utils.js';

function renderPanel({ cargo, active }) {
  const game = createRealGame();
  game.state.ship.cargo = cargo;
  game.state.missions.active = active;
  render(
    <GameProvider game={game}>
      <CombatPanel
        combat={{ id: 'pirate_test', type: 'pirate', systemId: 0 }}
        onChoice={vi.fn()}
        onClose={vi.fn()}
      />
    </GameProvider>
  );
}

describe('CombatPanel Dump Cargo job warning', () => {
  afterEach(cleanup);

  it('names the jobs a dump would fail', () => {
    renderPanel({
      cargo: [{ good: 'unmarked_crates', qty: 7, buyPrice: 0, missionId: 'job_1' }],
      active: [{ id: 'job_1', title: 'Crates to Sol', type: 'delivery',
        missionCargo: { good: 'unmarked_crates', quantity: 7 } }],
    });
    expect(screen.getByText(/Crates to Sol/)).toBeInTheDocument();
  });

  it('shows no warning when no job would fail', () => {
    renderPanel({ cargo: [{ good: 'grain', qty: 10, buyPrice: 10 }], active: [] });
    expect(screen.queryByText('Jobs failed:')).not.toBeInTheDocument();
  });
});
```

Run it: the first case fails.

**Step 6: Panel implementation**

In `CombatPanel.jsx`, import `jobsFailedByPercentLoss` from
`@game/utils/cargo-space.js`, and add near the other `useGameEvent` calls:

```js
  const cargo = useGameEvent(EVENT_NAMES.CARGO_CHANGED);
  const missions = useGameEvent(EVENT_NAMES.MISSIONS_CHANGED);
  const jobsLostToDump = jobsFailedByPercentLoss(
    cargo,
    missions?.active,
    COMBAT_CONFIG.DUMP_CARGO.CARGO_LOSS_PERCENT
  );
```

In the Dump Cargo option's `option-outcomes` div, after the
`outcome guaranteed` div:

```jsx
                {jobsLostToDump.length > 0 && (
                  <div className="outcome failure">
                    <span className="outcome-label">Jobs failed:</span>
                    <span className="outcome-text">
                      {jobsLostToDump.join(', ')}
                    </span>
                  </div>
                )}
```

(`.outcome.failure` already exists in `css/panel/combat.css:435`.)

Run: `npm test -- tests/unit/combat-panel-job-warning.test.jsx`
Expected: PASS. If `useGameEvent` returns null for these events before any
emit, the `?? []` inside the helper handles it.

**Step 7: Commit**

```bash
git add src/game/utils/cargo-space.js src/features/danger/CombatPanel.jsx tests/unit/cargo-space-job-cargo.test.js tests/unit/combat-panel-job-warning.test.jsx
git commit -m "feat(danger): warn which jobs Dump Cargo would fail" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 8: Grandfather old saves with a short job

**Files:**
- Modify: `src/game/state/state-validators.js` (in `addStateDefaults`, right after `state.missions = { ...createDefaultMissionState(), ...state.missions };`, ~line 932)
- Test: `tests/unit/state-validators.test.js`

**Step 1: Write the failing test**

Add to `tests/unit/state-validators.test.js` (import `createTestGame` from
`../test-utils.js` next to `createRealGame`):

```js
  describe('short jobs in old saves', () => {
    const loadWith = ({ cargo, hiddenCargo = [], quantity = 7 }) => {
      const state = JSON.parse(JSON.stringify(createTestGame().state));
      state.ship.cargo = cargo;
      state.ship.hiddenCargo = hiddenCargo;
      state.missions.active = [
        {
          id: 'job_1',
          type: 'delivery',
          title: 'Crates',
          missionCargo: { good: 'unmarked_crates', quantity },
          requirements: { destination: 1, deadline: 10 },
          rewards: { credits: 200 },
          penalties: { failure: {} },
          deadlineDay: 20,
        },
      ];
      return addStateDefaults(state, TEST_STAR_DATA).missions.active[0];
    };
    const crates = (qty) => ({ good: 'unmarked_crates', qty, buyPrice: 0, missionId: 'job_1' });

    it('lowers a short job to what is aboard, counting the hidden compartment', () => {
      expect(loadWith({ cargo: [crates(4)], hiddenCargo: [crates(2)] }).missionCargo.quantity).toBe(6);
    });
  });
```

**Step 2: Run it and watch it fail**

Run: `npm test -- tests/unit/state-validators.test.js`
Expected: FAIL. The quantity is still 7.

**Step 3: Minimal implementation**

After the `state.missions` merge:

```js
  // A save from before job cargo had to be aboard in full can hold a job
  // that tribute or Dump Cargo already left short. Those jobs used to pay
  // in full; lower them to what is aboard so they stay deliverable instead
  // of silently never completing (ADR 0010).
  const holds = [...(state.ship.cargo ?? []), ...(state.ship.hiddenCargo ?? [])];
  for (const job of state.missions.active ?? []) {
    if (!job.missionCargo) continue;
    const aboard = holds
      .filter((stack) => stack.missionId === job.id)
      .reduce((total, stack) => total + stack.qty, 0);
    if (aboard > 0 && aboard < job.missionCargo.quantity) {
      job.missionCargo.quantity = aboard;
    }
  }
```

This must stay below the NPC storage cleanup (~line 904), which drops job
cargo stored with NPCs and can leave a job short.

**Step 4: Run it and watch it pass**

Run: `npm test -- tests/unit/state-validators.test.js`
Expected: PASS.

**Step 5: Add the cases it must leave alone, each watched to pass**

```js
    it('leaves a full job alone', () => {
      expect(loadWith({ cargo: [crates(7)] }).missionCargo.quantity).toBe(7);
    });

    it('leaves a job with nothing aboard alone', () => {
      expect(loadWith({ cargo: [] }).missionCargo.quantity).toBe(7);
    });
```

**Step 6: Run the full suite, then commit**

Run: `npm test`
Expected: PASS.

```bash
git add src/game/state/state-validators.js tests/unit/state-validators.test.js
git commit -m "fix(save): keep jobs that old saves left short deliverable" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 9: Backlog cleanup and final check

**Files:**
- Modify: `docs/backlog.md` (remove two entries)

**Step 1: Remove the resolved entries**

Delete these sections from `docs/backlog.md`, each from its `##` heading up
to the next `##`:
- `## Delivery missions pay in full after partial cargo loss` (~line 41)
- `## Pirate tribute takes client mission cargo with no consequence` (~line 340)

Leave "Job Complete dialog ignores a failed claim" alone. It is a separate
issue.

**Step 2: Full check**

Run: `make all`
Expected: lint, format, typecheck, build, test, knip and dup all pass. Fix
whatever it reports. Likely candidates:
- `tsc` on the new `includeJobCargo` field or on callers of `hasMissionCargo`
- `dup` on the repeated "sum a job's stacks" reduce in `mission.js` and
  `state-validators.js`. If it flags them, extract
  `jobCargoAboard(stacks, missionId)` into `cargo-space.js` and use it in
  both.
- `knip` if an export is unused

**Step 3: Commit**

```bash
git add docs/backlog.md
git commit -m "docs(backlog): remove the two job cargo loss entries this fixes" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

If Step 2 needed code fixes, commit them separately first, with a message
naming what was fixed.
