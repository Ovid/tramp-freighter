# Cole Favor Jobs and Tier 6 Art Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Deliver Cole's favor jobs to the player as the debt design intended,
and ship all 19 Tier 6 images (goods icons, economic event scenes, Cole job
scenes).

**Architecture:** The checkpoint stores a pending favor in
`player.finance.pendingFavor`; a repeatable dock narrative offers it when the
job fits; a new `coleFavor` outcome key accepts or declines it. Every mission
failure goes through one `MissionManager.failMission` (ADR 0007). The art is a
`GoodIcon` component plus two event-scene placements.

**Tech Stack:** React 18, Vitest, Testing Library, plain JS managers behind
`GameCoordinator`.

**Design:** `docs/plans/2026-12-01-cole-favors-and-tier-6-art-design.md`.
**ADR:** `paad/adrs/0007-one-mission-fail-path.md`.

---

## Ground rules

- TDD, one failing test at a time: RED, then the least code for GREEN, then
  refactor. Never write two failing tests at once.
- Single test file: `npm test -- tests/unit/<file>`. The `--` matters.
- Before each commit: `npm run all`. It must pass with no warnings.
- Commits: plain `-m` strings, several `-m` flags for a body. No `$(`,
  backticks or heredocs (a hook blocks them). End with
  `-m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"`.
- Numbers go in `src/game/constants.js` (lint). Comments say why, not what.
- Tests use `createRealGame()` from `tests/test-utils.js`. A new game starts
  with Cole debt, so `game.debtManager.getFinance()` works at once.

Part A (tasks 1–10) is the favor flow. Part B (tasks 11–17) is the art.
Do them in order: task 15 depends on the Cole art from task 11 and the
offer from task 9.

---

## Part A: Cole's favor flow

### Task 1: Mr. Lisle, the full passenger

Without a `passenger` object, completing the `cole_passenger` job throws in
`calculatePassengerPayment` (`mission.passenger.satisfaction`).

**Files:**
- Modify: `src/game/data/cole-missions.js`
- Modify: `src/game/state/managers/debt.js` (`generateFavorMission`)
- Test: `tests/unit/cole-favor-missions.test.js` (create)

**Step 1: Write the failing test**

```js
import { describe, it, expect } from 'vitest';
import { createRealGame } from '../test-utils.js';

const MAX_TRIES = 200;

describe('Cole favor missions', () => {
  // The template is a seeded pick by day, so step the day until it lands
  function favorFrom(game, templateId) {
    for (let day = 0; day < MAX_TRIES; day++) {
      game.state.player.daysElapsed = day;
      const mission = game.debtManager.generateFavorMission();
      if (mission.id.startsWith(templateId)) return mission;
    }
    throw new Error(`No ${templateId} favor in ${MAX_TRIES} days`);
  }

  it("completes Mr. Lisle's job at the destination", () => {
    const game = createRealGame();
    const mission = favorFrom(game, 'cole_passenger');
    expect(game.acceptMission(mission).success).toBe(true);

    game.state.player.currentSystem = mission.requirements.destination;
    const result = game.completeMission(mission.id);

    expect(result.success).toBe(true);
  });
});
```

It matches on the id prefix, not `templateId`, because `templateId` doesn't
exist until step 3.

**Step 2: Run it**

Run: `npm test -- tests/unit/cole-favor-missions.test.js`
Expected: FAIL, `Cannot read properties of undefined (reading 'satisfaction')`.

**Step 3: Implement**

In `cole-missions.js`, import `PASSENGER_CONFIG` and give `cole_passenger` a
passenger:

```js
import { PASSENGER_CONFIG } from '@game/constants.js';
// ...
  {
    id: 'cole_passenger',
    // ...existing fields...
    passenger: {
      name: 'Mr. Lisle',
      type: 'business',
      satisfaction: PASSENGER_CONFIG.INITIAL_SATISFACTION,
      satisfactionWeights: {
        ...PASSENGER_CONFIG.TYPES.business.satisfactionWeights,
      },
      dialogue: ["Mr. Cole said you'd be discreet."],
    },
  },
```

In `generateFavorMission`, copy the template id (the offer and its art need
it) and a fresh copy of the passenger:

```js
    return {
      id: `${template.id}_${daysElapsed}_${...}`,
      templateId: template.id,
      // ...existing fields...
      missionCargo: template.missionCargo || null,
      ...(template.passenger && { passenger: { ...template.passenger,
        satisfactionWeights: { ...template.passenger.satisfactionWeights } } }),
      // ...
    };
```

**Step 4: Run it**: expect PASS. Then `npm test` to check nothing else broke.

**Step 5: Commit**

```bash
git add src/game/data/cole-missions.js src/game/state/managers/debt.js tests/unit/cole-favor-missions.test.js
git commit -m "fix(cole): give the discreet passenger job a passenger" -m "Completing it threw, because passenger payment reads the passenger's satisfaction. Favor missions also carry their template id, for the offer's art." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: `failMission`, deadline path first

A refactor under the existing deadline tests, then one new behaviour.

**Files:**
- Modify: `src/game/state/managers/mission.js`
- Test: `tests/unit/mission-deadlines.test.js` (existing, guards the refactor)

**Step 1: Refactor (no new test).** Add to `MissionManager`:

```js
  /**
   * Fails an active job: removes it and its cargo and applies every failure
   * penalty. All three ways a job fails come here, so a penalty added once
   * applies to all of them (ADR 0007). The caller emits MISSIONS_CHANGED, so
   * a batch emits once.
   *
   * @param {Object} mission - Active mission
   * @param {string} reason - Logged with each reputation change
   */
  failMission(mission, reason) {
    const missions = this.capabilities.getOwnState();
    missions.active = missions.active.filter((m) => m.id !== mission.id);
    missions.failed.push(mission.id);
    if (mission.missionCargo) this.removeMissionCargo(mission.id);

    const failure = mission.penalties?.failure ?? {};
    for (const [npcId, amount] of Object.entries(failure.rep ?? {})) {
      this.capabilities.modifyRep(npcId, amount, reason);
    }
    if (failure.karma) this.capabilities.modifyKarma(failure.karma, reason);
    for (const [faction, amount] of Object.entries(failure.faction ?? {})) {
      this.capabilities.modifyFactionRep(faction, amount, reason);
    }
    if (mission.source === 'cole') {
      this.capabilities.modifyColeRep(COLE_DEBT_CONFIG.REP_FAVOR_FAIL);
    }
  }
