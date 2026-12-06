# Open Encounter in Game State Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Move the open encounter and its phase out of React state into DangerManager and the save, so a reload returns the player to the encounter (F-1). Replace the hook's routing and the facade resolvers with a single `game.chooseEncounterOption(choice)` (F-4).

**Design:** `docs/plans/2026-12-06-open-encounter-design.md`. Read it first. Its numbered Decisions are settled; do not revisit them.

**Architecture:** `world.openEncounter` (`{ encounter, phase, escalated } | null`) is owned by DangerManager. DangerManager also gets `chooseEncounterOption`, which calls the resolver managers and OutcomeManager through capabilities. React reads the slice through `useGameEvent(ENCOUNTER_CHANGED)`. The hook keeps only display state: the outcome screen, the flee-failed line and the reveal timing.

**Tech Stack:** React 18, Vitest, @testing-library/react, fast-check, JS + JSDoc checked by `tsc`.

---

## Ground rules for the executor

- Read `CLAUDE.md` first. In particular: the TDD loop is one failing test at a time, don't use `Math.random`, numbers go in `src/game/constants.js`, managers call `markDirty()`, and commit messages are plain `-m` strings (no heredocs or `$(`).
- Run single files with `npm test -- <path>`. The `--` is required.
- **Three commits**, as the design asks: a safety-net commit at the end of Phase A, a fix commit at the end of Phase B, and a docs commit that records the fix commit's hash in the report (Task 19). Between the first two, keep the suite green after every task: run `npm test` at the end of each task. Do not commit mid-phase. If you need a checkpoint, use `git stash` or a WIP branch you squash later.
- `make all` (not `npm run all`) is the gate before each commit.
- The design doc has uncommitted edits. Commit it together with this plan before starting:
  `git add docs/plans/2026-12-06-open-encounter-design.md docs/plans/2026-12-06-open-encounter.md && git commit -m "docs(plans): open-encounter implementation plan" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"`

### Facade-to-manager mapping (used in Tasks 1 and 14)

| Facade call (removed in Task 14) | Manager call |
|---|---|
| `game.resolveCombatChoice(enc, c)` | `game.combatManager.resolveCombatChoice(enc, c)` |
| `game.resolveNegotiation(enc, c)` | `game.negotiationManager.resolveNegotiation(enc, c)` |
| `game.resolveInspection(c, state?)` | `game.inspectionManager.resolveInspection(c)` |
| `game.resolveDistressCall(call, c)` | `game.distressManager.resolveDistressCallEncounter(call, c)` |
| `game.resolveMechanicalFailure(type, c, state?)` | `game.mechanicalFailureManager.resolveMechanicalFailure(type, c)` |
| `game.resolveEncounter(data, c)` / `game.resolvePirateEncounter` | gone; use `game.chooseEncounterOption(c)` on an open encounter |

Watch out: `CombatManager` has its own internal `resolveDistressCall(encounter, gameState, rng)`. It is a different method. Only the coordinator's `resolveDistressCall(call, choice)` maps to `distressManager.resolveDistressCallEncounter`.

---

## Phase A: Safety net (one commit)

These tests pin today's behaviour, so they pass on their first run. That is expected for characterization tests. Each one must still be able to fail: break the behaviour by hand (comment out a line), check the test goes red, then restore the line.

### Task 1: Retarget facade spies to the managers

The App-level tests spy on facade methods that Task 14 deletes. The facade delegates to the managers, so a manager spy behaves the same today and keeps working after the change.

**Files:**
- Modify: `tests/integration/app-encounter-resolution-paths.integration.test.jsx` (lines ~160, 204, 245, 288, 342)
- Modify: `tests/integration/app-pirate-flee.integration.test.jsx` (lines ~160, 188, 216)

**Step 1:** Replace each spy:

```js
vi.spyOn(game, 'resolveCombatChoice')   // →
vi.spyOn(game.combatManager, 'resolveCombatChoice')

vi.spyOn(game, 'resolveNegotiation')    // →
vi.spyOn(game.negotiationManager, 'resolveNegotiation')
```

Leave assertions that check the call (`toHaveBeenCalledWith(...)`) as they are. The manager receives the same arguments.

**Step 2:** Run both files.

Run: `npm test -- tests/integration/app-encounter-resolution-paths.integration.test.jsx tests/integration/app-pirate-flee.integration.test.jsx`
Expected: all PASS.

Do not touch `tests/integration/encounter-outcome-safety-net.integration.test.jsx` or `tests/unit/encounter-escalation-safety-net.test.jsx` here. They drive the hook API that Phase B replaces, and Task 13 rewrites them.

### Task 2: New App-level safety net file

**Files:**
- Create: `tests/integration/app-open-encounter-safety-net.integration.test.jsx`

**Step 1:** Create the file. Copy the two `vi.mock` blocks (`scene` and `game-animation`) verbatim from the top of `tests/integration/app-pirate-flee.integration.test.jsx`, then add:

```jsx
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { GameProvider } from '../../src/context/GameContext';
import { NotificationProvider } from '../../src/context/NotificationContext.jsx';
import App from '../../src/App';
import { createRealGame } from '../test-utils.js';

// (vi.mock blocks copied from app-pirate-flee.integration.test.jsx go here)

/**
 * Pins what the player sees across the encounter flow, through App only, so
 * it holds whichever layer owns the open encounter.
 *
 * Feature: danger-system, open encounter
 */
describe('Open encounter safety net', () => {
  let game;

  beforeEach(() => {
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(() => null),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
    });
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
    game = createRealGame();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  function renderApp() {
    render(
      <GameProvider game={game}>
        <App devMode={true} />
      </GameProvider>
    );
  }

  async function navigateToOrbit() {
    fireEvent.click(screen.getByText('New Game'));
    const input = screen.getByPlaceholderText('Enter ship name...');
    fireEvent.change(input, { target: { value: 'Test Ship' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    await waitFor(() => {
      expect(document.querySelector('#dev-admin-btn')).toBeTruthy();
    });
  }

  async function triggerPirate() {
    fireEvent.click(document.querySelector('#dev-admin-btn'));
    await waitFor(() => {
      expect(screen.getByText('🏴‍☠️ Pirate')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByText('🏴‍☠️ Pirate'));
    await waitFor(() => {
      expect(screen.getByText('Pirate Encounter')).toBeInTheDocument();
    });
  }
});
```

Check whether App needs `NotificationProvider` around it. `grep -n "NotificationProvider" tests/integration/app-*.jsx src/main.jsx` tells you. If the existing app tests render without it, drop the import. If they don't, wrap `<App>` the way they do, because test 3 below asserts on a notice.

**Step 2: Test 1, a failed counter-proposal.** Add inside the `describe`:

```jsx
  it('a failed counter-proposal shows the outcome, then a stronger pirate with Negotiate disabled', async () => {
    renderApp();
    await navigateToOrbit();
    await triggerPirate();
    expect(screen.getByText('Moderate')).toBeInTheDocument();

    vi.spyOn(game.negotiationManager, 'resolveNegotiation').mockReturnValue({
      escalate: true,
      success: false,
      description: 'The pirates are done talking!',
    });

    fireEvent.click(screen.getByText('Negotiate'));
    fireEvent.click(screen.getByText('Confirm Negotiate'));
    await waitFor(() => {
      expect(screen.getByText('Negotiation')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByText('Counter-Proposal'));
    fireEvent.click(
      screen.getByText('Say: "How about something more reasonable?"')
    );

    await waitFor(() => {
      expect(screen.getByText('Encounter Outcome')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByText('Continue'));

    await waitFor(() => {
      expect(screen.getByText('Pirate Encounter')).toBeInTheDocument();
    });
    expect(screen.getByText('Strong')).toBeInTheDocument();
    expect(
      screen.getByText('Negotiate').closest('.tactical-option')
    ).toBeDisabled();
  });
```

The dev pirate is `moderate`, and `escalateEncounter` makes it `strong`. The panel capitalises the tier (`PirateEncounterPanel.jsx:154`).

**Step 3:** Run it, then check it can fail.

Run: `npm test -- tests/integration/app-open-encounter-safety-net.integration.test.jsx`
Expected: PASS. Then temporarily delete the `encounter: escalateEncounter(...)` line in `useEncounterOrchestration.js` `handleOutcomeContinue` and re-run. Expected: FAIL on `'Strong'`. Restore the line.

**Step 4: Test 2, a failed flee costs hull and lands on combat.**

```jsx
  it('a failed flee costs hull and shows the combat screen', async () => {
    renderApp();
    await navigateToOrbit();
    await triggerPirate();
    const hullBefore = game.getShip().hull;

    vi.spyOn(game.combatManager, 'resolveCombatChoice').mockReturnValue({
      success: false,
      description: 'The pirates caught up to you!',
      costs: { hull: 10 },
      rewards: {},
    });

    fireEvent.click(screen.getByText('Flee'));
    fireEvent.click(screen.getByText('Confirm Flee'));

    await waitFor(() => {
      expect(screen.getByText('Combat Resolution')).toBeInTheDocument();
    });
    expect(game.getShip().hull).toBe(hullBefore - 10);
  });
```

