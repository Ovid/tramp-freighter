# Passenger Satisfaction and Choice Costs Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Wire the delay, combat and low-life-support satisfaction drops into the game, tell the player when satisfaction moves, show narrative choice costs, and rebalance snacks against the cockpit.

**Architecture:** `MissionManager.updatePassengerSatisfaction(event)` becomes an all-passenger drop sharing one private loop with `modifyAllPassengerSatisfaction`; that loop emits `passengerSatisfactionChanged` with a `reason` and marks the save dirty, only when a passenger changed. Drops fire from `OutcomeManager` (day costs, and a `combat: true` marker that `CombatManager` and `NegotiationManager` set on hull-damage outcomes), from `RepairManager.applyEmergencyPatch`, and from `NavigationManager.executeJump`. `App.jsx` turns the event into a toast. `NarrativeEventPanel` renders a cost tag built by a pure `formatChoiceCosts`.

**Tech Stack:** React 18, Vitest, @testing-library/react, plain CSS.

**Design:** `docs/plans/2026-12-01-passenger-satisfaction-design.md`

---

## Ground rules for the implementer

- Read `CLAUDE.md` first. TDD: one failing test, then the minimal code, then green. Never add two failing tests at once.
- `npm test -- <file>` runs one file. The `--` is required.
- Commits: plain `git commit -m "..." -m "..."`. No heredocs, no `$(...)`, no backticks (a hook blocks them). End every message with a `-m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"`.
- Numbers go in `src/game/constants.js` (lint). `0` and `100` clamps already appear in `mission.js`; keep using them the same way.
- UI code never calls `game.getState()`.
- Comments explain why, never what. No task numbers in comments.

Passenger weights (`PASSENGER_CONFIG.TYPES[type].satisfactionWeights`, `src/game/constants.js:660`):

| type | speed | comfort | safety |
|---|---|---|---|
| refugee | 0.8 | 0.2 | — |
| business | 0.6 | 0.4 | — |
| wealthy | 0.3 | 0.7 | — |
| scientist | 0.5 | 0.3 | 0.2 |
| family | 0.4 | 0.4 | 0.2 |

Shared test helper. Several tasks below add passengers to a real game. Paste this at the top of each test file that needs it (do not create a shared module for it; it is five lines):

```js
import { PASSENGER_CONFIG } from '@game/constants.js';

function addPassenger(game, type, satisfaction = 50) {
  game.state.missions.active.push({
    id: `p_${type}`,
    type: 'passenger',
    requirements: { destination: 1, deadline: 999 },
    passenger: {
      type,
      satisfaction,
      satisfactionWeights: {
        ...PASSENGER_CONFIG.TYPES[type].satisfactionWeights,
      },
    },
  });
}
```

---

### Task 1: Double the satisfaction impacts

**Files:**
- Modify: `src/game/constants.js:721-726`
- Test: `tests/unit/passenger-constants.test.js:50-57`

**Step 1: Change the test**

```js
    expect(i.DELAY).toBe(20);
    expect(i.COMBAT).toBe(30);
    expect(i.LOW_LIFE_SUPPORT).toBe(10);
    expect(i.LIFE_SUPPORT_THRESHOLD).toBe(50);
```

**Step 2: Run, expect FAIL** — `npm test -- tests/unit/passenger-constants.test.js` (expected 20, received 10).

**Step 3: Implement**

```js
  SATISFACTION_IMPACTS: {
    DELAY: 20,
    COMBAT: 30,
    LOW_LIFE_SUPPORT: 10,
    LIFE_SUPPORT_THRESHOLD: 50,
  },
```

**Step 4: Run, expect PASS.** Also run `npm test -- tests/unit/passenger-satisfaction.test.js tests/unit/mission-manager.test.js`; they compute drops from the constant, so they still pass.

**Step 5: Commit** — `git commit -m "feat(passengers): double satisfaction impacts"`

---

### Task 2: `updatePassengerSatisfaction(event)` drops every passenger

The signature changes from `(missionId, event)` to `(event)`.

**Files:**
- Modify: `src/game/state/managers/mission.js:238-273`
- Modify: `src/game/state/game-coordinator.js:1878-1880`
- Modify: `src/hooks/useMissionActions.js:22-23` (remove the entry)
- Test: `tests/unit/mission-manager.test.js:462-546` (replace the `updatePassengerSatisfaction` describe)
- Fix callers: `tests/unit/passenger-satisfaction.test.js`, `tests/integration/passenger-lifecycle.test.js:38,99-101`, `tests/unit/domain-action-hooks.test.jsx` (lines ~66, ~401, ~447-454, ~633)

