# Lint Enforcement Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Replace the CLAUDE.md prose rules with deterministic checks wherever a tool can enforce them, fix today's violations, then delete or shorten the prose.

**Architecture:** Most checks are ESLint rules in `eslint.config.mjs`, scoped per directory. Type checking (`tsc`), duplication (`jscpd`), a test-output guard (`tests/setup.js`) and a Claude Code hook cover what ESLint can't. Each task leaves `npm run all` passing and carries its own CLAUDE.md edit. Task 14 does the final CLAUDE.md pass.

**Tech Stack:** ESLint 9 flat config, eslint-plugin-react-hooks 7, eslint-plugin-simple-import-sort, eslint-plugin-jsx-a11y, TypeScript 5.9 (`checkJs` only, no TS sources), jscpd, Vitest 1, fast-check.

**Design:** `docs/plans/2026-11-28-lint-enforcement-design.md`. Read it first. ADR 0004 (`paad/adrs/0004-no-console-allows-warn-and-error.md`) covers the logging rule.

---

## Ground rules for every task

- Work on branch `ovid/linting`. Before Task 7, merge or rebase every other open branch, because Tasks 7–8 touch nearly every file.
- `npm run all` must pass before every commit. It runs lint:fix, prettier, tests and knip, and later also typecheck and jscpd.
- Commit messages are plain `-m` strings: **never** `$(...)` or heredocs. Use several `-m` flags for a body, and end with `-m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"`.
- `npm test -- <file>` runs one file. Without the `--`, the arguments are silently dropped.
- TDD where behaviour changes: write one failing test, watch it fail, make it pass, commit. Pure moves (aliases, constants, import order) are refactors, and the existing suite covers them.

### The flat-config override trap (read before Tasks 3–9)

In flat config, when two blocks match the same file and set the same rule, the **later block replaces the earlier rule options entirely**. Options are not merged. This plan sets `no-restricted-syntax` and `no-restricted-properties` in several overlapping blocks. So every block must repeat the full option list for its files, built from shared constants at the top of `eslint.config.mjs`. Never write a bare `['error', ONE_SELECTOR]` in a narrower block, because that silently drops the wider block's selectors.

---

### Task 1: Config cleanup, and remove the unread `isTestEnvironment` flag (design step 1a)

`isTestEnvironment` is assigned but never read anywhere. It only travels through the capability objects. Removing it also removes the coordinator's `process.env` use.

**Files:**
- Modify: `eslint.config.mjs`
- Modify: `src/game/state/game-coordinator.js:72-74` and every `isTestEnvironment: this.isTestEnvironment,` line (about 26)
- Modify: `src/game/state/managers/base-manager.js:41`, `src/game/state/managers/initialization.js:31`, `src/game/state/managers/events.js:31` (doc comment)
- Modify: `src/game/state/capabilities.js` (the 4 `@property {boolean} [isTestEnvironment]` lines)
- Modify: every test that passes or sets the flag (list them with the grep below)
- Modify: `tests/unit/base-manager-coverage.test.js:39-46` (delete the two flag tests)

**Step 1: Delete the dead config.** In `eslint.config.mjs`:
- Delete block 3 (`files: ['js/**/*.js']`). There is no `js/` directory.
- Delete every `'no-console': 'off',` line. `js.configs.recommended` doesn't enable `no-console`, so these lines do nothing.

Leave the `process: 'readonly'` global in block 3b alone for now. `StarmapContext.jsx` still uses it, and Task 2 removes both.

**Step 2: Remove the flag.**

```bash
grep -rn "isTestEnvironment" src tests
```

- Delete the comment and assignment at `game-coordinator.js:72-74`.
- Delete every `isTestEnvironment: this.isTestEnvironment,` line.
- Delete `base-manager.js:41`, `initialization.js:31`, the `events.js:31` doc line and the 4 typedef lines in `capabilities.js`.
- In tests:
  - delete each `isTestEnvironment: true,` property;
  - delete `game.isTestEnvironment = true;` in `tests/unit/jump-validation-hook-condition.test.js:24`;
  - delete the `stores isTestEnvironment flag` and `defaults isTestEnvironment to false when not provided` tests in `base-manager-coverage.test.js`.

**Step 3: Verify that nothing is left.**

Run: `grep -rn "isTestEnvironment" src tests`
Expected: no output.

Run: `npm run all`
Expected: PASS.

**Step 4: Commit.**

```bash
git add -A eslint.config.mjs src tests
git commit -m "refactor(state): remove the unread isTestEnvironment flag and dead lint config" -m "Nothing read the flag; it only travelled through capability objects. The js/** block matched no files and no-console off lines restated the default." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: Remove the `useStarmap` test fallback and the `process` global (design step 1b)

**Files:**
- Modify: `src/context/StarmapContext.jsx:22-33`
- Modify: `eslint.config.mjs` (block 3b globals)
- Modify: `tests/react-test-utils.jsx` (add `noopStarmap`)
- Modify: `tests/integration/system-panel-starmap-context.test.jsx`
- Modify (wrap renders in `StarmapProvider`):
  - `tests/integration/ui-game-reads-safety-net.integration.test.jsx`
  - `tests/property/starmap-resource-cleanup.property.test.jsx`
  - `tests/property/starmap-scene-initialization.property.test.jsx`
  - `tests/property/system-panel.property.test.jsx`
  - `tests/unit/starmap-drag-click.test.jsx`

These are the files that fail when the fallback is gone (measured: 24 tests).

**Step 1: Make the failure visible first (RED).** Replace the body of `useStarmap` in `src/context/StarmapContext.jsx` and update its doc comment:

```jsx
/**
 * Hook to access starmap interaction methods.
 *
 * @returns {Object} Starmap interaction methods
 * @throws {Error} If used outside of StarmapProvider
 */