If `game.getShip` is not the getter name, use the one `grep -n "getShip\b\|getShipCondition" src/game/state/game-coordinator.js` shows. Run it; expected PASS.

**Step 5: Test 3, a resolver that throws shows the notice and returns to orbit.**

```jsx
  it('a resolver that throws shows the notice and returns to orbit', async () => {
    renderApp();
    await navigateToOrbit();
    await triggerPirate();

    vi.spyOn(game.negotiationManager, 'resolveNegotiation').mockImplementation(
      () => {
        throw new Error('negotiation failure');
      }
    );

    fireEvent.click(screen.getByText('Surrender'));
    fireEvent.click(screen.getByText('Confirm Surrender'));

    await waitFor(() => {
      expect(
        screen.getByText(/Something went wrong with this encounter/)
      ).toBeInTheDocument();
    });
    expect(screen.queryByText('Pirate Encounter')).not.toBeInTheDocument();
    expect(screen.queryByText('Encounter Outcome')).not.toBeInTheDocument();
  });
```

Surrender resolves through `resolveNegotiation(encounter, 'accept_demand')`. Run it; expected PASS.

### Task 3: Confirm the credited cases

Design §4 items 3 and 4 are already covered. Read each test and confirm it asserts what is listed. If one doesn't, add the missing `expect` to that test.

- Item 3 (reveal after near-end): `tests/integration/encounter-buffering.integration.test.jsx`, "should buffer encounter during jump and reveal on JUMP_ANIMATION_NEAR_END".
- Item 4 (non-pirate encounters resolve, show the outcome, return to orbit): `tests/integration/app-non-pirate-encounters.integration.test.jsx`, the three "should return to orbit after ..." tests. Each must check that `Encounter Outcome` appears before Continue and that the panel is gone after it.

Run: `npm test -- tests/integration/encounter-buffering.integration.test.jsx tests/integration/app-non-pirate-encounters.integration.test.jsx`
Expected: PASS.

### Task 4: Commit the safety net

Run: `make all`
Expected: exit 0.

```bash
git add tests/integration/app-open-encounter-safety-net.integration.test.jsx tests/integration/app-encounter-resolution-paths.integration.test.jsx tests/integration/app-pirate-flee.integration.test.jsx tests/integration/encounter-buffering.integration.test.jsx tests/integration/app-non-pirate-encounters.integration.test.jsx
git commit -m "test(encounters): App-level safety net for the encounter flow" -m "Pins escalation, failed flee, resolver failure, jump reveal and non-pirate resolution through App, and spies on the managers rather than the facade so the tests survive the open-encounter change." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

## Phase B: The fix (one commit, at Task 19)

### Task 5: Types and constants

**Files:**
- Modify: `src/game/state/game-state.d.ts` (near `EncounterData`, ~line 650, and `WorldState`, ~line 95)
- Modify: `src/game/constants.js` (`EVENT_NAMES`, ~line 1977)

**Step 1:** In `game-state.d.ts`, after `EncounterData`:

```ts
/** Only a pirate encounter leaves 'initial' */
export type EncounterPhase = 'initial' | 'combat' | 'negotiation';

/** The encounter the player has not finished; saved, so a reload returns to it */
export interface OpenEncounter {
  encounter: EncounterData;
  phase: EncounterPhase;
  /** A failed counter-proposal escalated it; Negotiate is refused */
  escalated: boolean;
}
```

Add `openEncounter: OpenEncounter | null;` to `WorldState`. If `RawSave`'s world is typed separately, add `openEncounter?: unknown`.

**Step 2:** In `EVENT_NAMES`, under `// Encounters & narrative`:

```js
  ENCOUNTER_CHANGED: 'encounterChanged',
```

Also add, near the danger config in `constants.js`:

```js
/** The choices each pirate phase accepts; anything else is refused */
export const PIRATE_PHASE_CHOICES = Object.freeze({
  initial: Object.freeze(['fight', 'negotiate', 'surrender', 'flee']),
  combat: Object.freeze([
    'evasive',
    'return_fire',
    'dump_cargo',
    'distress_call',
    'flee',
  ]),
  negotiation: Object.freeze([
    'counter_proposal',
    'medicine_claim',
    'intel_offer',
    'accept_demand',
    'flee',
  ]),
});
```

**Step 3:** Run: `npm run typecheck`. Expected: errors only where a `WorldState` literal now lacks `openEncounter`, most likely `managers/initialization.js`. Task 6 fixes it. If there are other errors, read them before going on.

### Task 6: New game, defaults and validation

**Files:**
- Modify: `src/game/state/managers/initialization.js:~208` (world literal)
- Modify: `src/game/state/state-validators.js` (`validateStateStructure`, after the dangerFlags block ~line 490; `addStateDefaults`, after the dangerFlags merge ~line 939)
- Create: `tests/unit/open-encounter-save.test.js`

One test at a time: write it, watch it fail, make it pass.

**Step 1: Failing test, a new game has no open encounter.**

```js
import { describe, it, expect } from 'vitest';
import {
  addStateDefaults,
  validateStateStructure,
} from '../../src/game/state/state-validators.js';
import { STAR_DATA } from '../../src/game/data/star-data';
import { createTestGame } from '../test-utils.js';

/**
 * Feature: open encounter, save round-trip
 */
const PIRATE = {
  type: 'pirate',
  encounter: { id: 'p1', type: 'pirate', systemId: 0, threatLevel: 'moderate' },
};

function savedWith(openEncounter) {
  const state = structuredClone(createTestGame().getState());
  state.world.openEncounter = openEncounter;
  return state;
}

describe('open encounter in the save', () => {
  it('a new game has no open encounter', () => {
    expect(createTestGame().getState().world.openEncounter).toBeNull();
  });
});
```

Run: `npm test -- tests/unit/open-encounter-save.test.js`. Expected: FAIL (`undefined`). Add `openEncounter: null,` next to `dangerFlags` in `initialization.js`. Re-run: PASS.

If `structuredClone` throws on a read-only view, use `JSON.parse(JSON.stringify(...))`.

**Step 2: Failing test, a save without one defaults to null.**

```js
  it('a save without openEncounter loads with null', () => {
    const state = savedWith(undefined);
    delete state.world.openEncounter;
    expect(addStateDefaults(state, STAR_DATA).world.openEncounter).toBeNull();
  });
```

FAIL. In `addStateDefaults`, after the dangerFlags merge:

```js
  // Saves from before open encounters were saved had none open
  if (state.world.openEncounter === undefined) {
    state.world.openEncounter = null;
  }
```

PASS.

**Step 3: Failing tests, a malformed value is rejected.** Add them one at a time:

```js
  it('accepts a well-formed open encounter', () => {
    expect(
      validateStateStructure(
        savedWith({ encounter: PIRATE, phase: 'combat', escalated: false })
      )
    ).toBe(true);
  });

  it.each([
    ['a non-object', 'pirate'],
    ['an unknown type', { encounter: { ...PIRATE, type: 'ghost' }, phase: 'initial', escalated: false }],
    ['an unknown phase', { encounter: PIRATE, phase: 'escalated_combat', escalated: false }],
    ['a non-object encounter', { encounter: { type: 'pirate', encounter: null }, phase: 'initial', escalated: false }],
    ['a non-boolean escalated', { encounter: PIRATE, phase: 'initial', escalated: 'yes' }],
  ])('rejects %s', (_label, value) => {
    expect(validateStateStructure(savedWith(value))).toBe(false);
  });
```

Implement in `validateStateStructure` after the dangerFlags block, with a helper at module level:

```js
const ENCOUNTER_TYPES = ['pirate', 'inspection', 'mechanical_failure', 'distress_call'];
const ENCOUNTER_PHASES = ['initial', 'combat', 'negotiation'];

/**
 * Shape only. Per-type field checks belong to the save-validation work (S:F-1).
 *
 * @param {unknown} value
 * @returns {boolean}
 */
function isValidOpenEncounter(value) {
  if (value === null) return true;
  if (typeof value !== 'object') return false;
  const open = /** @type {Record<string, unknown>} */ (value);
  const data = /** @type {Record<string, unknown>|null} */ (open.encounter);
  return (
    typeof data === 'object' &&
    data !== null &&
    ENCOUNTER_TYPES.includes(/** @type {string} */ (data.type)) &&
    typeof data.encounter === 'object' &&
    data.encounter !== null &&
    ENCOUNTER_PHASES.includes(/** @type {string} */ (open.phase)) &&
    typeof open.escalated === 'boolean'
  );
}
```