**Step 1: Write the failing test.** Replace the whole `describe('updatePassengerSatisfaction', ...)` block in `tests/unit/mission-manager.test.js` with one test for now:

```js
  describe('updatePassengerSatisfaction', () => {
    const passenger = (id, type, satisfaction = 50) => ({
      id,
      type: 'passenger',
      passenger: {
        type,
        satisfaction,
        satisfactionWeights: {
          ...PASSENGER_CONFIG.TYPES[type].satisfactionWeights,
        },
      },
    });

    it('drops every passenger by impact times their weight', () => {
      gsm.state.missions.active = [
        passenger('p1', 'refugee'),
        passenger('p2', 'wealthy'),
        { id: 'm1', type: 'delivery', requirements: {} },
      ];

      gsm.missionManager.updatePassengerSatisfaction('delay');

      expect(gsm.state.missions.active[0].passenger.satisfaction).toBe(34);
      expect(gsm.state.missions.active[1].passenger.satisfaction).toBe(44);
      expect(gsm.state.missions.active[2]).toEqual({
        id: 'm1',
        type: 'delivery',
        requirements: {},
      });
    });
  });
```

Import `PASSENGER_CONFIG` from `'../../src/game/constants.js'` if the file does not already.

**Step 2: Run, expect FAIL** — `npm test -- tests/unit/mission-manager.test.js -t "updatePassengerSatisfaction"`; satisfaction stays 50 (no mission has id `'delay'`).

**Step 3: Implement.** In `mission.js`, replace both methods with:

```js
const SATISFACTION_DROPS = {
  delay: ['DELAY', 'speed'],
  combat: ['COMBAT', 'safety'],
  low_life_support: ['LOW_LIFE_SUPPORT', 'comfort'],
};
```

(module level, above the class) and in the class:

```js
  /**
   * Lowers every passenger's satisfaction for something that happened on
   * the trip: 'delay', 'combat' or 'low_life_support'. Each passenger cares
   * by their type's weight, so some don't care at all.
   *
   * @param {'delay'|'combat'|'low_life_support'} event
   */
  updatePassengerSatisfaction(event) {
    const [impactKey, weightKey] = SATISFACTION_DROPS[event];
    const impact = PASSENGER_CONFIG.SATISFACTION_IMPACTS[impactKey];
    this.changeAllPassengerSatisfaction(
      (passenger) =>
        -Math.round(impact * (passenger.satisfactionWeights[weightKey] ?? 0))
    );
  }

  modifyAllPassengerSatisfaction(delta) {
    this.changeAllPassengerSatisfaction(() => delta);
  }

  changeAllPassengerSatisfaction(deltaFor) {
    const missions = this.capabilities.getOwnState();
    for (const mission of missions.active) {
      if (mission.type !== 'passenger' || !mission.passenger) continue;
      const { passenger } = mission;
      passenger.satisfaction = Math.max(
        0,
        Math.min(100, passenger.satisfaction + deltaFor(passenger))
      );
    }
    this.capabilities.emit(EVENT_NAMES.MISSIONS_CHANGED, { ...missions });
  }
```

In `game-coordinator.js`:

```js
  updatePassengerSatisfaction(event) {
    return this.missionManager.updatePassengerSatisfaction(event);
  }
```

**Step 4: Run, expect PASS.**

**Step 5: Fix the callers of the old signature** (these are not new behavior, just the signature change):
- `src/hooks/useMissionActions.js`: delete the `updatePassengerSatisfaction` entry. The UI never triggers a drop.
- `tests/unit/domain-action-hooks.test.jsx`: remove `updatePassengerSatisfaction` from the mock game (~line 66), from both expected-method lists (~401 and ~633), and delete the `delegates updatePassengerSatisfaction to game` test (~447).
- `tests/unit/passenger-satisfaction.test.js`: in `accepting a mission the UI read from the board`, call `manager.updatePassengerSatisfaction('delay')`. Delete the whole `describe('updatePassengerSatisfaction', ...)` block there (lines 75-143); `mission-manager.test.js` now owns it.
- `tests/integration/passenger-lifecycle.test.js:38` and `:99-100`: `manager.updatePassengerSatisfaction('delay');`; `:101`: `manager.updatePassengerSatisfaction('combat');`

