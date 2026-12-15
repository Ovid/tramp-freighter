# No whole-file mocks of our own code

## Problem

A test that replaces one of our own files with `vi.mock` can no longer see that
file's behaviour. In 440172a8 the mechanical failure panel's test mocked
`useGameEvent.js`. The panel's event subscriptions live in that hook, so no
test could notice a panel dropping its subscription. The commit's Risk note
said so.

A mock rarely goes *silently* stale. When the panel began calling
`useGameEvents`, the mock lacked it and 21 of 21 tests failed. The danger is
the opposite case: the mock hides the wiring under test, so removing that
wiring passes.

A scratch test showed the fix works. CombatPanel and MechanicalFailurePanel,
rendered with `createRealGame()` and `createWrapper()` and no mocks, refresh
the Cole cost when his standing changes. They stay stale when the
`useGameEvents(COLE_FAVOR_PREVIEW_EVENTS)` line is deleted.

## Decision

1. **Ban `vi.mock` / `vi.doMock` of any module under `src/`**, with one
   exception: `@game/engine/scene`. Files that mock `src/` today go on a
   legacy list that may only shrink. The list never allows
   `src/hooks/useGameEvent.js`: that mock hides subscription wiring, the bug
   this design exists for, so all 26 files that mock it are converted now.
2. **The scene mock must start from the real module**: its factory spreads
   `importOriginal()` and overrides what it needs. If the real module renames
   or drops an export, the mock follows, and a test that calls the old name
   fails loudly.
3. Mocks of packages (`three`, `node:child_process`) are out of scope. The two
   `three` mocks are partial mocks used to force failures.
4. `vi.spyOn` on real game objects stays allowed. It already fails when the
   method is renamed or removed. Not covering it was a choice: 250 calls in 88
   files, many of them legitimate (forcing a "not allowed" answer to test a
   disabled button).

### Why scene alone

In jsdom only `initScene` fails ("WebGL not supported", `scene.js:52`
`new THREE.WebGLRenderer`). `game-animation.js` and `three` import and run, and
7 test files already use scene or game-animation unmocked. The 22
game-animation mocks go on the legacy list like any other internal mock.

## The rule

A new test, `tests/unit/no-internal-mocks.test.js`, in the style of
`source-rule-locks.test.js` (a scanner with its own accept/reject unit tests)
plus the stale-entry check from `mutators-mark-dirty.test.js:545`.

**Scanner.** For each file under `tests/`, find every
`vi.(mock|doMock)('<path>'` (all 201 calls today are single-line string
literals). Resolve `<path>`:

- relative paths against the test file's directory;
- alias paths through `aliases` from `shared-config.js`, the same map Vite
  uses;
- add `.js` / `.jsx` when needed. No `src/**/index.js` exists, so `/index.js`
  is left out; a directory path resolves to no file and is reported.

A target that resolves under `src/` is internal. Package names are skipped.
A target that resolves to no file is reported too, so a typo can't hide a
mock. A call whose first argument is not a quoted string literal (a variable,
a template literal, `vi.mock(import(...))`) is reported as well, with a message
to use a string literal so the lock can check it.

**Legacy list.** `LEGACY` maps test file → the internal targets it may mock,
as resolved `src/` paths. The check is:

```js
expect({ unclassified, stale }).toEqual({ unclassified: [], stale: [] });
```

- `unclassified`: an internal mock not in `LEGACY` and not the scene exception.
  This covers a new file, and an old file adding a new target.
- `stale`: a `LEGACY` entry that the file no longer mocks, or a file that
  no longer exists. This makes converting a file remove its entry, so the list
  only shrinks.

**Ratchet.** Adding a `LEGACY` entry would turn an unclassified failure green,
so `LEGACY_TARGET_COUNT` pins the total number of allowed targets beside the
map. The test fails if the real total differs from it, in either direction: a
converted file forces the number down, and net growth needs a second,
visible edit. Its comment and the unclassified failure message both say:
never raise it; convert the test instead. The count does not catch a swap:
one change that converts a target and adds a new one keeps the total. Review
catches that, from the added `LEGACY` line in the diff.

**What the lock does not stop.** A legacy file can still gain tests that sit
behind its existing mocks. The convention: adding a test to a legacy file
converts that file in the same change. Review enforces it, not the lock; the
`useGameEvent` sweep (Work 5) removes the mock where this matters most.

**Scene form.** Every mock of the scene module must have a factory whose
parameter is used as `...(await <param>())`. Regex over the text from the
`vi.mock(` call to its matching close paren. A scene mock without a factory is
rejected too.

**Failure message.** Names the file and target, and says what to do: render
with `createRealGame()` + `createWrapper()` from `tests/test-utils.js` and
`tests/react-test-utils.jsx`; to force one answer, `vi.spyOn` the real game.
It says not to add to `LEGACY` and not to raise `LEGACY_TARGET_COUNT`.

## Work

1. Scanner and its unit tests (TDD: one case at a time: relative path, alias,
   extension, package skipped, unresolvable reported, non-literal reported,
   scene form, count ratchet).
2. Generate `LEGACY` from the current tree (70 files with a non-scene internal
   mock) and land the lock green.
3. Convert the 23 scene mocks to the spread form. The 16 that fake `zoomIn` and
   the others keep those overrides. Only `initScene` must be faked; anything
   else they override is their choice.
4. Convert `tests/unit/mechanical-failure-panel.test.jsx` to a real game and
   remove its `LEGACY` entry. Add real-game tests for CombatPanel and
   MechanicalFailurePanel that change Cole's standing and assert that the cost
   text updates. These close the 440172a8 Risk note. InspectionPanel is in the
   backlog (it needs the setup from `inspection-cooperate-preview.test.jsx`).
5. Convert the other 25 files that mock `hooks/useGameEvent` (with or
   without `.js`) to a real game, including `combat-panel.test.jsx`. Each
   conversion removes that target from the file's `LEGACY` entry and lowers
   `LEGACY_TARGET_COUNT`. Other targets in those files (`GameContext`,
   `useGameAction`, child components) may stay on `LEGACY`.
6. Docs: one line in CLAUDE.md under Testing ("Don't `vi.mock` our own
   modules; `no-internal-mocks.test.js` enforces it; use a real game"), and a
   short "Mocks" subsection in DEVELOPMENT.md's Testing section saying what is
   allowed and why, and the legacy-file convention above.

Beyond `useGameEvent`, the other legacy files get converted when someone next
adds a test to them; no sweep.

## Not doing

- **A shape check on mocks** (mock exports equal real exports). A missing
  export already fails loudly. Spreading the real module covers renames for
  scene, the only allowed mock.
- **Type-checking mocks.** `jsconfig.json` checks only `src`. Adding tests to
  tsc is a much larger change for little gain once internal mocks are gone.
- **Banning `vi.spyOn` on game objects.** See Decision 4. Revisit if an
  overridden return value that no longer matched the real one ever lets a bug
  through.