```js
  // Optional: saves from before open encounters were saved lack it
  if (
    state.world.openEncounter !== undefined &&
    !isValidOpenEncounter(state.world.openEncounter)
  ) {
    return false;
  }
```

If lint flags the two arrays as duplicate of `PIRATE_PHASE_CHOICES` keys, derive `ENCOUNTER_PHASES` as `Object.keys(PIRATE_PHASE_CHOICES)`.

**Step 4: Round-trip test** (it should pass at once, so break the validator to see it fail, then restore):

```js
  it('a saved open encounter survives a reload', () => {
    const game = createTestGame();
    const open = { encounter: PIRATE, phase: 'negotiation', escalated: true };
    const result = game.restoreState(savedWith(open));
    expect(result.success).toBe(true);
    expect(game.getState().world.openEncounter).toEqual(open);
  });
```

Run the file and `npm test`. Expected: all PASS. The `state-shape`/`default-state-sources` tests may now list a world key they don't expect. Add `openEncounter` where they enumerate world keys.

### Task 7: DangerManager owns the open encounter

**Files:**
- Modify: `src/game/state/capabilities.js` (`DangerCapabilities` ~line 271; ownership table ~line 33, and the "SHARED TOP-LEVEL KEYS" note)
- Modify: `src/game/state/game-coordinator.js:396-414` (DangerManager construction)
- Modify: `src/game/state/managers/danger.js`
- Create: `tests/unit/danger-open-encounter.test.js`

**Step 1: Capabilities.** Add to the `DangerCapabilities` typedef:

```js
 * @property {() => import('@game/state/game-state').OpenEncounter|null} getOpenEncounter
 *   Returns: state.world.openEncounter
 * @property {(value: import('@game/state/game-state').OpenEncounter|null) => void} setOpenEncounter
 *   Sets state.world.openEncounter
```

Wire them in the coordinator's `new DangerManager({...})`:

```js
      getOpenEncounter: () => this.requireState().world.openEncounter,
      setOpenEncounter: (value) => {
        this.requireState().world.openEncounter = value;
      },
```

Add `world.openEncounter` to DangerManager's row in the ownership table.

**Step 2: Failing test, opening an encounter records it, saves and announces it.**

```js
import { describe, it, expect, vi } from 'vitest';
import { EVENT_NAMES } from '../../src/game/constants.js';
import { createTestGame } from '../test-utils.js';

/**
 * Feature: open encounter, DangerManager ownership
 */
const PIRATE = {
  type: 'pirate',
  encounter: { id: 'p1', type: 'pirate', systemId: 0, threatLevel: 'moderate' },
};

describe('DangerManager open encounter', () => {
  it('openEncounter records the encounter in the initial phase, marks dirty and emits', () => {
    const game = createTestGame();
    const markDirty = vi.spyOn(game, 'markDirty');
    const changed = vi.fn();
    game.subscribe(EVENT_NAMES.ENCOUNTER_CHANGED, changed);

    game.dangerManager.openEncounter(PIRATE);

    const expected = { encounter: PIRATE, phase: 'initial', escalated: false };
    expect(game.getState().world.openEncounter).toEqual(expected);
    expect(markDirty).toHaveBeenCalled();
    expect(changed).toHaveBeenLastCalledWith(expected);
  });
});
```

If `markDirty` is bound at construction (`this.markDirty.bind(this)` or `() => this.markDirty()`), the spy on `game.markDirty` only sees calls made through the arrow form. DangerManager is wired with `() => this.markDirty()`, so the spy works.

FAIL. Add to `DangerManager`, in a new `// OPEN ENCOUNTER` section:

```js
  /** @returns {import('@game/state/game-state').OpenEncounter|null} */
  getOpenEncounter() {
    return this.capabilities.getOpenEncounter();
  }

  /**
   * At most one encounter is open: a second would replace the first unseen.
   *
   * @param {import('@game/state/game-state').EncounterData} data
   */
  openEncounter(data) {
    if (this.getOpenEncounter()) {
      throw new Error('An encounter is already open');
    }
    this._writeOpenEncounter({ encounter: data, phase: 'initial', escalated: false });
  }

  closeEncounter() {
    this._writeOpenEncounter(null);
  }

  /** @param {import('@game/state/game-state').EncounterPhase} phase */
  setEncounterPhase(phase) {
    const open = this._requireOpenEncounter();
    this._writeOpenEncounter({ ...open, phase });
  }

  /**
   * A failed counter-proposal: the crew strengthens, talking is over and
   * the player chooses again from the first screen.
   */
  escalateOpenEncounter() {
    const open = this._requireOpenEncounter();
    if (open.encounter.type !== 'pirate') {
      throw new Error('Only a pirate encounter escalates');
    }
    this._writeOpenEncounter({
      encounter: { ...open.encounter, encounter: escalateEncounter(open.encounter.encounter) },
      phase: 'initial',
      escalated: true,
    });
  }

  /** @returns {import('@game/state/game-state').OpenEncounter} */
  _requireOpenEncounter() {
    const open = this.getOpenEncounter();
    if (!open) throw new Error('No encounter is open');
    return open;
  }

  /**
   * Every write is a new object, so useGameEvent sees the change.
   *
   * @param {import('@game/state/game-state').OpenEncounter|null} value
   */
  _writeOpenEncounter(value) {
    this.capabilities.setOpenEncounter(value);
    this.capabilities.emit(EVENT_NAMES.ENCOUNTER_CHANGED, value);
    this.capabilities.markDirty();
  }
```

Import `escalateEncounter` from `@game/utils/danger-utils.js`. If `emit`'s payload typing (`managers/event-system.js` `EventPayloads`) rejects the new event, add `ENCOUNTER_CHANGED` there with payload `OpenEncounter|null`. PASS.

**Step 3: Add the remaining tests one at a time, each red then green:**

```js
  it('refuses to open a second encounter', () => {
    const game = createTestGame();
    game.dangerManager.openEncounter(PIRATE);
    expect(() => game.dangerManager.openEncounter(PIRATE)).toThrow(/already open/);
  });

  it('closeEncounter clears it and emits null', () => {
    const game = createTestGame();
    const changed = vi.fn();
    game.subscribe(EVENT_NAMES.ENCOUNTER_CHANGED, changed);
    game.dangerManager.openEncounter(PIRATE);
    game.dangerManager.closeEncounter();
    expect(game.getState().world.openEncounter).toBeNull();
    expect(changed).toHaveBeenLastCalledWith(null);
  });

  it('escalateOpenEncounter raises the threat, marks it escalated and returns to initial', () => {
    const game = createTestGame();
    game.dangerManager.openEncounter(PIRATE);
    game.dangerManager.setEncounterPhase('negotiation');
    game.dangerManager.escalateOpenEncounter();
    const open = game.getState().world.openEncounter;
    expect(open.phase).toBe('initial');
    expect(open.escalated).toBe(true);
    expect(open.encounter.encounter.threatLevel).toBe('strong');
  });
```

### Task 8: Expose the slice to React and the facade

**Files:**
- Modify: `src/game/state/event-state-map.js`
- Modify: `src/game/state/game-coordinator.js` (`_emitAllStateEvents` ~line 854; new facade methods next to the danger delegators ~line 2020)
- Modify: `tests/unit/event-state-map.test.js`
- Modify: `tests/unit/danger-open-encounter.test.js`

**Step 1: Failing test.** In `event-state-map.test.js`, add `ENCOUNTER_CHANGED` to whatever list "has a mapping for every state-extracting EVENT_NAME" checks against. Add an extractor expectation to the "mock state" test (`world.openEncounter` → the same value). Run: FAIL.

Add to `EVENT_STATE_MAP`:

```js
  // Encounters
  [EVENT_NAMES.ENCOUNTER_CHANGED]: (state) => state.world.openEncounter,
```

Update the comment at the top of the file: `ENCOUNTER_TRIGGERED` stays a direct-data event. If the "fallback defaults when state properties are missing" test fails because `openEncounter` is missing from its mock world, add `openEncounter: null` to that mock. Don't add a `?? null` fallback in the extractor: `addStateDefaults` guarantees the field.

**Step 2:** Add to `_emitAllStateEvents`:

```js
    this.emit(EVENT_NAMES.ENCOUNTER_CHANGED, world.openEncounter);
```

Run `npm test -- tests/unit/state-shape-safety-net.test.js tests/unit/default-state-sources.test.js`. These check that every synced event is re-emitted on new game and load. Before this step they should fail on `encounterChanged`; after it they PASS.

**Step 3: Failing test, the facade.** In `danger-open-encounter.test.js`:

```js
  it('startEncounter opens the encounter, then announces it', () => {
    const game = createTestGame();
    const triggered = vi.fn(() => {
      // Listeners see it already open, so a reload at that moment restores it
      expect(game.getOpenEncounter()).not.toBeNull();
    });
    game.subscribe(EVENT_NAMES.ENCOUNTER_TRIGGERED, triggered);
    game.startEncounter(PIRATE);
    expect(triggered).toHaveBeenCalledWith(PIRATE);
  });

  it('abandonEncounter closes it', () => {
    const game = createTestGame();
    game.startEncounter(PIRATE);
    game.abandonEncounter();
    expect(game.getOpenEncounter()).toBeNull();
  });
```

Add to the coordinator, next to the danger delegators:

```js
  /** @type {DangerManager['getOpenEncounter']} */
  getOpenEncounter() {
    return this.dangerManager.getOpenEncounter();
  }

  /**
   * Open an encounter and announce it. Every encounter starts here: the
   * jump trigger and the dev panel.
   *
   * @param {import('@game/state/game-state').EncounterData} data
   */
  startEncounter(data) {
    this.dangerManager.openEncounter(data);
    this.emit(EVENT_NAMES.ENCOUNTER_TRIGGERED, data);
  }

  /**
   * Close an encounter that cannot be shown, at no cost. Only for a panel
   * that crashed: a saved encounter that crashes would crash on every reload.
   */
  abandonEncounter() {
    this.dangerManager.closeEncounter();
  }
```

PASS.

### Task 9: The jump trigger opens the encounter

**Files:**
- Modify: `src/game/state/capabilities.js` (`EncounterTriggerCapabilities` ~line 572)
- Modify: `src/game/state/game-coordinator.js:555-570`
- Modify: `src/game/state/managers/encounter-trigger.js:232-241`
- Modify: `tests/unit/danger-open-encounter.test.js`

**Step 1: Failing test.**

```js
  it('a danger event from the trigger opens the encounter', () => {
    const game = createTestGame();
    vi.spyOn(game.encounterTriggerManager, 'generateEncounter').mockReturnValue(PIRATE);
    game.encounterTriggerManager.dispatch(
      /** @type {any} */ ({ id: 'danger_test', category: 'danger' }),
      { system: 0 }
    );
    expect(game.getOpenEncounter()?.encounter).toEqual(PIRATE);
  });
```

Test files are not type-checked strictly. If lint objects to the `any` cast, drop the JSDoc cast.

FAIL. Add `@property {(data: import('@game/state/game-state').EncounterData) => void} startEncounter` to `EncounterTriggerCapabilities`. Wire `startEncounter: (data) => this.startEncounter(data),` in the coordinator. In `dispatch`, replace the emit:

```js
      if (data) this.capabilities.startEncounter(data);
```

Update the class JSDoc ("emits them as ENCOUNTER_TRIGGERED") to say danger encounters are opened through `startEncounter`. PASS.

If `emit` is now unused in EncounterTriggerManager, keep it: `emitNarrative` still uses it.

### Task 10: The dev panel opens encounters through the game

**Files:**
- Modify: `src/features/dev-admin/DevAdminPanel.jsx:423-507`
- Modify: `tests/integration/app-open-encounter-safety-net.integration.test.jsx`

**Step 1: Failing test.** Add to the App safety-net file:

```jsx
  it('a dev-panel pirate is an open encounter in the game', async () => {
    renderApp();
    await navigateToOrbit();
    await triggerPirate();
    expect(game.getOpenEncounter()?.encounter.type).toBe('pirate');
  });
```

FAIL. In each of the five `handleTrigger*` handlers, replace `game.emit(EVENT_NAMES.ENCOUNTER_TRIGGERED, X)` with `game.startEncounter(X)`. Keep the `/** @satisfies {EncounterData} */` casts. PASS.

**Step 2: Failing test, the triggers are disabled while an encounter is open.** `startEncounter` throws when one is open, and the dev admin button shows in every game view, encounters included. A trigger clicked mid-encounter would throw from a click handler, which no boundary catches. Add to the App safety-net file: trigger a pirate, open the dev panel again, and expect the `🏴‍☠️ Pirate` trigger to be disabled. FAIL. In `DevAdminPanel`, read `const openEncounter = useGameEvent(EVENT_NAMES.ENCOUNTER_CHANGED);` and set `disabled={openEncounter !== null}` on the five trigger buttons, with a short "Encounter open" note beside them. PASS. `EVENT_NAMES` is still used, so keep its import.

### Task 11: A jump is refused while an encounter is open

**Files:**
- Modify: `src/game/state/capabilities.js` (`NavigationCapabilities` ~line 502)
- Modify: `src/game/state/game-coordinator.js` (NavigationManager construction; find it with `grep -n "new NavigationManager" src/game/state/game-coordinator.js`)
- Modify: `src/game/state/managers/navigation.js` (`previewJump`, ~line 45)
- Modify: `src/hooks/useJumpValidation.js`
- Create: `tests/unit/jump-refused-during-encounter.test.js`
- Modify: `tests/integration/app-open-encounter-safety-net.integration.test.jsx`
- Modify: `tests/integration/event-triggers-safety-net.integration.test.jsx:~158`

**Step 1: Failing test.**

```js
import { describe, it, expect } from 'vitest';
import { SOL_SYSTEM_ID } from '../../src/game/constants.js';
import { createRealGame } from '../test-utils.js';

/**
 * Feature: open encounter, Decision 2 (at most one open; no jump while open)
 */
describe('jump while an encounter is open', () => {
  it('is refused and changes nothing', async () => {
    const game = createRealGame({ navigation: true, seed: 'jump-refusal' });
    const target = game.navigationSystem.getConnectedSystems(SOL_SYSTEM_ID)[0];
    game.startEncounter({
      type: 'inspection',
      encounter: { id: 'i1', type: 'inspection', systemId: SOL_SYSTEM_ID, severity: 'routine' },
    });
    const fuelBefore = game.getState().ship.fuel;

    const result = await game.executeJump(target);

    expect(result.success).toBe(false);
    expect(result.reason).toMatch(/encounter/i);
    expect(game.getState().player.currentSystem).toBe(SOL_SYSTEM_ID);
    expect(game.getState().ship.fuel).toBe(fuelBefore);
  });
});
```

Check that a new game starts at Sol (`createRealGame` does). If not, use `game.getState().player.currentSystem` for both the source and the assertion. FAIL.

**Step 2:** Add `@property {() => boolean} hasOpenEncounter` to `NavigationCapabilities`. Wire it: `hasOpenEncounter: () => this.dangerManager.getOpenEncounter() !== null,`. NavigationManager may be built before DangerManager. That's fine because the arrow is called lazily.

The refusal goes in `previewJump`, not `executeJump`. `executeJump` validates through `previewJump`, so one check covers both. It also disables the Jump button before anything happens: `SystemPanel` calls `onJumpStart`, which switches the view to `ORBIT`, before it calls `executeJump`. The star map stays clickable around an encounter panel, so a refusal only in `executeJump` would leave the player in orbit with the encounter hidden and every jump refused.

In `previewJump`, keep the `validateJump` call and return its result with `valid: false` when an encounter is open, so the route figures still show:

```js
    const preview = this.capabilities.validateJump(/* existing arguments */);
    if (preview.valid && this.capabilities.hasOpenEncounter()) {
      return {
        ...preview,
        valid: false,
        reason: 'Finish the encounter before jumping',
        code: 'encounter_open',
      };
    }
    return preview;
```

If the `code` values are a typed union, add `'encounter_open'` to it. PASS. Run `npm test -- tests/integration/jump-execution-safety-net.integration.test.js` too. If a test there builds NavigationManager with a hand-made capabilities object, add `hasOpenEncounter: () => false` to it.

**Step 3: Failing test, the Jump button is disabled during an encounter.** In `tests/integration/app-open-encounter-safety-net.integration.test.jsx`: trigger a pirate, select a connected star the way `tests/integration/navigation-ux.integration.test.jsx` does, and expect the Jump button to be disabled with the reason shown and the `Pirate Encounter` panel still on screen. FAIL: `SystemPanel`'s preview doesn't re-run when an encounter opens. Add `useGameEvent(EVENT_NAMES.ENCOUNTER_CHANGED);` to the subscriptions in `src/hooks/useJumpValidation.js`. PASS.

**Step 4: A test that chains jumps.** `tests/integration/event-triggers-safety-net.integration.test.jsx`, "identical games making the same jumps emit identical encounters and narratives", makes 8 jumps in one game with a 50% pirate event. After this task, every jump after the first encounter is refused. After each `jump(...)` in its loop, close what the jump opened:

```js
        if (game.getOpenEncounter()) game.abandonEncounter();
```

It tests what the trigger emits, not how encounters are resolved, so closing them keeps its meaning. A full-suite probe (a jump throws after any danger encounter in the same game) found no other test that jumps past an open encounter.

### Task 12: `chooseEncounterOption`

All routing moves here. It lives in DangerManager, which owns the open encounter, and reaches the resolvers through capabilities.

