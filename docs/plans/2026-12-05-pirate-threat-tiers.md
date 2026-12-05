# Pirate Threat Tiers Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Make all four pirate threat tiers reachable and give each tier a real effect on combat odds, as described in `docs/plans/2026-12-05-pirate-threat-tiers-design.md`.

**Architecture:** A new pure `pirateCargoValue` in `danger-utils.js` values the hold (trade goods at buy price, job cargo at the job's pay). `determineThreatLevel` and `DangerManager.calculatePirateEncounterChance` both use it. A new `THREAT_STRENGTH` constant drives combat odds in `finishOdds`, which replaces the `strengthModifier` field. The panels show the tier, and the counter-proposal failure line is worked out from it. The tier comes from the hold's value and the hull only. When a damaged hull is what made the crew Strong, the encounter carries `threatCause: 'hull'` and the encounter screen says so.

**Tech Stack:** JS + JSDoc checked by `tsc`, React 18, Vitest, Testing Library, fast-check.

**Read first:** the design doc above, `CLAUDE.md` (TDD, constants, commit rules), `DEVELOPMENT.md` (Bridge Pattern).

**Ground rules for every task**

- TDD: one failing test, watch it fail, minimal code, watch it pass. Never write two failing tests at once. Where a task lists several tests, do one RED→GREEN cycle per test.
- Numbers live in `src/game/constants.js` (lint enforces `no-magic-numbers`).
- Commit messages are plain `-m` strings (no heredocs, no `$(`). End each with `-m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"`.
- Single test file: `npm test -- tests/unit/<file>`. Types: `npm run typecheck`. Lint: `npm run lint`.
- Each task leaves `npm test` fully green before its commit.

---

### Task 1: `pirateCargoValue`

**Files:**
- Modify: `src/game/utils/danger-utils.js`
- Create: `tests/unit/pirate-cargo-value.test.js`

**Step 1: First failing test (trade cargo only)**

```js
import { describe, it, expect } from 'vitest';
import { pirateCargoValue } from '@game/utils/danger-utils.js';

const job = (id, credits) => ({
  id,
  type: 'delivery',
  title: id,
  requirements: { destination: 1 },
  rewards: { credits },
});

describe('pirateCargoValue', () => {
  it('values trade cargo at what the player paid', () => {
    const cargo = [
      { good: 'grain', qty: 10, buyPrice: 100 },
      { good: 'tritium', qty: 2, buyPrice: 500 },
    ];
    expect(pirateCargoValue(cargo, [])).toBe(2000);
  });
});
```

Run `npm test -- tests/unit/pirate-cargo-value.test.js`. Expected: FAIL, `pirateCargoValue` is not a function.

**Step 2: Minimal implementation** in `danger-utils.js`, below the imports' typedefs. Add `/** @typedef {import('@game/state/game-state').Mission} Mission */` next to the `CargoStack` typedef.

```js
/**
 * A hold's worth as pirates judge it. Job cargo carries no buy price, so it
 * counts at the job's pay instead, once per job however the cargo is split.
 * Net worth and the manifest keep using cargoValue.
 *
 * @param {CargoStack[]} cargo
 * @param {Mission[]} activeMissions
 * @returns {number}
 */
export function pirateCargoValue(cargo, activeMissions) {
  return cargoValue(cargo);
}
```

Run the test. Expected: PASS.

**Step 3: RED→GREEN, one at a time**, adding each test to the `describe` and running it before changing code:

```js
  it('values a job stack at the job pay', () => {
    const cargo = [{ good: 'sealed_package', qty: 5, buyPrice: 0, missionId: 'm1' }];
    expect(pirateCargoValue(cargo, [job('m1', 2500)])).toBe(2500);
  });
```

Then implement:

```js
export function pirateCargoValue(cargo, activeMissions) {
  const jobIds = new Set(cargo.map((stack) => stack.missionId));
  const jobPay = activeMissions
    .filter((mission) => jobIds.has(mission.id))
    .reduce((sum, mission) => sum + (mission.rewards.credits ?? 0), 0);
  // Job stacks have buyPrice 0, so cargoValue already counts them as nothing
  return cargoValue(cargo) + jobPay;
}
```

`rewards.credits ?? 0` matches `completeMission`, which pays nothing when `credits` is missing (Cole favours carry `0`).

The next two tests should pass with no further change; still run each one alone and confirm it passes:

```js
  it('counts a job split across two stacks once', () => {
    const cargo = [
      { good: 'sealed_package', qty: 3, buyPrice: 0, missionId: 'm1' },
      { good: 'sealed_package', qty: 2, buyPrice: 0, missionId: 'm1' },
    ];
    expect(pirateCargoValue(cargo, [job('m1', 2500)])).toBe(2500);
  });

  it('counts a stack whose job is no longer active as nothing', () => {
    const cargo = [{ good: 'sealed_package', qty: 5, buyPrice: 0, missionId: 'gone' }];
    expect(pirateCargoValue(cargo, [job('m1', 2500)])).toBe(0);
  });
```

**Step 4:** `npm test -- tests/unit/pirate-cargo-value.test.js` (all pass), `npm run typecheck`, `npm run lint`.

**Step 5: Commit**

```bash
git add src/game/utils/danger-utils.js tests/unit/pirate-cargo-value.test.js
git commit -m "feat(danger): value the hold as pirates see it, job cargo at its pay" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: Encounter chance counts job cargo

**Files:**
- Modify: `src/game/state/game-state.d.ts:516-524` (`EncounterOddsState`)
- Modify: `src/game/state/managers/danger.js:134-202`
- Modify: `tests/unit/danger-manager-coverage.test.js:163-180`
- Test: `tests/unit/danger-manager-coverage.test.js`

**Step 1: Failing test.** Add to `danger-manager-coverage.test.js` (it already builds `gsm` with `createRealGame`; reuse that setup):

```js
  it('counts job cargo at its pay toward the 1.2x cargo multiplier', () => {
    const state = gsm.state;
    state.ship.cargo = [
      { good: 'tritium', qty: 26, buyPrice: 500, buySystem: 0, buyDate: 0 },
      { good: 'sealed_package', qty: 1, buyPrice: 0, missionId: 'job1' },
    ];
    state.ship.engine = 100;
    state.ship.quirks = [];
    state.ship.upgrades = [];
    state.player.factions.outlaws = 0;
    state.player.factions.authorities = 0;
    state.missions.active = [
      {
        id: 'job1',
        type: 'delivery',
        title: 'Job',
        requirements: { destination: 1 },
        rewards: { credits: 2500 },
      },
    ];
    const systemId = 7; // Sirius, contested
    const base = DANGER_CONFIG.ZONES.contested.pirateChance;

    expect(gsm.dangerManager.calculatePirateEncounterChance(systemId, state)).toBeCloseTo(
      base * DANGER_CONFIG.CARGO_VALUE_MODIFIERS.LOW_VALUE_MULTIPLIER
    );
  });
```

₡13,000 of tritium alone is under ₡15,000; with the ₡2,500 job it is ₡15,500. Import `DANGER_CONFIG` if the file doesn't already. Run it. Expected: FAIL (gets the bare base rate).

**Step 2: Implement.**

In `game-state.d.ts`, add the field to `EncounterOddsState`:

```ts
export interface EncounterOddsState {
  player: { factions: Record<string, number> };
  ship: {
    cargo: CargoStack[];
    engine: number;
    quirks?: string[];
    upgrades?: string[];
  };
  /** Job cargo counts at its pay, so the odds need the active jobs */
  missions: { active: Mission[] };
}
```

In `danger.js`:
- import `pirateCargoValue` alongside `standingChange` from `@game/utils/danger-utils.js`;
- replace `const holdValue = this.calculateCargoValue(gameState.ship.cargo);` with
  `const holdValue = pirateCargoValue(gameState.ship.cargo, gameState.missions.active);`;
- delete the `calculateCargoValue` method (its only caller was this line), and drop the `cargoValue` import if nothing else in the file uses it.

In `danger-manager-coverage.test.js`, delete the `describe('calculateCargoValue', ...)` block; `pirate-cargo-value.test.js` covers the valuation now.

**Step 3:** Run the new test (PASS). Run `npm run typecheck`. It will flag `DangerWarningDialog.jsx` (builds a partial state); leave it for Task 3, but no other caller should fail. If another does, give it `missions` the same way Task 3 does.

Run `npm test -- tests/property/encounter-probability-modifiers.property.test.js`; it uses `game.state`, which has `missions`, so it should pass unchanged. If a generator builds its own state, add `missions: { active: [] }`.

**Step 4:** Go straight on to Task 3 before committing; typecheck is red until the dialog passes `missions`.

---

### Task 3: Pre-jump warning passes the active jobs

**Files:**
- Modify: `src/features/danger/DangerWarningDialog.jsx:56-77`
- Test: `tests/unit/danger-warning-dialog.test.jsx`

**Step 1: Failing test.** Add under `describe('Risk Assessment Display')`:

```js
    it('shows the same pirate chance the jump rolls when a job is aboard', () => {
      const state = game.state;
      state.ship.cargo = [
        { good: 'tritium', qty: 26, buyPrice: 500, buySystem: 0, buyDate: 0 },
        { good: 'sealed_package', qty: 1, buyPrice: 0, missionId: 'job1' },
      ];
      state.missions.active = [
        {
          id: 'job1',
          type: 'delivery',
          title: 'Job',
          requirements: { destination: 1 },
          rewards: { credits: 2500 },
        },
      ];
      const expected = Math.round(game.calculatePirateEncounterChance(73) * 100);

      renderDangerWarningDialog();

      expect(screen.getByText(`${expected}%`)).toBeInTheDocument();
    });
```

If `${expected}%` happens to equal the inspection percentage, `getByText` throws on two matches; pick a different tritium quantity (still under ₡15,000 alone) so they differ. Run it. Expected: FAIL (the dialog shows the chance without the job).

**Step 2: Implement.** In `DangerWarningDialog.jsx`:

```js
  const missions = useGameEvent(EVENT_NAMES.MISSIONS_CHANGED);
```

next to the other subscriptions, and add to `gameStateForDanger`:

```js
    missions: { active: missions?.active ?? [] },
```

**Step 3:** Run the test (PASS), then `npm run typecheck` (clean), `npm test` (all green), `npm run lint`.

**Step 4: Commit** (Tasks 2 and 3 together)

```bash
git add src/game/state/game-state.d.ts src/game/state/managers/danger.js src/features/danger/DangerWarningDialog.jsx tests/unit/danger-manager-coverage.test.js tests/unit/danger-warning-dialog.test.jsx
git commit -m "feat(danger): job cargo counts toward pirate encounter chance" -m "The pre-jump warning passes the active jobs, so it shows the chance the jump rolls." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 4: New threat tiers

**Files:**
- Modify: `src/game/constants.js:1377-1384` (`THREAT_LEVEL_CONFIG`)
- Modify: `src/game/utils/danger-utils.js:78-97` (`determineThreatLevel`)
- Modify tests: `tests/unit/threat-inspection-calculators.test.js`, `tests/unit/domain-helpers.test.js`, `tests/unit/credit-scale.test.js`, `tests/unit/portrait-assets.test.js`

The old tests pin ₡50k/₡100k and the hull-60% rule, so this task rewrites them alongside the change. Work the RED→GREEN cycles in `threat-inspection-calculators.test.js`; fix the other three files once the new rule is in.

**Step 1: Point the fixture at the new state shape.** In `threat-inspection-calculators.test.js`, make `makeGameState` build `missions` and default to a moderate hold, since an empty hold is now Weak:

```js
function makeGameState(overrides = {}) {
  return {
    ship: {
      cargo: overrides.cargo ?? [{ qty: 1, buyPrice: 5000 }],
      hull: overrides.hull ?? 100,
      hiddenCargo: overrides.hiddenCargo ?? null,
    },
    player: {
      factions: {
        outlaws: overrides.outlawRep ?? 0,
        authorities: overrides.authorityRep ?? 0,
      },
    },
    missions: { active: overrides.activeMissions ?? [] },
  };
}
```

Check that `determineInspectionSeverity` tests that relied on the default empty cargo still pass explicit cargo (`cargo: []` where they mean empty); adjust any that don't.

Delete the test `returns "moderate" when hull is below HULL_WARNING ...`.

**Step 2: RED→GREEN, one test at a time.** First:

```js
  it('returns "weak" when the hold is worth less than CARGO_VALUE_WEAK', () => {
    const state = makeGameState({
      cargo: [{ qty: 1, buyPrice: THREAT_LEVEL_CONFIG.CARGO_VALUE_WEAK - 1 }],
    });
    expect(determineThreatLevel(state)).toBe('weak');
  });
```

FAIL (`CARGO_VALUE_WEAK` is undefined, so the stack is worth `NaN`). Implement the constants:

```js
export const THREAT_LEVEL_CONFIG = {
  // The same numbers, not copies: a hold that draws more pirates draws a
  // Strong crew, and one that draws the most a Dangerous one
  CARGO_VALUE_DANGEROUS: DANGER_CONFIG.CARGO_VALUE_MODIFIERS.HIGH_VALUE_THRESHOLD,
  CARGO_VALUE_STRONG: DANGER_CONFIG.CARGO_VALUE_MODIFIERS.LOW_VALUE_THRESHOLD,
  CARGO_VALUE_WEAK: 4000,
  HULL_CRITICAL: 30,
};
```

`DANGER_CONFIG` is declared above it (`constants.js:1339`). Fix the doc comment above `THREAT_LEVEL_CONFIG` if it lists the old fields.

and the function:

```js
/**
 * Determine pirate threat level from what the hold is worth and the hull.
 * Outlaw reputation changes how often pirates come, not how strong they are.
 *
 * @param {{ship: {cargo: CargoStack[], hull: number}, missions: {active: Mission[]}}} gameState
 * @returns {string} 'dangerous' | 'strong' | 'moderate' | 'weak'
 */
export function determineThreatLevel(gameState) {
  const holdValue = pirateCargoValue(
    gameState.ship.cargo,
    gameState.missions.active
  );

  // >= as calculatePirateEncounterChance does, so the tier and the
  // encounter multiplier change at the same value
  if (holdValue >= THREAT_LEVEL_CONFIG.CARGO_VALUE_DANGEROUS) return 'dangerous';
  if (holdValue >= THREAT_LEVEL_CONFIG.CARGO_VALUE_STRONG) return 'strong';
  if (gameState.ship.hull < THREAT_LEVEL_CONFIG.HULL_CRITICAL) return 'strong';
  if (holdValue < THREAT_LEVEL_CONFIG.CARGO_VALUE_WEAK) return 'weak';
  return 'moderate';
}
```

(Task 4b moves the hull line into `hullDrawsCrew`.)

`pirateCargoValue` is declared in the same file; if the `cargoValue` import is now only used by `pirateCargoValue`, keep it.

Run the file. The existing cargo and hull tests should still pass because they use `THREAT_LEVEL_CONFIG` names. Delete the two outlaw tests (`returns "strong" when outlawRep exceeds OUTLAW_REP_STRONG`, `returns "weak" when outlawRep is below negative OUTLAW_REP_WEAK`) and `prioritizes hull over rep ...`; the cheap-hold hull test below replaces the last.

Then, one at a time, each new test (each should pass at once with the rule above; run each alone and confirm):

```js
  it('counts a job at its pay toward the tier', () => {
    const state = makeGameState({
      cargo: [
        { good: 'tritium', qty: 40, buyPrice: 400 },
        { good: 'sealed_package', qty: 1, buyPrice: 0, missionId: 'job1' },
      ],
      activeMissions: [
        { id: 'job1', type: 'delivery', title: 'Job', requirements: { destination: 1 }, rewards: { credits: 5000 } },
      ],
    });
    expect(determineThreatLevel(state)).toBe('dangerous');
  });

  it('a full 50-unit tritium hold at 392 is strong', () => {
    const state = makeGameState({ cargo: [{ good: 'tritium', qty: 50, buyPrice: 392 }] });
    expect(determineThreatLevel(state)).toBe('strong');
  });

  it('a full 50-unit tritium hold at 500 is dangerous', () => {
    const state = makeGameState({ cargo: [{ good: 'tritium', qty: 50, buyPrice: 500 }] });
    expect(determineThreatLevel(state)).toBe('dangerous');
  });

  it('a hold worth exactly CARGO_VALUE_WEAK is moderate', () => {
    const state = makeGameState({
      cargo: [{ qty: 1, buyPrice: THREAT_LEVEL_CONFIG.CARGO_VALUE_WEAK }],
    });
    expect(determineThreatLevel(state)).toBe('moderate');
  });

  it('a near-wrecked hull with a cheap hold is strong, not weak', () => {
    const state = makeGameState({
      cargo: [],
      hull: THREAT_LEVEL_CONFIG.HULL_CRITICAL - 1,
    });
    expect(determineThreatLevel(state)).toBe('strong');
  });

  it('a hold worth exactly CARGO_VALUE_STRONG is strong', () => {
    const state = makeGameState({
      cargo: [{ qty: 1, buyPrice: THREAT_LEVEL_CONFIG.CARGO_VALUE_STRONG }],
    });
    expect(determineThreatLevel(state)).toBe('strong');
  });

  it('a hold worth exactly CARGO_VALUE_DANGEROUS is dangerous', () => {
    const state = makeGameState({
      cargo: [{ qty: 1, buyPrice: THREAT_LEVEL_CONFIG.CARGO_VALUE_DANGEROUS }],
    });
    expect(determineThreatLevel(state)).toBe('dangerous');
  });

  it.each([100, -100])('outlaw rep of %i leaves a moderate hold moderate', (outlawRep) => {
    expect(determineThreatLevel(makeGameState({ outlawRep }))).toBe('moderate');
  });
```

The two exact-threshold tests fail if the constants are copies with `>`, or if `>=` was missed. Run each alone and confirm it passes.

The existing `returns "moderate" as default` test now passes because the fixture's default hold is ₡5,000.

**Step 3: Fix the other fixtures.**

- `tests/unit/domain-helpers.test.js:122-183`: this `describe('determineThreatLevel')` duplicates `threat-inspection-calculators.test.js`. Delete the block and the now-unused `determineThreatLevel` / `THREAT_LEVEL_CONFIG` imports.
- `tests/unit/credit-scale.test.js`: add `missions: { active: [] }` to `tritiumHold`, and replace the cases (base tritium is ₡500):

  ```js
  it.each([
    [7, 'weak'],
    [8, 'moderate'],
    [29, 'moderate'],
    [30, 'strong'],
    [39, 'strong'],
    [40, 'dangerous'],
  ])('a hold of %i tritium at base price is %s', (qty, tier) => {
  ```

- `tests/unit/portrait-assets.test.js`: `makeGameState` adds `missions: { active: [] }`, and the plain moderate state needs a moderate hold. Change the default `cargoValue = 0` to `cargoValue = THREAT_LEVEL_CONFIG.CARGO_VALUE_WEAK`. The weak entry used outlaw rep, which no longer sets the tier: make it `makeGameState({ cargoValue: 0 })` and drop the `outlawRep` parameter.

**Step 4:** `grep -rn "HULL_WARNING\|OUTLAW_REP_" src tests` must print nothing. `npm test`, `npm run typecheck`, `npm run lint`.

**Step 5: Commit**

```bash
git add src/game/constants.js src/game/utils/danger-utils.js tests/unit/threat-inspection-calculators.test.js tests/unit/domain-helpers.test.js tests/unit/credit-scale.test.js tests/unit/portrait-assets.test.js
git commit -m "fix(danger): pirate threat tiers follow cargo value the starting ship can reach" -m "Strong from 15,000 and Dangerous from 20,000, the encounter-chance thresholds themselves; Weak below 4,000; job cargo at its pay. Drops the hull-60% rule, which only ever returned the default, and the outlaw-rep rules, which contradicted the pre-jump warning." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 4b: Pirates smell blood, and say so

**Files:**
- Modify: `src/game/utils/danger-utils.js` (`hullDrawsCrew`, `determineThreatLevel`)
- Modify: `src/game/state/managers/encounter-trigger.js:256-265` (pirate case of `generateEncounter`)
- Modify: `src/game/state/game-state.d.ts` (`PirateEncounter`)
- Modify: `src/features/danger/PirateEncounterPanel.jsx:151-163`
- Test: `tests/unit/threat-inspection-calculators.test.js`, `tests/unit/encounter-trigger-manager.test.js`, `tests/unit/pirate-panel-outcome-text.test.jsx` (or the closest existing PirateEncounterPanel render test)

**Step 1: Failing test** in `threat-inspection-calculators.test.js`:

```js
describe('hullDrawsCrew', () => {
  it('is true for a near-wrecked hull with a cheap hold', () => {
    const state = makeGameState({ cargo: [], hull: THREAT_LEVEL_CONFIG.HULL_CRITICAL - 1 });
    expect(hullDrawsCrew(state)).toBe(true);
  });
});
```

Add `hullDrawsCrew` to the file's `danger-utils.js` import. FAIL (not exported). Implement in `danger-utils.js`:

```js
/**
 * Pirates go after a damaged ship: below HULL_CRITICAL the crew is Strong
 * unless the hold already makes it Strong or Dangerous. The encounter screen
 * names this cause, so the tier and the explanation come from one rule.
 *
 * @param {{ship: {cargo: CargoStack[], hull: number}, missions: {active: Mission[]}}} gameState
 * @returns {boolean}
 */
export function hullDrawsCrew(gameState) {
  return (
    gameState.ship.hull < THREAT_LEVEL_CONFIG.HULL_CRITICAL &&
    pirateCargoValue(gameState.ship.cargo, gameState.missions.active) <
      THREAT_LEVEL_CONFIG.CARGO_VALUE_STRONG
  );
}
```

and in `determineThreatLevel` replace the hull line with `if (hullDrawsCrew(gameState)) return 'strong';`. PASS.

Then, one at a time (each should pass at once; run each alone):

```js
  it('is false at full hull', () => {
    expect(hullDrawsCrew(makeGameState({ cargo: [] }))).toBe(false);
  });

  it('is false when the hold already makes the crew strong', () => {
    const state = makeGameState({
      cargo: [{ qty: 1, buyPrice: THREAT_LEVEL_CONFIG.CARGO_VALUE_STRONG }],
      hull: THREAT_LEVEL_CONFIG.HULL_CRITICAL - 1,
    });
    expect(hullDrawsCrew(state)).toBe(false);
  });
```

**Step 2: Failing test** in `encounter-trigger-manager.test.js`, reusing its `newGame()`:

```js
  it.each([
    [THREAT_LEVEL_CONFIG.HULL_CRITICAL - 1, 'hull'],
    [100, undefined],
  ])('a pirate encounter at hull %i carries threatCause %s', (hull, cause) => {
    const game = newGame();
    game.state.ship.cargo = [];
    game.state.ship.hull = hull;
    const { encounter } = game.encounterTriggerManager.generateEncounter(
      { id: 'danger_pirate', encounter: { generator: 'pirate' } },
      { system: SOL }
    );
    expect(encounter.threatCause).toBe(cause);
  });
```

Import `THREAT_LEVEL_CONFIG` if the file doesn't already. FAIL. In `encounter-trigger.js`, import `hullDrawsCrew` alongside `determineThreatLevel` and add to the pirate encounter, after `threatLevel`:

```js
            ...(hullDrawsCrew(state) && { threatCause: 'hull' }),
```

In `game-state.d.ts`, add to `PirateEncounter`:

```ts
  /** Set when a damaged hull, not the hold, made the crew Strong */
  threatCause?: 'hull';
```

PASS. Run `npm run typecheck`.

**Step 3: Failing panel test.** In the PirateEncounterPanel render test file, using its existing render helper:

```js
  it('names a damaged hull as the reason for a strong crew', () => {
    renderPanel({ encounter: { ...encounter, threatLevel: 'strong', threatCause: 'hull' } });
    expect(screen.getByText("They've seen your damaged hull.")).toBeInTheDocument();
  });

  it('gives no hull reason when the hold set the tier', () => {
    renderPanel({ encounter: { ...encounter, threatLevel: 'strong' } });
    expect(screen.queryByText("They've seen your damaged hull.")).not.toBeInTheDocument();
  });
```

(Adapt `renderPanel` and `encounter` to that file's helper names.) Run the first: FAIL. In `PirateEncounterPanel.jsx`, after the `threatLevel` `<div>` and before `pirateDescription`:

```jsx
              {encounter.threatCause === 'hull' && (
                <div className={styles.pirateDescription}>
                  They&apos;ve seen your damaged hull.
                </div>
              )}
```

Reuse `pirateDescription` so no new CSS class is needed. Run both: PASS.

**Step 4:** `npm test`, `npm run typecheck`, `npm run lint`.

**Step 5: Commit**

```bash
git add src/game/utils/danger-utils.js src/game/state/managers/encounter-trigger.js src/game/state/game-state.d.ts src/features/danger/PirateEncounterPanel.jsx tests/unit/threat-inspection-calculators.test.js tests/unit/encounter-trigger-manager.test.js tests/unit/pirate-panel-outcome-text.test.jsx
git commit -m "feat(danger): a damaged hull draws a strong crew, and the encounter says so" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 5: The tier moves combat odds

**Files:**
- Modify: `src/game/constants.js` (add `THREAT_STRENGTH` after `THREAT_ESCALATION_DEFAULT`)
- Modify: `src/game/state/managers/combat.js:472-505` (`finishOdds`)
- Test: `tests/unit/combat-odds.test.js`

`strengthModifier` stays in this task (removed in Task 7), so both are subtracted for now.

**Step 1: Failing test** in `combat-odds.test.js`:

```js
  it.each([
    ['weak', 0.1, 'bonus', 'Weak Crew'],
    ['strong', -0.1, 'penalty', 'Strong Crew'],
    ['dangerous', -0.2, 'penalty', 'Dangerous Crew'],
  ])('a %s crew shifts every combat chance', (threatLevel, shift, type, name) => {
    const odds = game.getCombatOdds({ threatLevel });

    expect(odds.evasive.finalChance).toBeCloseTo(COMBAT_CONFIG.EVASIVE.BASE_CHANCE + shift);
    expect(odds.returnFire.finalChance).toBeCloseTo(COMBAT_CONFIG.RETURN_FIRE.BASE_CHANCE + shift);
    expect(odds.distressCall.finalChance).toBeCloseTo(COMBAT_CONFIG.DISTRESS_CALL.BASE_CHANCE + shift);
    expect(odds.evasive.modifiers).toContainEqual({ name, value: expect.closeTo(shift), type });
  });
```

Run it. Expected: FAIL.

**Step 2: Implement.** In `constants.js`:

```js
/**
 * How much stronger than a moderate crew each tier fights: subtracted from
 * every combat option's chance.
 */
export const THREAT_STRENGTH = Object.freeze({
  weak: -0.1,
  moderate: 0,
  strong: 0.1,
  dangerous: 0.2,
});
```

In `combat.js`, import `THREAT_ESCALATION_DEFAULT`, `THREAT_STRENGTH` from `@game/constants.js` and `capitalizeFirst` from `@game/utils/string-utils.js`. Add above `finishOdds`:

```js
/** @type {Record<string, number>} */
const STRENGTH = THREAT_STRENGTH;
```

In `finishOdds`, keep the existing escalated `strength` for now and add the tier:

```js
  const tier = encounter?.threatLevel || THREAT_ESCALATION_DEFAULT;
  const crew = STRENGTH[tier];
  const strength = encounter?.strengthModifier || 0;
  const total =
    baseChance +
    modifiers.reduce((sum, m) => sum + m.value, 0) +
    karmaModifier -
    crew -
    strength;
```

and, before the `Escalated Threat` push:

```js
  if (crew) {
    const name = `${capitalizeFirst(tier)} Crew`;
    modifiers.push(crew < 0 ? bonus(name, -crew) : penalty(name, -crew));
  }
```

Update the JSDoc line "(karma, escalated encounter strength)" to "(karma, the crew's threat tier)".

Run the test (PASS). Then add, and run alone (it should pass at once; it guards the `if (crew)` against becoming `if (crew !== undefined)`):

```js
  it('a moderate crew adds no line to the odds', () => {
    const odds = game.getCombatOdds({ threatLevel: 'moderate' });

    expect(odds.evasive.modifiers.some((m) => m.name.endsWith('Crew'))).toBe(false);
  });
```

**Step 3:** Run `npm test`. Expected failures: tests that combine a tier with `strengthModifier` and expect only the modifier. `negotiation-escalation.test.js` "should reduce combat success chance" uses `threatLevel: 'strong'` with `strengthModifier`, so its numbers shift; it still asserts only success/failure around one boundary, so check whether it still passes. Any test that now fails only because the tier adds its shift is rewritten in Task 7; if one fails here, move its rewrite forward to this task rather than leaving red.

**Step 4:** `npm test`, `npm run typecheck`, `npm run lint` all green.

**Step 5: Commit**

```bash
git add src/game/constants.js src/game/state/managers/combat.js tests/unit/combat-odds.test.js
git commit -m "feat(combat): a pirate crew's threat tier moves the combat odds" -m "Weak +10, Strong -10, Dangerous -20, shown in the odds list." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 6: Counter-proposal failure line from the tiers

**Files:**
- Modify: `src/features/danger/dangerDisplayUtils.js`
- Modify: `src/features/danger/PirateEncounterPanel.jsx:331-337`
- Modify: `src/features/danger/NegotiationPanel.jsx:228-238`
- Test: `tests/unit/danger-display-utils.test.js`
- Create: `tests/unit/counter-proposal-failure-line.test.jsx`

**Step 1: Failing test** in `danger-display-utils.test.js`:

```js
import { counterProposalFailureText } from '@features/danger/dangerDisplayUtils.js';

describe('counterProposalFailureText', () => {
  it.each([
    ['weak', 'crew escalates to Moderate (−10% combat odds)'],
    ['moderate', 'crew escalates to Strong (−10% combat odds)'],
    ['strong', 'crew escalates to Dangerous (−10% combat odds)'],
    ['dangerous', 'combat, no change in odds'],
    [undefined, 'crew escalates to Strong (−10% combat odds)'],
  ])('for a %s crew', (threatLevel, text) => {
    expect(counterProposalFailureText(threatLevel)).toBe(text);
  });
});
```

(Merge the import into the file's existing import from `dangerDisplayUtils.js`.) Run it. Expected: FAIL, not a function.

**Step 2: Implement** in `dangerDisplayUtils.js`:

```js
import { THREAT_ESCALATION_DEFAULT, THREAT_STRENGTH } from '@game/constants';
import { escalateEncounter } from '@game/utils/danger-utils.js';
import { capitalizeFirst, toPercent } from '@game/utils/string-utils.js';

/** @type {Record<string, number>} */
const STRENGTH = THREAT_STRENGTH;

/**
 * What a failed counter-proposal costs, worked out from the tier the crew
 * escalates to. A Dangerous crew can't escalate, so failing there costs no
 * odds and the line says so.
 *
 * @param {string} [threatLevel]
 * @returns {string} The text after "Failure:"
 */
export function counterProposalFailureText(threatLevel) {
  const current = threatLevel || THREAT_ESCALATION_DEFAULT;
  const next = escalateEncounter({ threatLevel: current }).threatLevel;
  const cost = STRENGTH[next] - STRENGTH[current];
  if (cost <= 0) return 'combat, no change in odds';
  return `crew escalates to ${capitalizeFirst(next)} (−${toPercent(cost)}% combat odds)`;
}
```

Merge `KARMA_CONFIG, REPUTATION_BOUNDS` into the same `@game/constants` import, and `standingChange` into the same `danger-utils.js` import. Run the test (PASS).

**Step 3: Failing panel test.** Create `tests/unit/counter-proposal-failure-line.test.jsx`:

```jsx
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { NegotiationPanel } from '@features/danger/NegotiationPanel.jsx';
import { PirateEncounterPanel } from '@features/danger/PirateEncounterPanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

const encounter = { id: 'p', type: 'pirate', systemId: 0, threatLevel: 'dangerous' };

describe('counter-proposal failure line', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('PirateEncounterPanel says a Dangerous crew costs no odds', () => {
    render(
      <PirateEncounterPanel encounter={encounter} onChoice={() => {}} onClose={() => {}} />,
      { wrapper: createWrapper(createRealGame({ navigation: true })) }
    );
    expect(screen.getByText('Failure: combat, no change in odds')).toBeInTheDocument();
  });

  it('NegotiationPanel says a Dangerous crew costs no odds', () => {
    render(
      <NegotiationPanel encounter={encounter} onChoice={() => {}} onClose={() => {}} />,
      { wrapper: createWrapper(createRealGame({ navigation: true })) }
    );
    expect(screen.getByText('combat, no change in odds')).toBeInTheDocument();
  });
});
```

Run the first test. Expected: FAIL. Then:

`PirateEncounterPanel.jsx`, replace the failure `<div>` contents:

```jsx
                <div className={`${styles.consequence} ${styles.failure}`}>
                  Failure: {counterProposalFailureText(threatLevel)}
                </div>
