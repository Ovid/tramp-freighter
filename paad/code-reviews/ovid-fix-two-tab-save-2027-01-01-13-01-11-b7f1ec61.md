# Agentic Code Review: ovid/fix-two-tab-save

* **Date:** 2027-01-01 13:01:11
* **Model:** claude-opus-5-6
* **PAAD version:** 2.1.0
* **Branch:** ovid/fix-two-tab-save -> main
* **Commit:** b7f1ec619f7b073a91e32dadb90cc5583157e277
* **Files changed:** 13 | **Lines changed:** +92 / -42
* **Diff size category:** Medium

## Executive Summary

The fix is right: loading a save no longer writes it, the due story is kept, and Continue saves it. No reviewer found a fault in the game code, the Makefile, or the browser tests. Two suggestions are left, and neither affects players. One new test and one line of the findings log say that the debt date repair used to write the save, which it never did. The test roadmap still says that the browser suite is kept out of `make all`. Confidence is high.

## Critical Issues

None found.

## Important Issues

None found.

## Suggestions

- **[S1]** `paad/test-roadmap/test-roadmap-findings.md:76` and `tests/integration/persistence-page-lifecycle.integration.test.js:120`: the log says `repairStalePeriods()` caused the same write, but it never did, and the test added for it checks something else. High confidence. Found by Spec Compliance (`claude-opus-5-6`).
- **[S2]** `paad/test-roadmap/test-roadmap.md:20`: the roadmap's decisions still say the browser suite is "kept out of `make all`", which this branch changed. Medium confidence. Found by Contract & Integration (`claude-opus-5-6`).

### More on S1

With no debt, `repairStalePeriods()` (`src/game/state/managers/debt.js:503`) changes the two dates and returns. Nothing it calls marks the game as changed, so it never led to a write.

The new test, "leaves the save alone when a debt-free save holds old due dates", did fail before the fix, but for another reason. Setting the debt to 0 makes the debt-free story (`cond_debt_free`) due, and queuing that story marks the game as changed. The test above it already covers that cause.

The verifier loaded four saves with no debt on day 100, and recorded each call to `markDirty` during the load:

| Due dates | Debt-free story already shown | Calls to `markDirty` | Called by |
|---|---|---|---|
| Old | no | 1 | `queueNarrative` |
| Current | no | 1 | `queueNarrative` |
| Old | yes | 0, and the dates were still repaired | none |
| Current | yes | 0 | none |

Spec Compliance got the same four results with the `save-load.js` from main, before the fix.

**Suggested fix:**

1. In `test-roadmap-findings.md:76`, replace "`repairStalePeriods()` did cause the same write, and the same fix covers it." with "`repairStalePeriods()` never caused the write: with no debt, it changes the dates without marking the game as changed."
2. Delete the test. Or, to guard against the repair starting to write, keep it and add `game.state.world.narrativeEvents.fired.push('cond_debt_free');` before its `game.saveGame()`. It would then test only the repair, and would have passed before the fix too.

The message of the fix's commit made the same claim. It was corrected after this review (`885e99e6`), which changed the hashes of every commit on the branch. This report gives the new ones.

### More on S2

The line was true until this branch added the suite to `make all`. All 20 phases are done, so the effect is small: a reader could take the Makefile change for a mistake. The line is under "Picked by the developer on 2026-12-31", so you may prefer to keep it as a dated record.

**Suggested fix:** change line 20 to "- **Browser tests:** a small Playwright suite, Phases 16 to 18, at first kept out of `make all`; part of it since 2027-01-01."

## Review Metadata

- **Agents dispatched:**
  - Logic & Correctness: findings (0)
  - Error Handling & Edge Cases: findings (0)
  - Contract & Integration: findings (1)
  - Concurrency & State: findings (0)
  - Security: bailed: no-boundary
  - Spec Compliance: findings (1)
  - Language (de), Language (es), Language (fr), Language (id), Language (ja), Language (pt-BR), Language (ru), Language (zh-Hans): each bailed: no-changed-text
  - Verifier: one instance
- **Scope:** all 13 changed files. Adjacent files:
  - what runs during a load or Continue: `src/game/state/game-coordinator.js`, `src/game/state/save-load.js`, `src/game/save-format.js`, `src/game/state/managers/debt.js`, `src/game/state/managers/event-engine.js`, `src/game/state/managers/navigation.js`
  - callers: `src/main.jsx`, `src/App.jsx`, `src/features/title-screen/TitleScreen.jsx`, `src/persistence-lifecycle.js`
  - related tests: `tests/unit/save-debounce.test.js`, `tests/unit/load-failure-safety-net.test.js`, `tests/unit/load-failed-event.test.js`, `tests/e2e/helpers.js`
  - what the make targets run: `scripts/check-deployable.sh`, `scripts/code-map-plugin.js`, `package.json`, `vite.config.js`
- **Checks run:** the five related test files pass (38 tests). The browser suite and `make all` were not run for this review; the reviewers checked the browser tests by reading them.
- **Raw findings:** 2 (before verification)
- **Verified findings:** 2 (after verification)
- **Filtered out:** 0. Two rejected parts of S2 are in `paad/logs/agentic-review.md`.
- **Out-of-scope findings:** 0 (Critical: 0, Important: 0, Suggestion: 0)
- **Out-of-scope additions:** 0. The developer said during the review that everything on this branch is in scope, so the reviewers were told not to look for any.
- **Backlog:** 0 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`)
- **Steering files consulted:** `CLAUDE.md`, `AGENTS.md`, `DEVELOPMENT.md`, `.github/copilot-instructions.md`, `paad/config/paad.md`, `paad/config/agentic-review.md`
- **Intent sources consulted:** F6 in `paad/test-roadmap/test-roadmap-findings.md`, the `docs/backlog.md` entry this branch removes, and the branch's commit messages
- **Verifier warnings:** none