export function useStarmap() {
  const context = useContext(StarmapContext);
  if (!context) {
    throw new Error('useStarmap must be used within a StarmapProvider');
  }
  return context;
}
```

Run: `npm test 2>&1 | grep -E "^ FAIL" | sed -E 's/ > .*//' | sort | uniq -c`
Expected: failures in exactly the 6 files listed above.

**Step 2: Add a shared no-op value** to `tests/react-test-utils.jsx`:

```jsx
/** Starmap methods for tests that render starmap UI without a real scene. */
export const noopStarmap = { selectStarById: () => {}, deselectStar: () => {} };
```

**Step 3: Wrap each failing render.** In each of the 5 non-fallback files:
- Import `StarmapProvider` from `../../src/context/StarmapContext` and `noopStarmap` from `../react-test-utils`.
- Wrap the rendered tree so `StarmapProvider` sits inside the existing `GameProvider`:

```jsx
<StarmapProvider value={noopStarmap}>{/* existing tree */}</StarmapProvider>
```

If a file already has a local wrapper or render helper, wrap it there once instead of at every `render(` call.

**Step 4: Fix the fallback test file.** In `tests/integration/system-panel-starmap-context.test.jsx`:
- Delete the test `should use test environment fallback when NODE_ENV is test`.
- In `should throw error when useStarmap is used outside StarmapProvider in production`, delete the `process.env.NODE_ENV` save, set and restore lines, and rename it `should throw when useStarmap is used outside StarmapProvider`.

**Step 5: Remove the global.** In `eslint.config.mjs` block 3b, delete `process: 'readonly',` and its comment. With the global gone, `no-undef` now catches any `process.env` in `src`.

Run: `grep -rn "process\." src`
Expected: no output.

Run: `npm run all`
Expected: PASS.

**Step 6: Commit.**

```bash
git add -A eslint.config.mjs src tests
git commit -m "refactor(starmap): useStarmap always requires a provider; tests supply one" -m "Removes the NODE_ENV test branch and the process global, so no-undef now catches process.env in src." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 3: Small rules (design step 2)

**Files:**
- Modify: `eslint.config.mjs`
- Modify: `src/game/state/game-coordinator.js` (add `getNPCStates`)
- Modify: `src/features/dev-admin/DevAdminPanel.jsx:147`
- Modify: `tests/unit/all-npc-data-validation.test.js:149`
- Test: `tests/unit/game-coordinator-npc-states.test.js` (create)
- Modify: `CLAUDE.md` (Managers and Bridge bullets, Style)

**Step 1: Write the failing test** for a getter that DevAdminPanel can use instead of `getState()`:

```js
// tests/unit/game-coordinator-npc-states.test.js
import { describe, it, expect, beforeEach } from 'vitest';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { NavigationSystem } from '@game/game-navigation.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';

describe('GameCoordinator.getNPCStates', () => {
  let game;

  beforeEach(() => {
    game = new GameCoordinator(
      STAR_DATA,
      WORMHOLE_DATA,
      new NavigationSystem(STAR_DATA, WORMHOLE_DATA)
    );
    game.initNewGame('npc-states-seed');
  });

  it('returns existing NPC records without creating new ones', () => {
    const before = Object.keys(game.state.npcs).length;
    const npcs = game.getNPCStates();
    expect(Object.keys(npcs)).toHaveLength(before);
    expect(Object.keys(game.state.npcs)).toHaveLength(before);
  });

  it('hands out a read-only view', () => {
    const npcs = game.getNPCStates();
    expect(() => {
      npcs.someone = { rep: 1 };
    }).toThrow();
  });
});
```

Run: `npm test -- tests/unit/game-coordinator-npc-states.test.js`
Expected: FAIL with `game.getNPCStates is not a function`. (`readOnlyView` throws a `TypeError` on write, so the second test asserts a throw.)

**Step 2: Implement it.** Add it next to `getNPCState` (around `game-coordinator.js:1046`):

```js
  /**
   * Every NPC record that exists so far, keyed by NPC id. Unlike
   * getNPCState, this never creates a record or stamps lastInteraction.
   * @returns {Object<string, Object>} Read-only view
   */
  getNPCStates() {
    return readOnlyView(this.state.npcs);
  }
```

Run the test again. Expected: PASS.

**Step 3: Use it.** In `DevAdminPanel.jsx:147`, replace `const state = game.getState();` with `const npcStates = game.getNPCStates();` and `state.npcs[npc.id]` with `npcStates[npc.id]`.

**Step 4: Add the rules.** At the top of `eslint.config.mjs`, after the imports:

```js
// Each selector list is shared, because a narrower block's rule options
// replace a wider block's options instead of merging with them.
const GET_STATE_IN_UI = {
  selector:
    "CallExpression[callee.property.name='getState'][arguments.length=0]",
  message:
    'UI reads game state through useGameEvent or a one-shot getter, never getState().',
};
const SAVE_GAME_IN_MANAGER = {
  selector: "CallExpression[callee.property.name='saveGame']",
  message:
    'Managers call this.capabilities.markDirty(); SaveLoadManager debounces the write.',
};
const SMALL_NUM_RUNS = {
  selector:
    "Property[key.name='numRuns'][value.type='Literal'][value.value<100]",
  message: 'Property tests run at least 100 iterations.',
};
// Task 6 and Task 9 add selectors that apply to every src file here.
const SRC_SYNTAX = [];
const srcSyntax = (...extra) => ['error', ...SRC_SYNTAX, ...extra];
```

In block 3b's `rules`, add:

```js
      'no-var': 'error',
      'prefer-const': 'error',
```

Add `'no-var': 'error', 'prefer-const': 'error'` and `'no-restricted-syntax': ['error', SMALL_NUM_RUNS]` to block 4 (tests).

After block 3c and before the prettier block, add:

```js
  {
    files: ['src/features/**', 'src/components/**', 'src/hooks/**'],
    ignores: ['src/hooks/useGameEvent.js'],
    rules: { 'no-restricted-syntax': srcSyntax(GET_STATE_IN_UI) },
  },
  {
    files: ['src/game/state/managers/**'],
    ignores: ['src/game/state/managers/save-load.js'],
    rules: { 'no-restricted-syntax': srcSyntax(SAVE_GAME_IN_MANAGER) },
  },
```

Change `numRuns: 50` to `numRuns: 100` in `tests/unit/all-npc-data-validation.test.js:149`.

**Step 5: Check that the rules fire.** Make each temporary edit below, run the command, then undo the edit:
- Add `game.getState();` inside any component in `src/features`, then run `npx eslint src/features`. Expected: `no-restricted-syntax` error.
- Add `numRuns: 5` in any property test, then run `npx eslint tests/property`. Expected: error.

Run: `npm run all`
Expected: PASS. The `prefer-const` autofix handles `achievements.js:47` and the 2 test sites. Check `git diff` to confirm.

**Step 6: Update CLAUDE.md.**
- In the Bridge bullet, replace `**Never call \`game.getState()\` during render.**` with `UI code can't call \`game.getState()\` (lint).` and keep `Never copy game state into React \`useState\`.`
- In the Managers bullet, replace `After a mutation, call \`this.capabilities.markDirty()\` — never \`saveGame()\`.` with `After a mutation, call \`this.capabilities.markDirty()\` (lint bans \`saveGame()\` in managers).`
- In Style, delete the bullet `` `const`/`let` only, never `var` ``.
- In Testing, change the property-test bullet to `**Property tests:** tag with feature and property references. Lint fails \`numRuns\` below 100.`

**Step 7: Commit.**

```bash
git add -A
git commit -m "build(lint): ban var, getState in UI, saveGame in managers and numRuns under 100" -m "Adds GameCoordinator.getNPCStates so the dev panel no longer reads the whole state." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 4: Ban `Math.random` (design step 3)

All production callers already pass a seeded rng. The 6 sites are default parameter values that only tests reach. They become a deterministic fallback, so the tests keep working and no path falls back to `Math.random`.

**Files:**
- Modify: `src/game/utils/seeded-random.js` (add `seededFallback`)
- Modify: `src/game/mission-generator.js:111,231,322`
- Modify: `src/game/state/game-coordinator.js:571`
- Modify: `src/game/state/managers/event-engine.js:59,62`
- Modify: `src/game/state/managers/ship.js:36,39`
- Modify: `eslint.config.mjs`
- Test: `tests/unit/no-math-random-defaults.test.js` (create)

**Step 1: Write the failing test.**

```js
// tests/unit/no-math-random-defaults.test.js
import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  generateCargoRun,
  generatePassengerMission,
  generateMissionBoard,
} from '@game/mission-generator.js';
import { EventEngineManager } from '@game/state/managers/event-engine.js';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { NavigationSystem } from '@game/game-navigation.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';

