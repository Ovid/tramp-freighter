# Agentic Code Review: ovid/architecture

* **Date:** 2026-12-18 22:51:11
* **Model:** claude-opus-5-5
* **PAAD version:** 2.1.0
* **Branch:** ovid/architecture -> main
* **Commit:** 3eeeabb06ded311d8fe51d6e85dbc1008ca55d09
* **Files changed:** 16 | **Lines changed:** +315 / -112
* **Diff size category:** Medium

## Executive Summary

The F-9, F-17 and F-19 fixes are sound. The resync emits the same 25 events as before, the payload types match every emitter (tsc passes), no subscriber writes to a payload that is now read-only, and the full suite passes (7930 tests). No Critical or Important issues. The three Suggestions are all about prose that this branch made stale: DEVELOPMENT.md, a `useGameEvent` comment, and the architecture report's own status text. Confidence: Medium-High.

## Critical Issues

None found.

## Important Issues

None found.

## Suggestions

- **[S1]** `DEVELOPMENT.md:120` (also :124, :255, :433): the doc still says direct-data events hand over "the raw payload the manager emitted". Since 68922a08, every subscriber gets `readOnlyView(data)` (`event-system.js:145`). The read-only list at :124 and the copy-before-storing rule at :255 don't mention event payloads, and :433 says `event-state-map.js` is "for useGameEvent" only, although the resync now loops over it too. Fix: reword the four lines. Found by Logic & Correctness, Error Handling, Contract & Integration, Spec Compliance (`claude-opus-5-5`). Confidence: Medium.
- **[S2]** `src/hooks/useGameEvent.js:172-185` (`readCurrent`), plus the F-17 status at `paad/architecture-reviews/2026-12-18-tramp-freighter-architecture-report.md:365-368`: the first value is a plain spread copy, so it is writable at the top level, but every emitted payload is now read-only at every depth. A top-level write in a component works until the first event, then throws. No current component does this. Both the comment ("behaves like every emitted payload") and the F-17 status sentence say the two match. Fix: have `readCurrent` return `readOnlyView` of the copy, or correct both texts. Found by Contract & Integration, Spec Compliance (`claude-opus-5-5`). Confidence: Medium.
- **[S3]** `paad/architecture-reviews/2026-12-18-tramp-freighter-architecture-report.md:525` and `:417`: line 525 still lists "the hand-kept resync list (F-9)" among the hotspots, and the F-22 status at 417 still mentions the `if (player.finance)` resync guard. f1b72f36 removed both. Fix: drop the F-9 clause from 525, and limit 417 to the `|| null` map guard. Found by Spec Compliance (`claude-opus-5-5`). Confidence: Medium.

## Review Metadata

- **Agents dispatched:** Logic & Correctness: findings (1); Error Handling & Edge Cases: findings (1); Contract & Integration: findings (3); Concurrency & State: findings (0); Security: bailed: no-boundary; Spec Compliance: findings (3); Language (fr): bailed: no-changed-text
- **Scope:** changed files (16), plus adjacent files traced from the diff: `src/game/state/read-only-view.js` (now wraps every payload); `src/game/state/capabilities.js` (EmitFn); `src/game/state/managers/{mission,ship,danger,events,npc,quest-manager,achievements,trading}.js` (emit sites checked against `EventPayloads`); `src/App.jsx`, `AchievementToast`, `useEncounterOrchestration`, `encounter-trigger` (subscribers checked for payload writes); `src/game/state/state-validators.js` (where fuelCapacity is recomputed); `DEVELOPMENT.md`
- **Raw findings:** 9 (before verification)
- **Verified findings:** 3 (after verification)
- **Filtered out:** 6. Five were merged as duplicates (L1, E1, C1, S2 → S1; C2, S3 → S2). One was rejected: C3, mutable subscriber types over a read-only runtime payload. That is the codebase-wide convention (`readOnlyView` returns `T`), not something this branch introduced. See `paad/logs/agentic-review.md`.
- **Out-of-scope findings:** 0 (Critical: 0, Important: 0, Suggestion: 0)
- **Out-of-scope additions:** 0
- **Backlog:** 0 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`)
- **Steering files consulted:** CLAUDE.md, DEVELOPMENT.md, paad/config/paad.md, paad/config/agentic-review.md
- **Intent sources consulted:** recent commit messages (edd919d8, f1b72f36, c11f5ec2, 68922a08, plus the docs marks), branch name, `paad/architecture-reviews/2026-12-18-tramp-freighter-architecture-report.md` (F-9, F-17, F-19)
- **Verifier warnings:** none
