# Rules into Code Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Turn the written rules in CLAUDE.md, DEVELOPMENT.md and AGENTS.md into lint rules and tests that fail `make all`, and pin the existing lint locks so a config change can't switch them off quietly.

**Architecture:** There are three kinds of lock:
- ESLint selectors in `eslint.config.mjs`, pinned by `tests/unit/lint-locks.test.js`, which lints snippets with the real config.
- Text scanners in `tests/unit/source-rule-locks.test.js`, for comments, JSDoc and property-test tags.
- Behaviour tests, for the action gates.

Design: `docs/plans/2026-12-13-rules-into-code-design.md`. Read it first; this plan follows its order of work.

**Tech Stack:** ESLint 9 flat config (esquery selectors), Vitest, fast-check, React Testing Library, `tsc` over JSDoc.

**Ground rules:**
- Work in a worktree under `.worktrees/`.
- Each task ends with `make all` green, then one commit.
- Commit messages are plain `-m` strings (see CLAUDE.md), ending with the `Co-Authored-By` line.
- TDD: one failing test, then the minimal code to pass it.
- Run single files with `npm test -- <path>`.

---

### Task 1: Pin the existing lint locks

**Files:**
- Rename: `tests/unit/layer-import-locks.test.js` → `tests/unit/lint-locks.test.js`
- Modify: `tests/unit/lint-locks.test.js`

**Step 1: Rename**

```bash
git mv tests/unit/layer-import-locks.test.js tests/unit/lint-locks.test.js
```

**Step 2: Generalise the helper and add the syntax/property cases**

Replace the top of the file (the `importErrors` helper) with this, and keep the existing `describe('layer import locks', …)` block unchanged below it:

```js
import { describe, it, expect } from 'vitest';
import { ESLint } from 'eslint';

// Runs the real lint config. A narrower `files` block replaces a wider
// block's rule options instead of merging, so a new block can switch a lock
// off with no error anywhere; these cases fail when that happens.
const eslint = new ESLint({ cwd: process.cwd() });

// Filtered by rule, so an unrelated error (no-undef on a snippet) can't
// make a must-fail case pass
async function ruleErrors(filePath, code, ruleId) {
  const [result] = await eslint.lintText(code, { filePath });
  return result.messages.filter((m) => m.ruleId === ruleId);
}

function importErrors(filePath, source) {
  return ruleErrors(
    filePath,
    `import x from '${source}';\nx();\n`,
    'no-restricted-imports'
  );
}

const SYNTAX = 'no-restricted-syntax';
const PROPERTIES = 'no-restricted-properties';

/** Each lock: the rule it uses, then [path, code] pairs that must fail and must pass. */
const LOCKS = [
  {
    name: 'getState() in UI',
    rule: SYNTAX,
    fail: [
      'src/features/x/X.jsx',
      'src/components/X.jsx',
      'src/hooks/useX.js',
      'src/context/X.jsx',
      'src/App.jsx',
      'src/main.jsx',
    ].map((p) => [p, 'game.getState();\n']),
    pass: [['src/hooks/useGameEvent.js', 'game.getState();\n']],
  },
  {
    name: 'saveGame() in managers',
    rule: SYNTAX,
    fail: [['src/game/state/managers/x.js', 'this.capabilities.saveGame();\n']],
    pass: [['src/game/state/managers/save-load.js', 'this.saveGame();\n']],
  },
  {
    name: 'Math.random',
    rule: PROPERTIES,
    fail: [
      ['src/game/x.js', 'Math.random();\n'],
      ['src/features/x/X.jsx', 'Math.random();\n'],
    ],
    pass: [['src/game/engine/scene.js', 'Math.random();\n']],
  },
  {
    name: 'Date.now',
    rule: PROPERTIES,
    fail: [['src/game/x.js', 'Date.now();\n']],
    pass: [['src/game/utils/clock.js', 'Date.now();\n']],
  },
  {
    name: 'numeric declarators',
    rule: SYNTAX,
    fail: [
      ['src/game/x.js', 'export const X = 7;\n'],
      ['src/game/x.js', 'export const X = -5;\n'],
    ],
    pass: [['src/game/constants.js', 'export const X = 7;\n']],
  },
  {
    name: 'numRuns below 100',
    rule: SYNTAX,
    fail: [
      ['tests/property/x.property.test.js', 'fc.assert(p, { numRuns: 10 });\n'],
    ],
    pass: [
      ['tests/property/x.property.test.js', 'fc.assert(p, { numRuns: 100 });\n'],
    ],
  },
  {
    name: 'dynamic ../ import',
    rule: SYNTAX,
    fail: [['src/x.js', "import('../x.js');\n"]],
    pass: [['src/x.js', "import('@game/x.js');\n"]],
  },
];

describe('syntax and property locks', () => {
  describe.each(LOCKS)('$name', ({ rule, fail, pass }) => {
    it.each(fail)('fails at %s: %s', async (filePath, code) => {
      expect(await ruleErrors(filePath, code, rule)).not.toEqual([]);
    });
    if (pass.length > 0) {
      it.each(pass)('passes at %s: %s', async (filePath, code) => {
        expect(await ruleErrors(filePath, code, rule)).toEqual([]);
      });
    }
  });
});
```

Later tasks add entries to `LOCKS`.

**Step 3: Run it**

Run: `npm test -- tests/unit/lint-locks.test.js`
Expected: PASS. These cases pin locks that already exist.

**Step 4: Check that the test can fail**

Temporarily delete `GET_STATE_IN_UI` from the `srcSyntax(…)` call in the UI block of `eslint.config.mjs`. Rerun: the six `getState() in UI` must-fail cases fail. Revert the change.

**Step 5: `make all`, then commit**

```bash
make all
git add tests/unit/lint-locks.test.js
git commit -m "test(lint): pin every syntax and property lock with must-fail and must-pass cases" -m "Renames layer-import-locks.test.js to lint-locks.test.js. A narrower files block replaces a wider one's options, so a new block could switch a lock off silently; these cases catch that." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: Event-name literal lint

**Files:**
- Modify: `eslint.config.mjs` (`SRC_SYNTAX`)
- Test: `tests/unit/lint-locks.test.js`

**Step 1: Add the failing cases to `LOCKS`**

```js
  {
    name: 'event-name literals',
    rule: SYNTAX,
    fail: [
      ['src/game/x.js', "game.emit('x');\n"],
      ['src/game/x.js', 'game.emit(`x`);\n'],
      ['src/game/x.js', "game.subscribe('x', f);\n"],
      ['src/game/x.js', "game.unsubscribe('x', f);\n"],
      ['src/features/x/X.jsx', "useGameEvent('x');\n"],
      ['src/features/x/X.jsx', "useGameEvents(['x']);\n"],
      ['src/features/x/X.jsx', 'useGameEvents([EVENT_NAMES.A, `x`]);\n'],
      // The config-module/data block replaces SRC_SYNTAX, so it lists the
      // lock itself; this case catches it dropping out
      ['src/game/data/x.js', "game.emit('x');\n"],
    ],
    pass: [
      ['src/game/x.js', 'game.emit(EVENT_NAMES.X);\n'],
      ['src/features/x/X.jsx', 'useGameEvent(EVENT_NAMES.X);\n'],
      ['src/features/x/X.jsx', 'useGameEvents([EVENT_NAMES.X]);\n'],
    ],
  },