```

Rewrite the loop in `checkMissionDeadlines` to keep only the notice and call
`this.failMission(mission, 'mission_fail')`. Keep `missions.active = remaining`
before the loop (the filter in `failMission` is then a no-op).

**Step 2:** `npm test -- tests/unit/mission-deadlines.test.js tests/unit/mission-failure-notices.test.js`
Expected: PASS, unchanged.

**Step 3: Commit**

```bash
git commit -am "refactor(missions): fail an expired job through one failMission" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 3: Lost cargo fails a Cole job with the Cole penalty

**Files:**
- Modify: `src/game/state/managers/mission.js` (`failMissionsDueToCargoLoss`)
- Test: `tests/unit/mission-cargo-loss-penalties.test.js`

**Step 1: Write the failing test** (add to the existing `describe`):

```js
  it('costs Cole rep when a Cole job loses its package', () => {
    const state = gsm.state;
    state.missions.active = [
      {
        id: 'cole_courier_1',
        type: 'delivery',
        source: 'cole',
        missionCargo: { good: 'sealed_package', quantity: 1 },
      },
    ];
    state.ship.cargo = [];
    const coleSpy = vi.spyOn(gsm.debtManager, 'modifyColeRep');

    gsm.failMissionsDueToCargoLoss();

    expect(coleSpy).toHaveBeenCalledWith(COLE_DEBT_CONFIG.REP_FAVOR_FAIL);
  });
```

Import `COLE_DEBT_CONFIG` from `'../../src/game/constants.js'`.

**Step 2:** run the file. Expected: FAIL, spy not called.

**Step 3: Implement.** In `failMissionsDueToCargoLoss`, keep the split into
`toFail`/`toKeep`, then:

```js
    for (const mission of toFail) {
      this.failMission(mission, 'mission_cargo_confiscated');
    }
```

Delete the old per-mission penalty loop and the `missions.active = toKeep`
line (`failMission` removes each one). `toKeep` is now unused; drop it.

**Step 4:** run the file, then `npm test`. Expected: PASS.

**Step 5: Commit**

```bash
git commit -am "fix(cole): losing a Cole job's cargo costs Cole rep" -m "Lost cargo now fails the job through failMission, like a missed deadline." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 4: A kidnapped passenger's job fails, even a Cole one

`OutcomeManager` calls `abandonMission`, which refuses Cole jobs
(`abandonable: false`), so a kidnapped Mr. Lisle stays aboard.

**Files:**
- Modify: `src/game/state/managers/mission.js` (add `failMissionById`)
- Modify: `src/game/state/game-coordinator.js` (facade + outcome capabilities)
- Modify: `src/game/state/managers/outcome.js`
- Modify: `src/game/state/capabilities.js` (`OutcomeCapabilities`)
- Test: `tests/unit/outcome-manager.test.js`

**Step 1: Write the failing test:**

```js
  it('fails a kidnapped passenger job even when it cannot be abandoned', () => {
    game.state.missions.active.push({
      id: 'cole_passenger_1',
      type: 'passenger',
      source: 'cole',
      abandonable: false,
      requirements: { destination: 1, deadline: 14 },
      passenger: { name: 'Mr. Lisle', type: 'business', satisfaction: 50,
        satisfactionWeights: {} },
    });

    game.applyEncounterOutcome({
      costs: { kidnappedPassengerId: 'cole_passenger_1' },
    });

    expect(game.state.missions.active.map((m) => m.id)).not.toContain(
      'cole_passenger_1'
    );
    expect(game.state.missions.failed).toContain('cole_passenger_1');
  });
```

**Step 2:** `npm test -- tests/unit/outcome-manager.test.js`. Expected: FAIL.

**Step 3: Implement.**

`MissionManager`:

```js
  failMissionById(missionId, reason) {
    const missions = this.capabilities.getOwnState();
    const mission = missions.active.find((m) => m.id === missionId);
    if (!mission) return;
    this.failMission(mission, reason);
    this.capabilities.emit(EVENT_NAMES.MISSIONS_CHANGED, { ...missions });
    this.capabilities.markDirty();
  }