**Files:**
- Modify: `src/game/state/capabilities.js` (`DangerCapabilities`)
- Modify: `src/game/state/game-coordinator.js` (DangerManager wiring; new facade method)
- Modify: `src/game/state/managers/danger.js`
- Modify: `src/game/state/game-state.d.ts` (result type)
- Create: `tests/unit/choose-encounter-option.test.js`

**Step 1: The result type**, in `game-state.d.ts`:

```ts
/** What OutcomeManager.apply reports */
export type AppliedOutcome = ReturnType<import('@game/state/managers/outcome.js').OutcomeManager['apply']>;

export type EncounterChoiceResult =
  | RefusedOutcome
  | { kind: 'phase' }
  | { kind: 'continued'; outcome: ResolvedOutcome; applied: AppliedOutcome; encounter: EncounterData }
  | { kind: 'escalated'; outcome: ResolvedOutcome; encounter: EncounterData }
  | { kind: 'resolved'; outcome: ResolvedOutcome; applied: AppliedOutcome; encounter: EncounterData };
```

If the inspection, distress or mechanical resolvers return a shape that isn't a `ResolvedOutcome`, `tsc` will say so in Step 3. Widen `outcome` to the union of their return types rather than casting.

**Step 2: Capabilities.** Add to `DangerCapabilities` and wire in the coordinator, calling the managers directly:

```js
      resolveCombatChoice: (encounter, choice) =>
        this.combatManager.resolveCombatChoice(encounter, choice),
      resolveNegotiation: (encounter, choice) =>
        this.negotiationManager.resolveNegotiation(encounter, choice),
      resolveInspection: (choice) =>
        this.inspectionManager.resolveInspection(choice),
      resolveDistressCall: (call, choice) =>
        this.distressManager.resolveDistressCallEncounter(call, choice),
      resolveMechanicalFailure: (type, choice) =>
        this.mechanicalFailureManager.resolveMechanicalFailure(type, choice),
      applyEncounterOutcome: (outcome) => this.outcomeManager.apply(outcome),
```

For the typedef, use `@property {CombatManager['resolveCombatChoice']} resolveCombatChoice` style with `import(...)` types, like the other entries.

**Step 3: Tests, one at a time, red then green.** Shared setup:

```js
import { describe, it, expect, vi } from 'vitest';
import { createTestGame } from '../test-utils.js';

/**
 * Feature: open encounter, chooseEncounterOption (design §2)
 */
const PIRATE = {
  type: 'pirate',
  encounter: { id: 'p1', type: 'pirate', systemId: 0, threatLevel: 'moderate' },
};
const FAIL = { success: false, description: 'caught', costs: { hull: 10 }, rewards: {} };
const WIN = { success: true, description: 'won', costs: {}, rewards: {} };

function gameWith(data = PIRATE) {
  const game = createTestGame();
  game.startEncounter(data);
  return game;
}
```

Write and pass these in order. After the first, add the minimal routing each one needs:

1. Nothing open → `{ refused: true, reason }` with `reason` matching `/no encounter/i`.
2. Pirate initial `fight` → `{ kind: 'phase' }`, phase `combat`, hull unchanged.
3. Pirate initial `negotiate` → `{ kind: 'phase' }`, phase `negotiation`.
4. `negotiate` after `game.dangerManager.escalateOpenEncounter()` → refused, phase still `initial`.
5. A choice not in `PIRATE_PHASE_CHOICES[phase]` (`'counter_proposal'` in `initial`) → refused, state unchanged.
6. Initial `flee`, `combatManager.resolveCombatChoice` spied to return `FAIL` → `kind: 'continued'`, called with `'evasive'`, hull down 10, phase `combat`, still open.
7. Initial `flee` returning `WIN` → `kind: 'resolved'`, `game.getOpenEncounter()` null.
8. Negotiation `counter_proposal`, `negotiationManager.resolveNegotiation` spied to return `{ escalate: true, success: false, description: 'x' }` → `kind: 'escalated'`. `result.encounter.encounter.threatLevel` is `'moderate'` (the pre-escalation pirate), the open one is `'strong'` with `escalated: true`, and nothing was applied (spy `game.outcomeManager.apply`, expect not called).
9. Combat `flee` → `resolveCombatChoice` called with `'evasive'`, `kind: 'resolved'`.
10. Combat `return_fire` with a refusal from the resolver (`{ refused: true, reason: 'no' }`) → refused, still open, phase `combat`.
11. Initial `surrender` → `resolveNegotiation` called with `'accept_demand'`, `kind: 'resolved'`, closed.
12. Inspection: `inspectionManager.resolveInspection` spied → `kind: 'resolved'`, closed, `result.encounter.type === 'inspection'`.
13. Mechanical failure: `mechanicalFailureManager.resolveMechanicalFailure` called with `(encounter.type, choice)`.
14. Distress: `distressManager.resolveDistressCallEncounter` called with `(call, choice)`.
15. A resolver that throws → the call rethrows, and `getOpenEncounter()` is null.
16. `outcomeManager.apply` that throws → rethrows, and closed.

Implementation (in `DangerManager`), the end state these tests drive towards:

```js
  /**
   * The one way a choice reaches the game: routes it by the open
   * encounter's type and phase, applies the outcome and moves the phase.
   * An encounter whose resolution throws is closed before the error goes
   * on, or it would come back broken on every reload.
   *
   * @param {string} choice
   * @returns {import('@game/state/game-state').EncounterChoiceResult}
   */
  chooseEncounterOption(choice) {
    const open = this.getOpenEncounter();
    if (!open) return { refused: true, reason: 'No encounter is open' };
    try {
      return this._routeChoice(open, choice);
    } catch (error) {
      this.closeEncounter();
      throw error;
    }
  }

  /**
   * @param {import('@game/state/game-state').OpenEncounter} open
   * @param {string} choice
   * @returns {import('@game/state/game-state').EncounterChoiceResult}
   */
  _routeChoice(open, choice) {
    const data = open.encounter;
    const caps = this.capabilities;
    switch (data.type) {
      case 'inspection':
        return this._finish(data, caps.resolveInspection(choice));
      case 'mechanical_failure':
        return this._finish(data, caps.resolveMechanicalFailure(data.encounter.type, choice));
      case 'distress_call':
        return this._finish(data, caps.resolveDistressCall(data.encounter, choice));
      case 'pirate':
        return this._routePirate(open, data, choice);
      default:
        throw new Error(`Unknown encounter type: ${/** @type {{type: unknown}} */ (data).type}`);
    }
  }

  /**
   * @param {import('@game/state/game-state').OpenEncounter} open
   * @param {Extract<import('@game/state/game-state').EncounterData, {type: 'pirate'}>} data
   * @param {string} choice
   * @returns {import('@game/state/game-state').EncounterChoiceResult}
   */
  _routePirate(open, data, choice) {
    const { phase } = open;
    if (!PIRATE_PHASE_CHOICES[phase].includes(choice)) {
      return { refused: true, reason: `"${choice}" is not a choice here` };
    }
    const pirate = data.encounter;
    const caps = this.capabilities;

    if (phase === 'initial') {
      if (choice === 'fight') return this._enterPhase('combat');
      if (choice === 'negotiate') {
        if (open.escalated) {
          return { refused: true, reason: "They're done talking." };
        }
        return this._enterPhase('negotiation');
      }
      if (choice === 'surrender') {
        return this._finish(data, caps.resolveNegotiation(pirate, 'accept_demand'));
      }
      // flee: a failed escape leaves the player in combat, still facing them
      const outcome = caps.resolveCombatChoice(pirate, 'evasive');
      if ('refused' in outcome) return outcome;
      if (outcome.success) return this._finish(data, outcome);
      const applied = caps.applyEncounterOutcome(outcome);
      this.setEncounterPhase('combat');
      return { kind: 'continued', outcome, applied, encounter: data };
    }

    if (choice === 'flee') {
      return this._finish(data, caps.resolveCombatChoice(pirate, 'evasive'));
    }
    if (phase === 'combat') {
      return this._finish(data, caps.resolveCombatChoice(pirate, choice));
    }
    const outcome = caps.resolveNegotiation(pirate, choice);
    if (outcome.escalate) {
      this.escalateOpenEncounter();
      return { kind: 'escalated', outcome, encounter: data };
    }
    return this._finish(data, outcome);
  }

  /** @param {import('@game/state/game-state').EncounterPhase} phase */
  _enterPhase(phase) {
    this.setEncounterPhase(phase);
    return /** @type {const} */ ({ kind: 'phase' });
  }

  /**
   * Apply a final outcome and close the encounter; a refusal changes nothing.
   *
   * @param {import('@game/state/game-state').EncounterData} data
   * @param {import('@game/state/game-state').ResolvedOutcome | import('@game/state/game-state').RefusedOutcome} outcome
   * @returns {import('@game/state/game-state').EncounterChoiceResult}
   */
  _finish(data, outcome) {
    if ('refused' in outcome) return outcome;
    const applied = this.capabilities.applyEncounterOutcome(outcome);
    this.closeEncounter();
    return { kind: 'resolved', outcome, applied, encounter: data };
  }
```