```

**Step 2: Run it to see it fail**

Run: `npm test -- tests/unit/lint-locks.test.js`
Expected: the eight `event-name literals` must-fail cases FAIL.

**Step 3: Add the selector** to `eslint.config.mjs` as a named const beside `PARENT_DYNAMIC_IMPORT`:

```js
const EVENT_NAME_LITERAL = {
  // useGameEvents takes an array, so its literals sit inside the argument
  selector:
    "CallExpression[callee.property.name=/^(emit|subscribe|unsubscribe)$/][arguments.0.type=/^(Literal|TemplateLiteral)$/], CallExpression[callee.name='useGameEvent'][arguments.0.type=/^(Literal|TemplateLiteral)$/], CallExpression[callee.name='useGameEvents'] > ArrayExpression > :matches(Literal, TemplateLiteral)",
  message: 'Event names come from EVENT_NAMES (src/game/event-names.js).',
};
```

Add it to `SRC_SYNTAX` after `PARENT_DYNAMIC_IMPORT`. The block for the config modules and `src/game/data/**` replaces `SRC_SYNTAX` with its own list, so add it there too:

```js
      'no-restricted-syntax': ['error', PARENT_DYNAMIC_IMPORT, EVENT_NAME_LITERAL],
```

**Step 4: Run the tests and the lint**

Run: `npm test -- tests/unit/lint-locks.test.js && npm run lint`
Expected: PASS, and no lint errors (no file in `src/` uses a literal event name today).

If esquery rejects the regex attribute on `arguments.0.type`, split each part into two selectors, one with `[arguments.0.type='Literal']` and one with `[arguments.0.type='TemplateLiteral']`.

**Step 5: `make all`, then commit**

```bash
make all
git add eslint.config.mjs tests/unit/lint-locks.test.js
git commit -m "feat(lint): event names come from EVENT_NAMES" -m "Bans string and template literals as the event name in emit, subscribe, unsubscribe, useGameEvent and inside the useGameEvents array." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 3: `LOAD_FAILED` event

**Files:**
- Modify: `src/game/event-names.js:83-87`
- Modify: `src/game/state/managers/save-load.js:162-190`
- Modify: `src/hooks/useGameEvent.js:12-20` (`DirectEventPayloads`)
- Modify: `tests/unit/event-state-map.test.js:9-28` (`directDataEvents`)
- Modify: `tests/fixtures/game-constants/constants.json:431-434` (frozen `EVENT_NAMES`)
- Create: `tests/unit/load-failed-event.test.js`

**Step 1: Write the failing test**

```js
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { STAR_DATA } from '../../src/game/data/star-data.js';
import { WORMHOLE_DATA } from '../../src/game/data/wormhole-data.js';
import { SAVE_KEY } from '../../src/game/save-format.js';
import { createRealGame } from '../test-utils.js';

// The title screen reads the load error during render, so a failed load
// must announce itself or the screen keeps showing Continue.
describe('loadGame announces a failed load', () => {
  let store;

  beforeEach(() => {
    store = {};
    vi.stubGlobal('localStorage', {
      getItem: vi.fn((key) => (key in store ? store[key] : null)),
      setItem: vi.fn((key, value) => {
        store[key] = value;
      }),
      removeItem: vi.fn((key) => {
        delete store[key];
      }),
      clear: vi.fn(),
    });
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  function writeValidSave(mutate = () => {}) {
    const writer = createRealGame({ seed: 'load-failed' });
    const state = JSON.parse(JSON.stringify(writer.getState()));
    mutate(state);
    store[SAVE_KEY] = JSON.stringify(state);
  }

  function loadAndListen(game) {
    const heard = vi.fn();
    game.subscribe(EVENT_NAMES.LOAD_FAILED, heard);
    game.loadGame();
    return heard;
  }

  it('on corrupt data', () => {
    store[SAVE_KEY] = '{not json';
    const game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
    expect(loadAndListen(game)).toHaveBeenCalledWith({
      message: game.getLoadError(),
    });
  });

  it('when validation refuses the save', () => {
    writeValidSave((state) => {
      state.meta.version = '0.0.1';
    });
    const game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
    expect(loadAndListen(game)).toHaveBeenCalledWith({
      message: game.getLoadError(),
    });
  });

  it('when the restore throws', () => {
    writeValidSave();
    const game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
    vi.spyOn(game, 'restoreState').mockImplementation(() => {
      throw new TypeError('boom');
    });
    expect(loadAndListen(game)).toHaveBeenCalledWith({
      message: 'Save data could not be loaded',
    });
  });

  it('with a null message when there is no save', () => {
    const empty = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
    expect(loadAndListen(empty)).toHaveBeenCalledWith({ message: null });
    expect(empty.getLoadError()).toBeNull();
  });

  it('not when the load succeeds', () => {
    writeValidSave();
    const game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
    expect(loadAndListen(game)).not.toHaveBeenCalled();
  });
});
```

**Step 2: Run it to see it fail**

Run: `npm test -- tests/unit/load-failed-event.test.js`
Expected: FAIL. `EVENT_NAMES.LOAD_FAILED` is undefined.

**Step 3: Implement**

In `src/game/event-names.js`, under `// Errors`:

```js
  LOAD_FAILED: 'loadFailed',
```

In `save-load.js`, add a private helper and call it on every path where `loadGame` returns `null`, including the one where no save exists. `message` is what `getLoadError()` will return, so it is `null` when there was simply nothing to load. Without that emit, a Continue clicked after the save was deleted would change nothing on screen: the title screen reads `hasSavedGame()` during render and would never re-render.

```js
  /**
   * @private
   * @param {string|null} message - null when there was no save to load
   */
  _failLoad(message) {
    this._loadError = message;
    this.capabilities.emit(EVENT_NAMES.LOAD_FAILED, { message });
  }
```

- Replace the `if (!loadedState) { if (checkSavedGame()) { this._loadError = …; } return null; }` block with:
  ```js
      if (!loadedState) {
        this._failLoad(
          checkSavedGame() ? 'Save data is corrupted and could not be read' : null
        );
        return null;
      }
  ```
- `this._loadError = result.reason;` → `this._failLoad(result.reason);`
- `this._loadError = 'Save data could not be loaded';` → `this._failLoad('Save data could not be loaded');`

The boot load in `main.jsx` also emits on a fresh install now. Nothing is subscribed yet at that point, so nothing happens.

In `src/hooks/useGameEvent.js`, inside `DirectEventPayloads`, add:

```js
 *   loadFailed: {message: string|null},
```

In `tests/unit/event-state-map.test.js`, add `EVENT_NAMES.LOAD_FAILED,` to `directDataEvents`, after `UNEXPECTED_ERROR`.

In `tests/fixtures/game-constants/constants.json`, add `"LOAD_FAILED": "loadFailed"` inside `EVENT_NAMES`, after `"UNEXPECTED_ERROR"`. Don't forget the comma on the line before.

**Step 4: Run the tests**

Run: `npm test -- tests/unit/load-failed-event.test.js tests/unit/event-state-map.test.js tests/unit/game-constants-values.test.js`
Expected: PASS. If `typecheck` complains about `result.reason` being `string|undefined`, check the type of `restoreState`'s refusal; don't add a fallback.

**Step 5: `make all`, then commit**

```bash
make all
git add src/game/event-names.js src/game/state/managers/save-load.js src/hooks/useGameEvent.js tests/unit/load-failed-event.test.js tests/unit/event-state-map.test.js tests/fixtures/game-constants/constants.json
git commit -m "feat(save): loadGame emits LOAD_FAILED with the reason" -m "Emitted on corrupt data, a refused save, a restore that throws, and no save at all (with a null message), so a screen that reads hasSavedGame and getLoadError during render can re-render." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 4: TitleScreen reads during render

**Files:**
- Modify: `src/features/title-screen/TitleScreen.jsx:10-46`
- Guarding tests (already exist): `tests/unit/title-screen-load-error.test.jsx`, `tests/unit/load-error-safety-net.test.jsx`

**Step 1: Confirm the guard exists and passes**

The design's integration test is already in `tests/unit/title-screen-load-error.test.jsx`: "Continue stays on the title screen when the save went bad after boot". Run it, with the other title-screen tests, before changing anything:

Run: `npm test -- tests/unit/title-screen-load-error.test.jsx tests/unit/load-error-safety-net.test.jsx tests/property/continue-button-visibility.property.test.jsx`
Expected: PASS.

**Step 2: Refactor**

Replace the two `useState` copies and `handleContinue`:

```jsx
import { useState } from 'react';

import { useGame } from '@context/GameContext';
import { EVENT_NAMES } from '@game/event-names.js';
import { useGameEvents } from '@hooks/useGameEvent.js';
// …other imports unchanged
```

```jsx
export function TitleScreen({ onStartGame }) {
  const game = useGame();
  // A failed Continue is the only thing that changes these while the title
  // screen is up
  useGameEvents([EVENT_NAMES.LOAD_FAILED]);
  const hasSave = game.hasSavedGame();
  const loadError = game.getLoadError();
  const [showConfirmation, setShowConfirmation] = useState(false);

  // Reload here rather than trusting the boot-time load: the player may be
  // back from the epilogue, or the save may have changed since boot. A
  // rejected load keeps the player here, where the reason is shown.
  const handleContinue = () => {
    if (game.loadGame()) onStartGame(false);
  };
```

Let `npm run lint` (simple-import-sort) settle the import order.

**Step 3: Add a guard for a save deleted after mount**

