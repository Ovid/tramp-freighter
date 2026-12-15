# No Internal Mocks Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

> **Superseded code.** This plan is done. Review fixes changed the lock after
> it: comment stripping, the hidden-mock check and the `test.include` pin.
> `tests/unit/no-internal-mocks.test.js` is the source of truth; do not
> rebuild the lock from the code blocks below.

**Goal:** A lock test rejects `vi.mock` / `vi.doMock` of our own `src/` modules
(scene excepted, in spread form), holds the existing ones on a shrinking
`LEGACY` map with a pinned count, and the 26 `useGameEvent` mocks are
replaced by real games.

**Design:** `docs/plans/2026-12-15-no-internal-mocks-design.md`, ADR
`paad/adrs/0017-no-internal-mocks.md`.

**Architecture:** One test file, `tests/unit/no-internal-mocks.test.js`,
holds pure scanner functions (exported, each with its own accept/reject unit
tests, like `tests/unit/source-rule-locks.test.js`) and a repository lock
(`unclassified` / `stale` like `tests/unit/mutators-mark-dirty.test.js:545`,
plus a count ratchet). Conversions use `createRealGame()`
(`tests/test-utils.js:63`) and `createWrapper()` (`tests/react-test-utils.jsx:32`).

**Tech Stack:** Vitest, React Testing Library, Node `fs`/`path`,
`aliases` from `shared-config.js`.

**Order differs from the design's Work list:** scene mocks are converted
(Task 4) *before* the lock lands (Task 5), so the lock lands green with the
scene-form check already on.

**Rules that apply to every task** (from CLAUDE.md):
- TDD: one failing test at a time. Watch it fail for the stated reason.
- `npm test -- <file>` needs the `--`.
- Comments explain why; no task numbers in comments (a lock test fails on them).
- Commits: plain `-m` strings, several `-m` for several lines, no `$(`,
  backticks or heredocs. End with
  `-m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"`.
- `make all` before the final commit (not `npm run all`).

---

### Task 1: `mockCalls` finds every mock call and its literal path

**Files:**
- Create: `tests/unit/no-internal-mocks.test.js`

**Step 1: Write the failing test**

```js
import { describe, expect, it } from 'vitest';

describe('mockCalls', () => {
  it('returns the path of a vi.mock and a vi.doMock', () => {
    const text = [
      "vi.mock('../../src/a.js', () => ({}));",
      "vi.doMock('@game/b', () => ({}));",
    ].join('\n');
    expect(mockCalls(text).map((c) => c.target)).toEqual([
      '../../src/a.js',
      '@game/b',
    ]);
  });
});
```

**Step 2: Run it**

Run: `npm test -- tests/unit/no-internal-mocks.test.js`
Expected: FAIL, `mockCalls is not defined`.

**Step 3: Minimal implementation** (top of the same file, below the imports)

```js
/** Every vi.mock / vi.doMock call: `target` is its path, `index` where it starts */
export function mockCalls(text) {
  return [
    ...text.matchAll(/\bvi\.(?:mock|doMock)\(\s*(?:(['"])([^'"\n]+)\1)?/g),
  ].map((m) => ({ target: m[2] ?? null, index: m.index }));
}
```

**Step 4: Run it.** Expected: PASS.

**Step 5: Next failing test — a non-literal path is reported as `null`**

```js
  it('gives null for a path that is not a string literal', () => {
    const text = [
      'vi.mock(path, () => ({}));',
      'vi.mock(`../../src/${name}`);',
      "vi.mock(import('../../src/a.js'), () => ({}));",
    ].join('\n');
    expect(mockCalls(text).map((c) => c.target)).toEqual([null, null, null]);
  });
```

