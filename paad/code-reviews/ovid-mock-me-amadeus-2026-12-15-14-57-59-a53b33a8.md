# Agentic Code Review: ovid/mock-me-amadeus

* **Date:** 2026-12-15 14:57:59
* **Model:** Opus 5.5 (claude-opus-5-5)
* **PAAD version:** 2.1.0
* **Branch:** ovid/mock-me-amadeus -> main
* **Commit:** a53b33a832e0f1287dd23fc243bd57363c58037f
* **Files changed:** 67 | **Lines changed:** +2779 / -1682
* **Diff size category:** Large

## Executive Summary

This is the fifth review of the branch. The fixes for the fourth review's S1–S4 and S6 are correct; specialists in both partitions checked them, and every test they ran passes. The S5 fix (the lock scans its own file) is only partly done: it skips the lock's own imports and helpers, and if its marker is renamed it scans nothing (S1 below).

Nothing reaches Critical or Important. Two Suggestions, no out-of-scope bugs, and no new out-of-scope additions. Confidence is high.

## Critical Issues

None found.

## Important Issues

None found.

## Suggestions

- **[S1]** `tests/unit/no-internal-mocks.test.js:346-353` (`scanText`): the self-scan blanks everything before the first `const SELF` (line 337), so it skips lines 1–336: the imports, helpers and fixtures, not only the fixtures.
  - A real `vi.mock('../../src/hooks/useGameEvent.js')` placed after the imports goes unscanned, and "scans its own file below the fixtures" stays green. Vitest hoists `vi.mock`, so the top of the file is the usual place for one. The verifier confirmed this in node on an in-memory copy.
  - If `const SELF` is renamed, `indexOf` returns -1, the whole file is blanked, and the self-scan test passes without checking anything.

  Fix:
  - Blank only the fixture region, from the first fixture `describe` up to `const SELF`.
  - Throw if either marker is not found.
  - Add a case showing that a mock above the first `describe` is reported.

  (Logic A + Error Handling A + Spec A; `claude-opus-5-5`; confidence 68)
- **[S2]** `tests/unit/passenger-board-display.test.jsx:52-55`: the `beforeEach` spy `validateAcceptMission → {valid:true, reason:null}` returns exactly what the real `MissionManager.validateAcceptMission` (`src/game/state/managers/mission.js:85-131`) returns for every fixture on a fresh game:
  - no active jobs;
  - 30 units of free cargo space;
  - the passenger fixture needs 2 units, and the cargo fixtures need none.

  Plan Task 7 step 4 allows a spy only where real state can't give the answer; this is the same pattern as the fourth review's S6. Fix: delete the spy and run the file. Keep the `getRouteIndicator` spy. (Spec B; `claude-opus-5-5`; confidence 60)

## Review Metadata

- **Agents dispatched:** each lens ran as 2 instances, A and B, because the diff is Large (12 dispatches).
  - Logic & Correctness: findings (1) [A: 1, B: 0]
  - Error Handling & Edge Cases: findings (1) [A: 1, B: 0]
  - Contract & Integration: findings (0) [A: 0, B: 0]
  - Concurrency & State: findings (0) [A: 0, B: 0]
  - Security: bailed: security no-boundary [A and B]
  - Spec Compliance: findings (2) [A: 1, B: 1]
  - Partition A: docs, CLAUDE.md, DEVELOPMENT.md, paad/, `tests/unit/no-internal-mocks.test.js`, `tests/react-test-utils.jsx`, `vitest.config.js`, `tests/integration/*`, `tests/property/*`, and the deleted helpers.
  - Partition B: `tests/unit/*` except the lock test.
- **Scope:** the 67 changed files, plus adjacent files traced from the changed tests' imports and the lock's resolver:
  - test support and config: `tests/test-utils.js`, `tests/setup.js`, `vite.config.js`, `shared-config.js`;
  - `src/context/StarmapContext.jsx`, `src/game/state/game-coordinator.js`, `src/game/state/managers/*`, `src/game/data/star-data.js`;
  - the mission, finance, HUD, danger, navigation, cargo and NPC components the changed tests render.
- **Raw findings:** 4 (before verification)
- **Verified findings:** 2 (after verification)
- **Filtered out:** 2. L-A1, EH-A1 and SP-A1 were the same gap and were merged into S1; nothing was rejected.
- **Out-of-scope findings:** 0 (Critical: 0, Important: 0, Suggestion: 0)
- **Out-of-scope additions:** 0 new. The fourth review's OOSA1 (`setup-three-mock.js` deletion) and OOSA2 (`createWrapper` `starmap` option and `noopStarmap`) still await a decision.
  - **Decision (2026-12-15, user):** keep both. The `setup-three-mock.js` deletion and the `createWrapper` `starmap` option with `noopStarmap` stay on this branch.
- **Backlog:** 0 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`; nothing added to `docs/backlog.md` per `paad/config/paad.md`, since there were no out-of-scope findings)
- **Steering files consulted:** CLAUDE.md, DEVELOPMENT.md, paad/config/paad.md, paad/config/agentic-review.md
- **Intent sources consulted:**
  - docs/plans/2026-12-15-no-internal-mocks-design.md
  - docs/plans/2026-12-15-no-internal-mocks.md
  - paad/adrs/0017-no-internal-mocks.md
  - the four earlier reviews of this branch
  - recent commit messages and the branch name
- **Verifier warnings:** none