Run: `npm test -- tests/unit/mission-manager.test.js tests/unit/passenger-satisfaction.test.js tests/integration/passenger-lifecycle.test.js tests/unit/domain-action-hooks.test.jsx` → PASS.

**Step 6: Add the remaining drop tests one at a time** (each should pass at once; if one fails, fix before the next). Add inside the same describe:

```js
    it('drops only passengers with a safety weight on combat', () => {
      gsm.state.missions.active = [
        passenger('p1', 'business'),
        passenger('p2', 'family'),
      ];
      gsm.missionManager.updatePassengerSatisfaction('combat');
      expect(gsm.state.missions.active[0].passenger.satisfaction).toBe(50);
      expect(gsm.state.missions.active[1].passenger.satisfaction).toBe(44);
    });

    it('drops by comfort on low life support', () => {
      gsm.state.missions.active = [passenger('p1', 'wealthy')];
      gsm.missionManager.updatePassengerSatisfaction('low_life_support');
      expect(gsm.state.missions.active[0].passenger.satisfaction).toBe(43);
    });

    it('clamps at 0', () => {
      gsm.state.missions.active = [passenger('p1', 'refugee', 5)];
      gsm.missionManager.updatePassengerSatisfaction('delay');
      expect(gsm.state.missions.active[0].passenger.satisfaction).toBe(0);
    });
```

**Step 7: Commit** — `git commit -m "feat(passengers): satisfaction drops apply to every passenger" -m "The UI never triggers a drop, so the mission action hook no longer offers one."`

---

### Task 3: Mark dirty, and emit `passengerSatisfactionChanged` only on a change

**Files:**
- Modify: `src/game/constants.js` (`EVENT_NAMES`, near `MISSIONS_CHANGED` ~line 1933)
- Modify: `src/game/state/managers/mission.js`
- Test: `tests/unit/mission-manager.test.js`, `tests/unit/event-state-map.test.js:8-26`

**Step 1: Failing test (dirty)** in the `updatePassengerSatisfaction` describe:

```js
    it('marks the save dirty', () => {
      gsm.state.missions.active = [passenger('p1', 'refugee')];
      const markDirty = vi.spyOn(gsm, 'markDirty');
      gsm.missionManager.updatePassengerSatisfaction('delay');
      expect(markDirty).toHaveBeenCalled();
    });
```

(Import `vi` from vitest if missing. If `gsm.markDirty` is not what the capability calls, spy on `gsm.missionManager.capabilities.markDirty` instead.)

**Step 2: Run, expect FAIL.**

**Step 3: Implement** — at the end of `changeAllPassengerSatisfaction`: `this.capabilities.markDirty();`

**Step 4: Run, expect PASS.** Commit: `git commit -m "fix(passengers): satisfaction changes mark the save dirty"`

**Step 5: Failing test (event with reason).** Add `EVENT_NAMES` to the file's `'../../src/game/constants.js'` import first.

```js
    it('emits passengerSatisfactionChanged with the reason', () => {
      gsm.state.missions.active = [passenger('p1', 'refugee')];
      const seen = [];
      gsm.subscribe(EVENT_NAMES.PASSENGER_SATISFACTION_CHANGED, (d) =>
        seen.push(d)
      );
      gsm.missionManager.updatePassengerSatisfaction('delay');
      expect(seen).toEqual([{ reason: 'delay' }]);
    });
```

**Step 6: Run, expect FAIL** (`EVENT_NAMES.PASSENGER_SATISFACTION_CHANGED` is undefined).

**Step 7: Implement.**
- `constants.js`, under `// Missions & quests`: `PASSENGER_SATISFACTION_CHANGED: 'passengerSatisfactionChanged',`
- `tests/unit/event-state-map.test.js`: add `EVENT_NAMES.PASSENGER_SATISFACTION_CHANGED,` to `directDataEvents` (it carries its data in the emit).
- `mission.js`: `changeAllPassengerSatisfaction(deltaFor, reason)`; `updatePassengerSatisfaction` passes `event`; after the loop:

```js
    this.capabilities.emit(EVENT_NAMES.PASSENGER_SATISFACTION_CHANGED, {
      reason,
    });
```

  `modifyAllPassengerSatisfaction(delta)` passes `delta > 0 ? 'happier' : 'less_happy'`.

**Step 8: Run, expect PASS.**

**Step 9: Failing test (only on a change):**