const SOL = 0;

describe('rng defaults never use Math.random', () => {
  afterEach(() => vi.restoreAllMocks());

  it.each([
    ['generateCargoRun', () => generateCargoRun(SOL, STAR_DATA, WORMHOLE_DATA)],
    [
      'generatePassengerMission',
      () => generatePassengerMission(SOL, STAR_DATA, WORMHOLE_DATA),
    ],
    [
      'generateMissionBoard',
      () => generateMissionBoard(SOL, STAR_DATA, WORMHOLE_DATA),
    ],
  ])('%s gives the same output twice and never calls Math.random', (_, run) => {
    const mathRandom = vi.spyOn(Math, 'random');
    expect(run()).toEqual(run());
    expect(mathRandom).not.toHaveBeenCalled();
  });

  it('ShipManager.assignShipQuirks', () => {
    const game = new GameCoordinator(
      STAR_DATA,
      WORMHOLE_DATA,
      new NavigationSystem(STAR_DATA, WORMHOLE_DATA)
    );
    game.initNewGame('quirk-seed');
    const mathRandom = vi.spyOn(Math, 'random');
    expect(game.assignShipQuirks()).toEqual(game.assignShipQuirks());
    expect(mathRandom).not.toHaveBeenCalled();
  });

  it('EventEngineManager.checkEvents', () => {
    const game = new GameCoordinator(
      STAR_DATA,
      WORMHOLE_DATA,
      new NavigationSystem(STAR_DATA, WORMHOLE_DATA)
    );
    game.initNewGame('event-seed');
    const mathRandom = vi.spyOn(Math, 'random');
    game.eventEngineManager.checkEvents('dock', { system: SOL });
    expect(mathRandom).not.toHaveBeenCalled();
  });
});
```

Remove the unused `EventEngineManager` import if `npm run lint` flags it.

Run: `npm test -- tests/unit/no-math-random-defaults.test.js`
Expected: FAIL. `Math.random` is called by the defaults, and the same-output assertions fail.

If `checkEvents('dock', …)` returns before it rolls, because no event matches the seed state, use an event type that has registered events with `chance < 1`. Check `src/game/data` for one.

**Step 2: Add the fallback** to the end of `src/game/utils/seeded-random.js`:

```js
/**
 * An rng function for callers that pass none. Production callers always pass
 * their own seeded rng; this keeps the default deterministic instead of
 * falling back to Math.random.
 *
 * @param {string} label - Seed, named for the call site
 * @returns {function(): number}
 */