```

If the text is split across JSX nodes, `getByText` won't match; use a template string, `{`Failure: ${counterProposalFailureText(threatLevel)}`}`.

Run it (PASS). Then the NegotiationPanel test (FAIL), then in `NegotiationPanel.jsx`:

```jsx
                <OutcomeLine
                  styles={styles}
                  kind={styles.failure}
                  label="Failure:"
                >
                  {counterProposalFailureText(encounter.threatLevel)}
                </OutcomeLine>
```

Import `counterProposalFailureText` from `./dangerDisplayUtils` in both panels. Run it (PASS). Neither panel now reads `FAILURE_STRENGTH_INCREASE`; drop `NEGOTIATION_CONFIG` from either panel's import only if nothing else there uses it (both still use it for `SUCCESS_CARGO_PERCENT` etc., so probably keep it).

**Step 4:** `npm test`, `npm run typecheck`, `npm run lint`.

**Step 5: Commit**

```bash
git add src/features/danger/dangerDisplayUtils.js src/features/danger/PirateEncounterPanel.jsx src/features/danger/NegotiationPanel.jsx tests/unit/danger-display-utils.test.js tests/unit/counter-proposal-failure-line.test.jsx
git commit -m "fix(danger): counter-proposal failure line states what the escalation costs" -m "Worked out from the threat tiers; a Dangerous crew costs no extra odds." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 7: Remove `strengthModifier`