```

`GameCoordinator`: add `failMissionById(id, reason)` delegating to the
manager, next to `abandonMission`. In the `OutcomeManager` capabilities,
replace `abandonMission` with
`failMissionById: (...args) => this.failMissionById(...args)`. Update the
`OutcomeCapabilities` typedef the same way.

`OutcomeManager.applyCosts`:

```js
    if (costs.kidnappedPassengerId) {
      caps.failMissionById(costs.kidnappedPassengerId, 'passenger_kidnapped');
      // ...existing kidnap faction and karma penalties stay...
```

Note the behaviour change for ordinary passenger jobs: a kidnapping now also
applies the job's own `penalties.failure` (civilians −3), as a missed
deadline does. That is the point of one fail path; say so in the commit.

**Step 4:** run the file, then `npm test`. Fix any existing kidnap test that
spied on `abandonMission` so it checks the job is failed instead.

**Step 5: Commit**

```bash
git commit -am "fix(missions): a kidnapping fails the passenger's job" -m "It called abandonMission, which refuses jobs that can't be abandoned, so Cole's passenger stayed aboard after being seized. A kidnapping now goes through failMission, so it also applies the job's own failure penalty, as a missed deadline does." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 5: A failed mandatory job adds heat

**Files:**
- Modify: `src/game/state/managers/debt.js` (add `addHeat`)
- Modify: `src/game/state/managers/mission.js` (`failMission`)
- Modify: `src/game/state/game-coordinator.js` (MissionManager capabilities)
- Modify: `src/game/state/capabilities.js` (`MissionCapabilities`)
- Test: `tests/unit/cole-favor-missions.test.js`

**Step 1: Write the failing test:**

```js
  it('adds heat when a mandatory Cole job fails', () => {
    const game = createRealGame();
    const finance = game.debtManager.getFinance();
    const heat = finance.heat;
    game.state.missions.active.push({
      id: 'cole_intimidation_1',
      type: 'delivery',
      source: 'cole',
      mandatory: true,
      requirements: { destination: 1, deadline: 21 },
      deadlineDay: 0,
    });
    game.state.player.daysElapsed = 1;

    game.checkMissionDeadlines();

    expect(finance.heat).toBe(heat + COLE_DEBT_CONFIG.HEAT_FAIL_MANDATORY);
  });
```

(Add `import { COLE_DEBT_CONFIG } from '@game/constants.js';`. If
`checkMissionDeadlines` is not on the
coordinator, call `game.missionManager.checkMissionDeadlines()`.)

**Step 2:** run. Expected: FAIL, heat unchanged.

**Step 3: Implement.**

`DebtManager`:

```js
  /** Heat from outside the debt itself, such as a failed mandatory favor. */
  addHeat(delta) {
    // With no debt there is no heat to raise; paying off resets it to 0
    if (this.getDebt() === 0) return;
    this.updateHeat(delta);
    this.emitFinanceChanged();
    this.capabilities.markDirty();
  }
```

MissionManager capability in the coordinator:
`addColeHeat: (delta) => this.debtManager.addHeat(delta),` and the typedef
line `@property {function(number): void} addColeHeat`.

In `failMission`, inside the `source === 'cole'` branch:

```js
      if (mission.mandatory) {
        this.capabilities.addColeHeat(COLE_DEBT_CONFIG.HEAT_FAIL_MANDATORY);
      }
```

**Step 4:** run, then `npm test`. Expected: PASS.

**Step 5: Commit**

```bash
git commit -am "feat(cole): a failed mandatory favor adds heat" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 6: Saves accept `pendingFavor`

**Files:**
- Modify: `src/game/state/state-validators.js` (`isValidFinance`)
- Test: `tests/unit/state-validators.test.js`

**Step 1: Write the failing test** (new `describe` at the end):

```js
  describe('finance.pendingFavor', () => {
    function stateWith(pendingFavor) {
      const game = createRealGame();
      game.state.player.finance = {
        ...game.debtManager.getFinance(),
        pendingFavor,
      };
      return game.state;
    }

    it('accepts a pending favor', () => {
      expect(
        validateStateStructure(
          stateWith({ mission: { id: 'cole_courier_1' }, mandatory: false })
        )
      ).toBe(true);
    });
  });
```

Import `createRealGame` from `'../test-utils.js'`.

**Step 2:** run. Expected: FAIL (`isNumber` rejects the object).

**Step 3: Implement** in `isValidFinance`:

```js
    if (key === 'pendingFavor')
      return (
        value === null ||
        (isPlainObject(value) &&
          isPlainObject(value.mission) &&
          typeof value.mandatory === 'boolean')
      );
```

**Step 4:** run. PASS. Then add, one at a time (each should pass at once;
they pin the edges): `null` is accepted; `{ mission: 'x', mandatory: true }`
is rejected; `{ mission: {}, mandatory: 'yes' }` is rejected.

**Step 5: Commit**

```bash
git commit -am "feat(saves): accept a pending Cole favor in finance" -m "Old saves lack the field and read as no favor pending." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 7: Checkpoints store, settle and clear the favor

**Files:**
- Modify: `src/game/constants.js` (`REP_DECLINE_FAVOR: -2` in `COLE_DEBT_CONFIG`)
- Modify: `src/game/state/managers/debt.js`
- Modify: `src/game/state/game-coordinator.js` (DebtManager capabilities)
- Modify: `src/game/state/capabilities.js` (`DebtCapabilities`)
- Test: `tests/unit/cole-favor-checkpoint.test.js` (create)

Shared setup for this file:

```js
import { describe, it, expect, beforeEach } from 'vitest';
import { COLE_DEBT_CONFIG } from '@game/constants.js';
import { createRealGame } from '../test-utils.js';

let game;
let finance;

// Puts the game at a due checkpoint with the given heat. A missed payment
// adds HEAT_MISSED_CHECKPOINT first, so pick heat that stays in its tier.
function atCheckpoint(heat) {
  finance.heat = heat;
  game.state.player.daysElapsed = finance.nextCheckpoint;
}

const HIGH = COLE_DEBT_CONFIG.HEAT_TIER_MEDIUM_MAX + 1;
const CRITICAL = COLE_DEBT_CONFIG.HEAT_TIER_HIGH_MAX + 1;

beforeEach(() => {
  game = createRealGame();
  finance = game.debtManager.getFinance();
});
```

Each step below is one RED → GREEN → run-all cycle. Write one test, watch it
fail, write the code, watch it pass, then the next.

**7a. Stores a favor at high heat.**

```js
it('stores an optional favor at high heat', () => {
  atCheckpoint(HIGH);
  game.debtManager.checkCheckpoint();
  expect(finance.pendingFavor.mandatory).toBe(false);
  expect(finance.pendingFavor.mission.source).toBe('cole');
});
```

Implement at the end of `checkCheckpoint`:

```js
    if (requiresFavor) {
      result.favorMission = this.generateFavorMission();
      finance.pendingFavor = {
        mission: result.favorMission,
        mandatory: favorMandatory,
      };
    }
```

Move `this.emitFinanceChanged()` below this so the emit carries the favor.

**7b. Mandatory at critical.** Test `atCheckpoint(CRITICAL)` →
`pendingFavor.mandatory === true`. It should pass already; if it does, keep
it as a pin and move on.

**7c. None at medium.** `atCheckpoint(COLE_DEBT_CONFIG.HEAT_TIER_LOW_MAX + 1)`
→ `finance.pendingFavor` is falsy. Pin.

**7d. No new favor while a Cole job is active.**

```js
it('offers no favor while a Cole job is active', () => {
  game.state.missions.active.push({ id: 'cole_courier_0', source: 'cole',
    type: 'delivery', requirements: { destination: 1, deadline: 21 } });
  atCheckpoint(CRITICAL);
  game.debtManager.checkCheckpoint();
  expect(finance.pendingFavor ?? null).toBeNull();
});
```

Implement: DebtManager capability
`getActiveMissions: () => this.state.missions?.active ?? [],` (typedef too),
and

```js
    // Critical checkpoints come every 7 days and favors run 14–21, so a new
    // one while the last is running would stack unpaid jobs in every slot
    const coleJobActive = this.capabilities
      .getActiveMissions()
      .some((m) => m.source === 'cole');
    if (requiresFavor && !coleJobActive) { ... }
```

**7e. An unanswered optional favor is declined at the next checkpoint.**

```js
it('declines an unanswered favor at the next checkpoint', () => {
  finance.pendingFavor = { mission: { id: 'x', source: 'cole' }, mandatory: false };
  atCheckpoint(COLE_DEBT_CONFIG.HEAT_TIER_LOW_MAX + 1);
  const heat = finance.heat;
  const repBefore = game.getNPCState(COLE_DEBT_CONFIG.COLE_NPC_ID).rep;

  game.debtManager.checkCheckpoint();

  expect(finance.heat).toBe(
    heat + COLE_DEBT_CONFIG.HEAT_MISSED_CHECKPOINT + COLE_DEBT_CONFIG.HEAT_DECLINE_FAVOR
  );
  expect(game.getNPCState(COLE_DEBT_CONFIG.COLE_NPC_ID).rep).toBe(
    repBefore + COLE_DEBT_CONFIG.REP_MISSED_CHECKPOINT + COLE_DEBT_CONFIG.REP_DECLINE_FAVOR
  );
});
```

(If `getNPCState` is named differently, use whatever the other Cole rep tests
use, for example in `tests/unit/cole-interest-discount.test.js`.)

Implement: add `REP_DECLINE_FAVOR: -2` to `COLE_DEBT_CONFIG` beside
`REP_FAVOR_FAIL`, then in `DebtManager`:

```js
  /** The player turned Cole down, by button or by ignoring him. */
  declineFavor() {
    const finance = this.getFinance();
    if (!finance.pendingFavor) return;
    this.updateHeat(COLE_DEBT_CONFIG.HEAT_DECLINE_FAVOR);
    this.modifyColeRep(COLE_DEBT_CONFIG.REP_DECLINE_FAVOR);
    finance.pendingFavor = null;
    this.emitFinanceChanged();
    this.capabilities.markDirty();
  }

  // Ignoring Cole costs what refusing him costs, so stalling is never cheaper
  settlePendingFavor() {
    const finance = this.getFinance();
    if (!finance.pendingFavor) return;
    if (!finance.pendingFavor.mandatory) {
      this.declineFavor();
      return;
    }
    // A mandatory favor can't be refused, so ignoring it is failing it
    this.updateHeat(COLE_DEBT_CONFIG.HEAT_FAIL_MANDATORY);
    this.modifyColeRep(COLE_DEBT_CONFIG.REP_FAVOR_FAIL);
    finance.pendingFavor = null;
  }
```

Call `this.settlePendingFavor()` in `checkCheckpoint` right after the two
early returns, before the missed-payment check, so its heat counts toward
this checkpoint's tier.

**7f. An unanswered mandatory favor costs what a failed job costs.** Same
shape as 7e with `mandatory: true`; expect heat
`+ HEAT_MISSED_CHECKPOINT + HEAT_FAIL_MANDATORY`, Cole rep
`+ REP_MISSED_CHECKPOINT + REP_FAVOR_FAIL`, and `pendingFavor` null. Write 7f
before adding the `modifyColeRep` line to `settlePendingFavor`, so it fails
first.

**7g. Paying off the debt clears the favor.**

```js
it('clears a pending favor when the debt is paid off', () => {
  finance.pendingFavor = { mission: { id: 'x' }, mandatory: false };
  game.state.player.credits = game.state.player.debt * 2;
  game.debtManager.makePayment(game.state.player.debt);
  expect(finance.pendingFavor).toBeNull();
});
```

If the early-repayment fee makes the full payment fail, raise credits further
or set `game.state.player.daysElapsed` past the fee window; read
`isEarlyRepayment()` to see which.

Implement: in `makePayment`, inside `if (this.getDebt() === 0) {`, add
`finance.pendingFavor = null;`.

**7h. `acceptFavor`.**

```js
it('accepting a favor starts the job, marked mandatory, and clears it', () => {
  atCheckpoint(CRITICAL);
  game.debtManager.checkCheckpoint();
  const { mission } = finance.pendingFavor;

  expect(game.debtManager.acceptFavor().success).toBe(true);

  const active = game.state.missions.active.find((m) => m.id === mission.id);
  expect(active.mandatory).toBe(true);
  expect(finance.pendingFavor).toBeNull();
});
```

Implement: DebtManager capability
`acceptMission: (mission) => this.missionManager.acceptMission(mission),`
(typedef too), and

```js
  getPendingFavor() {
    return this.getFinance().pendingFavor ?? null;
  }

  acceptFavor() {
    const finance = this.getFinance();
    const pending = finance.pendingFavor;
    if (!pending) return { success: false, reason: 'No favor pending.' };
    const result = this.capabilities.acceptMission({
      ...pending.mission,
      mandatory: pending.mandatory,
    });
    if (result.success) {
      finance.pendingFavor = null;
      this.emitFinanceChanged();
      this.capabilities.markDirty();
    }
    return result;
  }
```

**Commit** after 7h (or after each sub-step if you prefer smaller commits):

```bash
git add -A src tests
git commit -m "feat(cole): checkpoints offer, settle and clear a favor" -m "High and critical checkpoints store a pending favor unless a Cole job is running. An unanswered favor is settled at the next checkpoint: declined for an optional one, +15 heat for a mandatory one. Paying off the debt clears it." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 8: The `coleFavor` outcome key

**Files:**
- Modify: `src/game/state/managers/outcome.js`
- Modify: `src/game/state/game-coordinator.js` (OutcomeManager capabilities)
- Modify: `src/game/state/capabilities.js` (`OutcomeCapabilities`)
- Test: `tests/unit/outcome-manager.test.js`

**Step 1: Failing test (accept):**

```js
  it('coleFavor accept starts the pending job', () => {
    const finance = game.debtManager.getFinance();
    const mission = game.debtManager.generateFavorMission();
    finance.pendingFavor = { mission, mandatory: false };

    game.applyEncounterOutcome({ rewards: { coleFavor: 'accept' } });

    expect(game.state.missions.active.map((m) => m.id)).toContain(mission.id);
  });
```

**Step 2:** run, FAIL.

**Step 3:** capability
`resolveColeFavor: (choice) => choice === 'accept' ? this.debtManager.acceptFavor() : this.debtManager.declineFavor(),`
(typedef `@property {function('accept'|'decline'): void} resolveColeFavor`),
and in `apply`, inside `if (outcome.rewards)`:

```js
      if (rewards.coleFavor) {
        caps.resolveColeFavor(rewards.coleFavor);
      }
```

**Step 4:** PASS. Then the decline test (heat +5, `pendingFavor` null); it
should pass at once.

**Step 5: Commit**

```bash
git commit -am "feat(cole): narrative choices accept or decline a favor" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 9: The offer narrative

**Files:**
- Modify: `src/game/constants.js` (`CONDITION_TYPES.COLE_FAVOR_OFFERABLE: 'cole_favor_offerable'`)
- Modify: `src/game/event-conditions.js`
- Modify: `src/game/state/managers/encounter-trigger.js` (dock context)
- Modify: `src/game/state/game-coordinator.js` (`canOfferColeFavor`, trigger capability)
- Modify: `src/game/state/capabilities.js` (`EncounterTriggerCapabilities`)
- Modify: `src/game/data/cole-missions.js` (`offer` lines, `buildColeFavorOffer`)
- Modify: `src/game/data/narrative-events.js`
- Test: `tests/unit/event-conditions.test.js`, `tests/unit/cole-favor-offer.test.js` (create)

**9a. Condition.** Test in `event-conditions.test.js`:

```js
  describe('cole_favor_offerable', () => {
    const condition = { type: CONDITION_TYPES.COLE_FAVOR_OFFERABLE };
    it('passes only when the dock says the favor fits', () => {
      expect(evaluateCondition(condition, baseState, { coleFavorOfferable: true })).toBe(true);
      expect(evaluateCondition(condition, baseState, {})).toBe(false);
    });
  });
```

Implement the constant and the case
`case CONDITION_TYPES.COLE_FAVOR_OFFERABLE: return context.coleFavorOfferable === true;`.
The fit check needs `validateAcceptMission`, which is manager logic, not
state, so the dock hands in the answer rather than the condition copying it.

**9b. Dock context.** Test in `cole-favor-offer.test.js`:

```js
import { describe, it, expect, vi } from 'vitest';
import { EVENT_NAMES } from '@game/constants.js';
import { createRealGame } from '../test-utils.js';

describe('Cole favor offer', () => {
  function withPendingFavor({ mandatory = false } = {}) {
    const game = createRealGame();
    const mission = game.debtManager.generateFavorMission();
    game.debtManager.getFinance().pendingFavor = { mission, mandatory };
    return { game, mission };
  }

  function dock(game) {
    const shown = vi.fn();
    game.subscribe(EVENT_NAMES.NARRATIVE_EVENT_TRIGGERED, shown);
    game.emit(EVENT_NAMES.DOCKED, { systemId: game.state.player.currentSystem });
    return shown.mock.calls.map(([event]) => event);
  }

  it('offers a pending favor on dock', () => {
    const { game } = withPendingFavor();
    expect(dock(game).map((e) => e.id)).toContain('cole_favor_offer');
  });
});
```

(If docking narratives fire through a different path in tests, copy the
dock setup from `tests/unit/debt-cleared-narrative.test.js` or another dock
narrative test.)

Implement:

- Coordinator method:

  ```js
  // A favor is offered only when taking it would succeed. Its destination was
  // picked at the checkpoint, before the jump that brought us here, so an
  // offer made at the destination would be a job done on the spot.
  canOfferColeFavor() {
    const pending = this.debtManager.getPendingFavor();
    return (
      pending !== null &&
      this.getCurrentSystem().id !== pending.mission.requirements.destination &&
      this.missionManager.validateAcceptMission(pending.mission).valid
    );
  }
  ```

- `EncounterTriggerManager` capability `canOfferColeFavor: () => this.canOfferColeFavor()`,
  typedef line, and in the `DOCKED` subscriber:

  ```js
      this.trigger('dock', {
        system: data.systemId,
        coleFavorOfferable: capabilities.canOfferColeFavor(),
      });
  ```

- In `cole-missions.js`, an `offer` line per template (Cole's voice):
  - `cole_courier`: `"A small package. It goes where I say, it arrives sealed, and you never wonder what's in it."`
  - `cole_passenger`: `"A friend of mine needs a ride. He likes quiet, and so do I."`
  - `cole_intimidation`: `"Nothing to carry. Just dock where I tell you. They'll know who sent you."`

  and the builder:

  ```js
  /**
   * The offer narrative's content for a pending favor. A mandatory favor
   * has no way to say no.
   */
  export function buildColeFavorOffer({ mission, mandatory }) {
    const template = COLE_FAVOR_MISSIONS.find((t) => t.id === mission.templateId);
    const choices = [
      { text: 'Take the job.', next: null,
        effects: { costs: {}, rewards: { coleFavor: 'accept' } } },
    ];
    if (!mandatory) {
      choices.push({ text: 'Not this time.', next: null,
        effects: { costs: {}, rewards: { coleFavor: 'decline' } } });
    }
    return {
      text: [
        template.offer,
        mission.description,
        `Destination: ${mission.destination.name}. ${mission.requirements.deadline} days.`,
        ...(mandatory ? ['"This isn\'t a request."'] : []),
      ],
      art: `scene/${mission.templateId}`,
      choices,
    };
  }
  ```

- In `narrative-events.js`, beside the other Cole event:

  ```js
  {
    id: 'cole_favor_offer',
    type: 'dock',
    category: 'narrative',
    trigger: {
      system: null,
      condition: { type: CONDITION_TYPES.COLE_FAVOR_OFFERABLE },
      chance: 1.0,
    },
    once: false,
    cooldown: 0,
    // Only one dock narrative shows per dock, and a critical favor may get
    // only two or three docks before the checkpoint settles it
    priority: NARRATIVE_PRIORITY_COLE_FAVOR,
    generateContent(state) {
      return buildColeFavorOffer(state.player.finance.pendingFavor);
    },
    // Shown only if generation is skipped; the data tests require content
    content: {
      text: ['A message from Marcus Cole is waiting for you.'],
      speaker: 'Marcus Cole',
      art: 'scene/cole_courier',
      mood: 'neutral',
      choices: [
        { text: 'Take the job.', next: null,
          effects: { costs: {}, rewards: { coleFavor: 'accept' } } },
      ],
    },
  },
  ```

**9c–9f.** One at a time in `cole-favor-offer.test.js`:

- 9c: no offer when the job doesn't fit (fill `missions.active` with three
  non-Cole jobs) → `dock(game)` has no `cole_favor_offer`.
- 9d: a mandatory favor has one choice, an optional one has two
  (read `content.choices` from the emitted event).
- 9e: `content.art` is `scene/${mission.templateId}`.
- 9f: the offer wins a dock over a `HIGH` event: make
  `dock_barnards_first` eligible (dock at system 4 for the first time, with
  `currentSystem = 4` set before generating the favor) and check the emitted
  event is `cole_favor_offer`.

Each should pass at once or need only a small fix; if 9f fails, the priority
is wrong.

**Commit:**

```bash
git add -A src tests
git commit -m "feat(cole): offer a pending favor when the player docks" -m "A repeatable, top-priority dock narrative shows Cole's message, the job and its art. It fires only when the job would be accepted, and a mandatory favor has no decline." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 10: Part A full run

Run `npm run all`. Fix anything it reports (knip may flag `abandonMission`
in outcome typedefs if still referenced; remove dead capability lines).
Commit fixes, if any, as `chore(cole): lint and dead-code fixes`.

---

## Part B: Tier 6 art

### Task 11: Import the images

**Files:**
- Add: `images/icon/commodity_*.png` (6), `images/icon/cargo_*.png` (7),
  `images/scene/event_*.png` (3), `images/scene/cole_*.png` (3)
- Modify: `scripts/build-portraits.sh`
- Add: the matching `public/portraits/**.webp`
- Test: `tests/unit/portrait-assets.test.js`

**Step 1: Failing test.** In `portrait-assets.test.js`, import
`COMMODITY_TYPES`, `MISSION_CARGO_TYPES`, `COLE_FAVOR_MISSIONS` and
`EconomicEventsSystem` (path: `src/game/game-events.js`), and add:

```js
  it.each(COMMODITY_TYPES)('has an icon for commodity %s', (id) => {
    expect(portraitExists('icon', `commodity_${id}`)).toBe(true);
  });

  it.each([
    ...MISSION_CARGO_TYPES.legal,
    ...MISSION_CARGO_TYPES.illegal,
    ...COLE_FAVOR_MISSIONS.flatMap((t) => (t.missionCargo ? [t.missionCargo.good] : [])),
  ])('has an icon for job cargo %s', (id) => {
    expect(portraitExists('icon', `cargo_${id}`)).toBe(true);
  });

  it.each(Object.keys(EconomicEventsSystem.EVENT_TYPES))(
    'has a scene for economic event %s',
    (id) => {
      expect(portraitExists('scene', `event_${id}`)).toBe(true);
    }
  );

  it.each(COLE_FAVOR_MISSIONS.map((t) => t.id))('has a scene for %s', (id) => {
    expect(portraitExists('scene', id)).toBe(true);
  });
```

**Step 2:** `npm test -- tests/unit/portrait-assets.test.js`. Expected: 19
failures.

**Step 3: Import.**

```bash
cp ~/Downloads/images/icon/*.png images/icon/
cp ~/Downloads/images/scene/*.png images/scene/
```

In `scripts/build-portraits.sh`, widen the banner rule:

```bash
    scene/station_* | scene/service_* | scene/event_*) dims=(768 768) ;;
```

Then run `scripts/build-portraits.sh` (needs `cwebp`; `brew install webp`).
It rewrites every WebP; `git status` should show only the 19 new ones. If an
existing WebP shows as modified, `git checkout` it: only new art belongs in
this commit.

**Step 4:** run the test. Expected: PASS.

**Step 5: Commit**

```bash
git add images public/portraits scripts/build-portraits.sh tests/unit/portrait-assets.test.js
git commit -m "feat(art): add the Tier 6 goods, event and Cole job art" -m "Economic event scenes build at 768 px, like the other banners." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 12: `GoodIcon`

**Files:**
- Modify: `src/features/portraits/portrait-url.js` (`getGoodIconUrl`)
- Create: `src/features/portraits/GoodIcon.jsx`
- Modify: `css/panel/portrait.css`
- Test: `tests/unit/good-icon.test.jsx` (create)

The key lookup lives in `portrait-url.js`, not the `.jsx`, so the component
file exports only a component (react-refresh lint).

**Step 1: Failing test:**

```jsx
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { GoodIcon } from '@features/portraits/GoodIcon.jsx';

const src = (container) => container.querySelector('img')?.getAttribute('src');

describe('GoodIcon', () => {
  afterEach(cleanup);

  it('shows a commodity icon', () => {
    const { container } = render(<GoodIcon good="grain" />);
    expect(src(container)).toBe('/portraits/icon/commodity_grain.webp');
  });
});
```

**Step 2:** FAIL (module not found).

**Step 3: Implement.** `portrait-url.js`:

```js
import { COMMODITY_TYPES, MISSION_CARGO_TYPES } from '@game/constants.js';
import { COLE_FAVOR_MISSIONS } from '@game/data/cole-missions.js';

const JOB_CARGO = new Set([
  ...MISSION_CARGO_TYPES.legal,
  ...MISSION_CARGO_TYPES.illegal,
  ...COLE_FAVOR_MISSIONS.flatMap((t) => (t.missionCargo ? [t.missionCargo.good] : [])),
]);

/** The icon for a good or job cargo id, or null for an unknown one. */
export function getGoodIconUrl(good) {
  if (COMMODITY_TYPES.includes(good)) {
    return getPortraitUrl('icon', `commodity_${good}`);
  }
  if (JOB_CARGO.has(good)) return getPortraitUrl('icon', `cargo_${good}`);
  return null;
}
```

`GoodIcon.jsx`:

```jsx
import { Portrait } from './Portrait.jsx';
import { getGoodIconUrl } from './portrait-url.js';

/**
 * A good's icon, drawn inline before its name. Decorative: the name is
 * always beside it.
 */
export function GoodIcon({ good }) {
  const src = getGoodIconUrl(good);
  if (!src) return null;
  return <Portrait src={src} className="good-icon" />;
}
```

`portrait.css`, after `.portrait-thumb`:

```css
/* Inline before a good's name; fixed size so lazy loading doesn't shift
   the row */
.good-icon {
  display: inline-block;
  width: 32px;
  height: 32px;
  margin-right: 8px;
  vertical-align: middle;
  object-fit: cover;
  border: 1px solid var(--color-primary);
}
```

**Step 4:** PASS. Then, one at a time: `sealed_package` →
`cargo_sealed_package.webp`; `unmarked_crates` → `cargo_unmarked_crates.webp`;
`'nonsense'` renders no `img`.

**Step 5: Commit**

```bash
git add src/features/portraits tests/unit/good-icon.test.jsx css/panel/portrait.css
git commit -m "feat(art): add a GoodIcon for goods and job cargo" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 13: Icons in the Trade panel

**Files:**
- Modify: `src/features/trade/TradePanel.jsx` (lines 193, 321, 448)
- Test: `tests/unit/good-icon-panels.test.jsx` (create)

**Step 1: Failing test:**

```jsx
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { TradePanel } from '@features/trade/TradePanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

const srcs = (root) =>
  [...root.querySelectorAll('img')].map((img) => img.getAttribute('src'));

describe('good icons in panels', () => {
  afterEach(cleanup);

  it('Trade shows an icon for each market good and cargo stack', () => {
    const game = createRealGame();
    game.state.player.currentSystem = 0;
    game.state.ship.upgrades.push('smuggler_panels');
    game.state.ship.cargo = [{ good: 'grain', qty: 2, buyPrice: 10 }];
    game.state.ship.hiddenCargo = [{ good: 'ore', qty: 1, buyPrice: 10 }];

    render(<TradePanel onClose={() => {}} />, { wrapper: createWrapper(game) });

    expect(srcs(document.getElementById('market-goods'))).toContain(
      '/portraits/icon/commodity_tritium.webp'
    );
    expect(srcs(document.body)).toEqual(
      expect.arrayContaining([
        '/portraits/icon/commodity_grain.webp',
        '/portraits/icon/commodity_ore.webp',
      ])
    );
  });
});
```

**Step 2:** FAIL.

**Step 3:** import `GoodIcon` and put `<GoodIcon good={goodType} />` (market)
or `<GoodIcon good={stack.good} />` (cargo, hidden cargo) first inside each
name `div`.

**Step 4:** PASS. **Step 5:** commit
`feat(art): show good icons in the Trade panel`.

---

### Task 14: Icons everywhere else a good is named

One RED → GREEN per panel, each test added to `good-icon-panels.test.jsx`,
copying the render setup from the panel's existing test:

| Panel | Line | Icon for | Existing test to copy setup from |
|---|---|---|---|
| `missions/MissionBoardPanel.jsx` | 114 | `mission.missionCargo.good` | `tests/unit/mission-cargo-display.test.js` / `job-board-naming.test.jsx` |
| `missions/MissionBoardPanel.jsx` | 124 | `mission.requirements.cargo` | same |
| `cargo/CargoManifestPanel.jsx` | 180 | `cargoEntry.good` | `tests/unit/cargo-manifest-panel.test.jsx` |
| `info-broker/InfoBrokerPanel.jsx` | 199 | `commodity` | `tests/unit/info-broker-purchase-feedback.test.jsx` |
| `danger/InspectionPanel.jsx` | 124 | `item.good` | `tests/unit/inspection-flee-preview.test.jsx` |
| `cargo-storage/CargoStoragePicker.jsx` | 82 (the `stack-name` div) | `stack.good` | its existing test, if any; else render it with a `stacks` prop |
| `hud/ActiveMissions.jsx` | 89 | `cargoProgress.good` | `tests/unit/active-missions-deadline.test.jsx` |

The icon goes first inside the element that holds the name. Each test
asserts the expected `/portraits/icon/...webp` is among the panel's `img`
sources. Commit after each panel, or after the table, with
`feat(art): show good icons wherever a good is named`.

---

### Task 15: Event scene in System Info connections

**Files:**
- Modify: `src/features/navigation/SystemPanel.jsx` (lines 426–430)
- Test: `tests/unit/good-icon-panels.test.jsx` (or `system-panel-event-art.test.jsx`)

**Step 1: Failing test** (render setup from
`tests/property/system-panel.property.test.jsx`):

```jsx
it('System Info shows the event scene on a connection row', () => {
  const game = createRealGame({ navigation: true });
  game.state.ship.upgrades.push('advanced_sensors');
  vi.spyOn(game, 'getActiveEventForSystem').mockReturnValue({
    type: 'festival', systemId: 1, endDay: 999,
  });

  render(
    <GameProvider game={game}>
      <StarmapProvider value={noopStarmap}>
        <SystemPanel viewingSystemId={game.state.player.currentSystem}
          onClose={() => {}} onJumpStart={() => {}} onJumpComplete={() => {}} />
      </StarmapProvider>
    </GameProvider>
  );

  expect(srcs(document.body)).toContain('/portraits/scene/event_festival.webp');
});
```

**Step 2:** FAIL.

**Step 3:** replace the `📊` span with

```jsx
<Portrait
  src={getPortraitUrl('scene', `event_${destinationEvent.type}`)}
  className="portrait-thumb"
/>
```

and import `Portrait` and `getPortraitUrl`. Remove any `.event-icon` CSS rule
that now has no element (check `css/panel/system-panel.css:154` and
`css/system-event-info.css:21`; delete only if nothing else uses the class:
`grep -rn "event-icon" src`).

**Step 4:** PASS. **Step 5:** commit
`feat(art): show the event scene on System Info connections`.

---

### Task 16: Event banner in Trade

**Files:**
- Modify: `src/features/trade/TradePanel.jsx` (banner at line 168)
- Test: `tests/unit/good-icon-panels.test.jsx`

**Step 1: Failing test:**

```jsx
it('Trade shows the current event as its banner, with its details', () => {
  const game = createRealGame();
  game.state.player.currentSystem = 0;
  vi.spyOn(game, 'getActiveEventForSystem').mockReturnValue({
    type: 'mining_strike', systemId: 0, endDay: game.state.player.daysElapsed + 3,
  });

  render(<TradePanel onClose={() => {}} />, { wrapper: createWrapper(game) });

  expect(srcs(document.body)).toContain('/portraits/scene/event_mining_strike.webp');
  expect(srcs(document.body)).not.toContain('/portraits/scene/service_trade.webp');
  expect(screen.getByText(/Mining Strike/)).toBeInTheDocument();
  expect(screen.getByText(/3 days remaining/)).toBeInTheDocument();
});
```

**Step 2:** FAIL.

**Step 3:** in `TradePanel`, add `useGame` (from `@context/GameContext.jsx`)
and subscribe to `EVENT_NAMES.ACTIVE_EVENTS_CHANGED` so the banner updates.
Then:

```jsx
  const event = game.getActiveEventForSystem(currentSystemId);
  const eventType = event && game.getEventType(event.type);
  const daysLeft = event ? event.endDay - currentDay : 0;
  const showEvent = eventType && daysLeft >= 0;
```

```jsx
      <Portrait
        src={getPortraitUrl('scene', showEvent ? `event_${event.type}` : 'service_trade')}
        className="scene-banner"
      />
      {showEvent && (
        <p className="trade-event">
          <strong>{eventType.name}:</strong> {eventType.description}{' '}
          {daysLeft === 0
            ? '(final day)'
            : `(${daysLeft} day${daysLeft !== 1 ? 's' : ''} remaining)`}
        </p>
      )}
```

The days text repeats the System Info wording; if the duplicate trips
`npm run dup`, move it into a small shared helper in
`src/game/utils/string-utils.js` with a test.

**Step 4:** PASS, and a second test that with no event the banner is
`service_trade`. **Step 5:** commit
`feat(art): show the current economic event in Trade`.

---

### Task 17: Docs and UAT

**Files:**
- Modify: `docs/new-images.md`
- Modify: the UAT notes file the recent `docs(uat)` commits touched
  (`git log --oneline -5 --grep uat` names it)

1. `docs/new-images.md`: mark Tier 6 **Done.** in the tier table, add a
   `**Status: done.**` paragraph under the Tier 6 heading (where each image
   shows, like Tier 5's), and update the intro sentence ("The economy is
   still text only.").
2. UAT notes: how to reach a favor quickly. Raise heat in a save edit
   (`player.finance.heat` to 75, `nextCheckpoint` to the current day), jump
   once, dock: the offer shows with no decline. Take it, deliver it, and
   check the Cole art, the `sealed_package` icon in the Manifest and Trade,
   and an event banner in Trade.
3. `npm run all`, then commit
   `docs(art): mark Tier 6 done and note the Cole favor UAT`.

---

## Done when

- `npm run all` passes.
- All 19 Tier 6 images ship and are covered by `portrait-assets.test.js`.
- At a high or critical checkpoint, the next dock offers Cole's favor; it
  can be taken, delivered, failed or (when optional) declined, with the
  heat and rep in the design.