Add to `tests/unit/title-screen-load-error.test.jsx`, after "Continue stays on the title screen when the save went bad after boot":

```jsx
  it('Continue disappears when the save was deleted after boot', () => {
    const writer = createRealGame();
    writer.saveGame();
    const game = bootGame();
    const onStartGame = vi.fn();
    render(<TitleScreen onStartGame={onStartGame} />, {
      wrapper: createWrapper(game),
    });

    delete store[SAVE_KEY];
    fireEvent.click(screen.getByText('Continue Game'));

    expect(onStartGame).not.toHaveBeenCalled();
    expect(screen.queryByText('Continue Game')).not.toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
```

It passes on today's code, which re-syncs `hasSave` in `handleContinue`. After the refactor it passes because of the no-save emit from Task 3, and it fails if that emit is removed.

**Step 4: Run the guarding tests again**

Same command as Step 1. Expected: PASS.

**Step 5: `make all`, then commit**

```bash
make all
git add src/features/title-screen/TitleScreen.jsx tests/unit/title-screen-load-error.test.jsx
git commit -m "refactor(title): read the save and load error during render" -m "Drops the useState copies of hasSavedGame and getLoadError; LOAD_FAILED re-renders the screen after a failed Continue." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 5: `useState` copy lint

**Files:**
- Modify: `eslint.config.mjs` (beside `GET_STATE_IN_UI`, and the UI block's `srcSyntax(…)`)
- Test: `tests/unit/lint-locks.test.js`

**Step 1: Add the failing cases to `LOCKS`**

```js
  {
    name: 'game state copied into useState',
    rule: SYNTAX,
    fail: [
      ['src/features/x/X.jsx', 'useState(game.hasSavedGame());\n'],
      ['src/features/x/X.jsx', 'useState(() => game.hasSavedGame());\n'],
      ['src/hooks/useX.js', 'useState(useGameEvent(EVENT_NAMES.X));\n'],
      ['src/App.jsx', 'useState(game.getShip().name);\n'],
    ],
    pass: [
      ['src/features/x/X.jsx', 'useState(false);\n'],
      ['src/features/x/X.jsx', 'useState(() => ({ a: 1 }));\n'],
    ],
  },
```

**Step 2: Run it to see it fail**

Run: `npm test -- tests/unit/lint-locks.test.js`
Expected: the four must-fail cases FAIL.

**Step 3: Implement**

Below `GET_STATE_IN_UI` in `eslint.config.mjs`:

```js
const STATE_COPY_IN_UI = {
  selector:
    "CallExpression[callee.name='useState'] :matches(MemberExpression[object.name='game'], CallExpression[callee.name='useGameEvent'])",
  message:
    'Never copy game state into useState. Read the getter during render; re-render on its event with useGameEvent/useGameEvents.',
};
```

In the UI block (the one with `ignores: ['src/hooks/useGameEvent.js']`):

```js
    rules: {
      'no-restricted-syntax': srcSyntax(GET_STATE_IN_UI, STATE_COPY_IN_UI),
    },
```

**Step 4: Run the tests and the lint**

Run: `npm test -- tests/unit/lint-locks.test.js && npm run lint`
Expected: PASS, and no lint errors. Task 4 removed the only copy.

**Step 5: `make all`, then commit**

```bash
make all
git add eslint.config.mjs tests/unit/lint-locks.test.js
git commit -m "feat(lint): never copy game state into useState" -m "Catches useState(game.x()), useState(() => game.x()) and useState(useGameEvent(...)) in UI code. An indirect copy through a local variable is left to review." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 6: `advanceQuest` refuses a stage that can't start, or one whose predecessor isn't finished

**Files:**
- Modify: `src/game/state/managers/quest-manager.js:130-158` (`advanceQuest`), `:244-250` (`isQuestComplete`)
- Modify: `src/game/state/game-coordinator.js:1357-1360` (`isQuestComplete`), and add a `canAdvanceQuest` delegate beside `canStartQuestStage` (`:1362-1365`)
- Modify: `src/hooks/useQuestActions.js:13,34` (`isQuestComplete`)
- Modify: `tests/unit/domain-action-hooks.test.jsx:72,486,506-510,633`
- Modify: `tests/test-utils.js` (new `setQuestStage` helper)
- Modify: the tests that break. Run the suite to find them; expect them in `tests/unit/quest-manager.test.js`, `quest-manager-gaps.test.js`, `npc-dialogue-greetings.test.js`, `dialogue-context.test.js`, `save-load.test.js` and `tests/integration/save-load-compat-safety-net.integration.test.js`.
- Read first: `paad/adrs/0016-quest-victory-is-the-pavonis-flag.md`

**Step 1: Write the failing test** in `tests/unit/quest-manager.test.js`, inside the top-level `describe`, beside `advanceStage`:

```js
  describe('advanceQuest gate', () => {
    it('refuses a stage whose requirements are unmet and changes nothing', () => {
      const quest = manager.questManager.ensureQuestState('tanaka');
      manager.npcManager.ensureNPCState('tanaka_barnards').rep = 0;

      const result = manager.advanceQuest('tanaka');

      expect(result.success).toBe(false);
      expect(result.reason).toEqual(expect.any(String));
      expect(quest.stage).toBe(0);
      expect(quest.startedDay).toBeNull();
    });

    it('refuses while the current stage is unclaimed, even if the next stage could start', () => {
      // Stage 2 needs only rep. Advancing here would strand stage 1's
      // rewards: claimStageRewards only pays the current stage.
      const quest = manager.questManager.ensureQuestState('tanaka');
      quest.stage = 1;
      manager.npcManager.ensureNPCState('tanaka_barnards').rep = 100;
      expect(manager.canStartQuestStage('tanaka', 2)).toBe(true);

      expect(manager.advanceQuest('tanaka').success).toBe(false);
      expect(quest.stage).toBe(1);

      quest.data._rewardsClaimedStage = 1;
      expect(manager.advanceQuest('tanaka').success).toBe(true);
    });

    it('refuses past the last defined stage', () => {
      manager.registerQuest({
        id: 'q1',
        stages: [{ stage: 1, name: 'S1', rewards: {} }],
        victoryStage: 2,
      });
      expect(manager.advanceQuest('q1').success).toBe(true);
      expect(manager.advanceQuest('q1').success).toBe(false);
      expect(manager.getQuestState('q1').stage).toBe(1);
      expect(manager.getQuestState('q1').completedDay).toBeNull();
    });
  });
```

Check that `manager` in that file is a `GameCoordinator` (it calls `manager.advanceQuest` and `manager.state`). If it is not, use the file's own way of reaching `questManager` and `npcManager`.

**Step 2: Run it to see it fail**

Run: `npm test -- tests/unit/quest-manager.test.js -t "advanceQuest gate"`
Expected: all three FAIL (today `advanceQuest` always succeeds).

**Step 3: Implement.** Add `canAdvanceQuest` to `QuestManager`, beside `canStartStage`. It is the dialogue's gate, moved into the manager: every Tanaka offer for stages 2–5 requires `hasClaimedStageRewards('tanaka')` as well as `canStartQuestStage` (`tanaka-dialogue.js:107-168`). Don't fold the rewards check into `canStartStage`: `game-dialogue.js:256`, `wei-chen.js:160` and the stage-5 choice at `tanaka-dialogue.js:105` call it to ask about one stage's requirements only.

```js
  /**
   * The advanceQuest gate: the current stage's rewards are claimed, which
   * needs its objectives met, and the next stage's requirements are met.
   * At stage 0 there is nothing to claim, and hasClaimedStageRewards is true.
   *
   * @param {string} questId
   */
  canAdvanceQuest(questId) {
    return (
      this.hasClaimedStageRewards(questId) &&
      this.canStartStage(questId, this.getQuestStage(questId) + 1)
    );
  }
```

Add the `GameCoordinator` delegate, typed `/** @type {QuestManager['canAdvanceQuest']} */` like its neighbours.

In `advanceQuest`, replace lines 141-147 (from `const nextStage` through `questState.stage = nextStage;`) with:

```js
    // The victory stage has no definition, so this also refuses past the
    // last stage: winning is meta.victory (ADR 0016)
    if (!this.canAdvanceQuest(questId)) {
      return {
        success: false,
        reason: `${questId} can't advance from stage ${questState.stage} yet`,
      };
    }

    const nextStage = questState.stage + 1;

    if (questState.stage === 0) {
      questState.startedDay = this.capabilities.getDaysElapsed();
    }

    questState.stage = nextStage;