export function seededFallback(label) {
  const rng = new SeededRandom(label);
  return () => rng.next();
}
```

**Step 3: Replace the defaults.**
- `mission-generator.js`: `rng = seededFallback('cargo-run')`, `rng = seededFallback('passenger-mission')` and `rng = seededFallback('mission-board')`.
- `ship.js:39`: `assignShipQuirks(rng = seededFallback('ship-quirks'))`, and change the `@param` text to `(default: a fixed seed)`.
- `event-engine.js:62`: `rngFn = seededFallback('event-engine')`, and update the doc line 59 to match.
- `game-coordinator.js:571`: `assignShipQuirks(rng) {`. ShipManager supplies the default.

Add the `seededFallback` import to each file, using the same relative style as that file's existing imports. Task 7 converts them.

Run the test again. Expected: PASS.

**Step 4: Add the ban.** At the top of `eslint.config.mjs`:

```js
const MATH_RANDOM = {
  object: 'Math',
  property: 'random',
  message: 'Use SeededRandom (src/game/utils/seeded-random.js).',
};
```

In block 3b's `rules`, add `'no-restricted-properties': ['error', MATH_RANDOM],`. Then add this block after the Task 3 blocks:

```js
  {
    files: ['src/game/engine/scene.js'],
    rules: { 'no-restricted-properties': 'off' },
  },
```

Task 5 changes that `off`. `no-restricted-properties` catches member access, so it covers `rng = Math.random` as well as `Math.random()`.

Run: `npm run all`
Expected: PASS.

**Step 5: Update CLAUDE.md.** Replace the Randomness bullet with:

```markdown
- **Randomness.** Lint bans `Math.random` outside `scene.js`. Use `SeededRandom` (`src/game/utils/seeded-random.js`); encounter paths seed with `buildEncounterSeed(gameDay, systemId, encounterType)`.
```

**Step 6: Commit.**

```bash
git add -A
git commit -m "build(lint): ban Math.random outside scene.js; rng defaults use a fixed seed" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 5: Clock, and IDs that don't depend on the wall clock (design step 4)

**Files:**
- Create: `src/game/utils/clock.js`
- Modify: `src/game/mission-generator.js:193,288`
- Modify: `src/game/state/managers/encounter-trigger.js:191,202,213`
- Modify: `src/game/state/managers/debt.js:446`
- Modify: `src/game/state/managers/distress.js:32`
- Modify: `src/game/state/game-coordinator.js:617`, `src/game/state/managers/initialization.js:46,117,253`, `src/game/state/save-load.js:20`, `src/game/constants.js:629`
- Modify: `eslint.config.mjs`
- Test: `tests/unit/wall-clock-free-ids.test.js` (create)

**Step 1: Write the failing test.** Each ID is generated twice with the same game state, with the wall clock moved forward an hour in between.

```js
// tests/unit/wall-clock-free-ids.test.js
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  generateCargoRun,
  generatePassengerMission,
} from '@game/mission-generator.js';
import { SeededRandom } from '@game/utils/seeded-random.js';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { NavigationSystem } from '@game/game-navigation.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';

const SOL = 0;
const HOUR_MS = 60 * 60 * 1000;

function twiceAcrossAnHour(make) {
  vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
  const first = make();
  vi.setSystemTime(new Date(Date.now() + HOUR_MS));
  return [first, make()];
}

describe('IDs do not depend on the wall clock', () => {
  let game;

  beforeEach(() => {
    vi.useFakeTimers();
    game = new GameCoordinator(
      STAR_DATA,
      WORMHOLE_DATA,
      new NavigationSystem(STAR_DATA, WORMHOLE_DATA)
    );
    game.initNewGame('id-seed');
  });

  afterEach(() => vi.useRealTimers());

  it('cargo run', () => {
    const rng = () => new SeededRandom('cargo');
    const [a, b] = twiceAcrossAnHour(() => {
      const r = rng();
      return generateCargoRun(SOL, STAR_DATA, WORMHOLE_DATA, 'safe', () => r.next(), null, [], 5).id;
    });
    expect(a).toBe(b);
    expect(a).toMatch(/^cargo_run_5_\d+$/);
  });

  it('passenger mission', () => {
    const [a, b] = twiceAcrossAnHour(() => {
      const r = new SeededRandom('passenger');
      return generatePassengerMission(SOL, STAR_DATA, WORMHOLE_DATA, () => r.next(), [], 5).id;
    });
    expect(a).toBe(b);
    expect(a).toMatch(/^passenger_5_\d+$/);
  });

  it.each(['pirate', 'inspection'])('%s encounter', (generator) => {
    const [a, b] = twiceAcrossAnHour(
      () =>
        game.encounterTriggerManager.generateEncounter(
          { encounter: { generator } },
          { system: SOL }
        ).encounter.id
    );
    expect(a).toBe(b);
  });

  it('mechanical failure encounter', () => {
    const [a, b] = twiceAcrossAnHour(
      () =>
        game.encounterTriggerManager.generateEncounter(
          { encounter: { generator: 'mechanical_failure' } },
          { system: SOL, mechanicalResult: { type: 'engine', severity: 'minor' } }
        ).encounter.id
    );
    expect(a).toBe(b);
  });

  it('distress call', () => {
    let day = 0;
    while (day < 500) {
      game.state.player.daysElapsed = day;
      if (game.distressManager.checkDistressCall()) break;
      day++;
    }
    const [a, b] = twiceAcrossAnHour(
      () => game.distressManager.checkDistressCall().id
    );
    expect(a).toBe(b);
  });

  it('Cole favor mission', () => {
    const [a, b] = twiceAcrossAnHour(
      () => game.debtManager.generateFavorMission().id
    );
    expect(a).toBe(b);
  });
});
```

Prettier will rewrap the long lines. Check `tests/unit/encounter-trigger-manager.test.js` for the exact `mechanicalResult` shape, and replace `'engine'`/`'minor'` if the generator needs real values.

Run: `npm test -- tests/unit/wall-clock-free-ids.test.js`
Expected: FAIL on all 7 cases, with IDs that differ by the timestamp.

**Step 2: Create the clock.**

```js
// src/game/utils/clock.js
/**
 * The one place game code reads the wall clock. Game rules must not depend
 * on it: it only seeds new games, stamps saves and busts the .dev cache.
 *
 * @returns {number} Milliseconds since the epoch
 */
export function now() {
  return Date.now();
}
```

**Step 3: Fix the 7 IDs.** `${prefix}_${gameDay}_${seeded suffix}`; encounters use day and system.
- `mission-generator.js:193`: `` id: `cargo_run_${currentDay}_${Math.floor(rng() * 10000)}`, ``
- `mission-generator.js:288`: `` id: `passenger_${currentDay}_${Math.floor(rng() * 10000)}`, ``
- `encounter-trigger.js:191,202,213`: compute `const day = Math.floor(state.player.daysElapsed);` once at the top of `generateEncounter`. Then use `` `pirate_jump_${day}_${systemId}` ``, `` `inspection_jump_${day}_${systemId}` `` and `` `failure_jump_${day}_${systemId}` ``.
- `debt.js:446`: `` id: `${template.id}_${daysElapsed}_${Math.floor(rng.next() * 10000)}`, ``
- `distress.js:32`: `` id: `distress_${this.capabilities.getDaysElapsed()}_${this.capabilities.getCurrentSystem()}`, ``

`10000` becomes a constant in Task 9. Leave the literal for now.

Run the test again. Expected: PASS.

**Step 4: Move the legitimate wall-clock reads behind `now()`.**
- `game-coordinator.js:617` and `initialization.js:46,117`: `gameSeed = now().toString()`
- `initialization.js:253`: `timestamp: now(),`
- `save-load.js:20`: `const timestamp = now();`, renaming `now` in that function to avoid shadowing the import.
- `constants.js:629`: `` const url = `.dev?t=${now()}`; ``

Import `now` from the clock in each file.

**Step 5: Add the ban.** At the top of `eslint.config.mjs`:

```js
const DATE_NOW = {
  object: 'Date',
  property: 'now',
  message:
    'Game rules must not read the wall clock. Seeds and timestamps use now() from src/game/utils/clock.js.',
};
```

Add these blocks, and change the `scene.js` block from Task 4. The order matters:

```js
  {
    files: ['src/game/**'],
    rules: { 'no-restricted-properties': ['error', MATH_RANDOM, DATE_NOW] },
  },
  {
    files: ['src/game/engine/scene.js'],
    rules: { 'no-restricted-properties': ['error', DATE_NOW] },
  },
  {
    files: ['src/game/utils/clock.js'],
    rules: { 'no-restricted-properties': ['error', MATH_RANDOM] },
  },
```

Run: `grep -rn "Date.now" src/game`
Expected: only `src/game/utils/clock.js`.

Run: `npm run all`
Expected: PASS.

**Step 6: Update CLAUDE.md.** After the Randomness bullet, add:

```markdown
- **Wall clock.** Game code reads it only through `now()` in `src/game/utils/clock.js` (lint). IDs use the game day, never the time.
```

**Step 7: Commit.**

```bash
git add -A
git commit -m "build(lint): ban Date.now in game code; IDs use the game day instead of the wall clock" -m "Seeds, save timestamps and the .dev cache-buster read the clock through src/game/utils/clock.js." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 6: Logging (design step 5, ADR 0004)

Only one `console.log` is left outside `dev-logger.js`: `base-manager.js:60`, which is already gated on `DEV_MODE`.

**Files:**
- Modify: `src/game/state/managers/base-manager.js:58-61`
- Modify: `eslint.config.mjs`

**Step 1:** In `BaseManager.log`, replace the `if (DEV_MODE) { console.log(...) }` with `devLog(\`[${this.constructor.name}]\`, ...args);` and import `devLog` from `../../utils/dev-logger.js`. If `DEV_MODE` is no longer used in that file, remove its import.

**Step 2:** Add `'no-console': ['error', { allow: ['warn', 'error'] }],` to block 3b. Then add:

```js
  {
    files: ['src/game/utils/dev-logger.js'],
    rules: { 'no-console': 'off' },
  },
```

Run: `npm run all`
Expected: PASS.

**Step 3: Commit.**

```bash
git add -A
git commit -m "build(lint): ban console.log in src outside dev-logger" -m "warn and error stay allowed for real failures (ADR 0004)." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 7: Path aliases, and ban `../` (design step 6)

**Files:**
- Modify: `shared-config.js` (add `@css`)
- Modify: `knip.json` (add `@css/*`)
- Modify: `DEVELOPMENT.md:401` (alias table)
- Modify: `eslint.config.mjs`
- Modify: about 150 files under `src/`, via the codemod
- Create (outside the repo, not committed): the codemod script

**Step 1: Add the alias.** In `shared-config.js`, add `{ find: '@css', replacement: path.resolve(process.cwd(), './css') },` to `aliases`. Vite string aliases match `@` only as `@` or `@/…`, so `@css` won't be captured by `@`. In `knip.json` `paths`, add `"@css/*": ["./css/*"]`. In the `DEVELOPMENT.md` alias table, add a row for `@css` → `css/`.

**Step 2: Write the codemod** to the session scratchpad (outside the repo), for example `$SCRATCH/alias-codemod.mjs`:

```js
// One-off: rewrite every ../ import specifier in src/**/*.{js,jsx} to the
// most specific alias. Usage: node alias-codemod.mjs <repo-root>
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2]);
const ALIASES = [
  ['@components', 'src/components'],
  ['@features', 'src/features'],
  ['@hooks', 'src/hooks'],
  ['@context', 'src/context'],
  ['@game', 'src/game'],
  ['@assets', 'src/assets'],
  ['@css', 'css'],
  ['@', 'src'],
].map(([alias, dir]) => [alias, path.join(root, dir)]);