Run it. It should already pass (the regex's optional group). If it does,
keep it as a lock and go on; if not, fix the regex.

**Step 6: Next failing test — mocks in comments don't count**

`tests/setup.js:38` has `vi.mock()` in a comment; it would be reported as a
non-literal mock.

```js
  it('ignores mocks inside comments', () => {
    const text = [
      '// avoids undoing module-level vi.mock() calls',
      '/* vi.mock(x) */',
      "vi.mock('three');",
    ].join('\n');
    expect(mockCalls(text).map((c) => c.target)).toEqual(['three']);
  });
```

Run: FAIL (gets `[null, null, 'three']`).

**Step 7: Blank comments before matching, keeping offsets**

```js
// ponytail: a // inside a string blanks the rest of its line; fine while no
// mock call shares a line with a URL
const withoutComments = (text) =>
  text.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, (c) => c.replace(/[^\n]/g, ' '));

export function mockCalls(text) {
  return [
    ...withoutComments(text).matchAll(
      /\bvi\.(?:mock|doMock)\(\s*(?:(['"])([^'"\n]+)\1)?/g
    ),
  ].map((m) => ({ target: m[2] ?? null, index: m.index }));
}
```

Run: PASS.

**Step 8: Commit**

```bash
git add tests/unit/no-internal-mocks.test.js
git commit -m "test(lock): find vi.mock calls and their literal paths" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: `resolveTarget` classifies a mock path

**Files:**
- Modify: `tests/unit/no-internal-mocks.test.js`

Return shape: `{ kind: 'internal', path }` (repo-relative, under `src/`),
`{ kind: 'package' }`, `{ kind: 'missing' }`, or `{ kind: 'other' }` (resolves
to a file outside `src/`, e.g. a test helper). Use real repository files in
the cases; `FROM = 'tests/unit/x.test.js'` stands for the mocking test file
(it need not exist; only its directory is used).

**Step 1: Failing test — relative path with extension added**

```js
const FROM = 'tests/unit/x.test.js';

describe('resolveTarget', () => {
  it('resolves a relative path, adding .js', () => {
    expect(resolveTarget('../../src/game/engine/scene', FROM)).toEqual({
      kind: 'internal',
      path: 'src/game/engine/scene.js',
    });
  });
});
```

Run: FAIL, `resolveTarget is not defined`.

**Step 2: Minimal implementation**

```js
import { existsSync, statSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';

const EXTENSIONS = ['', '.js', '.jsx'];

export function resolveTarget(target, fromFile) {
  const base = resolve(dirname(fromFile), target);
  const file = EXTENSIONS.map((ext) => base + ext).find(
    (f) => existsSync(f) && statSync(f).isFile()
  );
  if (!file) return { kind: 'missing' };
  const path = relative(process.cwd(), file);
  return path.startsWith('src/') ? { kind: 'internal', path } : { kind: 'other' };
}
```

Run: PASS. (No `src/**/index.js` exists, so `/index.js` is left out; add it
when one appears.)

**Step 3: Failing test — alias path, `.jsx`**

```js
  it('resolves an alias through the Vite alias map, adding .jsx', () => {
    expect(resolveTarget('@features/danger/CombatPanel', FROM)).toEqual({
      kind: 'internal',
      path: 'src/features/danger/CombatPanel.jsx',
    });
  });
```

Run: FAIL (`missing`).

**Step 4: Alias resolution, Vite's string-match rule**

Vite matches a string `find` when the import equals it or starts with
`find + '/'`. So `@` doesn't swallow `@game/...` or `@testing-library/...`.

```js
import { aliases } from '../../shared-config.js';

function basePath(target, fromFile) {
  if (target.startsWith('.') || target.startsWith('/'))
    return resolve(dirname(fromFile), target);
  const alias = aliases.find(
    ({ find }) => target === find || target.startsWith(`${find}/`)
  );
  return alias ? alias.replacement + target.slice(alias.find.length) : null;
}
```

and in `resolveTarget`, `const base = basePath(target, fromFile);` then
`if (base === null) return { kind: 'package' };`.

Run: PASS.

**Step 5: Failing-then-passing cases, one at a time** (each: add, run, fix if
it fails, run)

```js
  it('resolves the bare @ alias', () => {
    expect(resolveTarget('@/game/constants', FROM)).toEqual({
      kind: 'internal',
      path: 'src/game/constants.js',
    });
  });

  it('skips packages, scoped or not', () => {
    expect(resolveTarget('three', FROM)).toEqual({ kind: 'package' });
    expect(resolveTarget('node:child_process', FROM)).toEqual({
      kind: 'package',
    });
    expect(resolveTarget('@testing-library/react', FROM)).toEqual({
      kind: 'package',
    });
  });

  it('reports a path that resolves to no file', () => {
    expect(resolveTarget('../../src/no-such-module', FROM)).toEqual({
      kind: 'missing',
    });
  });

  it('leaves a file outside src alone', () => {
    expect(resolveTarget('../test-utils', FROM)).toEqual({ kind: 'other' });
  });
```

**Step 6: Commit**

```bash
git add tests/unit/no-internal-mocks.test.js
git commit -m "test(lock): resolve mock paths the way Vite does" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 3: `spreadsOriginal` checks the scene mock's form

**Files:**
- Modify: `tests/unit/no-internal-mocks.test.js`

`callText(text, index)` returns the text from `vi.mock(` to its matching
close paren. `spreadsOriginal(call)` is true when the factory's parameter is
spread as `...(await <param>())`.

**Step 1: Failing test**

```js
describe('spreadsOriginal', () => {
  const scene = "'../../src/game/engine/scene'";

  it('accepts a factory that spreads its importOriginal', () => {
    const text = `vi.mock(${scene}, async (importOriginal) => ({
  ...(await importOriginal()),
  initScene: vi.fn(),
}));`;
    expect(spreadsOriginal(callText(text, 0))).toBe(true);
  });
});
```

Run: FAIL, `callText is not defined`.

**Step 2: Implementation**

```js
// ponytail: counts parens without skipping strings; a ( or ) inside a
// string in a scene mock would cut the call short
export function callText(text, index) {
  let depth = 0;
  for (let i = text.indexOf('(', index); i < text.length; i += 1) {
    if (text[i] === '(') depth += 1;
    if (text[i] === ')') depth -= 1;
    if (depth === 0) return text.slice(index, i + 1);
  }
  return text.slice(index);
}

export const spreadsOriginal = (call) =>
  /^vi\.(?:mock|doMock)\(\s*(['"])[^'"]+\1\s*,\s*async\s*\(\s*(\w+)\s*\)\s*=>[\s\S]*\.\.\.\(\s*await\s+\2\s*\(\s*\)\s*\)/.test(
    call
  );
```

Run: PASS.

**Step 3: Rejection cases, one at a time**

```js
  it('rejects a factory that does not spread the real module', () => {
    const text = `vi.mock(${scene}, () => ({ initScene: vi.fn() }));`;
    expect(spreadsOriginal(callText(text, 0))).toBe(false);
  });

  it('rejects a scene mock with no factory', () => {
    expect(spreadsOriginal(callText(`vi.mock(${scene});`, 0))).toBe(false);
  });

  it('rejects a spread of something other than its own parameter', () => {
    const text = `vi.mock(${scene}, async (orig) => ({
  ...(await importOriginal()),
}));`;
    expect(spreadsOriginal(callText(text, 0))).toBe(false);
  });
```

**Step 4: Commit**

```bash
git add tests/unit/no-internal-mocks.test.js
git commit -m "test(lock): recognise a scene mock that spreads the real module" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 4: Convert the 23 scene mocks to the spread form

**Files (modify each):**
- `tests/integration/app-encounter-resolution-paths.integration.test.jsx`
- `tests/integration/app-encounter-restore.integration.test.jsx`
- `tests/integration/app-endgame-flow.integration.test.jsx`
- `tests/integration/app-load-game.integration.test.jsx`
- `tests/integration/app-narrative-and-system.integration.test.jsx`
- `tests/integration/app-non-pirate-encounters.integration.test.jsx`
- `tests/integration/app-notifications.integration.test.jsx`
- `tests/integration/app-open-encounter-safety-net.integration.test.jsx`
- `tests/integration/app-pirate-flee.integration.test.jsx`
- `tests/integration/app-starmap-provider-integration.test.jsx`
- `tests/integration/encounter-buffering.integration.test.jsx`
- `tests/integration/encounter-resolution.integration.test.jsx`
- `tests/integration/mobile-provider-wiring.test.jsx`
- `tests/integration/observability-safety-net.integration.test.jsx`
- `tests/integration/starmap-frame-error.integration.test.jsx`
- `tests/integration/starmap-remount-safety-net.integration.test.jsx`
- `tests/integration/starmap-unmount-resets-star-caches.integration.test.jsx`
- `tests/integration/two-step-encounter-flow.integration.test.jsx`
- `tests/property/app-view-modes.property.test.jsx`
- `tests/property/starmap-resource-cleanup.property.test.jsx`
- `tests/property/starmap-scene-initialization.property.test.jsx`
- `tests/unit/starmap-drag-click.test.jsx`
- `tests/unit/starmap-input-lock.test.jsx`

**The transform.** Make the factory `async (importOriginal)` and spread the
real module first; keep every override the file already has (`initScene`,
`zoomIn`, `onWindowResize`, `_mockComponents`, …):

```js
// before
vi.mock('../../src/game/engine/scene', () => {
  const mockComponents = createMockSceneComponents();
  return {
    initScene: vi.fn(() => mockComponents),
    onWindowResize: vi.fn(),
  };
});

// after
vi.mock('../../src/game/engine/scene', async (importOriginal) => {
  const mockComponents = createMockSceneComponents();
  return {
    ...(await importOriginal()),
    initScene: vi.fn(() => mockComponents),
    onWindowResize: vi.fn(),
  };
});
```

**Step 1:** Convert the first file; run it:
`npm test -- tests/unit/starmap-drag-click.test.jsx`. Expected: PASS.
If it fails because a test now reaches a real scene function (`zoomOut`,
`toggleBoundary`) with fake camera objects, add an override for that
function in the mock; don't change the test's assertions.

**Step 2:** Convert the rest, running each file after its edit.

**Step 3:** Check that every scene mock now spreads:

Run: `grep -rlE "vi\.mock\(\s*['\"][^'\"]*engine/scene" tests | xargs grep -L "importOriginal()" `
Expected: no output.

**Step 4:** `npm test` — full suite passes.

**Step 5: Commit**

```bash
git add tests
git commit -m "test: scene mocks start from the real module" -m "A renamed or dropped scene export now follows into every mock, and only the overrides each test needs stay fake." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 5: Land the lock with `LEGACY` and the count ratchet

**Files:**
- Modify: `tests/unit/no-internal-mocks.test.js`

**Step 1: Add `mockProblems` with a failing unit test**

```js
describe('mockProblems', () => {
  it('lists internal targets and reports what the lock cannot accept', () => {
    const text = [
      "vi.mock('../../src/hooks/useGameEvent.js', () => ({}));",
      "vi.mock('@hooks/useGameEvent', () => ({}));",
      "vi.mock('three');",
      "vi.mock('../../src/game/engine/scene', () => ({}));",
      "vi.mock('../../src/nope');",
      'vi.mock(name);',
    ].join('\n');
    const { internal, problems } = mockProblems(text, FROM);
    expect(internal).toEqual(['src/hooks/useGameEvent.js']);
    expect(problems.map((p) => p.split(': ')[1])).toEqual([
      'scene mock must spread importOriginal()',
      "'../../src/nope' resolves to no file",
      'mock path is not a string literal; use one so this lock can check it',
    ]);
  });
});
```

Run: FAIL, `mockProblems is not defined`.

**Step 2: Implementation**

```js
const SCENE = 'src/game/engine/scene.js';
const lineAt = (text, index) => text.slice(0, index).split('\n').length;

export function mockProblems(text, file) {
  const internal = new Set();
  const problems = [];
  for (const { target, index } of mockCalls(text)) {
    const at = `${file}:${lineAt(text, index)}`;
    if (target === null) {
      problems.push(
        `${at}: mock path is not a string literal; use one so this lock can check it`
      );
      continue;
    }
    const resolved = resolveTarget(target, file);
    if (resolved.kind === 'missing')
      problems.push(`${at}: '${target}' resolves to no file`);
    else if (resolved.kind === 'internal' && resolved.path === SCENE) {
      if (!spreadsOriginal(callText(text, index)))
        problems.push(`${at}: scene mock must spread importOriginal()`);
    } else if (resolved.kind === 'internal') internal.add(resolved.path);
  }
  return { internal: [...internal], problems };
}
```

Run: PASS.

**Step 3: Generate `LEGACY` from the tree.** Add the repository scan and a
temporary printer:

```js
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const SELF = 'tests/unit/no-internal-mocks.test.js';

const testFiles = () =>
  ['tests']
    .flatMap((dir) =>
      readdirSync(dir, { recursive: true }).map((f) => join(dir, String(f)))
    )
    .filter((f) => /\.jsx?$/.test(f) && f !== SELF);

const scanned = () =>
  Object.fromEntries(
    testFiles().map((f) => [f, mockProblems(readFileSync(f, 'utf8'), f)])
  );

it('prints LEGACY', () => {
  const legacy = Object.fromEntries(
    Object.entries(scanned())
      .filter(([, { internal }]) => internal.length > 0)
      .map(([f, { internal }]) => [f, internal.sort()])
  );
  console.log(JSON.stringify(legacy, null, 2));
});
```

Run: `npm test -- tests/unit/no-internal-mocks.test.js --testNamePattern "prints LEGACY"`
(plain `it`, not `.only`: `vitest.config.js` sets `allowOnly: false`). Paste the printed
object into the file as `const LEGACY = { ... };` (expect 70 keys). Delete
the printer.

**Step 4: The lock**

```js
/**
 * Test files that mocked our own modules before this lock, and the targets
 * each may still mock. Converting a file removes its targets here and lowers
 * LEGACY_TARGET_COUNT. Never add an entry: render with a real game instead.
 */
const LEGACY = {
  // pasted from Step 3
};

/** Never raise this: convert the test instead. */
const LEGACY_TARGET_COUNT = 0; // set to the real total in Step 5

const HOW =
  'Render with createRealGame() (tests/test-utils.js) and createWrapper() ' +
  '(tests/react-test-utils.jsx); to force one answer, vi.spyOn the real game. ' +
  'Do not add to LEGACY or raise LEGACY_TARGET_COUNT.';

describe('no internal mocks', () => {
  const found = scanned();

  it('every mock path resolves and the scene mock spreads the real module', () => {
    expect(Object.values(found).flatMap((r) => r.problems)).toEqual([]);
  });

  it('mocks only what LEGACY allows', () => {
    const unclassified = Object.entries(found).flatMap(([f, { internal }]) =>
      internal
        .filter((t) => !(LEGACY[f] ?? []).includes(t))
        .map((t) => `${f} mocks ${t}`)
    );
    const stale = Object.entries(LEGACY).flatMap(([f, targets]) =>
      targets
        .filter((t) => !(found[f]?.internal ?? []).includes(t))
        .map((t) => `${f} no longer mocks ${t}: remove it from LEGACY`)
    );
    expect({ unclassified, stale }, HOW).toEqual({ unclassified: [], stale: [] });
  });

  it('LEGACY only shrinks', () => {
    expect(Object.values(LEGACY).flat().length, HOW).toBe(LEGACY_TARGET_COUNT);
  });
});
```

**Step 5:** Run. The ratchet fails with the real total; set
`LEGACY_TARGET_COUNT` to it. Run again: PASS.

**Step 6: Prove the lock bites.** Temporarily (don't commit):
- add `vi.mock('../../src/game/utils/clock.js');` to any test file → the
  `unclassified` test fails naming it;
- delete one target from a `LEGACY` entry → `unclassified` fails;
- add a fake target to an entry → `stale` fails and the ratchet fails.
Revert all three.

**Step 7:** `npm test` — full suite passes. `npm run lint` passes
(`no-magic-numbers` covers `src/` only, so `LEGACY_TARGET_COUNT`'s literal is
fine).

**Step 8: Commit**

```bash
git add tests/unit/no-internal-mocks.test.js
git commit -m "test(lock): no new vi.mock of our own modules" -m "Existing internal mocks sit on LEGACY with a pinned count, so the list only shrinks. The scene mock must spread the real module." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 6: MechanicalFailurePanel and CombatPanel refresh the Cole cost — real-game tests

**Files:**
- Create: `tests/unit/cole-cost-refresh.test.jsx`

These lock the 440172a8 fix, which is already in place, so the RED step is
to remove the fix temporarily.

**Step 1: The MechanicalFailurePanel test**

```jsx
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup, act } from '@testing-library/react';
import { COLE_DEBT_CONFIG, REPUTATION_BOUNDS } from '@game/constants.js';
import { MechanicalFailurePanel } from '@features/danger/MechanicalFailurePanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

// A Cole job in the hold fails if the hold is lost; at the bottom of his
// standing the failure costs no more of it, so the cost line must drop it
function gameWithColeJobInHold() {
  const game = createRealGame({ navigation: true });
  game.state.player.currentSystem = 0;
  game.state.ship.cargo = [
    { good: 'grain', qty: 5, buyPrice: 0, missionId: 'cole_courier_0' },
  ];
  game.state.missions.active = [
    {
      id: 'cole_courier_0',
      title: 'Cole Delivery',
      source: 'cole',
      type: 'delivery',
      requirements: { destination: 1, deadline: 21 },
    },
  ];
  return game;
}

const dropColeToMinimum = (game) =>
  act(() =>
    game.setNpcRep(COLE_DEBT_CONFIG.COLE_NPC_ID, REPUTATION_BOUNDS.MIN)
  );

describe('Cole cost refresh', () => {
  afterEach(cleanup);

  it('the mechanical failure panel drops the Cole cost when his standing bottoms out', () => {
    const game = gameWithColeJobInHold();
    render(
      <MechanicalFailurePanel
        failure={{ type: 'hull_breach' }}
        onChoice={() => {}}
      />,
      { wrapper: createWrapper(game) }
    );
    const jobs = () => screen.getByText('Jobs failed:').nextSibling.textContent;
    expect(jobs()).toMatch(/Cole reputation/);

    dropColeToMinimum(game);

    expect(jobs()).toBe('Cole Delivery');
  });
});
```

**Step 2: Run** `npm test -- tests/unit/cole-cost-refresh.test.jsx`.
Expected: PASS. If the first assertion fails, the fixture is wrong (the job
isn't in the hold, or the panel needs more state); fix the fixture until it
passes, not the panel.

**Step 3: Prove it bites.** Delete `useGameEvents(COLE_FAVOR_PREVIEW_EVENTS);`
from `src/features/danger/MechanicalFailurePanel.jsx`. Run: the last
assertion FAILS (text still has `Cole reputation`). Restore the line
(`git checkout src/features/danger/MechanicalFailurePanel.jsx`). Run: PASS.

**Step 4: The CombatPanel test** (same file)

```jsx
import { CombatPanel } from '@features/danger/CombatPanel.jsx';

  it('the combat panel drops the Cole cost when his standing bottoms out', () => {
    const game = gameWithColeJobInHold();
    render(<CombatPanel combat={{}} onChoice={() => {}} />, {
      wrapper: createWrapper(game),
    });
    // The Return Fire failure line names the jobs a boarding fails
    const line = () => screen.getByText(/jobs failed: Cole Delivery/).textContent;
    expect(line()).toMatch(/Cole reputation/);

    dropColeToMinimum(game);

    expect(line()).not.toMatch(/Cole reputation/);
  });
```

Run; then prove it bites by deleting `useGameEvents(COLE_FAVOR_PREVIEW_EVENTS);`
from `src/features/danger/CombatPanel.jsx` (fails), restore (passes). If
`combat={{}}` is not enough for a real game, copy the `combat` prop from
`tests/unit/combat-panel-job-warning.test.jsx`.

**Step 5: Commit**

```bash
git add tests/unit/cole-cost-refresh.test.jsx
git commit -m "test(danger): encounter panels drop the Cole cost when his standing bottoms out, on a real game" -m "Deleting either panel's COLE_FAVOR_PREVIEW_EVENTS subscription now fails a test." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 7: Sweep the `useGameEvent` mocks

**Files (modify each; other mocks listed beside it may stay unless they
block a real game):**

| File | Other internal mocks |
|---|---|
| `tests/unit/mechanical-failure-panel.test.jsx` | GameContext |
| `tests/unit/combat-panel.test.jsx` | — |
| `tests/unit/outcome-panel.test.jsx` | — |
| `tests/unit/encounter-dismiss-flee.test.jsx` | useGameAction, GameContext |
| `tests/unit/negotiation-requirement-text.test.jsx` | GameContext |
| `tests/unit/negotiation-empty-hold-text.test.jsx` | GameContext |
| `tests/unit/finance-panel.test.jsx` | useGameAction |
| `tests/unit/trade-panel-a11y.test.jsx` | useTradeActions, useNPCActions, useShipActions, useStarData, useDangerZone, GameContext |
| `tests/unit/cargo-manifest-panel.test.jsx` | useStarData, useDangerZone, useShipActions |
| `tests/unit/portrait-panels.test.jsx` | useGameAction, GameContext |
| `tests/unit/passenger-board-display.test.jsx` | useGameAction, GameContext |
| `tests/unit/passenger-completion-display.test.jsx` | useGameAction |
| `tests/unit/MissionCompleteNotifier.test.jsx` | useGameAction, NotificationContext |
| `tests/unit/achievements-list.test.jsx` | GameContext, achievements-data |
| `tests/unit/stats-section.test.jsx` | GameContext |
| `tests/unit/settings-panel.test.jsx` | InstructionsModal, AchievementsModal, GameContext, StarmapContext, useStarData, MobileContext |
| `tests/unit/star-finder-systems.test.jsx` | same as settings-panel |
| `tests/unit/star-finder-sort-order.test.jsx` | same as settings-panel |
| `tests/unit/camera-controls-mobile-switch.test.jsx` | MobileCameraToolbar, useStarData, GameContext, StarmapContext, useClickOutside, modals, CustomSelect |
| `tests/property/camera-controls.property.test.jsx` | modals, GameContext, StarmapContext, useStarData, MobileContext |
| `tests/unit/mobile-hud.test.jsx` | six HUD children |
| `tests/unit/hud-mobile-switch.test.jsx` | HUD children, MobileHUD |
| `tests/integration/mission-completion-dialog.integration.test.jsx` | useGameAction |
| `tests/integration/critical-damage-jump-feedback.integration.test.jsx` | useDangerZone, StarmapContext, useStarData, GameContext, useGameAction, useJumpValidation |
| `tests/integration/active-missions-hud.integration.test.jsx` | useGameAction, GameContext |
| `tests/integration/rumor-alert.integration.test.jsx` | — |

**The recipe, per file:**
1. Delete the `useGameEvent` mock. The real hook reads the game from
   `GameProvider`, so a `GameContext` mock that fakes `useGame` usually has to
   go too; remove it when it does.
2. Build the state the tests need on `createRealGame()` (with
   `{ navigation: true }` if the component reads routes or the current
   system), and render with `{ wrapper: createWrapper(game) }`.
3. Replace each `hookValues[...] = x` with the real state change:
   `game.state.ship.hull = 80` before render, or a game method inside `act()`
   after render (it emits the event the real hook listens to).
4. Replace a faked `useGame()` answer (e.g. `validateMechanicalFailureChoice`)
   with `vi.spyOn(game, 'validateMechanicalFailureChoice').mockReturnValue(...)`
   only where the test needs an answer the real state can't give.
5. Keep each test's assertions. If an assertion changes meaning, say why in
   the commit message.
6. In `LEGACY`, remove that file's `src/hooks/useGameEvent.js` (and any other
   target you removed); lower `LEGACY_TARGET_COUNT` by the same number.
7. `npm test -- <file>` and `npm test -- tests/unit/no-internal-mocks.test.js`
   both pass.
8. Commit, one file per commit, e.g.:

```bash
git add tests/unit/mechanical-failure-panel.test.jsx tests/unit/no-internal-mocks.test.js
git commit -m "test(danger): mechanical failure panel tests run on a real game" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

Start with `mechanical-failure-panel.test.jsx` (the design's Work 4), then
`combat-panel.test.jsx`, then the rest in table order. A file that can't be
converted without changing what it tests: stop and ask; don't leave its
`useGameEvent` mock in place.

**After the last file:** add the ban.

**Step A: Failing test**

```js
  it('LEGACY never allows the useGameEvent mock', () => {
    expect(
      Object.entries(LEGACY)
        .filter(([, targets]) => targets.includes(FORBIDDEN))
        .map(([f]) => f)
    ).toEqual([]);
  });
```

Run: FAIL, `FORBIDDEN is not defined`.

**Step B:** Above `LEGACY`:

```js
// The mock that hid a dropped subscription in 440172a8: it hides exactly the
// wiring a panel test exists to check
const FORBIDDEN = 'src/hooks/useGameEvent.js';
```

Run: PASS (all entries already removed). Temporarily add `FORBIDDEN` to one
entry to see it fail; revert.

**Step C: Commit**

```bash
git add tests/unit/no-internal-mocks.test.js
git commit -m "test(lock): LEGACY never allows the useGameEvent mock" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 8: Docs

**Files:**
- Modify: `CLAUDE.md` (Testing list, after the Property tests bullet)
- Modify: `DEVELOPMENT.md` (new `### Mocks` under `## Testing`, after
  `### Property test example`, before `## Troubleshooting` at line ~570)

**CLAUDE.md bullet:**

```markdown
- Don't `vi.mock` our own modules; `no-internal-mocks.test.js` enforces it. Render with a real game (`createRealGame()` + `createWrapper()`). Adding a test to a file on its `LEGACY` list converts that file.
```

**DEVELOPMENT.md section:**

```markdown
### Mocks

A test that mocks one of our modules can't see that module's behaviour: in
440172a8 a panel test mocked `useGameEvent`, so dropping the panel's event
subscription passed. `tests/unit/no-internal-mocks.test.js` enforces:

- **No `vi.mock` / `vi.doMock` of anything under `src/`.** Render with
  `createRealGame()` (`tests/test-utils.js`) and `createWrapper()`
  (`tests/react-test-utils.jsx`), and change state through the game.
- **Except the scene** (`@game/engine/scene`): `initScene` needs WebGL, which
  jsdom lacks. The mock spreads the real module and overrides what it must:
  `async (importOriginal) => ({ ...(await importOriginal()), initScene: ... })`.
- **Mock paths are string literals**, so the lock can resolve them.
- **`vi.spyOn` on the real game is fine** for forcing one answer (a "not
  allowed" check, a roll). It fails loudly if the method is renamed.
- **Packages** (`three`, `node:child_process`) may be mocked.

Older files sit on the lock's `LEGACY` list. It only shrinks: a pinned
count fails if it grows. When you add a test to a legacy file, convert the
file in the same change and remove its entry.
```

**Step 1:** Apply both edits. **Step 2: Commit**

```bash
git add CLAUDE.md DEVELOPMENT.md
git commit -m "docs: tests don't vi.mock our own modules" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 9: Full check

**Step 1:** `make all`. Expected: lint, CSS lints, format, typecheck, build,
tests with coverage floors, knip and dup all pass.

- If `dup` flags `testFiles()` against `filesUnder` in
  `source-rule-locks.test.js`, export `filesUnder` from there and import it.
- If `knip` flags the exported scanner functions, check how
  `source-rule-locks.test.js`'s exports are treated and match it.

**Step 2:** Fix anything it reports; commit the fixes on their own.

**Step 3:** Report: `LEGACY` key count and `LEGACY_TARGET_COUNT` before and
after Task 7.
