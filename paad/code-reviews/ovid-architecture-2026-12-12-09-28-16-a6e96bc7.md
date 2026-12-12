# Agentic Code Review: ovid/architecture

* **Date:** 2026-12-12 09:28:16
* **Model:** claude-opus-5-5
* **PAAD version:** 2.1.0
* **Branch:** ovid/architecture -> main
* **Commit:** a6e96bc74c0cc2d2e74aab544a92b14b5a539b48
* **Files changed:** 37 | **Lines changed:** +431 / -363
* **Diff size category:** Large

## Executive Summary

The branch applies three fixes from the architecture report:
- **F-22:** the HUD reads the animation lock through new `GameCoordinator` methods.
- **F-24:** the error screens use CSS modules, and refused dialogue actions log only in dev.
- **F-11:** dead facade methods and test-only helpers are deleted.

No bugs were found. Every deleted symbol has no remaining caller, the CSS modules render as the old inline styles did on desktop, the new lock methods return the same results the old hook-plus-catch did, and typecheck and the affected tests pass. Three suggestion-level findings remain, all about consistency or stale documentation. Confidence is high.

## Critical Issues

None found.

## Important Issues

None found.

## Suggestions

- **[S1]** `src/game/state/game-coordinator.js:670`, `src/hooks/useAnimationLock.js:19`
  - **Problem:** F-22 adds `GameCoordinator.isAnimating()`, but only tests reach it. QuickAccessButtons calls only `isLocked()`, and `executeJump` (`:1102`) still reads `this.animationSystem?.isAnimating` directly. That is the same kind of test-only facade that F-11 deletes on this branch.
  - **Fix:** either drop `isAnimating` from the hook and the coordinator, or have `executeJump` call `this.isAnimating()`. The F-22 status names both methods, so this is your call.
  - **Found by:** Spec Compliance (`claude-opus-5-5`)
- **[S2]** `tests/property/use-animation-lock.property.test.jsx:156-159`
  - **Problem:** the comment still says a malformed animation system "should fail immediately with a clear error". After F-22 the hook never throws, and a missing system reads as not locked.
  - **Fix:** rewrite the comment to match the new behaviour.
  - **Found by:** Spec Compliance (`claude-opus-5-5`)
- **[S3]** `.kiro/steering/coding-standards-react.md:111`
  - **Problem:** this tracked steering file is loaded automatically for `**/*.jsx`. Its "GOOD" example still calls `getKnownPrices`, which F-11 deleted. The same commit updated the matching example in DEVELOPMENT.md but missed this one. The example was already stale before this branch (`useGameState` doesn't exist), which F-23 tracks.
  - **Fix:** switch the example to `useGame()` with `game.getCurrentSystemPrices()`, or handle it with F-23.
  - **Found by:** Spec Compliance (`claude-opus-5-5`)

## Review Metadata

- **Agents dispatched:** each lens ran as two instances, A and B:
  - Logic & Correctness: findings (0)
  - Error Handling & Edge Cases: findings (0)
  - Contract & Integration: findings (1, rejected)
  - Concurrency & State: A findings (0); B bailed: no-surface
  - Security: A and B bailed: no-boundary
  - Spec Compliance: findings (3)
- **Partitioning:** the diff is large, so each lens ran twice.
  - Partition A: the animation lock facade, the HUD, the dead-facade deletions and their tests.
  - Partition B: the ErrorBoundary and main CSS modules, the dialogue dev-only logging, the docs and their tests.
- **Scope:** the 37 changed files, plus these adjacent files, traced through the callers and callees of changed symbols:
  - `src/game/engine/game-animation.js` and `src/features/navigation/StarMapCanvas.jsx`: animation system registration and `inputLockManager`.
  - `src/App.jsx`: uses ErrorBoundary and calls `updateShipName`.
  - `src/game/state/capabilities.js`, `src/game/state/managers/events.js`, `src/game/state/managers/encounter-trigger.js` and `src/game/state/managers/ship.js`: surviving callers of the deleted facade names.
  - `src/game/utils/dev-logger.js`: `devWarn`.
  - `shared-config.js`, `css/variables.css` and `css/base.css`: CSS module convention and design tokens.
- **Raw findings:** 4 (before verification)
- **Verified findings:** 3 (after verification)
- **Filtered out:** 1. The Contract & Integration finding said the second `?.` in `isInputLocked()` is a new silent fallback. Rejected: the only old production caller already caught the throw and treated it as unlocked, so behaviour is the same. `inputLockManager` is always constructed, so the `?.` is only redundant.
- **Out-of-scope findings:** 0 (Critical: 0, Important: 0, Suggestion: 0)
- **Out-of-scope additions:** 0
- **Backlog:** 0 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`)
- **Steering files consulted:** CLAUDE.md, DEVELOPMENT.md, `.kiro/steering/coding-standards-react.md`, paad/config/paad.md
- **Intent sources consulted:**
  - The commit messages for c6281f97, 980a7c0c, 05744a01 and 39290552.
  - The F-11, F-22 and F-24 sections of `paad/architecture-reviews/2026-12-06-tramp-freighter-architecture-report.md`.
  - `paad/logs/rethink.md`.
  - PR #43 was ignored: it is merged and unrelated.
- **Verifier warnings:** none