const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    return /\.jsx?$/.test(entry.name) ? [full] : [];
  });

// Matches `from '../x'`, `import '../x'` and `import('../x')`.
const SPECIFIER = /((?:\bfrom|\bimport)\s*\(?\s*)(['"])(\.\.\/[^'"]+)\2/g;
let count = 0;

for (const file of walk(path.join(root, 'src'))) {
  const before = fs.readFileSync(file, 'utf8');
  const after = before.replace(SPECIFIER, (_, lead, quote, spec) => {
    const target = path.resolve(path.dirname(file), spec);
    const hit = ALIASES.find(
      ([, dir]) => target === dir || target.startsWith(dir + path.sep)
    );
    if (!hit) throw new Error(`${file}: no alias covers ${spec}`);
    count++;
    const rest = target.slice(hit[1].length).split(path.sep).join('/');
    return `${lead}${quote}${hit[0]}${rest}${quote}`;
  });
  if (after !== before) fs.writeFileSync(file, after);
}
console.log(`rewrote ${count} imports`);
```

**Step 3: Run it.**

Run: `node "$SCRATCH/alias-codemod.mjs" "$PWD"`
Expected: `rewrote 416 imports`. The other quoted `../` in `src` is the CSS `@import` in `src/features/endgame/endgame.css`, which is not JS and stays as it is. The regex also catches the 2 dynamic `import('../../game-dialogue.js')` calls in `managers/dialogue.js`. Check them with `git diff src/game/state/managers/dialogue.js`.

Run: `grep -rnE "['\"]\.\./" src --include=*.js --include=*.jsx`
Expected: no output.

**Step 4: Add the ban.** Static imports:

```js
// in block 3b rules
'no-restricted-imports': [
  'error',
  { patterns: [{ group: ['../*'], message: 'Use a path alias (@game, @components, ...).' }] },
],
```

`no-restricted-imports` ignores dynamic `import()`, so add a selector to `SRC_SYNTAX` (defined in Task 3):

```js
const SRC_SYNTAX = [
  {
    selector: "ImportExpression[source.value=/^\\.\\.\\//]",
    message: 'Use a path alias (@game, @components, ...).',
  },
];
```

`SRC_SYNTAX` also has to apply to the src files that the Task 3 blocks don't cover. In block 3b's rules, add `'no-restricted-syntax': srcSyntax(),`. Block 3b comes before the narrower blocks, which then replace it with the full list. Move the `SRC_SYNTAX` and `srcSyntax` definitions above their first use if needed.

**Step 5: Check that the rules fire.** Make each temporary edit, run `npx eslint src`, then undo it:
- `import x from '../x';` in any src file. Expected: `no-restricted-imports`.
- `import('../x')`. Expected: `no-restricted-syntax`.

Run: `npm run all && npm run build`
Expected: both PASS. The build proves that Vite resolves every alias, including `@css`.

**Step 6: Update CLAUDE.md.** Replace the path-aliases line with:

```markdown
Path aliases: `@` → `src/`, `@components`, `@features`, `@hooks`, `@context`, `@game`, `@assets`, `@css` (root `css/`). Lint bans `../` imports in `src`.
```

**Step 7: Commit.**

```bash
git add -A
git commit -m "refactor(imports): replace every ../ import in src with a path alias and ban ../" -m "Adds the @css alias for the root css folder. The rewrite was a one-off codemod kept outside the repo." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 8: Import order (design step 7)

**Files:**
- Modify: `package.json` (devDependency)
- Modify: `eslint.config.mjs`
- Modify: nearly every file under `src/`, via autofix

**Step 1:** Run `npm install -D eslint-plugin-simple-import-sort`.

**Step 2:** Import it at the top of `eslint.config.mjs` as `import simpleImportSort from 'eslint-plugin-simple-import-sort';`. Then add `'simple-import-sort': simpleImportSort` to block 3b's `plugins`, and add this to its rules:

```js
'simple-import-sort/imports': [
  'error',
  {
    groups: [
      // Packages, excluding our aliases
      ['^(?!@(game|hooks|context|components|features|assets|css)(/|$))@?\\w'],
      ['^@/', '^@(game|hooks|context|assets)(/|$)'],
      ['^@(components|features)(/|$)'],
      ['^\\.'],
      // Side-effect CSS last; side-effect imports keep their written order
      ['^\\u0000.*\\.css$', '\\.css$'],
    ],
  },
],
'simple-import-sort/exports': 'error',
```

The plugin never reorders side-effect imports among themselves, so the cascade order of the 31 CSS imports in `main.jsx` is preserved.

**Step 3:** Run `npm run all`. The autofix reorders the imports.

Run: `git diff src/main.jsx`
Expected: the CSS lines are in the same relative order as before.

Run: `npm run build`
Expected: PASS.

**Step 4: Update CLAUDE.md.** In Style, delete the bullet `Import order: external libraries → …`, because lint enforces it.

**Step 5: Commit.**

```bash
git add -A
git commit -m "build(lint): sort imports with simple-import-sort" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 9: Magic numbers (design step 8)

Measured today: 122 `no-magic-numbers` hits and 7 numeric `const` declarators. The heaviest files are `scene.js` (36), `stars.js` (19 plus 6 declarators), `star-visuals.js` (8 plus 1) and `game-animation.js` (7). The values move first and the config lands last, so every commit along the way passes `npm run all`.

**Files:**
- Modify: `src/game/constants.js`
- Modify: the files the rule reports
- Modify: `eslint.config.mjs` (last step)

**Step 1: List the violations without changing the config.** Save this as `$SCRATCH/magic.mjs` (outside the repo), with `$REPO` replaced by the absolute repo path:

```js
import { ESLint } from '$REPO/node_modules/eslint/lib/api.js';
const DECLARATORS = [
  "VariableDeclarator[init.type='Literal'][init.raw=/^(?!(0|1|2|100)$)[0-9]/]",
  "VariableDeclarator[init.type='UnaryExpression'][init.operator='-'][init.argument.type='Literal'][init.argument.raw!='1']",
];
const eslint = new ESLint({
  overrideConfig: [
    {
      files: ['src/**/*.{js,jsx}'],
      ignores: ['src/game/constants.js', 'src/game/data/**'],
      rules: {
        'no-magic-numbers': ['error', { ignore: [0, 1, -1, 2, 100] }],
        'no-restricted-syntax': ['error', ...DECLARATORS],
      },
    },
  ],
});
for (const result of await eslint.lintFiles(['src']))
  for (const m of result.messages)
    if (['no-magic-numbers', 'no-restricted-syntax'].includes(m.ruleId))
      console.log(result.filePath.replace(process.cwd() + '/', ''), m.line, m.message);
```

Run: `node "$SCRATCH/magic.mjs"`
Expected: about 129 lines. `no-restricted-syntax` may also report the existing `SRC_SYNTAX` selectors; ignore those.

**Step 2: Move the values, one file or a few files per commit.** For each reported value:
- Add it to `src/game/constants.js` inside the config object for its domain. Use an existing object if one fits; otherwise add a new `export const <DOMAIN>_CONFIG = { … }` with a short WHY comment where the value isn't obvious.
- Import it from `@game/constants.js`.
- Never satisfy the rule by putting the number in a local object literal. `no-magic-numbers` doesn't see object properties, and the decision is that values live in `constants.js`.

The `10000` ID suffix from Task 5 belongs in one constant, such as `ID_SUFFIX_RANGE`, shared by mission-generator and debt.

After each batch:

Run: `npm run all`
Expected: PASS.

Then commit:

```bash
git commit -am "refactor(constants): move <file> numeric values into constants.js" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

Repeat until `node "$SCRATCH/magic.mjs"` reports no `no-magic-numbers` lines and no declarator lines.

**Step 3: Add the rules.** Add both declarator selectors to `SRC_SYNTAX`:

```js
  {
    // no-magic-numbers ignores `const X = 5`, so ban numeric declarators too.
    selector:
      "VariableDeclarator[init.type='Literal'][init.raw=/^(?!(0|1|2|100)$)[0-9]/]",
    message: 'Numeric values belong in src/game/constants.js.',
  },
  {
    // `const X = -5` is a UnaryExpression, so the selector above misses it.
    // -1 stays allowed, matching no-magic-numbers.
    selector:
      "VariableDeclarator[init.type='UnaryExpression'][init.operator='-'][init.argument.type='Literal'][init.argument.raw!='1']",
    message: 'Numeric values belong in src/game/constants.js.',
  },
```

In block 3b's rules, add:

```js
'no-magic-numbers': ['error', { ignore: [0, 1, -1, 2, 100] }],
```

Then add this block after the other src blocks:

```js
  {
    files: ['src/game/constants.js', 'src/game/data/**'],
    rules: { 'no-magic-numbers': 'off', 'no-restricted-syntax': 'off' },
  },
```

That block may turn `no-restricted-syntax` fully off, because no other selector applies to constants or data files.

**Step 4: Check that the rules fire.** Add each line below to any src file, run `npx eslint src`, then undo the edit:
- `const A = 5;`. Expected: `no-restricted-syntax`.
- `const B = -5;`. Expected: `no-restricted-syntax`.
- `const C = -1;`. Expected: no error.

Run: `npm run all`
Expected: PASS.

**Step 5: Update CLAUDE.md.** Replace the Constants section body with:

```markdown
Lint (`no-magic-numbers` plus a declarator rule) keeps numeric values in `src/game/constants.js`. The rule can't see object properties, so don't park a number in a local object literal.
```

**Step 6: Commit.**

```bash
git add -A
git commit -m "build(lint): enforce no-magic-numbers outside constants and data" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 10: React hooks preset (design step 9)

This task changes runtime behaviour, so each component gets a test before its effects change.

**Files:**
- Modify: `eslint.config.mjs`
- Modify (measured: 22 sites in `src`, below, plus 3 in 3 test files: 2 `globals`, 1 `set-state-in-effect`; Step 2 lists them):

| File | Lines | Rule |
|---|---|---|
| `src/App.jsx` | 348, 381, 387 | set-state-in-effect |
| `src/components/CustomSelect.jsx` | 44 | set-state-in-effect |
| `src/features/achievements/AchievementToast.jsx` | 48 | immutability |
| `src/features/dev-admin/DevAdminPanel.jsx` | 90, 94, 98, 103, 118, 129 | set-state-in-effect |
| `src/features/dialogue/DialoguePanel.jsx` | 40, 43 | refs |
| `src/features/hud/MobileHUD.jsx` | 49 | set-state-in-effect |
| `src/features/hud/RumorAlert.jsx` | 21 | set-state-in-effect |
| `src/features/info-broker/InfoBrokerPanel.jsx` | 63 | set-state-in-effect |
| `src/features/missions/MissionBoardPanel.jsx` | 25 | preserve-manual-memoization |
| `src/features/missions/MissionCompleteNotifier.jsx` | 29 | set-state-in-effect |
| `src/features/refuel/RefuelPanel.jsx` | 99 | set-state-in-effect |
| `src/features/trade/TradePanel.jsx` | 207 | immutability |
| `src/hooks/useClickOutside.js` | 5 | refs |
| `src/hooks/useNotification.js` | 61 | immutability |

Line numbers will have shifted after Tasks 7–9. Re-list them with the Step 2 command.

**Step 1: Turn on the preset, uncommitted.** In block 3b, replace the two `react-hooks/*` lines with `...reactHooksPlugin.configs.recommended.rules,`. Do the same in block 4 (tests).

**Step 2: List the violations.**

Run: `npx eslint src tests -f json | node -e 'const r=JSON.parse(require("fs").readFileSync(0));for(const f of r)for(const m of f.messages)if(m.ruleId?.startsWith("react-hooks/"))console.log(f.filePath.replace(process.cwd()+"/",""),m.line,m.ruleId,m.message)'`

**Step 3: For each component, in its own commit:**
1. **Pin the current behaviour (RED or green).** If no test renders the component and asserts what the effect produces, write one with `@testing-library/react` and `createWrapper` from `tests/react-test-utils.jsx`. Examples: the value shown after the prop changes, the toast hiding after its timer. Run it; it must pass on today's code. If it fails, the test is wrong, not the component.
2. **Fix using the rule's intended pattern:**
   - **set-state-in-effect:** compute the value during render from props or `useGameEvent` data. To reset local state when an id changes, give the component a `key`. To read an external store, use `useSyncExternalStore` or the existing event hook. Don't wrap the `setState` in `setTimeout` to dodge the rule.
   - **refs:** don't read or write `ref.current` during render. Move it into an effect or an event handler.
   - **immutability:** don't mutate values React owns (props, state, hook results). Copy them, then set them.
   - **preserve-manual-memoization:** make the `useMemo`/`useCallback` deps match what the body reads, or delete the memo if it isn't needed.
3. Run the component's test and `npm run all`. Expected: PASS.
4. Commit:

```bash
git commit -am "refactor(<area>): <component> follows react-hooks rules" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

**Step 4: Commit the preset** once `npx eslint src tests` is clean:

```bash
git commit -am "build(lint): enable the full react-hooks recommended preset" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 11: Accessibility lint (design step 10)

**Files:**
- Modify: `package.json`, `eslint.config.mjs`
- Modify: the components the rule reports

**Step 1:** Run `npm install -D eslint-plugin-jsx-a11y`.

**Step 2: Configure it, uncommitted.** Add `import jsxA11y from 'eslint-plugin-jsx-a11y';`. Then, in block 3b, add `'jsx-a11y': jsxA11y` to `plugins` and add these rules:

```js
...jsxA11y.flatConfigs.recommended.rules,
// The recommended set leaves this off; icon-only buttons need a label.
'jsx-a11y/control-has-associated-label': 'error',
```

**Step 3: Measure.**

Run: `npx eslint src -f json | node -e 'const r=JSON.parse(require("fs").readFileSync(0));const c={};for(const f of r)for(const m of f.messages)if(m.ruleId?.startsWith("jsx-a11y/"))c[m.ruleId]=(c[m.ruleId]||0)+1;console.log(c)'`

Record the counts in the design doc's baseline table, in place of "not yet measured".

**Step 4: Fix, one rule or one feature folder per commit.**
- Use semantic elements (`<button>` instead of a clickable `<div>`).
- Add `aria-label` to icon-only controls.
- Associate `<label>` with inputs.

When a test queries by text or role, run it after each change. A fix that changes the role can break a test's `getByRole`; update the query, not the fix. After each batch, run `npm run all` and commit.

**Step 5: Update CLAUDE.md.** Replace the Accessibility body with:

```markdown
Lint (`jsx-a11y` recommended plus `control-has-associated-label`) enforces the basics. Apply low-effort accessibility suggestions from code review.
```

Commit the config together with the last fixes.

---

### Task 12: Type checking (design step 11)

**Files:**
- Create: `jsconfig.json`
- Create: `src/globals.d.ts`
- Modify: `package.json` (devDependency, `typecheck` script, `all`)
- Modify: `src/game/state/managers/base-manager.js` and the 25 managers
- Modify: `knip.json` (remove the `ignore` entry)

**Step 1:** Run `npm install -D typescript@~5.9`. Pin 5.x: TypeScript 7 is the native rewrite, and its JSDoc support differs.

**Step 2: Create `jsconfig.json`.**

```json
{
  "compilerOptions": {
    "allowJs": true,
    "checkJs": true,
    "noEmit": true,
    "skipLibCheck": true,
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "jsx": "react-jsx",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "types": ["vite/client"],
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"],
      "@components/*": ["./src/components/*"],
      "@features/*": ["./src/features/*"],
      "@hooks/*": ["./src/hooks/*"],
      "@context/*": ["./src/context/*"],
      "@game/*": ["./src/game/*"],
      "@assets/*": ["./src/assets/*"],
      "@css/*": ["./css/*"]
    }
  },
  "include": ["src"]
}
```

The `@` alias in Vite also resolves a bare `@`, but nothing imports a bare `@`.

Create `src/globals.d.ts`:

```ts
// Injected by Vite's define (shared-config.js).
declare const __APP_VERSION__: string;
```

In `package.json`, add only the script `"typecheck": "tsc -p jsconfig.json"`. Leave `all` unchanged until Step 6, so the annotation and fix commits pass `npm run all` while type errors remain.

**Step 3: Measure.**

Run: `npm run typecheck 2>&1 | grep -c "error TS"`
Expected: about 147 before the annotations.

**Step 4: Type the capabilities.** Make `BaseManager` generic, so subclasses get typed `this.capabilities` **without class field declarations**. A field such as `capabilities;` in a subclass runs after `super()` and resets the value to `undefined`.

In `base-manager.js`:

```js
/**
 * @template [C=Object]
 */
export class BaseManager {
  /**
   * @param {C} capabilities - Injected capability object …(keep the existing text)
   */
  constructor(capabilities) {
    // …existing check…
    /** @type {C} */
    this.capabilities = /** @type {C} */ (readOnlyGetters(capabilities));
  }
```

On each subclass, add the matching typedef from `capabilities.js`. The name follows the file: `ship.js` → `ShipCapabilities`, `state.js` → `StateManagerCapabilities`, `save-load.js` → `SaveLoadManagerCapabilities`, `quest-manager.js` → `QuestCapabilities`, `npc.js` → `NPCCapabilities`, and so on.

```js
/** @extends {BaseManager<import('@game/state/capabilities.js').ShipCapabilities>} */
export class ShipManager extends BaseManager {
```

Managers that don't extend `BaseManager` get the type on the constructor instead: `@param {import('@game/state/capabilities.js').XCapabilities} capabilities`. Do a few managers per commit, and run `npm run typecheck` after each to watch the count.

**Step 5: Fix the errors**, a file or a group of files per commit. Prefer fixing the code or the typedef over casts. A typedef that disagrees with the coordinator's wiring is a real bug: fix whichever side is wrong. Use `// @ts-expect-error <reason>` only where the code is right and the checker can't follow it. Never use `@ts-ignore`. After each batch, run `npm run all` (which doesn't run typecheck yet) and commit. Continue until `npm run typecheck` reports no errors.

**Step 6: Gate on it and remove the knip ignore.** Change `all` to `"npm run clean && npm run typecheck && npm test && npm run knip"`. Then delete `"ignore": ["src/game/state/capabilities.js"]` from `knip.json`. The JSDoc `import()` types count as uses; this was checked during pushback.

Run: `npm run all`
Expected: PASS, with typecheck clean and knip clean.

**Step 7: Commit.**

```bash
git add -A
git commit -m "build(types): type-check src with tsc checkJs in npm run all" -m "Managers get their capability typedefs through a generic BaseManager, so knip now sees capabilities.js as used." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 13: Checks outside ESLint (design step 12)

#### 13a: Test-output guard

**Files:** Modify `tests/setup.js`.

**Step 1: Add the guard** after the existing `afterEach`:

```js
// Unexpected warnings and errors fail the test, so test output stays clean.
// A test that expects one mocks it (vi.spyOn(console, 'error')
// .mockImplementation(...)), which replaces this wrapper for that test.
const unexpectedConsole = [];
for (const method of ['warn', 'error']) {
  const original = console[method];
  console[method] = (...args) => {
    unexpectedConsole.push(`console.${method}: ${args.map(String).join(' ')}`);
    original(...args);
  };
}
beforeEach(() => {
  unexpectedConsole.length = 0;
});
afterEach(() => {
  if (unexpectedConsole.length > 0) {
    const lines = unexpectedConsole.splice(0);
    throw new Error(`Unmocked console output:\n${lines.join('\n')}`);
  }
});
```

**Step 2: Prove that it fires.** Create `tests/unit/zz-guard-probe.test.js` with `it('probe', () => { console.warn('probe'); });`.

Run: `npm test -- tests/unit/zz-guard-probe.test.js`
Expected: FAIL with `Unmocked console output`.

Delete the probe file.

**Step 3:** Run `npm test`. Expected: PASS. Test stderr was 0 bytes at the baseline. If something fails, mock that console call in the failing test; don't weaken the guard.

**Step 4: Update CLAUDE.md and commit.** In Testing, delete the `**Clean output:**` bullet, because the guard enforces it.

```bash
git add -A
git commit -m "test(setup): fail any test with unmocked console.warn or console.error" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

#### 13b: Commit-message hook

**Files:**
- Create: `.claude/hooks/block-commit-substitution.mjs`
- Create: `.claude/settings.json`
- Test: `tests/unit/commit-hook.test.js`
- Modify: `eslint.config.mjs` (lint the hook as Node)

**Step 1: Write the failing test.**

```js
// tests/unit/commit-hook.test.js
import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';

const HOOK = '.claude/hooks/block-commit-substitution.mjs';
const run = (input) =>
  spawnSync('node', [HOOK], { input, encoding: 'utf8' }).status;
const bash = (command) => JSON.stringify({ tool_input: { command } });

describe('commit-message hook', () => {
  it('allows a plain -m commit', () => {
    expect(run(bash('git commit -m "fix: thing" -m "body"'))).toBe(0);
  });
  it('blocks command substitution in a commit', () => {
    expect(run(bash('git commit -m "$(cat msg.txt)"'))).toBe(2);
  });
  it('blocks a heredoc in a commit', () => {
    expect(run(bash("git commit -F - <<'EOF'"))).toBe(2);
  });
  it('allows $( outside a commit', () => {
    expect(run(bash('echo $(date)'))).toBe(0);
  });
  it('blocks when its input is unreadable', () => {
    expect(run('not json')).toBe(2);
  });
});
```

Run: `npm test -- tests/unit/commit-hook.test.js`
Expected: FAIL, because the hook file doesn't exist and `node` exits 1.

**Step 2: Write the hook.**

```js
// .claude/hooks/block-commit-substitution.mjs
// PreToolUse hook for Bash. CLAUDE.md requires plain -m strings in commit
// messages; exit 2 blocks the call. Internal failures also exit 2, so a
// broken hook blocks instead of letting the commit through.
let input = '';
process.stdin.on('data', (chunk) => {
  input += chunk;
});
process.stdin.on('end', () => {
  try {
    const command = JSON.parse(input).tool_input?.command ?? '';
    const isCommit = /\bgit\b[^\n;&|]*\bcommit\b/.test(command);
    if (isCommit && /\$\(|<</.test(command)) {
      process.stderr.write(
        'Blocked: commit messages must be plain -m strings, with no $( or << (CLAUDE.md, Git Commits).\n'
      );
      process.exit(2);
    }
    process.exit(0);
  } catch (error) {
    process.stderr.write(`Commit hook failed, so it blocks: ${error.message}\n`);
    process.exit(2);
  }
});
```

Run the test again. Expected: PASS.

**Step 3: Register the hook** in `.claude/settings.json`. This needs Claude Code v2.1.295 or later for `onFailure`.

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "command": "node \"$CLAUDE_PROJECT_DIR/.claude/hooks/block-commit-substitution.mjs\"",
            "timeout": 10,
            "onFailure": "block"
          }
        ]
      }
    ]
  }
}
```

**Step 4: Lint the hook as Node.** Add `'.claude/hooks/*.mjs'` to the `files` of block 3c (build and config files, which has Node globals).

Run: `npm run all`
Expected: PASS.

**Step 5: Check it live.** In Claude Code, start a new session so the settings load, then ask for a commit using `-m "$(echo x)"`. Expected: the call is blocked with the hook's message.

**Step 6: Update CLAUDE.md and commit.** Replace the Git Commits body with:

```markdown
- Commit messages are plain `-m` strings; use several `-m` flags for a multi-line message. A PreToolUse hook (`.claude/hooks/block-commit-substitution.mjs`) blocks `$(` and heredocs in `git commit`.
```

```bash
git add -A
git commit -m "build(claude): hook blocks git commit messages built with command substitution or heredocs" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