Check the refusal text the escalated panel shows (`"They're done talking."` in `PirateEncounterPanel.jsx`). If a constant already holds it, use the constant.

Facade, in the coordinator:

```js
  /** @type {DangerManager['chooseEncounterOption']} */
  chooseEncounterOption(choice) {
    return this.dangerManager.chooseEncounterOption(choice);
  }
```

Run: `npm test -- tests/unit/choose-encounter-option.test.js` → PASS. Then `npm run typecheck`.

### Task 13: The hook keeps only display state; App reads the game

**Files:**
- Rewrite: `src/hooks/useEncounterOrchestration.js`
- Modify: `src/App.jsx:73-84, 596-662`
- Modify: `src/features/danger/CombatPanel.jsx:59` (`CombatContext` typedef import path stays, shape shrinks)
- Delete: `tests/unit/use-encounter-orchestration.test.jsx`
- Rewrite: `tests/unit/encounter-escalation-safety-net.test.jsx`, `tests/integration/encounter-outcome-safety-net.integration.test.jsx`
- Modify: `tests/integration/encounter-buffering.integration.test.jsx`, `tests/integration/app-non-pirate-encounters.integration.test.jsx`, `tests/integration/app-encounter-resolution-paths.integration.test.jsx`, `tests/integration/app-pirate-flee.integration.test.jsx`, and any other test emitting `ENCOUNTER_TRIGGERED` directly (`grep -rln "ENCOUNTER_TRIGGERED" tests`)

This task changes the hook's contract, so start with the tests that will break. The safety-net file from Phase A must stay green throughout. It is the check that nothing the player sees has changed.

**Step 1: Point the tests at the game.** A bare `game.emit(EVENT_NAMES.ENCOUNTER_TRIGGERED, data)` no longer opens anything. Replace each with `game.startEncounter(data)` inside the same `act(...)`. Run those files. Expected: FAIL, because the hook still keeps its own state. That is the red for this task.

**Step 2: Rewrite the hook.**

```js
import { useCallback, useEffect, useRef, useState } from 'react';

import { VIEW_MODES } from '@/view-modes.js';
import { EVENT_NAMES } from '@game/constants.js';

import { transformOutcomeForDisplay } from '@features/danger/transformOutcome';
import { useGameEvent } from '@hooks/useGameEvent.js';

const ENCOUNTER_FAILED_MESSAGE =
  'Something went wrong with this encounter, so it has been dismissed.';

/** @typedef {import('@game/state/game-coordinator.js').GameCoordinator} GameCoordinator */
/** @typedef {import('@game/state/game-state').EncounterData} EncounterData */
/**
 * Why combat started other than by choice: a failed flee. Not saved, so a
 * reload shows the combat screen without it.
 * @typedef {{fleeAttemptFailed: true, hullDamage: number, description: string}} CombatContext
 */

/**
 * Shows the game's open encounter. The game owns the encounter, its phase
 * and its routing (chooseEncounterOption); this hook owns only what is on
 * screen: the outcome, the flee-failed line, and when the encounter view
 * appears during a jump.
 *
 * @param {GameCoordinator} game
 * @param {ReturnType<typeof import('@hooks/useNotification').useNotification>|null} notificationCtx
 */
export function useEncounterOrchestration(game, notificationCtx) {
  const openEncounter = useGameEvent(EVENT_NAMES.ENCOUNTER_CHANGED);
  const [outcomeScreen, setOutcomeScreen] = useState(
    /** @type {{display: ReturnType<typeof transformOutcomeForDisplay>, encounter: EncounterData}|null} */ (null)
  );
  const [combatContext, setCombatContext] = useState(
    /** @type {CombatContext|null} */ (null)
  );

  const jumpInProgressRef = useRef(false);
  const revealPendingRef = useRef(false);
  const setViewModeRef = useRef(
    /** @type {((mode: string) => void)|null} */ (null)
  );

  /** @param {string} mode */
  const setViewMode = (mode) => setViewModeRef.current?.(mode);

  const registerSetViewMode = useCallback(
    /** @param {(mode: string) => void} fn */
    (fn) => {
      setViewModeRef.current = fn;
    },
    []
  );

  const reveal = useCallback(() => {
    revealPendingRef.current = false;
    setCombatContext(null);
    setViewModeRef.current?.(VIEW_MODES.ENCOUNTER);
  }, []);

  /** @param {{salvageMessages: string[]}} applied */
  const showSalvage = (applied) => {
    applied.salvageMessages.forEach((msg) => notificationCtx?.showInfo(msg));
  };

  /** Leave the encounter view after the game has closed the encounter */
  const leaveEncounter = () => {
    setOutcomeScreen(null);
    setCombatContext(null);
    setViewMode(VIEW_MODES.ORBIT);
  };

  /** @param {string} choice */
  const handleEncounterChoice = (choice) => {
    let result;
    try {
      result = game.chooseEncounterOption(choice);
    } catch (error) {
      // The game has already closed the encounter
      console.error('Encounter resolution failed:', error);
      leaveEncounter();
      notificationCtx?.showError(ENCOUNTER_FAILED_MESSAGE);
      return;
    }
    // The panel's gate should have kept this choice off; nothing changed
    if ('refused' in result) {
      notificationCtx?.showError(result.reason);
      return;
    }
    switch (result.kind) {
      case 'phase':
        return;
      case 'continued':
        showSalvage(result.applied);
        setCombatContext({
          fleeAttemptFailed: true,
          hullDamage: result.outcome.costs?.hull ?? 0,
          description: result.outcome.description,
        });
        return;
      case 'escalated':
        // Shows the pirate the player negotiated with, before escalation
        setOutcomeScreen({
          display: transformOutcomeForDisplay(result.outcome, 'pirate', choice, {
            threatLevel:
              result.encounter.type === 'pirate'
                ? result.encounter.encounter.threatLevel
                : undefined,
          }),
          encounter: result.encounter,
        });
        return;
      case 'resolved':
        showSalvage(result.applied);
        setOutcomeScreen({
          display: transformOutcomeForDisplay(
            result.outcome,
            result.encounter.type,
            choice,
            result.applied
          ),
          encounter: result.encounter,
        });
        return;
    }
  };

  const handleOutcomeContinue = () => {
    setOutcomeScreen(null);
    // An escalated pirate is still open: back to its first screen
    if (!openEncounter) leaveEncounter();
  };

  /**
   * A panel threw while rendering. The encounter is saved, so leaving it
   * open would crash again on every reload.
   *
   * @param {unknown} error
   */
  const handleEncounterCrash = (error) => {
    console.error('Encounter panel failed:', error);
    game.abandonEncounter();
    leaveEncounter();
    notificationCtx?.showError(ENCOUNTER_FAILED_MESSAGE);
  };

  const handleJumpStart = () => {
    jumpInProgressRef.current = true;
  };

  const handleJumpComplete = () => {
    jumpInProgressRef.current = false;
    // Fallback for an animation that never reported its near-end point
    if (revealPendingRef.current) reveal();
  };

  useEffect(() => {
    const onTriggered = () => {
      if (jumpInProgressRef.current) revealPendingRef.current = true;
      else reveal();
    };
    const onNearEnd = () => {
      if (revealPendingRef.current) reveal();
    };
    game.subscribe(EVENT_NAMES.ENCOUNTER_TRIGGERED, onTriggered);
    game.subscribe(EVENT_NAMES.JUMP_ANIMATION_NEAR_END, onNearEnd);
    return () => {
      game.unsubscribe(EVENT_NAMES.ENCOUNTER_TRIGGERED, onTriggered);
      game.unsubscribe(EVENT_NAMES.JUMP_ANIMATION_NEAR_END, onNearEnd);
    };
  }, [game, reveal]);

  return {
    currentEncounter: openEncounter?.encounter ?? null,
    encounterPhase: openEncounter?.phase ?? 'initial',
    escalated: openEncounter?.escalated ?? false,
    encounterOutcome: outcomeScreen?.display ?? null,
    outcomeEncounter: outcomeScreen?.encounter ?? null,
    combatContext,
    handleEncounterChoice,
    handleOutcomeContinue,
    handleEncounterCrash,
    handleJumpStart,
    handleJumpComplete,
    jumpInProgressRef,
    registerSetViewMode,
  };
}
```