```js
    it('emits nothing and leaves the save clean when no passenger changed', () => {
      gsm.state.missions.active = [passenger('p1', 'business')];
      const seen = [];
      gsm.subscribe(EVENT_NAMES.PASSENGER_SATISFACTION_CHANGED, (d) =>
        seen.push(d)
      );
      const markDirty = vi.spyOn(gsm, 'markDirty');
      gsm.missionManager.updatePassengerSatisfaction('combat');
      expect(seen).toEqual([]);
      expect(markDirty).not.toHaveBeenCalled();
    });
```

**Step 10: Run, expect FAIL.**

**Step 11: Implement.** Track changes in the loop; return early before the emits:

```js
    let changed = false;
    for (const mission of missions.active) {
      if (mission.type !== 'passenger' || !mission.passenger) continue;
      const { passenger } = mission;
      const next = Math.max(
        0,
        Math.min(100, passenger.satisfaction + deltaFor(passenger))
      );
      if (next !== passenger.satisfaction) {
        passenger.satisfaction = next;
        changed = true;
      }
    }
    if (!changed) return;
```

**Step 12: Add one test for the choice reasons** (should pass immediately):

```js
  it('modifyAllPassengerSatisfaction reports happier or less happy', () => {
    gsm.state.missions.active = [
      { id: 'p1', type: 'passenger', passenger: { satisfaction: 50 } },
    ];
    const seen = [];
    gsm.subscribe(EVENT_NAMES.PASSENGER_SATISFACTION_CHANGED, (d) =>
      seen.push(d.reason)
    );
    gsm.missionManager.modifyAllPassengerSatisfaction(10);
    gsm.missionManager.modifyAllPassengerSatisfaction(-5);
    expect(seen).toEqual(['happier', 'less_happy']);
  });
```

Put it in the `modifyAllPassengerSatisfaction` describe.

**Step 13: Run the mission, event-state-map and passenger test files → PASS. Commit** — `git commit -m "feat(passengers): announce satisfaction changes with their reason"`

---

### Task 4: A day cost drops satisfaction for delay

**Files:**
- Modify: `src/game/state/managers/outcome.js` (`applyCosts`, the `costs.days` block)
- Modify: `src/game/state/game-coordinator.js` (OutcomeManager capabilities, ~line 497-523)
- Modify: `src/game/state/capabilities.js` (`OutcomeCapabilities`, ~line 600)
- Test: `tests/unit/outcome-manager.test.js`

**Step 1: Failing test** (add `addPassenger` helper at the top of the file, see Ground rules):

```js
  describe('passenger delay', () => {
    it('a day cost drops passenger satisfaction', () => {
      addPassenger(game, 'refugee');
      game.applyEncounterOutcome({ costs: { days: 2 } });
      expect(game.state.missions.active[0].passenger.satisfaction).toBe(34);
    });
  });
```

**Step 2: Run, expect FAIL** (stays 50).

**Step 3: Implement.**
- coordinator OutcomeManager caps: `updatePassengerSatisfaction: (event) => this.updatePassengerSatisfaction(event),`
- `capabilities.js` OutcomeCapabilities: `* @property {function(string): void} updatePassengerSatisfaction`
- `outcome.js`:

```js
    if (costs.days) {
      caps.updateTime(state.player.daysElapsed + costs.days);
      // One flat drop however many days: the deadline already charges for
      // the days themselves.
      caps.updatePassengerSatisfaction('delay');
    }
```

**Step 4: Run, expect PASS.**

**Step 5: Guard test** (should pass): an outcome with `costs: { credits: 5 }` leaves satisfaction at 50.

**Step 6:** Run `npm test -- tests/unit/encounter-outcome-no-direct-mutation.test.js tests/unit/cargo-run-confiscation.test.js` (they build OutcomeManager from mocks). If one passes `days` and its mock lacks `updatePassengerSatisfaction`, add `updatePassengerSatisfaction: vi.fn()` to that mock.

**Step 7: Commit** — `git commit -m "feat(passengers): day costs drop satisfaction for delay"`

---

### Task 5: A combat-marked outcome drops satisfaction

**Files:**
- Modify: `src/game/state/managers/outcome.js` (`apply`)
- Test: `tests/unit/outcome-manager.test.js`

**Step 1: Failing test:**

```js
    it('a combat-marked outcome frightens passengers with a safety weight', () => {
      addPassenger(game, 'family');
      game.applyEncounterOutcome({ costs: { hull: 10 }, combat: true });
      expect(game.state.missions.active[0].passenger.satisfaction).toBe(44);
    });
```

**Step 2: Run, expect FAIL.**

**Step 3: Implement** in `apply`, after the costs/rewards and before `caps.markDirty()`:

```js
    if (outcome.combat) {
      caps.updatePassengerSatisfaction('combat');
    }
```

Add `combat?` to the `@param` description of `apply`: "`combat: true` when pirates hit the hull".

**Step 4: Run, expect PASS.** Guard test (should pass): `{ costs: { hull: 10 } }` without the marker leaves 50.

**Step 5: Commit** — `git commit -m "feat(passengers): combat-marked outcomes drop satisfaction"`

---

### Task 6: `resolveCombatChoice` marks hull-damage outcomes

**Files:**
- Modify: `src/game/state/managers/combat.js:29-61`
- Test: `tests/unit/combat-manager-coverage.test.js` (`describe('resolveCombatChoice')`, ~line 295)

**Step 1: Failing test:**

```js
    it('marks an outcome that damaged the hull as combat', () => {
      vi.spyOn(manager, 'resolveReturnFire').mockReturnValue({
        success: true,
        costs: { hull: 10 },
        rewards: {},
      });
      const result = manager.resolveCombatChoice(
        { strengthModifier: 0 },
        'return_fire'
      );
      expect(result.combat).toBe(true);
    });
```

**Step 2: Run, expect FAIL.**

**Step 3: Implement** after the switch, before `incrementDangerFlag`:

```js
    // Resolvers stay pure; OutcomeManager drops passenger satisfaction for
    // outcomes carrying this marker.
    if (result.costs?.hull > 0) result.combat = true;
```

**Step 4: Run, expect PASS.** Add guard test (should pass): `dump_cargo` result has `combat` undefined.

**Step 5: Commit** — `git commit -m "feat(combat): mark outcomes where pirates hit the hull"`

---

### Task 7: `resolveCannotPayPirates` marks hull damage

**Files:**
- Modify: `src/game/state/managers/negotiation.js:376-391`
- Test: `tests/unit/negotiation-manager.test.js` (`describe('resolveCannotPayPirates')`, ~line 434)

The method takes an `rng`; pass a stub so the test is deterministic.

**Step 1: Failing test:**

```js
    const stubRng = (pick) => ({
      next: () => 0.99,
      pickRandom: (systems) => systems.find((s) => s === pick),
    });

    it('marks hull damage as combat', () => {
      gsm.state.missions = { active: [], completed: [] };
      const result = gsm.negotiationManager.resolveCannotPayPirates(
        stubRng('hull')
      );
      expect(result.costs.hull).toBeGreaterThan(0);
      expect(result.combat).toBe(true);
    });
```

**Step 2: Run, expect FAIL.**

**Step 3: Implement** in the damage-path return object: `combat: targetSystem === 'hull',`

**Step 4: Run, expect PASS.** Add guard tests (should pass):
- `stubRng('engine')` and `stubRng('lifeSupport')` → `result.combat` is `false`.
- kidnap: one wealthy passenger (`{ id: 'p1', type: 'passenger', passenger: { name: 'R', type: 'wealthy' } }`) and `{ next: () => 0, pickRandom: (s) => s[0] }` → `result.costs.kidnappedPassengerId` is `'p1'` and `result.combat` is undefined.

**Step 5: Commit** — `git commit -m "feat(negotiation): mark pirate hull damage when the player can't pay"`

---

### Task 8: Emergency patch drops satisfaction for delay

**Files:**
- Modify: `src/game/state/managers/repair.js:298-321`
- Modify: `src/game/state/game-coordinator.js:245-264` (RepairManager caps)
- Modify: `src/game/state/capabilities.js` (`RepairCapabilities`, ~line 322)
- Test: `tests/unit/emergency-patch.test.js`

**Step 1: Failing test.** Add `updatePassengerSatisfaction: vi.fn(),` to the `capabilities` object in `beforeEach`, then:

```js
  it('drops passenger satisfaction once for the delay', () => {
    repairManager.applyEmergencyPatch('hull');
    expect(capabilities.updatePassengerSatisfaction).toHaveBeenCalledTimes(1);
    expect(capabilities.updatePassengerSatisfaction).toHaveBeenCalledWith(
      'delay'
    );
  });
```

**Step 2: Run, expect FAIL.**

**Step 3: Implement.**
- `repair.js`, after `advanceTime`: `this.capabilities.updatePassengerSatisfaction('delay');`
- coordinator RepairManager caps: `updatePassengerSatisfaction: (event) => this.updatePassengerSatisfaction(event),`
- `capabilities.js` RepairCapabilities: `* @property {function(string): void} updatePassengerSatisfaction` with `*   The patch moves time outside the outcome path, so it drops for delay itself`