```

Then delete the setter that follows, `if (nextStage >= questDef.victoryStage) { questState.completedDay = … }` (lines 149-151): no stage reaches `victoryStage` any more. Keep the guard above it, `if (questState.completedDay != null) return { success: false, … }` (lines 137-139), and keep `completedDay` in `QuestState`. A save from before this change can carry a set `completedDay`, and the guard keeps such a quest closed. `state-validators.js:277` still writes the field as `null` for new quests.

Delete `isQuestComplete`:
- from `QuestManager`;
- from `GameCoordinator`;
- from `useQuestActions` (the typedef `@property` and the returned function);
- from `domain-action-hooks.test.jsx` (the mock key, the two name lists and the `delegates isQuestComplete` test);
- from `quest-manager.test.js` (the `describe('isQuestComplete')` block and the `expect(manager.isQuestComplete('tanaka'))` line near 610).

Run `npm run knip` afterwards to catch anything left over.

**Step 4: Add the fixture helper** to `tests/test-utils.js`:

```js
/**
 * Puts a quest at `stage` without passing its gates, for tests that start
 * mid-quest. advanceQuest refuses a stage whose requirements are unmet.
 *
 * @param {GameCoordinator} game
 * @param {string} questId
 * @param {number} stage
 */
export function setQuestStage(game, questId, stage) {
  game.questManager.ensureQuestState(questId).stage = stage;
}
```

**Step 5: Run the full suite and fix each refusal**

Run: `npm test`

For each failure caused by `advanceQuest` now refusing:
- A test that calls `advanceQuest` N times to *reach* a stage: replace the calls with `setQuestStage(game, 'tanaka', N)`. Set `startedDay` too if the test reads it. If the test then advances again, also set `data._rewardsClaimedStage = N`.
- A test of `advanceQuest` *itself* (stage change, `startedDay`, events, `markDirty`): meet the gate first, e.g. set `tanaka_barnards` rep and ship engine and, past stage 0, claim the current stage's rewards, rather than bypassing the gate.
- A test that needed a finished quest: write the state it reads, such as `game.state.meta.victory = true` or `_rewardsClaimedStage`.

Then check all seven `advanceQuest` calls in `src/game/data/dialogue/tanaka-dialogue.js` (lines 353, 403, 445, 495, 503, 525, 577). For each, confirm the dialogue node that offers the choice is reachable only when `canAdvanceQuest('tanaka')` is true, that is, the current stage's rewards are claimed and `canStartQuestStage('tanaka', <stage it enters>)` holds:
- Read the `greeting` conditions at lines 40, 78 and 105–185.
- Read the choice `condition` at line 575.

If a node is reachable without its gate, that is a bug the new refusal now exposes. Fix the dialogue condition, not the gate.

Run: `npm test`
Expected: PASS.

**Step 6: `make all`, then commit**

```bash
make all
git add -A src tests
git commit -m "fix(quest): advanceQuest refuses a stage that can't start" -m "advanceQuest now checks canAdvanceQuest, the dialogue's gate moved into the manager: the current stage's rewards are claimed and the next stage can start. A caller other than the dialogue can no longer skip a stage's requirements, or skip a stage's objectives and strand its rewards. The victory stage has no definition, so advancing past the last stage refuses; winning is meta.victory (ADR 0016). Drops the completedDay setter and isQuestComplete, which only tests read; the completedDay guard stays for old saves. Tests that start mid-quest use setQuestStage." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 7: `acceptFavor` refuses at the job's destination

**Files:**
- Modify: `src/game/state/managers/debt.js:478-492`
- Test: `tests/unit/cole-favor-offer.test.js`

**Step 1: Write the failing test** in `cole-favor-offer.test.js`:

```js
  it('refuses to take the job while at its destination', () => {
    const { game, mission } = withPendingFavor();
    game.state.player.currentSystem = mission.requirements.destination;

    const reason = game.resolveColeFavor('accept');

    expect(reason).toEqual(expect.any(String));
    expect(game.debtManager.getFinance().pendingFavor).not.toBeNull();
    expect(game.state.missions.active).toHaveLength(0);
  });
```

**Step 2: Run it to see it fail**

Run: `npm test -- tests/unit/cole-favor-offer.test.js -t "destination"`
Expected: FAIL. `resolveColeFavor` returns `null` (accepted).

**Step 3: Implement** in `acceptFavor`, after the `!pending` check:

```js
    // Same rule as canOfferColeFavor: a job taken at its destination would
    // be done on the spot
    if (
      this.capabilities.getCurrentSystem() ===
      pending.mission.requirements.destination
    ) {
      return {
        success: false,
        reason: "Cole's job can't start at its own destination.",
      };
    }
```

**Step 4: Run it**

Run: `npm test -- tests/unit/cole-favor-offer.test.js`
Expected: PASS.

**Step 5: `make all`, then commit**

```bash
make all
git add src/game/state/managers/debt.js tests/unit/cole-favor-offer.test.js
git commit -m "fix(debt): acceptFavor refuses at the job's destination" -m "Rechecks the rule canOfferColeFavor applies, so a caller other than the offer can't take a job that completes on the spot." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 8: New check-matches-action property cases

**Files:**
- Modify: `tests/property/check-matches-action.property.test.js`

All nine cases go into the existing `describe('Property: check matches action')`. Add each case, run it, and see it pass. These checks already agree with their actions, apart from what Tasks 6 and 7 fixed. **If a case fails, it has found a real mismatch.** Fix the action or the check, not the test, and say so in the commit.

**Step 1: Teach `expectAgreement` the other check shapes**

Change `expectAgreement`, and add adapters beside it:

```js
// Actions differ in what reason they give on success, so only a refusal's
// reason is compared, and only when the check gives one
function expectAgreement(check, result) {
  expect(result.success).toBe(check.valid);
  if (!check.valid && check.reason !== undefined) {
    expect(result.reason).toBe(check.reason);
  }
}

/** A check that returns { available, reason }, as the NPC favors do */
const fromAvailable = ({ available, reason }) => ({ valid: available, reason });
/** A check that returns a bare boolean */
const fromBoolean = (valid) => ({ valid });
```

**Step 2: Add the imports these cases need**

Add these to the existing `constants.js` import (`MISSION_CONFIG` is already there):
- `ENDGAME_CONFIG`
- `NPC_BENEFITS_CONFIG`
- `PIRATE_PHASE_CHOICES`
- `REPUTATION_BOUNDS`
- `TANAKA_SUPPLY_CONFIG`

Then add:

```js
import { createRealGame, placeAtNPC, setQuestStage } from '../test-utils.js';
```

Merge this with the existing `test-utils.js` import.

**Step 3: Add the cases**

```js
  it('validateRefuel agrees with refuel', () => {
    assertAgreement(
      [
        fc.integer({ min: 0, max: 100 }),
        fc.integer({ min: -5, max: 110 }),
        fc.integer({ min: 0, max: 2000 }),
      ],
      (fuel, amount, credits) => {
        const game = createTestGame();
        game.state.ship.fuel = fuel;
        game.state.player.credits = credits;
        const price = game.getFuelPrice(game.state.player.currentSystem);
        return {
          check: game.validateRefuel(fuel, amount, credits, price),
          result: game.refuel(amount),
        };
      }
    );
  });

  it('validateCombatChoice agrees with chooseEncounterOption in combat', () => {
    assertAgreement(
      [fc.integer({ min: 0, max: 4 }), fc.constantFrom(...PIRATE_PHASE_CHOICES.combat)],
      (qty, choice) => {
        const game = createTestGame();
        // One unit loses nothing at the dump percentage, so the hold is
        // "empty" for dumping at 0 and 1
        game.state.ship.cargo =
          qty > 0 ? [{ good: 'grain', qty, buyPrice: 10 }] : [];
        game.startEncounter({
          type: 'pirate',
          encounter: { id: 'p', type: 'pirate', systemId: 0, threatLevel: 'moderate' },
        });
        game.chooseEncounterOption('fight');
        return {
          check: game.validateCombatChoice(choice),
          result: asAction(game.chooseEncounterOption(choice)),
        };
      }
    );
  });
