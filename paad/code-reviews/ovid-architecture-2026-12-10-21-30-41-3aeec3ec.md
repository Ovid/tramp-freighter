# Agentic Code Review: ovid/architecture

* **Date:** 2026-12-10 21:30:41
* **Model:** claude-opus-5-5
* **PAAD version:** 2.1.0
* **Branch:** ovid/architecture -> main
* **Commit:** 3aeec3ec7c5d96357a44a3abdfa0c0fb4dead63d
* **Files changed:** 31 | **Lines changed:** +789 / -337
* **Diff size category:** Large

## Executive Summary

The architecture fixes (F-25, F-8, F-7, F-16/F-24, F-12, F-13) are behaviour-preserving. No specialist found a runtime bug: the dock check runs in the same order as before, the post-credits flag is read live with no staleness, and the Tanaka HUD move is line for line. The whole suite passes under coverage above every floor. The three in-scope findings are all documentation drift: a misplaced JSDoc line, a wrong "or dock" claim, and an incomplete steering-file line. We have high confidence in the clean result.

## Critical Issues

None found.

## Important Issues

None found.

## Suggestions

- **[S1]** `src/game/state/capabilities.js:189-192`: the new `isVictory` `@property` was inserted between `getNarrativeFlags` and that property's `Returns: state.world.narrativeEvents.flags` line. As a result, `isVictory` documents two Returns (one wrong) and `getNarrativeFlags` has none. Fix: move that Returns line up under `getNarrativeFlags`. Confidence: High. Found by Logic A, Contract A, Contract B and Spec Compliance A (`claude-opus-5-5`).
- **[S2]** `src/game/state/game-coordinator.js:2139-2143`: the `updateTimeWithChecksHeld` JSDoc says "the next tick or dock runs it". But `completeDock` runs only `'dock'`/`'condition'` checks, and `checkEvents` filters strictly by type. A held time check therefore runs at the next time change or `completeJump`, not at a dock. The emergency patch now goes through this path too. Fix: say "the next passage of time or jump runs it", or have the dock also run `'time'` if that was intended. Confidence: Medium. Found by Concurrency B and Spec Compliance B (`claude-opus-5-5`).
- **[S3]** `CLAUDE.md:27`: the line says "`npm run all` skips the CSS lints and the build". Since `make all` now runs `cover`, `npm run all` also skips the coverage floors, so passing it no longer predicts passing `make all`. Fix: add "and the coverage floors". DEVELOPMENT.md:48 already says this. Confidence: Medium. Found by Contract B (`claude-opus-5-5`).

## Out of Scope

> **Handoff instructions for any agent processing this report:** The findings below are
> pre-existing bugs that this branch did not cause or worsen. Do **not** assume they
> should be fixed on this branch, and do **not** assume they should be skipped.
> Instead, present them to the user **batched by tier**: one ask for all out-of-scope
> Critical findings, one ask for all Important, one for Suggestions. For each tier, the
> user decides which (if any) to address. When you fix an out-of-scope finding, remove
> its entry from the backlog that holds it by ID — `paad/code-reviews/backlog.md`, or
> `paad/security/backlog.md` when this is the security report.

### Out-of-Scope Critical
None found.

### Out-of-Scope Important
None found.

### Out-of-Scope Suggestions
- **[OOSS1]** `tests/property/tip-pool-membership.property.test.js:47-49` (also 94-96, 141-143 and 200-202): four `Math.random` mocks remain, and they do nothing because `NPCManager.getTip` uses `SeededRandom`. This is the same pattern F-25 removed from `tip-availability-rules`. Fix: delete the mock/restore blocks and the unused `randomValue` generator. Confidence: Medium. Found by Spec Compliance B (`claude-opus-5-5`). Backlog id: `5e5bb5db` (new). Also recorded in `docs/backlog.md`.

## Review Metadata

- **Agents dispatched:** Large diff, partitioned into A (App, coordinator facade, quest-manager, capabilities, docs) and B (encounter-trigger, event-engine, navigation, Makefile, vitest config, coordinator wiring hunks), so 12 dispatches. Logic & Correctness: findings (1). Error Handling & Edge Cases: findings (0). Contract & Integration: findings (3). Concurrency & State: findings (1). Security: bailed: no-boundary (both partitions). Spec Compliance: findings (4).
- **Scope:** the 31 changed files, plus adjacent files traced from changed symbols: `src/features/hud/ActiveMissions.jsx` (caller of getTanakaMissionDisplay), `src/game/state/managers/repair.js` (caller of advanceTime), `src/features/endgame/PostCreditsStation.jsx`, `src/features/title-screen/TitleScreen.jsx` (Continue reload before resumeGame), `src/game/state/managers/event-system.js` (DOCKED emit/subscription), `src/game/state/managers/base-manager.js` (`guarded`), `src/game/state/managers/save-load.js` (markDirty debounce), and `package.json` (test:coverage script used by `make cover`).
- **Raw findings:** 9 (before verification)
- **Verified findings:** 4 (after verification)
- **Filtered out:** 5. Four were merged duplicates (the isVictory JSDoc reported four times, and the "or dock" comment twice). One was rejected: coverage-run timeouts in `app-endgame-flow` were not reproducible. They came from a loaded machine; an independent coverage run passed 6377/6377, and the two tests take under 1s alone. The DEVELOPMENT.md half of S3 was also rejected because line 48 is already accurate.
- **Out-of-scope findings:** 1 (Critical: 0, Important: 0, Suggestion: 1)
- **Out-of-scope additions:** 0
- **Backlog:** 1 new entry added, 0 re-confirmed (see `paad/code-reviews/backlog.md`). Also added to `docs/backlog.md` per `paad/config/paad.md`.
- **Steering files consulted:** CLAUDE.md, DEVELOPMENT.md, paad/config/paad.md
- **Intent sources consulted:** recent commit messages (`git log main..HEAD`), paad/architecture-reviews/2026-12-06-tramp-freighter-architecture-report.md (F-7, F-8, F-12, F-13, F-16, F-24, F-25), paad/logs/rethink.md
- **Verifier warnings:** none