Notes:
- `handleOutcomeContinue` reads `openEncounter` from this render. After an escalation it is the escalated pirate; after a resolution it is null.
- `transformOutcomeForDisplay`'s fourth argument: check its JSDoc. If `threatLevel: undefined` doesn't type-check, branch on `result.encounter.type === 'pirate'` before the call.
- `isEncounterActive` and `handleEncounterClose` are gone. `grep -rn "isEncounterActive\|handleEncounterClose" src tests` and remove the uses.
- The old two `useEffect`s each had a stable callback. One effect with `[game, reveal]` is the same subscription lifetime. `encounter-buffering` has a subscribe/unsubscribe test, so adjust its expected call counts if needed.

**Step 3: Wire App.** In `App.jsx`:
- Destructure the new names (`escalated`, `outcomeEncounter`, `handleEncounterCrash`) and drop `handleEncounterClose`.
- `PirateEncounterPanel`: `escalated={escalated}`.
- `OutcomePanel`: `encounter={outcomeEncounter}`.
- Remove every `onClose={handleEncounterClose}` from the danger panels. Task 15 removes the prop from the components.
- Leave the generic `<ErrorBoundary>` around the encounter block for now. Task 16 replaces it.

**Step 4: Rewrite the two hook-level tests.**
- `tests/unit/encounter-escalation-safety-net.test.jsx`: escalation now happens in the game. For each `[from, to]`, call `game.startEncounter(...)`, spy `game.negotiationManager.resolveNegotiation` to return `{ escalate: true, ... }`, then call `game.chooseEncounterOption('negotiate')` and `game.chooseEncounterOption('counter_proposal')`. Expect `game.getOpenEncounter().encounter.encounter.threatLevel` to be `to`. Move it to `tests/unit/` as a `.test.js` if it no longer renders anything.
- `tests/integration/encounter-outcome-safety-net.integration.test.jsx`: `resolveInspectionWith` now calls `game.startEncounter(inspection)`, spies `game.inspectionManager.resolveInspection`, renders the hook with a wrapper (`useGameEvent` needs the context), and calls `handleEncounterChoice` inside `act`:

```js
  const wrapper = ({ children }) => (
    <GameProvider game={game}>{children}</GameProvider>
  );
  const { result } = renderHook(
    () => useEncounterOrchestration(game, notificationCtx),
    { wrapper }
  );
```

  Keep its assertions. `result.current.encounterOutcome` is still the display object.
- Delete `tests/unit/use-encounter-orchestration.test.jsx`. Its routing cases are now in `choose-encounter-option.test.js`. Its display cases are covered by the App-level files (safety net, buffering, pirate flee, resolution paths, non-pirate). Before deleting, check each of its `it(...)` names against that list. If one has no new home, move it into the App safety-net file.
- `app-pirate-flee` "returns to orbit when flee resolution throws" and `app-encounter-resolution-paths` "...throws an error": the logged label is now always `'Encounter resolution failed:'`. Update the expected label.
- `app-encounter-resolution-paths` "should map negotiation flee to evasive" and "should call resolveNegotiation for counter-proposal": the manager spies still apply. Check that the assertions on call arguments still hold.

**Step 5:** Run `npm test`. Expected: all PASS, including `tests/integration/app-open-encounter-safety-net.integration.test.jsx` unchanged. Then run `npm run typecheck` and `npm run lint`.

### Task 14: Remove the facade resolvers and move their callers

**Files:**
- Modify: `src/game/state/game-coordinator.js:2023-2161` (delete `resolveCombatChoice`, `resolveNegotiation`, `resolveInspection`, `resolveDistressCall`, `resolveEncounter`, `resolvePirateEncounter`, `resolveMechanicalFailure`)
- Modify: the test files from `grep -rlE "(game|gsm|manager|m)\.resolve(CombatChoice|Negotiation|Inspection|DistressCall|MechanicalFailure|Encounter|PirateEncounter)\(" tests`. A snapshot, taken when this plan was written: `tests/unit/{combat-lucky-negation,combat-manager-coverage,danger-edge-cases,distress-manager,encounter-choice-checks,inspection-manager,mechanical-failure,negotiation-manager,sticky-seal}.test.js` and `tests/property/{combat-modifier-application,combat-resolution-outcomes,danger-flags-increment,distress-call-outcomes,inspection-outcomes,negotiation-outcomes}.property.test.js`. The files that fail in Step 2 are the real to-do list.
- Modify: `tests/property/check-matches-action.property.test.js:195-245`

**Step 1:** Delete the seven facade methods. Keep `applyEncounterOutcome` (NarrativeEventPanel uses it; F-6). Keep the `validate*Choice`, `getCombatOdds`, `checkDistressCall` and `checkMechanicalFailure` delegators.

**Step 2:** Run: `npm test`. Expected: FAIL with `... is not a function` in the files listed above. That list is the to-do.

**Step 3:** Fix each failing file with the mapping table at the top of this plan. Some files call a variable `manager` or `m` that is really a coordinator. Check what it holds before rewriting it, and leave it alone if it is already a resolver manager. Drop the ignored trailing `gameState` arguments.

**Step 4: `check-matches-action.property.test.js`.** Its three encounter cases check that a panel's `validate*Choice` agrees with the action the panel triggers. That action is now `chooseEncounterOption`. For each case, open a matching encounter on the fresh game before the call:

```js
// inspection
game.startEncounter({ type: 'inspection', encounter: { id: 'i', type: 'inspection', systemId: 0, severity: 'routine' } });
result: asAction(game.chooseEncounterOption(choice)),

// mechanical failure (engine_failure)
game.startEncounter({ type: 'mechanical_failure', encounter: { id: 'f', type: 'engine_failure', systemId: 0, severity: 10, luckyNegated: false } });
result: asAction(game.chooseEncounterOption(choice)),

// distress
game.startEncounter({ type: 'distress_call', encounter: { id: 'd', type: 'civilian_distress', description: '', options: ['respond', 'ignore', 'loot'] } });
result: asAction(game.chooseEncounterOption(choice)),
```

`asAction` maps a result to `{ success, reason }`. Check that it still reads a refusal correctly: a `chooseEncounterOption` refusal has `refused`/`reason`, and a success has `kind: 'resolved'` instead of an outcome's `success`. Make `asAction` treat "not refused" as success. Update the property's tag comment to name `chooseEncounterOption`.

**Step 5:** Run: `npm test`. Expected: PASS. Then `npm run knip`, which flags exports and methods that are now unused.

### Task 15: Danger panels lose `onClose`; mechanical failure loses its `×`

**Files:**
- Modify: `src/features/danger/{CombatPanel,DistressCallPanel,InspectionPanel,NegotiationPanel,MechanicalFailurePanel,PirateEncounterPanel}.jsx`
- Modify: `tests/unit/mechanical-failure-panel.test.jsx:~236`
- Leave: `OutcomePanel.jsx` (keeps its close)

**Step 1: Failing test.** Replace the test around line 236 that clicks `Close` with:

```jsx
  it('has no close button: a failure is dealt with, not dismissed', () => {
    // render the panel the way the surrounding tests do
    expect(screen.queryByLabelText('Close')).not.toBeInTheDocument();
  });
```

FAIL.

**Step 2:** Delete the `<button className={styles.closeBtn} ...>×</button>` at `MechanicalFailurePanel.jsx:83`. Remove `onClose` from all six panels' destructuring and JSDoc. Remove `.closeBtn` from `MechanicalFailurePanel`'s CSS module only if nothing else in it uses that class (`make lint-css` reports unused classes). Drop `onClose={...}` from any test rendering these panels (`grep -rn "onClose" tests | grep -E "Combat|Distress|Inspection|Negotiation|MechanicalFailure|PirateEncounter"`).

PASS. Run `npm test` and `npm run typecheck`.

### Task 16: An encounter panel that crashes is closed, not reloaded into

**Files:**
- Create: `src/features/danger/EncounterErrorBoundary.jsx`
- Modify: `src/App.jsx` (the `<ErrorBoundary>` around the encounter block)
- Modify: `tests/integration/app-open-encounter-safety-net.integration.test.jsx`

**Step 1: Failing test.**

```jsx
  it('a panel that throws while rendering ends in orbit with no encounter open, and says so', async () => {
    renderApp();
    await navigateToOrbit();
    vi.spyOn(game, 'getCombatOdds').mockImplementation(() => {
      throw new Error('render failure');
    });

    fireEvent.click(document.querySelector('#dev-admin-btn'));
    await waitFor(() => {
      expect(screen.getByText('🏴‍☠️ Pirate')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByText('🏴‍☠️ Pirate'));

    await waitFor(() => {
      expect(
        screen.getByText(/Something went wrong with this encounter/)
      ).toBeInTheDocument();
    });
    expect(game.getOpenEncounter()).toBeNull();
    expect(screen.queryByText('Pirate Encounter')).not.toBeInTheDocument();
  });
```

`PirateEncounterPanel` calls `game.getCombatOdds` during render (line 91). FAIL: the generic boundary shows "Something went wrong" with a reload button, and the encounter stays open.

**Step 2: The boundary.**