```

`asAction` is defined inside the encounter section (`const asAction = …` near line 186). Put the combat case after it.

```js
  const arbFavor = fc.record({
    rep: fc.integer({ min: REPUTATION_BOUNDS.MIN, max: REPUTATION_BOUNDS.MAX }),
    here: fc.boolean(),
    met: fc.boolean(),
    // null, or how many days ago the last favor was
    favorDaysAgo: fc.option(fc.integer({ min: 0, max: NPC_BENEFITS_CONFIG.FAVOR_COOLDOWN_DAYS * 2 })),
    loanOut: fc.boolean(),
    stored: fc.integer({ min: 0, max: NPC_BENEFITS_CONFIG.CARGO_STORAGE_LIMIT }),
  });
  const FAVOR_NPC = 'chen_barnards';

  function gameForFavor({ rep, here, met, favorDaysAgo, loanOut, stored }) {
    const game = createTestGame();
    game.state.player.daysElapsed = 100;
    if (here) placeAtNPC(game, FAVOR_NPC);
    if (met) {
      const npc = game.npcManager.ensureNPCState(FAVOR_NPC);
      npc.rep = rep;
      npc.lastFavorDay = favorDaysAgo === null ? null : 100 - favorDaysAgo;
      npc.loanAmount = loanOut ? NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT : null;
      npc.storedCargo = stored > 0 ? [{ good: 'grain', qty: stored, buyPrice: 10 }] : [];
    }
    game.state.ship.cargo = [{ good: 'ore', qty: 5, buyPrice: 10 }];
    return game;
  }

  it('canRequestFavor(loan) agrees with requestLoan', () => {
    assertAgreement([arbFavor], (favor) => {
      const game = gameForFavor(favor);
      return {
        check: fromAvailable(game.canRequestFavor(FAVOR_NPC, 'loan')),
        result: game.requestLoan(FAVOR_NPC),
      };
    });
  });

  // storeCargo also refuses a bad selection; the check covers only the
  // favor itself, so the selection here is always one valid unit
  it('canRequestFavor(storage) agrees with storeCargo for a valid selection', () => {
    assertAgreement([arbFavor], (favor) => {
      const game = gameForFavor(favor);
      return {
        check: fromAvailable(game.canRequestFavor(FAVOR_NPC, 'storage')),
        result: game.storeCargo(FAVOR_NPC, [{ stackIndex: 0, qty: 1 }]),
      };
    });
  });

  it('canGetFreeRepair agrees with applyFreeRepair', () => {
    assertAgreement(
      [arbFavor, fc.boolean(), fc.integer({ min: 0, max: 100 })],
      (favor, repairedToday, damage) => {
        const game = gameForFavor(favor);
        if (repairedToday && favor.met) {
          game.npcManager.ensureNPCState(FAVOR_NPC).lastFreeRepairDay =
            game.state.player.daysElapsed;
        }
        return {
          check: fromAvailable(game.canGetFreeRepair(FAVOR_NPC)),
          result: game.applyFreeRepair(FAVOR_NPC, damage),
        };
      }
    );
  });

  it('canGetTip agrees with takeTip', () => {
    assertAgreement(
      [arbFavor, fc.option(fc.integer({ min: 0, max: NPC_BENEFITS_CONFIG.TIP_COOLDOWN_DAYS * 2 }))],
      (favor, tipDaysAgo) => {
        const game = gameForFavor({ ...favor, met: true });
        game.npcManager.ensureNPCState(FAVOR_NPC).lastTipDay =
          tipDaysAgo === null ? null : 100 - tipDaysAgo;
        const check = fromAvailable(game.canGetTip(FAVOR_NPC));
        const tip = game.takeTip(FAVOR_NPC);
        // takeTip gives the tip or null, with no reason
        return {
          check: { valid: check.valid },
          result: { success: tip !== null },
        };
      }
    );
  });

  it('canContributeSupply agrees with contributeSupply', () => {
    assertAgreement(
      [
        fc.boolean(),
        fc.boolean(),
        fc.option(fc.integer({ min: 0, max: TANAKA_SUPPLY_CONFIG.COOLDOWN_DAYS * 2 })),
        fc.constantFrom(...TANAKA_SUPPLY_CONFIG.GOODS, 'grain'),
        fc.integer({ min: 0, max: TANAKA_SUPPLY_CONFIG.QUANTITY * 2 }),
      ],
      (atTanaka, met, supplyDaysAgo, good, qty) => {
        const game = createTestGame();
        game.state.player.daysElapsed = 100;
        if (atTanaka) game.state.player.currentSystem = ENDGAME_CONFIG.TANAKA_SYSTEM;
        if (met) game.setNarrativeFlag('tanaka_met');
        game.questManager.ensureQuestState('tanaka').data.lastSupplyDay =
          supplyDaysAgo === null ? null : 100 - supplyDaysAgo;
        game.state.ship.cargo = qty > 0 ? [{ good, qty, buyPrice: 10 }] : [];
        return {
          check: fromBoolean(game.canContributeSupply()),
          result: game.contributeSupply(),
        };
      }
    );
  });

  it('canAdvanceQuest agrees with advanceQuest', () => {
    assertAgreement(
      [
        fc.integer({ min: 0, max: ENDGAME_CONFIG.VICTORY_STAGE - 1 }),
        fc.boolean(),
        fc.integer({ min: 0, max: 100 }),
        fc.integer({ min: 0, max: 100 }),
        fc.integer({ min: 0, max: 100 }),
        fc.integer({ min: 0, max: ENDGAME_CONFIG.VICTORY_CREDITS * 2 }),
        fc.constantFrom(0, 1000),
      ],
      (stage, claimed, rep, hull, engine, credits, debt) => {
        const game = createTestGame();
        setQuestStage(game, 'tanaka', stage);
        if (claimed) {
          game.questManager.ensureQuestState('tanaka').data._rewardsClaimedStage = stage;
        }
        game.npcManager.ensureNPCState('tanaka_barnards').rep = rep;
        Object.assign(game.state.ship, { hull, engine });
        game.state.player.credits = credits;
        game.state.player.debt = debt;
        return {
          check: fromBoolean(game.canAdvanceQuest('tanaka')),
          result: game.advanceQuest('tanaka'),
        };
      }
    );
  });

  it('canOfferColeFavor agrees with resolveColeFavor(accept)', () => {
    assertAgreement(
      [fc.boolean(), fc.boolean(), fc.integer({ min: 0, max: MISSION_CONFIG.MAX_ACTIVE })],
      (pending, atDestination, activeJobs) => {
        const game = createRealGame({ seed: 'cole-favor-agreement' });
        const mission = game.debtManager.generateFavorMission();
        if (pending) {
          game.debtManager.getFinance().pendingFavor = { mission, mandatory: false };
        }
        if (atDestination) {
          game.state.player.currentSystem = mission.requirements.destination;
        }
        for (let i = 0; i < activeJobs; i++) {
          game.state.missions.active.push({
            id: `job_${i}`,
            type: 'delivery',
            requirements: { destination: 1, deadline: 99 },
          });
        }
        const check = fromBoolean(game.canOfferColeFavor());
        const reason = game.resolveColeFavor('accept');
        return { check, result: { success: reason === null, reason } };
      }
    );
  });
```

Notes for these cases:
- Cargo stacks may need more fields than `{ good, qty, buyPrice }`. If a case throws on the cargo shape, copy a stack from a nearby test that calls `buyGood`.
- If `assertAgreement`'s "reaches both outcomes" check fails, widen the generator. Don't drop the check.
- `canOfferColeFavor` builds a mission from the real starmap, which is why that case uses `createRealGame`.

**Step 4: Run them**

Run: `npm test -- tests/property/check-matches-action.property.test.js`
Expected: PASS.

**Step 5: `make all`, then commit**

```bash
make all
git add tests/property/check-matches-action.property.test.js
git commit -m "test(property): pin the remaining checks to their actions" -m "Adds refuel, combat, loan, storage, free repair, tip, Tanaka supply, quest stage and Cole favor to check-matches-action." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 9: Completeness test for checks

**Files:**
- Modify: `tests/property/check-matches-action.property.test.js`

**Step 1: Write the test** at the end of the file:

```js
import { readFileSync } from 'node:fs';
import { GameCoordinator } from '../../src/game/state/game-coordinator.js';

// Lookups named like checks; they gate nothing
const EXEMPT = {
  validateAndGetNPCData: 'a lookup that throws on an unknown id, not a gate',
  canStartQuestStage:
    "one stage's requirements; canAdvanceQuest, which is pinned, is the advanceQuest gate and calls it",
};

describe('every check is pinned', () => {
  it('each validate*/can* method on GameCoordinator appears here as game.<name>(', () => {
    const source = readFileSync(new URL(import.meta.url), 'utf8');
    // [A-Z] after the prefix, so cannibalizeSystem is not a check
    const checks = Object.getOwnPropertyNames(GameCoordinator.prototype).filter(
      (name) => /^(validate|can)[A-Z]/.test(name)
    );
    const unpinned = checks.filter(
      (name) => !(name in EXEMPT) && !source.includes(`game.${name}(`)
    );
    expect(unpinned).toEqual([]);
  });
});
```

Move the two imports to the top of the file.

**Step 2: Check that it can fail**

Temporarily rename `game.validateRefuel(` in the refuel case to `game.validateRefuelX(`. Run the file: the test fails with `['validateRefuel']`. Revert the change.

**Step 3: Run it**

Run: `npm test -- tests/property/check-matches-action.property.test.js`
Expected: PASS.

**Step 4: `make all`, then commit**

```bash
make all
git add tests/property/check-matches-action.property.test.js
git commit -m "test(property): a new validate or can check fails until pinned to its action" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 10: Text locks 1–2 (hook suppressions, task numbers)

**Files:**
- Create: `tests/unit/source-rule-locks.test.js`
- Modify: `tests/unit/save-load-migration.test.js:3`, `tests/unit/market-conditions-initialization.test.js:8`

**Step 1: Write the scanners' failing tests on inline strings**

```js
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Locks for written rules ESLint can't see: comments, JSDoc types and
 * property-test tags. Each scanner is a pure function of a file's text that
 * returns the 1-based lines that break the rule.
 */

function filesUnder(dirs, exts) {
  return dirs
    .flatMap((dir) =>
      readdirSync(dir, { recursive: true }).map((f) => join(dir, String(f)))
    )
    .filter((f) => exts.some((ext) => f.endsWith(ext)));
}

const lineAt = (text, index) => text.slice(0, index).split('\n').length;

// ponytail: a // or /** inside a string literal counts as a comment; fine
// while no string in the scanned tree holds a rule-breaking phrase. This
// file's own inline cases do, so the repository scans leave it out.
function comments(text) {
  return [...text.matchAll(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g)].map((m) => ({
    text: m[0],
    line: lineAt(text, m.index),
  }));
}

/** eslint-disable comments that name react-hooks/ or no rule at all */
export function hookSuppressions(text) {
  return comments(text)
    .map((c) => ({ ...c, m: c.text.match(/eslint-disable(?:-next-line|-line)?\b([^]*)/) }))
    .filter(({ m }) => m)
    .filter(({ m }) => {
      const rules = m[1].split('--')[0].replace(/\*\/\s*$/, '').trim();
      return rules === '' || rules.includes('react-hooks/');
    })
    .map(({ line }) => line);
}

/** Comments that mention a task number */
export function taskNumbers(text) {
  return comments(text)
    .filter((c) => /\btask\s*#?\d+/i.test(c.text))
    .map((c) => c.line);
}

/** Runs a scanner over files and returns "file:line" for every hit */
function scan(files, scanner) {
  return files.flatMap((f) =>
    scanner(readFileSync(f, 'utf8')).map((line) => `${f}:${line}`)
  );
}

describe('hookSuppressions', () => {
  it('flags a bare disable and a react-hooks disable', () => {
    const text = [
      '// eslint-disable-next-line',
      '// eslint-disable-next-line react-hooks/exhaustive-deps',
      '/* eslint-disable */',
      '// eslint-disable-next-line jsx-a11y/no-autofocus',
      '// eslint-disable-next-line no-magic-numbers -- textbook curve',
    ].join('\n');
    expect(hookSuppressions(text)).toEqual([1, 2, 3]);
  });
});

describe('taskNumbers', () => {
  it('flags "task 3" and "Task #12" in comments only', () => {
    const text = [
      '// see task 3',
      '/**',
      ' * Feature: x, Task #12',
      ' */',
      "const s = 'task 4';",
      '// tasks are fun',
    ].join('\n');
    // A hit is reported at the line its comment starts on
    expect(taskNumbers(text)).toEqual([1, 2]);
  });
});
```

**Step 2: Run to see them fail**, then make them pass

Run: `npm test -- tests/unit/source-rule-locks.test.js`
The red step here is writing a scanner case before the scanner works. Iterate until the inline cases pass.

**Step 3: Add the repository-wide `it`s**

```js
describe('source rule locks', () => {
  it('no eslint-disable names react-hooks/ or no rule', () => {
    expect(scan(filesUnder(['src'], ['.js', '.jsx']), hookSuppressions)).toEqual([]);
  });

  it('no comment mentions a task number', () => {
    // This file's inline cases hold task numbers in strings, which the
    // comment scan can't tell from comments
    const files = filesUnder(['src', 'tests', 'css'], ['.js', '.jsx', '.css', '.ts']).filter(
      (f) => !f.endsWith('source-rule-locks.test.js')
    );
    expect(scan(files, taskNumbers)).toEqual([]);
  });
});
```

Run it. Expected: FAIL with the two known `tests/` hits. The scanner reports the line where each comment block opens, not the line holding the task number:
- `tests/unit/save-load-migration.test.js:1` (the task number is on line 3)
- `tests/unit/market-conditions-initialization.test.js:6` (the task number is on line 8)

**Step 4: Fix the hits.** Delete the task part of each comment:
- `Feature: dynamic-economy, Task 17.1` → `Feature: dynamic-economy`
- `Feature: deterministic-economy, Task 5: Add marketConditions to game state` → `Feature: deterministic-economy, marketConditions in game state`

**Step 5: Run, `make all`, then commit**

```bash
npm test -- tests/unit/source-rule-locks.test.js
make all
git add tests/unit/source-rule-locks.test.js tests/unit/save-load-migration.test.js tests/unit/market-conditions-initialization.test.js
git commit -m "test(locks): no hook-rule suppressions, no task numbers in comments" -m "Adds source-rule-locks.test.js for rules ESLint can't see. A bare eslint-disable switches off the React Compiler's rules too." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 11: Text lock 3 (no `any`) with its two fixes

**Files:**
- Modify: `tests/unit/source-rule-locks.test.js`
- Modify: `src/hooks/useGameEvent.js:37-62`
- Modify: `src/globals.d.ts:4-5`
- Modify: `src/features/navigation/StarMapCanvas.jsx:63`
- Modify: `src/App.jsx:126-129`
- Modify: `src/game/utils/dev-logger.js:13,26`, `src/game/state/managers/base-manager.js:56,64,72`

**Step 1: Write the scanners and their inline tests**

```js
const JSDOC_TYPE_TAG = /@(?:type|param|returns?|typedef|property|prop|satisfies|template)\s*\{/g;

/** The text inside each JSDoc tag's {…}, braces balanced, with its line */
function jsdocTypes(text) {
  const found = [];
  for (const c of comments(text).filter((c) => c.text.startsWith('/**'))) {
    for (const m of c.text.matchAll(JSDOC_TYPE_TAG)) {
      let depth = 1;
      let i = m.index + m[0].length;
      const start = i;
      while (i < c.text.length && depth > 0) {
        if (c.text[i] === '{') depth++;
        if (c.text[i] === '}') depth--;
        i++;
      }
      found.push({
        // A type spread over lines carries each line's leading " * "
        type: c.text.slice(start, i - 1).replace(/\n\s*\*/g, '\n'),
        line: c.line + c.text.slice(0, m.index).split('\n').length - 1,
      });
    }
  }
  return found;
}

/** JSDoc types that are or contain any, or the any-like {*} and {?} */
export function jsdocAny(text) {
  return jsdocTypes(text)
    .filter(({ type }) => {
      const bare = type.replace(/'[^']*'|"[^"]*"/g, '');
      return /\bany\b/.test(bare) || bare.includes('*') || bare.trim() === '?';
    })
    .map(({ line }) => line);
}

/** `any` in a .d.ts file, outside comments */
export function dtsAny(text) {
  const code = text.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, (c) =>
    c.replace(/[^\n]/g, ' ')
  );
  return code
    .split('\n')
    .flatMap((l, i) => (/:\s*any\b|\bany\s*\[\]|<\s*any\s*>/.test(l) ? [i + 1] : []));
}

describe('jsdocAny', () => {
  it('flags any, {*} and {?}, not the string literal', () => {
    const text = [
      '/** @type {any} */',
      "/** @property {'any'|'core'} target */",
      '/** @param {Array<*>} xs */',
      '/** @returns {?} */',
      '/** @param {?string} s */',
      '/**',
      ' * @typedef {{',
      ' *   a: any,',
      ' * }} T',
      ' */',
    ].join('\n');
    expect(jsdocAny(text)).toEqual([1, 3, 4, 7]);
  });
});

describe('dtsAny', () => {
  it('flags : any and any[] outside comments', () => {
    const text = [
      'type A = (...args: any[]) => any;',
      '/**',
      ' * Save data as read from storage: any field may be missing',
      ' */',
      'type B = unknown;',
    ].join('\n');
    expect(dtsAny(text)).toEqual([1]);
  });
});
```

Run: `npm test -- tests/unit/source-rule-locks.test.js`. Iterate until the inline cases pass.

**Step 2: Add the repository `it` and see it fail**

```js
  it('no type is any', () => {
    const hits = [
      ...scan(filesUnder(['src'], ['.js', '.jsx']), jsdocAny),
      ...scan(filesUnder(['src'], ['.d.ts']), dtsAny),
    ];
    expect(hits).toEqual([]);
  });
```

Expected: FAIL with these hits:
- `src/hooks/useGameEvent.js:59`
- `src/globals.d.ts:5`
- the five `@param {...*} args` lines at `src/game/utils/dev-logger.js:13,26` and `src/game/state/managers/base-manager.js:56,64,72`

Change those five to `@param {...unknown} args`. They only forward to `console`, so `unknown` is exact.

**Step 3: Fix `useGameEvent.js`**

Move the conditional return type into a named typedef. Return through `unknown`:

```js
/**
 * What useGameEvent(K) returns: the state slice for a mapped event, the
 * payload (or null before the first emit) for a direct one.
 *
 * @template {string} K
 * @typedef {K extends keyof typeof EVENT_STATE_MAP ? ReturnType<(typeof EVENT_STATE_MAP)[K]> : K extends keyof DirectEventPayloads ? DirectEventPayloads[K] | null : unknown} EventValue
 */
```

In `useGameEvent`'s JSDoc, use `@returns {EventValue<K>} Current state value from the event`. Its return becomes:

```js
  // tsc cannot check a value against a conditional type, so the per-event
  // types above are asserted here, not inferred
  return /** @type {EventValue<K>} */ (
    /** @type {unknown} */ (useSyncExternalStore(store.subscribe, store.getSnapshot))
  );
```

**Step 4: Fix `globals.d.ts`**

```ts
// A JSDoc {Function} can't be passed where React expects a handler type.
// Method syntax is checked bivariantly even under strictFunctionTypes, so
// every handler fits this alias without `any`; its arguments stay unchecked
// until each prop gets a real signature (backlog).
type Callback = { bivarianceHack(...args: unknown[]): unknown }['bivarianceHack'];
```

**Step 5: Fix the mismatch the alias exposes**

Run: `npm run typecheck`
Expected: an error at `src/App.jsx:508`, where `setStarmapMethods(methods)` gets `unknown`.

- `StarMapCanvas.jsx:63`: `@property {(methods: import('@context/StarmapContext.jsx').StarmapApi) => void} [onStarmapMethodsReady]`
- `App.jsx:126`: type the default so a real `selectStarById(systemId)` fits:

```jsx
  const [starmapMethods, setStarmapMethods] = useState(
    /** @type {import('@context/StarmapContext.jsx').StarmapApi} */ ({
      selectStarById: () => {},
      deselectStar: () => {},
    })
  );
```

Run: `npm run typecheck`
Expected: exit 0. If other errors appear, give that prop a real signature the same way; don't widen the alias.

**Step 6: Run, `make all`, then commit**

```bash
npm test -- tests/unit/source-rule-locks.test.js
make all
git add tests/unit/source-rule-locks.test.js src/hooks/useGameEvent.js src/globals.d.ts src/features/navigation/StarMapCanvas.jsx src/App.jsx src/game/utils/dev-logger.js src/game/state/managers/base-manager.js
git commit -m "test(locks): no any in types" -m "Bans any, {*} and {?} in JSDoc and any in .d.ts files. Logging args become {...unknown}. useGameEvent returns through unknown to a named EventValue typedef. Callback becomes a bivariant unknown alias, which exposed the starmap methods default typed without its systemId argument." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 12: Tag scanner (not yet run over the repo)

**Files:**
- Modify: `tests/unit/source-rule-locks.test.js`

**Step 1: Write the scanner and its inline tests.** Add `existsSync` to the `node:fs` import at the top of the file. `readOrNull` below is its first use; importing it earlier would fail lint under `--max-warnings 0`.

```js
/** GitHub's heading anchor: lowercased, punctuation dropped, spaces to hyphens */
export function slugify(heading) {
  return heading
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s/g, '-');
}

const readOrNull = (path) => (existsSync(path) ? readFileSync(path, 'utf8') : null);

/** Acceptance criteria under "### Requirement <n>" in a requirements.md */
function criteriaCount(requirements, n) {
  const section = requirements.split(/^### /m).find((s) => new RegExp(`^Requirement ${n}\\b`).test(s));
  return section ? (section.match(/^\d+\. /gm) ?? []).length : 0;
}

/**
 * Checks a property-test file's tags. Returns the problems, each a line
 * number and message; a file with no resolving tag gets a problem at line 0.
 *
 * @param {string} text
 * @param {(path: string) => string|null} read
 */
export function tagProblems(text, read = readOrNull) {
  const problems = [];
  let folder = null;
  let resolved = 0;
  text.split('\n').forEach((raw, i) => {
    const line = raw.replace(/\*\*/g, '').replace(/^\s*(?:\/\/|\*)?\s*/, '').trim();
    const n = i + 1;

    if (/^Feature:/.test(line)) {
      const m = line.match(/^Feature:\s*([a-z0-9-]+),\s*Property (\d+):\s*(.+)$/);
      if (!m) return problems.push({ line: n, message: 'Feature tag not in spec form' });
      const design = read(`.kiro/specs/${m[1]}/design.md`);
      if (design === null) return problems.push({ line: n, message: `no .kiro/specs/${m[1]}` });
      if (!design.includes(`Property ${m[2]}: ${m[3]}`)) {
        return problems.push({ line: n, message: `design.md has no "Property ${m[2]}: ${m[3]}"` });
      }
      folder = m[1];
      return;
    }

    const v = line.match(/^Validates:\s*(.+)$/);
    if (!v) return;
    const req = v[1].match(/^Requirements ((?:\d+\.\d+)(?:,\s*\d+\.\d+)*)$/);
    if (req) {
      if (!folder) return problems.push({ line: n, message: 'Requirements with no Feature line above' });
      const requirements = read(`.kiro/specs/${folder}/requirements.md`) ?? '';
      for (const id of req[1].split(/,\s*/)) {
        const [x, y] = id.split('.').map(Number);
        if (criteriaCount(requirements, x) < y) {
          problems.push({ line: n, message: `no requirement ${id} in ${folder}` });
        }
      }
      resolved += 1;
      return;
    }
    const plan = v[1].match(/^(docs\/plans\/[^#\s]+\.md)#([\w-]+)$/);
    if (!plan) return problems.push({ line: n, message: 'Validates tag in neither form' });
    const doc = read(plan[1]);
    const slugs = (doc ?? '').split('\n').filter((l) => /^#{1,6} /.test(l)).map((l) => slugify(l.replace(/^#+ /, '')));
    if (!slugs.includes(plan[2])) return problems.push({ line: n, message: `no heading #${plan[2]} in ${plan[1]}` });
    resolved += 1;
  });
  if (resolved === 0) problems.push({ line: 0, message: 'no resolving tag' });
  return problems;
}
```

Inline tests use a fake `read`:

```js
describe('tagProblems', () => {
  const files = {
    '.kiro/specs/feat/design.md': '### Property 3: Save/Load State\n',
    '.kiro/specs/feat/requirements.md': '### Requirement 2\n\n1. a\n2. b\n',
    'docs/plans/p.md': '# Plan\n## The Rule: Markup\n',
  };
  const read = (p) => files[p] ?? null;

  it('accepts the spec form', () => {
    const text = ' * Feature: feat, Property 3: Save/Load State\n * Validates: Requirements 2.2\n';
    expect(tagProblems(text, read)).toEqual([]);
  });

  it('accepts the plan form', () => {
    expect(tagProblems('// Validates: docs/plans/p.md#the-rule-markup\n', read)).toEqual([]);
  });

  it.each([
    ['wrong case', ' * Feature: feat, Property 3: Save/load state\n * Validates: Requirements 2.1\n'],
    ['missing criterion', ' * Feature: feat, Property 3: Save/Load State\n * Validates: Requirements 2.3\n'],
    ['unknown heading', '// Validates: docs/plans/p.md#nope\n'],
    ['free-form feature', '// Feature: fuel units. Property: whole fuel\n'],
    ['no tag', 'describe("x", () => {});\n'],
  ])('rejects %s', (_name, text) => {
    expect(tagProblems(text, read)).not.toEqual([]);
  });

  it('matches GitHub slugs', () => {
    expect(slugify('Rules: Markup & `fence`')).toBe('rules-markup--fence');
  });
});
```

GitHub keeps one hyphen per space, so `&` between two spaces leaves a double hyphen. The expected slug above relies on that. Check it against a real GitHub render if in doubt.

**Step 2: Run until the inline cases pass**

Run: `npm test -- tests/unit/source-rule-locks.test.js`

**Step 3: Commit** (the repository-wide `it` comes in Task 14)

```bash
make all
git add tests/unit/source-rule-locks.test.js
git commit -m "test(locks): tag scanner for the spec and plan forms" -m "Pure function with inline cases; it runs over tests/property after the retag." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 13: Retag the property tests

**Files:**
- Modify: every file in `tests/property/` the scanner rejects (about 66)
- Modify: `.kiro/specs/dynamic-economy/tasks.md:227-258`
- Modify: feature designs in `docs/plans/` that need a new heading

**Step 1: List the files to retag**

Add this to the end of `source-rule-locks.test.js` for now:

```js
  it.skip('REPORT: property-test tags', () => {
    const report = filesUnder(['tests/property'], ['.js', '.jsx']).flatMap((f) =>
      tagProblems(readFileSync(f, 'utf8')).map((p) => `${f}:${p.line} ${p.message}`)
    );
    console.log(report.join('\n'));
  });
```

Unskip it locally and run it to get the list. It never gets committed unskipped; Task 14 replaces it.

**Step 2: Retag each file.** Decide in this order:
1. Does a `.kiro/specs/<folder>/design.md` state the rule the test checks? Then use the spec form. The title is copied exactly from `design.md`, case included. The requirements are the ones the property lists under it.
2. Otherwise, does a `docs/plans/*-design.md` state it? Then use the plan form, `Validates: docs/plans/<file>.md#<slug>`. The features with no `.kiro` folder (`fuel`, `navigation`, `single-source`, `npc-services`, `ship-effects`, `npc-cargo-storage-picker`, `black-market-fence`) all land here.
3. Otherwise, add a short heading stating the rule to the closest feature design in `docs/plans/`, then tag to it.

Known fixes:
- dynamic-economy: `hud-condition-bar-display` becomes Property 30, `hud-condition-bar-reactivity` becomes 31 and `hud-condition-bar-visual-distinction` becomes 32. Titles come from `design.md:929/935/941`. In `tasks.md`, renumber every property by matching its title to `design.md:755-959`. Don't shift a range: `tasks.md` is missing design Property 2 ("Daily Price Recalculation"), so it is one behind from Property 2 on, and it orders the repair properties differently (its 24–27 are design 26, 27, 25, 28). Shifting only 28–32 would leave two entries called Property 33. Afterwards, `grep -n 'Property [0-9]*' .kiro/specs/dynamic-economy/tasks.md` should show each number once, every title matching `design.md`, and no Property 2.
- npc-foundation: give `npc-save-load-preservation` (including the three inline `// Feature:` repeats), `dialogue-dynamic-text`, `timestamp-updates` and `numbered-choice-list` the exact `design.md` titles.
- `check-matches-action.property.test.js` uses the plan form. Find the design under `docs/plans/` that introduced single-source checks (search for "check matches action"). Add a heading such as `## Rule: a check agrees with its action` if it has none, and tag to it.

Keep a running table, `file → new tag`, as you go. It goes into the commit message.

**Step 3: Rerun the report** until it prints nothing.

**Step 4: Commit.** Paste the table into the body, one line per file:

```bash
make all
git add tests/property .kiro/specs docs/plans
git commit -m "test(property): every property test carries a resolving tag" -m "Spec form where a .kiro spec states the rule, plan form otherwise. Fixes the dynamic-economy off-by-one (tasks.md and three tests) and four npc-foundation titles that differed in case." -m "tests/property/a.property.test.js -> Feature: x, Property N: Title / Requirements x.y
tests/property/b.property.test.js -> docs/plans/....md#slug
..." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 14: Tag lock 4

**Files:**
- Modify: `tests/unit/source-rule-locks.test.js`

**Step 1:** Replace the `REPORT` `it.skip` with the lock:

```js
  it('every property test carries a tag that resolves', () => {
    const problems = filesUnder(['tests/property'], ['.js', '.jsx']).flatMap((f) =>
      tagProblems(readFileSync(f, 'utf8')).map((p) => `${f}:${p.line} ${p.message}`)
    );
    expect(problems).toEqual([]);
  });
```

**Step 2: Check that it can fail.** Change one tag's property number, run it and see it fail, then revert.

**Step 3: Run, `make all`, then commit**

```bash
npm test -- tests/unit/source-rule-locks.test.js
make all
git add tests/unit/source-rule-locks.test.js
git commit -m "test(locks): property-test tags must resolve" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 15: Docs

**Files:**
- Modify: `CLAUDE.md`, `DEVELOPMENT.md`, `AGENTS.md`, `docs/backlog.md`

Each rule that now has a check becomes a short pointer to it. Read the surrounding text before each edit; these are the targets.

**CLAUDE.md**
- Bridge Pattern: "Never copy game state into React `useState`." → "Never copy game state into React `useState` (lint)."
- The gate rule: add "`check-matches-action.property.test.js` fails on a `validate*`/`can*` check that isn't pinned to its action."
- React Patterns, effects line: add "`react-hooks/set-state-in-effect` enforces part of this."
- exhaustive-deps: "Don't suppress `react-hooks/exhaustive-deps`" → add "(tested: `source-rule-locks.test.js`)".
- Types, `any`: add "(tested)".
- Style, task numbers: add "(tested)".
- Testing, property tests: "tag with feature and property references" → "tag each file with a tag that resolves (tested; forms in DEVELOPMENT.md)".

**DEVELOPMENT.md**
- Action checks (around line 176):
  - Add the nine new pairs to the table.
  - Change "Fifteen actions" to the new count.
  - Delete "The refuel panel also gates Confirm on the game's `validateRefuel`, but the property test does not cover it."
  - Add one sentence on the completeness test and `EXEMPT`.
- Bridge Pattern critical rule (around line 123): after the `getState()` lint sentence, add "Lint also bans `useState(game.x())`, `useState(() => game.x())` and `useState(useGameEvent(...))` in the same files."
- Property tests (around line 550): replace "Tag the file…" with the two tag forms from the design, section 4 → "Property-test tags resolve", and say that a new property test needs a design heading first.

**AGENTS.md**
- Line 83: "Tag property tests with feature and property references" → "Tag property tests in a form that resolves; see DEVELOPMENT.md, Property tests".
- Line 139: "Create spec in `.kiro/specs/feature-name/`…" → "Write the design in `docs/plans/YYYY-MM-DD-<feature>-design.md`".

**docs/backlog.md**
- Remove "dynamic-economy tasks.md and three tests number properties one behind design.md" and "AGENTS.md still points new specs at .kiro/specs". Both are fixed by now.

**Commit**

```bash
make all
git add CLAUDE.md DEVELOPMENT.md AGENTS.md docs/backlog.md
git commit -m "docs: rules with a check point at it" -m "Marks the useState, gate, no-any, task-number, hook-suppression and property-tag rules as enforced and points each at its lint rule or test. Documents the two tag forms and the new action-check pairs." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

## Things to watch

- **Task 6** changes behaviour. A Tanaka dialogue node reachable without its stage gate now gets a refusal. Fix the dialogue condition.
- **Task 8.** A failing agreement case is a found bug, not a flaky test. The generators are first guesses; widen them, but keep the "reaches both outcomes" check.
- **Task 13** is judgment work. A wrong but resolvable tag passes the lock, which is why the commit carries the table for review.
- **A save deleted from outside after boot** is announced by the no-save emit in Task 3, with a `null` message. Task 4's "Continue disappears when the save was deleted after boot" guards it.