**Files:**
- Modify: `src/game/utils/danger-utils.js:99-115` (`escalateEncounter`)
- Modify: `src/game/state/managers/combat.js` (`finishOdds`)
- Modify: `src/game/state/game-state.d.ts:611-612`
- Modify: `src/game/constants.js:1468` (`FAILURE_STRENGTH_INCREASE`)
- Modify tests: `escalate-encounter.test.js`, `combat-odds.test.js`, `combat-lucky-negation.test.js`, `combat-manager-coverage.test.js`, `negotiation-escalation.test.js`, `encounter-escalation-safety-net.test.jsx`, `use-encounter-orchestration.test.jsx`, `encounter-panels-follow-game-checks.test.jsx`

**Step 1: Failing test.** In `escalate-encounter.test.js`, expect no `strengthModifier`:

```js
import { describe, it, expect } from 'vitest';
import { escalateEncounter } from '../../src/game/utils/danger-utils.js';

describe('escalateEncounter', () => {
  it('returns an escalated copy and leaves the original encounter untouched', () => {
    const original = { id: 'p', type: 'pirate', threatLevel: 'weak' };

    const escalated = escalateEncounter(original);

    expect(escalated).toEqual({ id: 'p', type: 'pirate', threatLevel: 'moderate' });
    expect(original).toEqual({ id: 'p', type: 'pirate', threatLevel: 'weak' });
  });
});
```