#### 13c: Duplication gate

**Files:** Modify `package.json`.

**Step 1:** Run `npm install -D jscpd`.

**Step 2: Measure now.** Tasks 7–12 changed the code since the design's 2.32%.

Run: `npx jscpd src --min-tokens 40 --max-lines 100000 --ignore "**/data/**" --reporters console`
Read the `Total` row's duplicated-percentage column.

If the alias rewrite made import blocks match across files, the clone list will show runs of `import … from '@…'` lines. In that case, re-run with `--min-tokens 50` or with `--ignore-pattern "^import .*"`, pick whichever removes only the import clones, and note the choice in the design doc's step 12.

**Step 3: Add the gate.** In `package.json`, add the following, with `<P>` set to the measured percentage:

```json
"dup": "jscpd src --min-tokens 40 --max-lines 100000 --ignore \"**/data/**\" --threshold <P> --reporters console --silent"
```

Then append `&& npm run dup` to `all`.

Run: `npm run all`
Expected: PASS.

**Step 4: Commit.**

```bash
git add -A
git commit -m "build(dup): fail npm run all when jscpd duplication rises above today's level" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 14: Final CLAUDE.md pass (design step 13)

**Files:** Modify `CLAUDE.md`, and the design doc if any of its claims changed.

**Step 1: Check each remaining rule** against the principle: a rule is deleted only when a tool covers it fully; shortened to a pointer when it's partly covered; kept when it's about intent.

Expected final state:
- **Stays as prose:** TDD order, comments explain WHY, `Math.ceil` for credits and `Math.round` for percentages, hot-loop allocation, Three.js init and disposal, functional components only, feature utils are pure, never copy game state into `useState`, `markDirty`, `buildEncounterSeed`, property-test tags.
- **Shortened to pointers:** Bridge (`getState`), Managers (`saveGame`), Randomness, Wall clock, Constants, Accessibility, Git Commits, path aliases, property-test `numRuns`.
- **Deleted:** Clean output, `const`/`let`, Import order, "ES Modules, 2-space indentation" (Prettier and the parser enforce these).

**Step 2: Update Commands.** Change the `npm run all` comment to: `# lint:fix + format + typecheck + test + knip + dup — run before committing`.

**Step 3:** Run `npm run all`. Expected: PASS. Then read `CLAUDE.md` top to bottom once for anything that now points at a rule that doesn't exist.

**Step 4: Commit.**

```bash
git add CLAUDE.md docs/plans/2026-11-28-lint-enforcement-design.md
git commit -m "docs(claude): keep only the rules no tool enforces; point to the checks for the rest" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```