**Step 4: Run, expect PASS.** Guard test (should pass): a rejected patch (`mockState.ship.engine = 50; applyEmergencyPatch('engine')`) does not call it.

**Step 5:** Run `npm test -- tests/unit/critical-damage-delegation.test.js tests/integration/critical-damage-flow.integration.test.jsx tests/integration/emergency-patch-ui.integration.test.jsx tests/property/check-matches-action.property.test.js tests/unit/cannibalize-system.test.js`. Add `updatePassengerSatisfaction: vi.fn()` to any mock that now throws.

**Step 6: Commit** — `git commit -m "feat(passengers): emergency patch drops satisfaction for delay"`

---

### Task 9: A jump that leaves life support low drops satisfaction

**Files:**
- Modify: `src/game/state/managers/navigation.js:69-108` (`executeJump`)
- Modify: `src/game/state/game-coordinator.js:186-233` (NavigationManager caps)
- Modify: `src/game/state/capabilities.js` (`NavigationCapabilities`)
- Test: `tests/unit/navigation-manager-jump.test.js`

Stub the degradation so the boundary is exact.

**Step 1: Failing test** (add `addPassenger` helper; import `NavigationSystem` from `'@game/game-navigation.js'`):

```js
  describe('passengers and life support', () => {
    const jumpWithLifeSupport = async (lifeSupport) => {
      vi.spyOn(NavigationSystem, 'applyJumpDegradation').mockReturnValue({
        hull: 100,
        engine: 100,
        lifeSupport,
      });
      await game.executeJump(game.navigationSystem.getConnectedSystems(SOL)[0]);
    };

    it('drops satisfaction when life support ends the jump below 50%', async () => {
      addPassenger(game, 'wealthy');
      await jumpWithLifeSupport(49);
      expect(game.state.missions.active[0].passenger.satisfaction).toBe(43);
    });
  });
```

**Step 2: Run, expect FAIL.**

**Step 3: Implement.**
- navigation caps in coordinator: `updatePassengerSatisfaction: (event) => this.updatePassengerSatisfaction(event),`
- `capabilities.js` NavigationCapabilities: `* @property {function(string): void} updatePassengerSatisfaction`
- `navigation.js`: import `PASSENGER_CONFIG`; hoist `degraded` out of the `try` (`let degraded;`) and after the `finally`, before `completeJump`:

```js
    if (
      degraded.lifeSupport <
      PASSENGER_CONFIG.SATISFACTION_IMPACTS.LIFE_SUPPORT_THRESHOLD
    ) {
      this.capabilities.updatePassengerSatisfaction('low_life_support');
    }
```

**Step 4: Run, expect PASS.** Add guard test (should pass): `jumpWithLifeSupport(50)` leaves 50.

**Step 5:** Run `npm test -- tests/unit/navigation-manager.test.js tests/unit/navigation-manager-event-compatibility.test.js tests/unit/navigation-manager-markdirty.test.js`. Add `updatePassengerSatisfaction: vi.fn()` to any mock that now throws.

**Step 6: Commit** — `git commit -m "feat(passengers): low life support after a jump drops satisfaction"`

---

### Task 10: `formatChoiceCosts`

**Files:**
- Create: `src/features/narrative/narrativeUtils.js`
- Test: `tests/unit/narrative-utils.test.js`

**Step 1–4, one test at a time.** Start with credits:

```js
import { describe, it, expect } from 'vitest';
import { formatChoiceCosts } from '../../src/features/narrative/narrativeUtils.js';

describe('formatChoiceCosts', () => {
  it('shows credits', () => {
    expect(formatChoiceCosts({ credits: 10 })).toBe('₡10');
  });
});
```

Fail (module missing), then implement:

```js
/**
 * The tag a narrative choice button shows for what it costs. Only costs the
 * player pays from their own resources are shown; a satisfaction cost is
 * reported by its own toast.
 *
 * @param {Object} [costs] - A choice's `effects.costs`
 * @returns {string} '' when nothing is shown
 */
export function formatChoiceCosts(costs) {
  if (!costs) return '';
  const parts = [];
  if (costs.credits) parts.push(`₡${costs.credits}`);
  if (costs.fuel) parts.push(`${costs.fuel}% fuel`);
  if (costs.days) {
    parts.push(`${costs.days} ${costs.days === 1 ? 'day' : 'days'}`);
  }
  return parts.join(' · ');
}
```