Keep the existing `Feature:` JSDoc tag. Run it. Expected: FAIL.

**Step 2: Implement.**

`escalateEncounter`:

```js
/**
 * Returns a copy of a pirate encounter one threat tier stronger. The tier
 * alone sets the combat odds. The original is not modified.
 *
 * @template {{threatLevel?: string}} E
 * @param {E} encounter - Pirate encounter with optional threatLevel
 * @returns {E & {threatLevel: string}}
 */
export function escalateEncounter(encounter) {
  const current = encounter.threatLevel || THREAT_ESCALATION_DEFAULT;
  return {
    ...encounter,
    threatLevel:
      ESCALATION[current] ?? THREAT_ESCALATION[THREAT_ESCALATION_DEFAULT],
  };
}
```

Drop `NEGOTIATION_CONFIG` from the `danger-utils.js` import if nothing else uses it.

`finishOdds`: delete the `strength` line, the `- strength` term and the `Escalated Threat` push.

`game-state.d.ts`: delete `strengthModifier?: number;` and its comment from `PirateEncounter`.

`constants.js`: delete `FAILURE_STRENGTH_INCREASE` from `NEGOTIATION_CONFIG.COUNTER_PROPOSAL`.

Run the test (PASS).

**Step 3: Rewrite the remaining tests.** `grep -rn "strengthModifier\|FAILURE_STRENGTH_INCREASE\|Escalated Threat" src tests` lists them. For each:

- `combat-odds.test.js`: replace every `{ strengthModifier: 0 }` with `{ threatLevel: 'moderate' }`. Delete `includes an escalated encounter strength in every combat chance` (Task 5's tier test covers it). Add:

  ```js
    it('escalating from moderate to strong costs 10 points', () => {
      const before = game.getCombatOdds({ threatLevel: 'moderate' });
      const after = game.getCombatOdds(escalateEncounter({ threatLevel: 'moderate' }));

      expect(before.evasive.finalChance - after.evasive.finalChance).toBeCloseTo(0.1);
    });
  ```

  importing `escalateEncounter` from `@game/utils/danger-utils.js`. In `every shown combat chance is the threshold the resolver rolls against`, use `{ threatLevel: 'strong' }` for the encounter.
- `combat-lucky-negation.test.js`: the tests forced 0% odds with `strengthModifier: 1.0`. Use the separate `luckRoll` argument instead: main roll `0.99` (fails every option), luck roll `0.01`:

  ```js
      const encounter = { threatLevel: 'moderate' };
      const result = manager.resolveEvasiveManeuvers(encounter, gameState, 0.99, 0.01);
  ```

  Same for `resolveReturnFire` and `resolveDistressCall`. Replace the stale comments with one line: `// The roll fails; the separate luck roll is under the lucky_ship chance`.
- `combat-manager-coverage.test.js`: replace `{ strengthModifier: 0 }` with `{ threatLevel: 'moderate' }`. `applies encounter strength modifier` becomes:

  ```js
    it('applies the crew threat tier', () => {
      const gameState = makeGameState();
      // Base 0.7 - 0.2 for a dangerous crew = 0.5
      const result = manager.resolveEvasiveManeuvers({ threatLevel: 'dangerous' }, gameState, 0.55);
      expect(result.success).toBe(false);
    });
  ```

  Delete `clamps success chance to [0, 1]`: no tier pushes a chance below 0, so it can only be reached with the removed field. The clamp in `finishOdds` stays as a guard.
- `negotiation-escalation.test.js`: delete `should include threatLevel increase constant for escalated combat`. In `should reduce combat success chance when strengthModifier is set`, rename to `an escalated crew lowers the combat chance`, drop `strengthModifier` from `escalatedEncounter`, and drop `NEGOTIATION_CONFIG` from the import if unused.
- `encounter-escalation-safety-net.test.jsx:86-88` and `use-encounter-orchestration.test.jsx:352-354`: delete the `strengthModifier` assertions; the `threatLevel` assertions next to them already cover escalation. In `use-encounter-orchestration.test.jsx:75`, drop `strengthModifier: 0` from the fixture.
- `encounter-panels-follow-game-checks.test.jsx:91`: `combat={{ threatLevel: 'moderate' }}`.

**Step 4:** `grep -rn "strengthModifier\|FAILURE_STRENGTH_INCREASE\|Escalated Threat" src tests` prints nothing. `npm test`, `npm run typecheck`, `npm run lint`.

**Step 5: Commit**

```bash
git add -A src tests
git commit -m "refactor(combat): the threat tier replaces the escalation strength modifier" -m "Escalation only raises the tier. Pending encounters are not saved, so nothing migrates." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 8: Combat screen shows the threat level

**Files:**
- Modify: `src/features/danger/dangerDisplayUtils.js` (gains `getThreatLevelColor`)
- Modify: `src/features/danger/PirateEncounterPanel.jsx:121-124, 420-445`
- Modify: `src/features/danger/CombatPanel.jsx:136-191, 541-561`
- Modify: `src/features/danger/CombatPanel.module.css:112-136`
- Test: `tests/unit/combat-panel.test.jsx:107-111`

**Step 1: Failing test.** Replace `should display combat intensity` in `combat-panel.test.jsx`:

```js
  it('shows the threat level of the crew being fought', () => {
    renderWithContext({ combat: { threatLevel: 'strong' } });
    expect(screen.getByText('Threat Level:')).toBeInTheDocument();
    expect(screen.getByText('Strong')).toBeInTheDocument();
  });

  it('shows a tierless crew as Moderate', () => {
    renderWithContext();
    expect(screen.getByText('Moderate')).toBeInTheDocument();
  });
```

Run the first. Expected: FAIL.

**Step 2: Implement.**

Move `getThreatLevelColor` from the bottom of `PirateEncounterPanel.jsx` into `dangerDisplayUtils.js` unchanged, adding `export`. Import it in `PirateEncounterPanel.jsx` from `./dangerDisplayUtils`.

In `CombatPanel.jsx`:
- delete `getCombatIntensityColor` and the `intensity` / `intensityColor` lines;
- import `THREAT_ESCALATION_DEFAULT` from `@game/constants.js`, `capitalizeFirst` from `@game/utils/string-utils.js`, and `getThreatLevelColor` from `./dangerDisplayUtils`;
- add `const threatLevel = combat.threatLevel || THREAT_ESCALATION_DEFAULT;`;
- replace the intensity block:

```jsx
              <div className={styles.combatThreat}>
                <span className={styles.threatLabel}>Threat Level:</span>
                <span
                  className={styles.threatValue}
                  style={{ color: getThreatLevelColor(threatLevel) }}
                >
                  {capitalizeFirst(threatLevel)}
                </span>
              </div>
```

In `CombatPanel.module.css`, rename `.combat-intensity` → `.combat-threat`, `.intensity-label` → `.threat-label`, `.intensity-value` → `.threat-value`. Delete `.intensity-value.moderate` and add `border: 1px solid currentColor;` to `.threat-value` so the border follows the tier colour, as the moderate rule's orange border did.

There's no `styles[threatLevel]` class here on purpose: the colour comes inline, and the CSS-module guard tests fail on a dynamic class that doesn't exist.

Run both tests (PASS).

**Step 3:** `grep -rn "intensity\|getCombatIntensityColor" src/features/danger` prints nothing. Run `npm test` (includes the CSS-module guard tests), `npm run typecheck`, `npm run lint`, `make lint-css`.

**Step 4: Commit**

```bash
git add src/features/danger tests/unit/combat-panel.test.jsx
git commit -m "fix(combat): combat screen shows the crew's threat level" -m "Replaces the hard-coded Combat Intensity row; both panels share getThreatLevelColor." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 9: Docs and backlog

**Files:**
- Modify: `docs/backlog.md`
- Check: `docs/npcs.md:431-436`, `DEVELOPMENT.md`

**Step 1:** In `docs/backlog.md`, delete `## Combat intensity is always "Moderate"` and `## Pirates are almost always Moderate on the starting ship` (whole sections).

**Step 2:** Append:

```markdown
## Negotiation panel values cargo its own way

`NegotiationPanel.jsx` shows a "Cargo value" from its own
`calculateCargoValue`, estimated from `BASE_PRICES`. Pirates now judge the
hold with `pirateCargoValue` (`src/game/utils/danger-utils.js`): buy price
for trade goods, the job's pay for job cargo. The panel can show a value that
doesn't match the crew's tier. React already gets the active jobs through
`MISSIONS_CHANGED`, so the panel can call `pirateCargoValue` instead.

Found while designing `docs/plans/2026-12-05-pirate-threat-tiers-design.md`.
```

**Step 3:** `docs/npcs.md` names `determineThreatLevel` and the four tiers, which stay correct. `grep -n "threat\|Threat" DEVELOPMENT.md` and update any line that describes the old thresholds or "Combat Intensity"; if nothing matches, leave it.

**Step 4: Full check.** `make all`. Expected: everything passes.

**Step 5: Commit**

```bash
git add docs/backlog.md
git commit -m "docs(backlog): pirate tiers fixed; negotiation panel's cargo value left to do" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 10: UAT

Use the `ovid-uat` skill. Follow the design doc's UAT section:

- about 10 pirate encounters across: an empty hold or cheap grain (Weak), mixed cargo (Moderate), a full hold of cheap medicine (Strong), a full hold of tritium (Dangerous);
- all four tiers appear; the combat screen's tier matches the encounter screen's;
- with a job aboard, the pre-jump warning's pirate chance matches the 1.2× or 1.5× the cargo value implies;
- with the Expanded Hold, a full hold of electronics, parts, medicine or tritium gives Dangerous;
- at hull 21–29% with a cheap hold, the crew is Strong and the encounter screen says "They've seen your damaged hull.";
- with outlaw rep above +50 and a moderate hold, the crew is Moderate;
- fail a counter-proposal against a Dangerous crew: the failure line says the odds don't change, and the combat odds match it.

Add anything found to `docs/backlog.md` as you go.