```jsx
import React from 'react';

/**
 * Catches a crash in an encounter or outcome panel and reports it, rendering
 * nothing. The generic ErrorBoundary offers only a reload, and the open
 * encounter is saved, so a reload would show the same crash.
 *
 * App renders this only in the encounter view, so leaving that view
 * unmounts it and the next encounter starts with a fresh boundary.
 */
export class EncounterErrorBoundary extends React.Component {
  /** @param {{children?: React.ReactNode, onError: (error: unknown) => void}} props */
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  /** @param {unknown} error */
  componentDidCatch(error) {
    this.props.onError(error);
  }

  render() {
    return this.state.hasError ? null : this.props.children;
  }
}
```

**Step 3: Wire App.** Replace the `<ErrorBoundary>` around the encounter and outcome panels with:

```jsx
                  {viewMode === VIEW_MODES.ENCOUNTER && (
                    <EncounterErrorBoundary onError={handleEncounterCrash}>
                      {/* existing encounter panels and OutcomePanel, without their
                          own viewMode === ENCOUNTER checks */}
                    </EncounterErrorBoundary>
                  )}
```

Keep `ErrorBoundary`'s import if the starmap still uses it. PASS. Run `npm test`.

### Task 17: Continue restores the encounter

**Files:**
- Modify: `src/App.jsx:~300` (`handleStartGame`, the load branch)
- Create: `tests/integration/app-encounter-restore.integration.test.jsx`

**Step 1: Failing test.** Copy the `vi.mock` blocks and the `beforeEach` setup from `tests/integration/app-load-game.integration.test.jsx`. Change `savedState` so each test can set an open encounter:

```jsx
/**
 * Feature: open encounter, Decisions 1 and 6 (reload returns to the screen, no toast)
 */
const PIRATE = {
  type: 'pirate',
  encounter: { id: 'p1', type: 'pirate', systemId: 0, threatLevel: 'moderate', demandPercent: 20 },
};

function saveWith(openEncounter) {
  const state = createRealGame().getState();
  savedState = JSON.stringify({ ...state, world: { ...state.world, openEncounter } });
}

async function continueGame() {
  render(<GameProvider game={game}><App devMode={true} /></GameProvider>);
  await waitFor(() => expect(screen.getByText('Continue Game')).toBeInTheDocument());
  fireEvent.click(screen.getByText('Continue Game'));
}

it('Continue returns to an open pirate encounter', async () => {
  saveWith({ encounter: PIRATE, phase: 'initial', escalated: false });
  await continueGame();
  await waitFor(() => expect(screen.getByText('Pirate Encounter')).toBeInTheDocument());
});
```

`systemId: 0` must be the saved game's current system. Use `state.player.currentSystem` if the new game does not start at Sol. FAIL: the player lands in orbit.

**Step 2:** In `handleStartGame`'s load branch, replace `setViewMode(VIEW_MODES.ORBIT);` with:

```js
      // A reload during an encounter returns to it (no toast: the screen says it)
      setViewMode(
        game.getOpenEncounter() ? VIEW_MODES.ENCOUNTER : VIEW_MODES.ORBIT
      );
```

PASS.

**Step 3: More cases, one at a time.**

```jsx
it('an escalated pirate comes back stronger with Negotiate disabled', async () => {
  saveWith({
    encounter: { ...PIRATE, encounter: { ...PIRATE.encounter, threatLevel: 'strong' } },
    phase: 'initial',
    escalated: true,
  });
  await continueGame();
  await waitFor(() => expect(screen.getByText('Pirate Encounter')).toBeInTheDocument());
  expect(screen.getByText('Negotiate').closest('.tactical-option')).toBeDisabled();
});

it('a reload in combat returns to the combat screen', async () => {
  saveWith({ encounter: PIRATE, phase: 'combat', escalated: false });
  await continueGame();
  await waitFor(() => expect(screen.getByText('Combat Resolution')).toBeInTheDocument());
});

it('a reload during an inspection returns to the inspection', async () => {
  saveWith({
    encounter: { type: 'inspection', encounter: { id: 'i', type: 'inspection', systemId: 0, severity: 'routine' } },
    phase: 'initial',
    escalated: false,
  });
  await continueGame();
  await waitFor(() => expect(screen.getByText('Customs Inspection')).toBeInTheDocument());
});
```

These should pass at once. Check each can fail by breaking the restore line. Then run `npm test`.

### Task 18: Docs and the architecture report

**Files:**
- Modify: `DEVELOPMENT.md` (line ~108 view-mode note; manager table row for DangerManager ~line 222)
- Modify: `docs/backlog.md:340-348`
- Modify: `paad/architecture-reviews/2026-12-06-tramp-freighter-architecture-report.md`

**Step 1: DEVELOPMENT.md.**
- Line ~108: `ORBIT → ENCOUNTER` happens when the game opens an encounter (`game.startEncounter`, announced as `ENCOUNTER_TRIGGERED`). The open encounter and its phase are saved in `world.openEncounter` and owned by DangerManager. Every choice goes through `game.chooseEncounterOption`. Continue on the title screen returns to an open encounter.
- Manager table: DangerManager's responsibility gains "the open encounter and choice routing".
- Line ~198 (refused choices) still holds. Make sure it doesn't name a deleted method.
- `grep -n "resolveEncounter\|resolvePirateEncounter\|heldEncounter" DEVELOPMENT.md docs/*.md` and fix any hits outside `docs/plans/`.

**Step 2: Backlog.** Check how earlier entries were closed (`git log -p --follow docs/backlog.md | grep -n "^-## " | head`). Follow that convention: either delete the "Reloading the page escapes an open encounter" entry or add an `Update YYYY-MM-DD: fixed ...` line.

**Step 3: Report (design §5).** Add to F-1 (after its "Found by" line) and to F-4, in the format of `paad/architecture-reviews/2026-11-27-tramp-freighter-architecture-report.md:143-146`:

```markdown
- **Status:** Fixed
- **Status reason:** The open encounter and its phase live in DangerManager and the save (`world.openEncounter`); resolvers are reachable only through `chooseEncounterOption`; a jump is refused while one is open; Continue restores into the encounter.
- **Status date:** <`date -u +"%Y-%m-%d %H:%M UTC"`>
- **Status commit:** <filled in Task 19>
```

For F-4, the reason is: the routing moved into `chooseEncounterOption`, and `resolvePirateEncounter` was deleted.

- Hotspots item 1 (~line 616): encounter state and routing no longer live in the hook. The narrative-choice commit in `NarrativeEventPanel.jsx` (F-6) remains.
- Next Questions item 1 (~line 622): replace "What a reload in the middle of an encounter shows the player is still open." with the answer. The player returns to the screen they left (the escalated or combat phase included; the outcome screen and flee-failed line are not kept), with no toast.
- Coverage checklist rows 17 and 25 list `#F-1` and `#F-4`. Mark them fixed the way the 2026-11-27 report marks fixed findings in its checklist (check that file). Search the report for other mentions of `F-1`/`F-4` (`grep -n "F-1\b\|F-4\b" ...`), such as the summary on line ~21, and update each one.

### Task 19: Verify and commit the fix

**Step 1:** Run: `make all`. Expected: exit 0. Fix anything it reports. Knip and the duplication check (`dup`) are the likely ones: the copied `vi.mock` blocks in the new test files may trip `dup`. If so, check how other App integration tests share them and do the same.

**Step 2:** Manual check (use the `run` skill or `npm run dev`). Trigger a pirate from the dev panel, choose Negotiate, then reload the page and press Continue. Expected: the Negotiation screen. Repeat after a failed counter-proposal and Continue: the pirate is stronger and Negotiate is disabled.

**Step 3: Commit.**

```bash
git add -A src tests DEVELOPMENT.md docs/backlog.md paad/architecture-reviews/2026-12-06-tramp-freighter-architecture-report.md
git status   # confirm nothing unintended is staged
git commit -m "fix(encounters): the open encounter lives in game state and the save" -m "DangerManager owns world.openEncounter and routes every choice through chooseEncounterOption, so a reload returns the player to the encounter instead of escaping it, and a jump is refused while one is open. The facade resolvers and the hook's routing are gone (F-4). The mechanical failure close button is removed, and a panel that crashes closes its encounter rather than crashing on every reload." -m "Fixes architecture report F-1 and F-4." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

**Step 4:** Record the hash in a follow-up commit. Don't amend: an amend gives the fix a new hash, so the recorded one would name a commit that isn't on the branch. Every `Status commit:` hash in the earlier reports is on the branch, recorded this way (for example, `4df3b8a2` records `511f3fc1`).

```bash
git rev-parse --short HEAD
```

Replace both `<filled in Task 19>` placeholders with that hash, then:

```bash
git add paad/architecture-reviews/2026-12-06-tramp-freighter-architecture-report.md
git commit -m "docs(architecture): record F-1 and F-4 fix commit" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```
