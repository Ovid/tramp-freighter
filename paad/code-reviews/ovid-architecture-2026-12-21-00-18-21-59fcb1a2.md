# Agentic Code Review: ovid/architecture

* **Date:** 2026-12-21 00:18:21
* **Model:** claude-opus-5-5
* **PAAD version:** 2.1.0
* **Branch:** ovid/architecture -> main
* **Commit:** 59fcb1a298380fcbc0415571e3f4e5a015aa43c4
* **Files changed:** 57 | **Lines changed:** +779 / -1156
* **Diff size category:** Large

## Executive Summary

This branch finishes F-23. It converts the remaining test files off `vi.mock` of our own modules onto real games, components and providers, empties the `LEGACY` list, and splits `NotificationContainer` into a container and a presentational `NotificationList`. Reviewers found no bugs in the code or tests. Every changed test file passes (all 31 unit and property files, and the five most-changed integration files), and each conversion was checked to make sure its test can still fail. The one verified finding is a Suggestion: `CLAUDE.md` and `DEVELOPMENT.md` still describe the `LEGACY` list that this branch empties. Confidence is high.

## Critical Issues

None found.

## Important Issues

None found.

## Suggestions

- **[S1] The steering docs still describe the `LEGACY` list this branch empties.** `DEVELOPMENT.md:591-594` says "Older files sit on the lock's `LEGACY` list… convert the file in the same change and remove its entry". `CLAUDE.md:64` says "Adding a test to a file on its `LEGACY` list converts that file". `tests/unit/no-internal-mocks.test.js:372,378` now has `LEGACY = {}` and `LEGACY_TARGET_COUNT = 0`. Fix:
  - Replace the DEVELOPMENT.md paragraph with one line saying the list is empty and pinned at `{}` / 0, so any new internal mock fails.
  - Delete the last sentence of the CLAUDE.md Testing bullet.
  - Optional: add a Mocks bullet that allows a call-through `vi.spyOn` on a `src` module namespace, getter or prototype, restored with `restoreAllMocks`, and that names `setDevMode()`, since the branch relies on both.
  - Optional: add a one-line note to ADR 0017 that the list reached zero under F-23.

  Anchor lines are untouched, but the finding is in scope because this branch made the docs wrong. Confidence High (85). Found by Spec Compliance A/B and Contract & Integration A/B (`claude-opus-5-5`).

## Review Metadata

- **Agents dispatched:** large diff, so two instances per lens (half A: `src/`, `tests/test-utils.js`, `tests/integration/`, docs, `paad/`; half B: `tests/unit/`, `tests/property/`), plus one language reviewer from project config.
  - Logic & Correctness: A findings (0), B findings (0)
  - Error Handling & Edge Cases: A findings (0), B findings (0)
  - Contract & Integration: A findings (1), B findings (1)
  - Concurrency & State: A findings (1), B findings (0)
  - Security: A bailed: no-boundary, B bailed: no-boundary
  - Spec Compliance: A findings (1), B findings (1)
  - Language (fr): bailed: no-changed-text
- **Scope:** 57 changed files, plus these adjacent files:
  - traced one level from `NotificationContainer`/`NotificationList`: `src/App.jsx`, `src/context/NotificationContext.jsx`, `src/hooks/useNotification.js`
  - traced from the new `setDevMode`: `src/game/utils/dev-mode.js`
  - the modules the converted tests now spy on instead of mocking: `src/game/engine/game-animation.js`, `src/features/endgame/*.jsx`, `src/features/navigation/SystemPanel.jsx`, `src/context/MobileContext.jsx`, starmap modules
  - `tests/unit/no-internal-mocks.test.js`
- **Raw findings:** 5 (before verification)
- **Verified findings:** 1 (after verification)
- **Filtered out:** 4. One rejected: the Concurrency A `finishCredits()` reveal timer. It is real, but it only leaves an overlay div up, and no assertion depends on that. Three were merged into S1. Details are in `paad/logs/agentic-review.md`.
- **Out-of-scope findings:** 0 (Critical: 0, Important: 0, Suggestion: 0)
- **Out-of-scope additions:** 0
- **Backlog:** 0 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`)
- **Steering files consulted:** `CLAUDE.md`, `DEVELOPMENT.md`
- **Intent sources consulted:**
  - recent commit messages (F-23 slices A, B, C, E1-E3, D1, D2)
  - the F-23 section of `paad/architecture-reviews/2026-12-19-tramp-freighter-architecture-report.md`
  - `docs/plans/2026-12-15-no-internal-mocks-design.md` and `docs/plans/2026-12-15-no-internal-mocks.md`
  - `paad/logs/fix-architecture.md`
- **Verifier warnings:** none
