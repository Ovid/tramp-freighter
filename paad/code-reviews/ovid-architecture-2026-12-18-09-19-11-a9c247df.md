# Agentic Code Review: ovid/architecture

* **Date:** 2026-12-18 09:19:11
* **Model:** claude-opus-5-5
* **PAAD version:** 2.1.0
* **Branch:** ovid/architecture -> main
* **Commit:** a9c247df50fe9094f71c2894afe2f6bdf1b08252
* **Files changed:** 43 | **Lines changed:** +1032 / -591
* **Diff size category:** Large

## Executive Summary

The branch delivers F-1 (the Jump Warning lists the factors the pirate odds applied), F-5 (the inspection and repair previews read the game's rules) and F-2 (removal of the unreachable pirate Intel Offer). No bugs that change game behaviour were found. Old saves still load, stale `intel_offer` choices are refused by `_routePirate`, and the shared `cooperateRepChange` gives the same totals as the old inline sums. Four Suggestions remain. Two are doc comments the Intel Offer removal left stale, one is an authority line in the Jump Warning that still gives inspection risk as its reason, and one is a French term mismatch. Confidence is high: 13 reviewers ran across two partitions and all their findings were confirmed.

## Critical Issues

None found.

## Important Issues

None found.

## Suggestions

- **[S1]** `src/features/danger/DangerWarningDialog.jsx:44-55` (`FACTOR_LINES`, keys `danger.warning.authorityGoodFactor` / `authorityPoorFactor`, en/danger.js:93-96, fr/danger.js:101-104): the lines are drawn because of a pirate-odds factor (`AUTHORITY_PIRATE_REDUCTION_SCALE`, danger.js:214-218), but they say authority standing "reduces/increases inspection risk". That is true, but it isn't why the line is there, so F-1's goal of honest reasons for the odds is only half met. Fix: reword both keys in en and fr to name the pirate effect, or both effects. Spec Compliance A (`claude-opus-5-5`), Medium.
- **[S2]** `src/i18n/locales/fr/danger.js:96` (`danger.warning.illegalCargoFactor`): "Une cargaison illégale de contrat attire davantage les pirates" breaks the established term "cargaison de mission" (fr/cargo.js:50, fr/trade.js:21, fr/game-npc.js:110, fr/game-ship.js:10). Proposed: "Une cargaison de mission illégale attire davantage les pirates". Language (fr) (`claude-opus-5-5`), Medium.
- **[S3]** `src/features/danger/NegotiationPanel.jsx:35,40` and `src/game/state/managers/negotiation.js:47`: the docblocks still name the "intel offer" and claim requirements 4.8/4.9, whose traceability rows this branch deleted. Fix: drop "intel offer" and 4.8 from the panel docblock, and narrow negotiation.js to "4.1-4.7, 4.10, 4.11". Spec Compliance B (`claude-opus-5-5`), Medium.
- **[S4]** `src/game/state/managers/event-system.js:92` (`subscribe` JSDoc): still documents `intelligenceChanged`, which this branch removed from `EVENT_NAMES`. A caller that follows it gets an "Unknown event type" warning and a subscription that never fires. Fix: delete the line. Contract & Integration B (`claude-opus-5-5`), Medium.

## Review Metadata

- **Agents dispatched:** (Large diff, so each of the six lenses ran as two instances. Partition A: danger warning, inspection and repair. Partition B: Intel Offer removal.)
  - Logic & Correctness A: findings (0); B: findings (0)
  - Error Handling A: findings (0); B: findings (0)
  - Contract & Integration A: findings (0); B: findings (1)
  - Concurrency & State A: bailed: no-surface; B: findings (0)
  - Security A: bailed: no-boundary; B: bailed: no-boundary
  - Spec Compliance A: findings (1); B: findings (1)
  - Language (fr): findings (1)
- **Scope:** the 43 changed files, plus these adjacent files traced from callers and callees:
  - `src/features/navigation/SystemPanel.jsx` (previewEncounterChances)
  - `src/features/danger/InspectionPanel.jsx` (cooperateRepPreview)
  - `src/features/danger/PirateEncounterPanel.jsx` (getNegotiationOdds)
  - `src/game/state/managers/encounter-trigger.js` and `src/features/dev-admin/DevAdminPanel.jsx` (calculatePirateEncounterChance)
  - `src/hooks/useNPCActions.js` (canGetFreeRepair)
  - `src/game/state/state-validators.js` (PIRATE_PHASE_CHOICES validation of saves)
  - `tests/unit/inspection-panel-utils.test.js`, `tests/unit/encounter-panel-condition-refresh.test.jsx`, `tests/unit/danger-manager-coverage.test.js`
- **Raw findings:** 4 (before verification)
- **Verified findings:** 4 (after verification)
- **Filtered out:** 0
- **Out-of-scope findings:** 0 (Critical: 0, Important: 0, Suggestion: 0)
- **Out-of-scope additions:** 0
- **Backlog:** 0 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`)
- **Steering files consulted:** CLAUDE.md, DEVELOPMENT.md, paad/config/paad.md, paad/config/agentic-review.md
- **Intent sources consulted:** paad/architecture-reviews/2026-12-18-tramp-freighter-architecture-report.md (F-1, F-2, F-5, F-9), recent commit messages, branch name, docs/backlog.md and notes/danger-system-manual-testing-plan.md changes
- **Verifier warnings:** none