Writing it whole is fine, but add the remaining tests one by one and watch each pass:

```js
  it('shows fuel', () => {
    expect(formatChoiceCosts({ fuel: 2 })).toBe('2% fuel');
  });
  it('shows days, singular for one', () => {
    expect(formatChoiceCosts({ days: 2 })).toBe('2 days');
    expect(formatChoiceCosts({ days: 1 })).toBe('1 day');
  });
  it('joins several costs', () => {
    expect(formatChoiceCosts({ credits: 20, days: 1 })).toBe('₡20 · 1 day');
  });
  it('is empty for no costs or satisfaction-only costs', () => {
    expect(formatChoiceCosts(undefined)).toBe('');
    expect(formatChoiceCosts({})).toBe('');
    expect(formatChoiceCosts({ passengerSatisfaction: 5 })).toBe('');
  });
```

(Strictly by TDD the "shows credits" test alone justifies only the credits line. If you implement minimally, each later test drives its line; either way, run after each test.)

**Step 5: Commit** — `git commit -m "feat(narrative): format a choice's costs for display"`

---

### Task 11: Panel renders the cost tag inside the button

**Files:**
- Modify: `src/features/narrative/NarrativeEventPanel.jsx:117-128`
- Modify: `css/panel/narrative-event.css:49-67`
- Test: `tests/unit/narrative-event-panel.test.jsx`

**Step 1: Failing test:**

```js
  it('shows a choice cost inside its button', () => {
    const event = makeEvent();
    event.content.choices[0].effects = { costs: { credits: 10 }, rewards: {} };
    render(<NarrativeEventPanel event={event} onClose={onClose} />);
    const button = screen.getByRole('button', { name: /Accept the deal/ });
    expect(within(button).getByText('₡10')).toBeInTheDocument();
  });
```

Add `within` to the `@testing-library/react` import.

**Step 2: Run, expect FAIL.**

**Step 3: Implement.**

```jsx
import { formatChoiceCosts } from '@features/narrative/narrativeUtils.js';
...
          {content.choices.map((choice, i) => {
            const cost = formatChoiceCosts(choice.effects?.costs);
            return (
              <button
                key={i}
                className="event-choice-btn"
                onClick={() => handleChoice(choice)}
              >
                <span>{choice.text}</span>
                {cost && <span className="event-choice-cost">{cost}</span>}
              </button>
            );
          })}
```

CSS, add to `.event-choice-btn` and a new rule:

```css
#narrative-event-panel .event-choice-btn {
  /* existing declarations stay */
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  column-gap: var(--grid-gap-medium);
}

/* margin-left: auto keeps the tag right-aligned, also when it wraps under
   the text on a narrow button. */
#narrative-event-panel .event-choice-cost {
  margin-left: auto;
  font-size: var(--font-size-small);
  opacity: 0.7;
}
```

**Step 4: Run, expect PASS.** Guard test (should pass): a choice with `effects: null` renders no `.event-choice-cost` (`container.querySelector('.event-choice-cost')` is null). Run `npm test -- tests/unit/narrative-panel-mobile.test.js tests/unit/narrative-panel-centered.test.js`.

**Step 5: Commit** — `git commit -m "feat(narrative): show choice costs on the choice buttons"`

---

### Task 12: Cheap-fuel choice drops its hand-written price

**Files:**
- Modify: `src/game/data/narrative-events.js:271`
- Test: `tests/unit/narrative-event-data.test.js:69-84`

**Step 1: Change the test.** Rename it to `'Deal costs half the local station price for the top-up'` and replace the last assertion with `expect(deal.text).toBe('"Deal."');`

**Step 2: Run, expect FAIL.**

**Step 3: Implement:** `text: '"Deal."',`

**Step 4: Run, expect PASS. Commit** — `git commit -m "feat(narrative): cheap fuel's price moves to the cost tag"`

---

### Task 13: Snacks rebalance

**Files:**
- Modify: `src/game/data/narrative-events.js:743-756`
- Test: `tests/unit/narrative-event-data.test.js`

**Step 1: Failing test:**

```js
  describe('passenger_family_children choices', () => {
    const event = NARRATIVE_EVENTS.find(
      (e) => e.id === 'passenger_family_children'
    );
    const choice = (text) => event.content.choices.find((c) => c.text === text);

    // Free cockpit reaches the 60 band from 50; only paid snacks reach it
    // from just below 50, after a drop.
    it('snacks cost more and please more than the cockpit', () => {
      expect(choice('Show them the cockpit.').effects).toEqual({
        costs: {},
        rewards: { passengerSatisfaction: 10 },
      });
      expect(choice('Give them some snacks.').effects).toEqual({
        costs: { credits: 10 },
        rewards: { passengerSatisfaction: 15 },
      });
    });
  });
```

