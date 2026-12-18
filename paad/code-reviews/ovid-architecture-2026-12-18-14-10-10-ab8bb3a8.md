# Agentic Code Review: ovid/architecture

* **Date:** 2026-12-18 14:10:10
* **Model:** claude-opus-5-5
* **PAAD version:** 2.1.0
* **Branch:** ovid/architecture -> main
* **Commit:** ab8bb3a8214d5a1300c970c8f2a5c315feff4398
* **Files changed:** 79 | **Lines changed:** +1474 / -2152
* **Diff size category:** Large

## Executive Summary

The F-7, F-11, F-12 and F-16 changes hold up: the deleted hooks were plain pass-throughs, the moved code behaves as before, and no read-only view is stored back into state. The one real bug is in F-10. Because the narrative queue is now saved, a reload partway through a chained narrative shows the first step again, and that step's costs can be paid twice; a runtime check confirmed this (fuel 50 → 48 → reload → 46). Confidence is high: eight of the twelve specialist instances found this bug on their own.

## Critical Issues

None found.

## Important Issues

### [I1] A reload mid-chain shows the chain's first step again, so its effects apply twice
- **File:** `src/game/state/managers/event-engine.js:249-255` (`resolveChoice`, chain branch); also `event-engine.js:285-304` (`announce`), `src/game/state/game-coordinator.js:843` (`restoreState`)
- **Bug:** When a choice chains (`nextEvent` set), `resolveChoice` applies the head step's costs and rewards, sets flags, calls `markFired`, starts the cooldown and calls `markDirty`, but only moves the in-memory `this.shown` to the next step. The head id stays in `world.narrativeEvents.pending`: `finishHead()` runs only on the branch with no chain. On load, `announce()` rebuilds the step for `pending[0]`, which is the head. It does not check `fired`, `once` or cooldowns.
- **Impact:** After a reload, the player sees the first step again and can pick a choice whose effects were already applied and saved. `jump_salvage` → "investigate" (`narrative-events.js:345-371`) costs 2 fuel and chains to `jump_salvage_result`. The runtime check showed fuel 50 → 48 → reload → head shown again → 46. Picking "keep moving" the second time keeps the fuel loss but forfeits the salvage. Before this branch the queue lived in React state, so a reload dropped the event and nothing was applied twice. The F-10 status reason (architecture report :281) accepts "restarts it at the first step" but does not mention the double-apply.
- **Suggested fix:** For an authored `next`, replace `pending[0]` with the chained id in the same call that applies the effects. An inline `nextEvent` cannot be rebuilt from an id, so either finish the head once its choice is applied or save the chain position. Add a test: choose "investigate", save, reload, and assert the chained step is on screen and fuel was charged once.
- **Confidence:** High
- **Found by:** Logic & Correctness A+B, Error Handling A+B, Concurrency & State A, Contract & Integration A+B, Spec Compliance B (`claude-opus-5-5`)

## Suggestions

- **[S1]** `src/game/state/state-validators.js:1243-1246`: `world.narrativeEvents.pending` is a new saved field, but load never validates it; it only gets its default through the spread. With `pending: null` or a string, `announce()` throws inside `restoreState` and the load fails. With `pending: {}`, the load works but `queueNarrative` later throws on `.includes`. Reject a value that is not an array of strings in `checkSave`, or coerce it to `[]`, and add a test that loads `pending: null`. (Error Handling A, Concurrency & State A, Security A, Spec Compliance A; Medium)
- **[S2]** `.github/copilot-instructions.md:33,40,81,156,173,474` and `.kiro/steering/{tech,coding-standards-react,structure,coding-standards,ux-patterns}.md` still tell agents to write through `useGameAction`/`use*Actions`, which this branch deleted. AGENTS.md, CLAUDE.md and DEVELOPMENT.md were updated; these were missed. Replace them with "call `game.x()` on `useGame()`". (Contract & Integration B; High)
- **[S3]** `src/hooks/useGameEvent.js:15`: the `narrativeEventTriggered` payload is typed `NarrativeStep`, but `announce()` (`event-engine.js:303`) now emits `null` when the queue empties, and on new game and load. Direct subscribers in `tests/unit/dock-trigger-sequence.test.js:27`, `outcome-time-no-narrative.test.js:17` and `encounter-trigger-manager.test.js:172` read `.id` with no null check. Type the payload `NarrativeStep|null`. (Contract & Integration B; Medium)
- **[S4]** `tests/unit/narrative-queue.test.js`: the only queue test is "a pending narrative survives reload". Nothing tests dropping unknown ids in `announce` (F-10's reason old saves need no migration), `queueNarrative` refusing to queue an id twice, or `finishHead` moving on to the next queued narrative. (Spec Compliance A; Medium)

## Review Metadata

- **Agents dispatched:** 6 lenses × 2 partitions (Large diff), plus a language reviewer:
  - Logic & Correctness A: findings (2)
  - Logic & Correctness B: findings (1)
  - Error Handling & Edge Cases A: findings (3)
  - Error Handling & Edge Cases B: findings (2)
  - Contract & Integration A: findings (1)
  - Contract & Integration B: findings (3)
  - Concurrency & State A: findings (2)
  - Concurrency & State B: findings (1)
  - Security A: findings (1)
  - Security B: bailed: `security no-boundary`
  - Spec Compliance A: findings (3)
  - Spec Compliance B: findings (2)
  - Language (fr): bailed: `language-fr no-changed-text`
- **Partitioning:** A = `src/game/**` plus its tests, `tests/module-paths.js` and `tests/test-utils.js` (35 files). B = `src/App.jsx`, `src/features/**`, `src/hooks/**`, the docs, and the UI and integration tests (44 files).
- **Scope:** the 79 changed files plus these adjacent files:
  - `src/game/state/read-only-view.js` and the managers `save-load.js`, `initialization.js`, `outcome.js` and `event-system.js` (capability wrapping and the restore path)
  - `src/game/event-conditions.js`, `src/game/data/narrative-events.js` and `src/game/state/event-state-map.js` (consumers of the narrative queue)
  - `src/features/narrative/NarrativeEventPanel.jsx` and `src/persistence-lifecycle.js` (UI and save timing for the queue)
  - `.github/copilot-instructions.md` and `.kiro/steering/*.md` (traced by Contract & Integration B as references to the deleted hooks)
- **Raw findings:** 21 (before verification)
- **Verified findings:** 5 (after verification)
- **Filtered out:** 16. Eleven duplicates were merged into I1 and S1. Four were rejected: the stuck queue after a failed restore, the stale-step throw in `NarrativeEventPanel`, and the lost focus on a chained step are all unreachable by a player with current content; the `/^get/` filter in the F-16 guard tests is already documented in the F-16 status. The Spec Compliance note on the F-10 status was merged into I1. Details are in `paad/logs/agentic-review.md`.
- **Out-of-scope findings:** 0 (Critical: 0, Important: 0, Suggestion: 0)
- **Out-of-scope additions:** 0
- **Backlog:** 0 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`). Two rejected candidates overlap existing `docs/backlog.md` entries ("Narrative choices have no error handling", "A failed load re-runs the time trigger on the previous state"); no new entry was added.
- **Steering files consulted:** CLAUDE.md, AGENTS.md, DEVELOPMENT.md, .github/copilot-instructions.md, .kiro/steering/*.md
- **Intent sources consulted:** recent commit messages (main..HEAD), paad/architecture-reviews/2026-12-18-tramp-freighter-architecture-report.md (F-7, F-10, F-11, F-12, F-16 status reasons), the paad/logs/rethink.md and docs/backlog.md entries added on this branch
- **Verifier warnings:** none
