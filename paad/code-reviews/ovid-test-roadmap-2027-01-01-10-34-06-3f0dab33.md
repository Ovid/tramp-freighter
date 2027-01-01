# Agentic Code Review: ovid/test-roadmap

* **Date:** 2027-01-01 10:34:06
* **Model:** claude-opus-5-6
* **PAAD version:** 2.1.0
* **Branch:** ovid/test-roadmap -> main
* **Commit:** 3f0dab33664d7dc78ac774692b84eebc97859ccf
* **Files changed:** 87 | **Lines changed:** +2785 / -4664
* **Diff size category:** Large

## Executive Summary

This is the third review of phases 13 to 20 of the test roadmap, and the first to cover the four commits that fixed the second review's findings. No reviewer found a fault in those fixes. One suggestion is left: the rewritten panel tests make an old problem, false "Save failed" messages after a test file ends, affect more files. It fails no test and doesn't touch the game. No game code changed on this branch. Confidence is high.

## Critical Issues

None found.

## Important Issues

None found.

## Suggestions

- **[S1]** `tests/property/info-broker-panel-delegation.property.test.jsx:20`: the rewritten panel tests can print more false "Save failed" errors after their file ends. The game saves 500 ms after a change. If Vitest's main process is busy when a file ends, saves still waiting then run without `localStorage` and print an error, though every test passed. This is the last entry in `docs/backlog.md`, and it is older than the branch. The branch widens it, because these tests now change the game through its own methods, which save, where main mostly wrote to `game.state` directly. Details and a tried fix are below. Medium confidence. Found by Concurrency & State (`claude-opus-5-6`).

### More on S1

The verifier printed the exact message from the backlog by blocking Vitest's main process for 2 seconds just after each file's tests ended. That stall was forced. How often a real run hits it is not known, and this review's own `make all` printed none.

Messages printed under that stall, in two runs each:

| File in `tests/property/` | main | This branch |
|---|---|---|
| `info-broker-panel-delegation` | 0, 0 | 129, 130 |
| `refuel-local-state` | 0, 0 | 180, 176 |
| `ship-status-panel` | 0, 0 | 101, 101 |
| `upgrades-panel-delegation` | 0, 0 | 24, 25 |
| `ship-naming-after-new-game` | 0, 0 | 4, 4 |
| `trade-panel-delegation` | 91, 95 | 154, 153 |
| `repair-panel-delegation` | 92, 100 | 87, 91 |
| `panels-as-react-components` | 114, 114 | 91, 93 |
| All modified `*.test.jsx` files | 556, 571 | 1030, 1034 |

**Suggested fix:** add this at the end of `tests/setup.js`, and delete the entry in `docs/backlog.md`:

```js
// A game's delayed save still waiting when its file ends would fire after
// jsdom, and localStorage with it, is gone
const startTimer = globalThis.setTimeout;
const timers = new Set();
globalThis.setTimeout = (...args) => {
  const timer = startTimer(...args);
  timers.add(timer);
  return timer;
};
afterAll(() => timers.forEach((timer) => clearTimeout(timer)));
```

- Tried in a scratch copy: no messages in the six files checked under the stall, and the whole Vitest suite passes. ESLint and Prettier pass on the file. The type check and `make all` were not run with it.
- It clears every timer left over at the end of a file, not only saves.
- Suspending the games that `createTestGame` and `createRealGame` make isn't enough: 21 test files build a `GameCoordinator` directly, and two of those tried still printed messages.
- Don't go back to writing `game.state` directly. The new tests are better for using the game's methods.

**If you put it off:** nothing in the backlog entry is false, but it would help to add how to reproduce it, and that the fix must cover games built with `new GameCoordinator`. The two sightings had three and four messages. That fits small integration files such as `encounter-resolution` better than the panel tests, so they probably came from elsewhere.

## Review Metadata

- **Agents dispatched:** two instances of each lens (12), each with half of the diff. Half A was the documents, configuration, and package files, `tests/e2e`, `tests/fixtures`, `tests/integration`, `tests/unit`, and `tests/test-utils.js`. Half B was `tests/property`. Both halves included `tests/setup.js`.
  - Logic & Correctness: A findings (0), B findings (0)
  - Error Handling & Edge Cases: A findings (0), B findings (0)
  - Contract & Integration: A findings (0), B findings (0)
  - Concurrency & State: A findings (0), B findings (1)
  - Security: A findings (0), B bailed: no-boundary
  - Spec Compliance: A findings (0), B findings (0)
  - Language (de), Language (es), Language (fr), Language (id), Language (ja), Language (pt-BR), Language (ru), Language (zh-Hans): each bailed: no-changed-text
  - Verifier: one instance. It was given the finding in condensed form, and the diff as files to read.
- **Scope:** all 87 changed files. The earlier reports, the discard log, and `package-lock.json` were given to Spec Compliance A, and the lock file to Security A. Adjacent files, named because the changed tests import or exercise them: `tests/react-test-utils.jsx`, `tests/test-data.js`, `tests/star-selection-test-utils.js`, `tests/fake-audio-context.js`, `src/i18n/catalog-loaders.js`, `src/i18n/index.js`, `src/App.jsx`, `src/persistence-lifecycle.js`, `src/game/state/managers/save-load.js`, `src/game/engine/scene.js`, and the panels in `src/features/`. The reviewers followed other imports themselves. Several read the larger source files only in part.
- **Checks run:**
  - Before the review, on this commit: `make all` passes (970 files, 12,390 tests passed and 10 skipped), and so do all 25 browser tests.
  - Several reviewers ran all 27 changed property test files (102 tests), 13 runs in all. Every run passed.
  - The mutation runs on the roadmap's `Landed:` lines were not repeated.
- **Raw findings:** 1 (before verification)
- **Verified findings:** 1 (after verification)
- **Filtered out:** 0. Four rejected parts of S1 are in `paad/logs/agentic-review.md`.
- **Out-of-scope findings:** 0 (Critical: 0, Important: 0, Suggestion: 0)
- **Out-of-scope additions:** 0
- **Backlog:** 0 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`)
- **Steering files consulted:** `CLAUDE.md`, `AGENTS.md`, `DEVELOPMENT.md`, `.github/copilot-instructions.md`, `paad/config/paad.md`, `paad/config/agentic-review.md`
- **Intent sources consulted:** phases 13 to 20 of `paad/test-roadmap/test-roadmap.md`, weak tests W148 to W213 in `test-suite-analysis.md`, findings F6 and F8 to F10 in `test-roadmap-findings.md`, and the branch's commit messages
- **Verifier warnings:** none