**Step 2: Run, expect FAIL.**

**Step 3: Implement:** cockpit `passengerSatisfaction: 15` → `10`; snacks `10` → `15`.

**Step 4: Run, expect PASS. Commit** — `git commit -m "feat(narrative): snacks earn their price against the cockpit"`

---

### Task 14: Satisfaction toast in `App.jsx`

**Files:**
- Modify: `src/App.jsx` (module-level map, and a `useEffect` beside the exotic-matter one, ~line 185-217)
- Test: `tests/integration/app-notifications.integration.test.jsx` (new describe after `Exotic matter scanner feedback`)

**Step 1: Failing test:**

```js
  describe('Passenger satisfaction feedback', () => {
    it.each([
      ['delay', /Your passengers are unhappy about the delay\./],
      ['combat', /The fighting frightened your passengers\./],
      [
        'low_life_support',
        /Your passengers are uncomfortable\. Life support is low\./,
      ],
      ['happier', /Your passengers are happier\./],
      ['less_happy', /Your passengers are less happy\./],
    ])('shows a toast for %s', async (reason, message) => {
      renderApp();
      await navigateToOrbit();

      game.emit(EVENT_NAMES.PASSENGER_SATISFACTION_CHANGED, { reason });

      await waitFor(() => {
        expect(screen.getByText(message)).toBeInTheDocument();
      });
    });
  });
```

**Step 2: Run, expect FAIL** — `npm test -- tests/integration/app-notifications.integration.test.jsx -t "Passenger satisfaction"`.

**Step 3: Implement.** Module level in `App.jsx`:

```js
// No numbers: exact values are in the Cargo Manifest and on Job Complete.
const PASSENGER_MOOD_MESSAGES = {
  delay: 'Your passengers are unhappy about the delay.',
  combat: 'The fighting frightened your passengers.',
  low_life_support: 'Your passengers are uncomfortable. Life support is low.',
  happier: 'Your passengers are happier.',
  less_happy: 'Your passengers are less happy.',
};
```

In the component, beside the exotic-matter effect:

```js
  useEffect(() => {
    if (!game || !showInfo) return;
    const handleSatisfaction = ({ reason }) =>
      showInfo(PASSENGER_MOOD_MESSAGES[reason]);
    game.subscribe(
      EVENT_NAMES.PASSENGER_SATISFACTION_CHANGED,
      handleSatisfaction
    );
    return () =>
      game.unsubscribe(
        EVENT_NAMES.PASSENGER_SATISFACTION_CHANGED,
        handleSatisfaction
      );
  }, [game, showInfo]);
```

**Step 4: Run, expect PASS.**

**Step 5: Commit** — `git commit -m "feat(passengers): toast when passenger satisfaction changes"`

---

### Task 15: Docs, full suite, UAT

**Files:**
- Modify: `docs/plans/2026-02-20-passenger-system-design.md:29`

**Step 1:** Replace line 29 with:

```markdown
- Dropped for every passenger by `MissionManager.updatePassengerSatisfaction(event)`, by impact × the type's weight:
  - **delay**: any outcome with a day cost (distress Respond/Loot, engine "Call for help") and the emergency patch. One flat drop per event, whatever the days; the deadline already charges for the days.
  - **combat**: pirate hull damage only (combat choices, and the hit when the player can't pay).
  - **low life support**: a jump that leaves life support below 50%, once per jump.
```

**Step 2:** `npm run all`. Expected: lint, format, typecheck, tests, knip and dup all pass. Knip may flag nothing new; if it flags `modifyAllPassengerSatisfaction` or the new helper, check the usage before deleting anything.

**Step 3: Commit** — `git commit -m "docs(passengers): define what counts as a delay"`

**Step 4: UAT** (use the `ovid-uat` skill):
- Accept a passenger job, trigger a distress call, choose Respond. Expect the delay toast, and a lower satisfaction in the Cargo Manifest.
- Trigger `passenger_family_children` and `jump_salvage`. Check the tags (`₡10`, `2% fuel`) at desktop width and at about 570px, where the tag should wrap under the text and stay right-aligned.
- Pick snacks: expect "Your passengers are happier."
