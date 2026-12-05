# Agentic Code Review: ovid/abandon-penalty

* **Date:** 2026-12-05 23:28:40
* **Model:** claude-opus-5-5
* **PAAD version:** 2.1.0
* **Branch:** ovid/abandon-penalty -> main
* **Commit:** 82c01bc0d80487fc04090b6da344370ae5094900
* **Files changed:** 24 | **Lines changed:** +1498 / -25 (code and tests: +386 / -25 in 19 files; the rest is plan, design and ADR docs)
* **Diff size category:** Large (partitioned: 2 instances per lens)

## Executive Summary

The game-layer work is solid. Every specialist on that partition came back clean: the fee cap, the board ban in `failMission`, the ban check before the same-day early return, pruning, save migration and validation all hold up. The full suite passes (658 files, 6136 tests). Both findings are in the abandon dialog's text. The more important one: the dialog quotes the full 10% fee, but the game charges no more than the player's credits. So a cash-strapped player is told a cost they won't pay, which contradicts the design doc. Confidence is high that this is real. Five specialists found it independently.

## Critical Issues

None found.

## Important Issues

### [I1] Abandon dialog quotes the uncapped fee; the game charges at most the player's credits
- **File:** `src/features/hud/ActiveMissions.jsx:67`
- **Bug:** `abandonMessage` computes `calculateAbandonFee(missionToAbandon.rewards?.credits ?? 0)` with no cap. `MissionManager.abandonMission` (`src/game/state/managers/mission.js:378-385`) charges `Math.min(calculateAbandonFee(...), credits)`. Example: a ₡3,200 job with ₡100 in the bank. The dialog says "You'll pay a ₡320 contract-breaking fee", and the game takes ₡100. With ₡0 it still promises ₡320 and charges nothing.
- **Impact:** The confirmation shows a cost the player won't actually pay, and it is wrong in exactly the case where the player is short of money and most likely to be weighing the abandon. The design doc (`docs/plans/2026-12-05-job-abandon-penalty-design.md:54-58`) says the shared call exists "so the dialog shows the fee the player is charged". Lines 38-41 say the fee "takes what the player has and waives the rest". The plan (`docs/plans/2026-12-05-job-abandon-penalty.md:790`, Task 8) has the same uncapped expression, so the plan and the design disagree and the code follows the plan. The fee rule now exists in two copies, one with the cap and one without.
- **Suggested fix:** Add a game-layer getter, such as `game.getAbandonFee(missionId)`, that returns the capped fee, and use it in both `abandonMission` and the dialog. The other option is to apply `Math.min(fee, credits)` in the dialog, since the component already subscribes to `CREDITS_CHANGED`. Either way, drop the fee clause when the capped fee is 0, and add a test with credits below the fee.
- **Confidence:** Medium (merged max 70; independently found by 5 specialists)
- **Found by:** Logic & Correctness, Error Handling, Contract & Integration (both partitions), Spec Compliance (`claude-opus-5-5`)

## Suggestions

- **[S1]** `src/features/hud/ActiveMissions.jsx:68-71`: the ban sentence is unconditional, but `failMission` (`mission.js:421`) bans only when `giverSystem !== undefined`. An active job without `giverSystem` (only possible from malformed or very old saves today) would read "undefined won't offer you work for 30 days." and get no ban. Have the game layer supply the ban condition, for example by having the I1 getter return the fee together with the banned system's name. Leave the sentence out when no ban applies. (Contract & Integration, Error Handling, `claude-opus-5-5`)

## Review Metadata

- **Agents dispatched:** Logic & Correctness — A: findings (0), B: findings (1); Error Handling & Edge Cases — A: findings (0), B: findings (2); Contract & Integration — A: findings (1), B: findings (2); Concurrency & State — A: findings (0), B: findings (0); Security — A: findings (0), B: bailed: no-boundary; Spec Compliance — A: findings (0), B: findings (1). Partition A = `src/game/**` plus its unit tests; partition B = `src/features/**` plus UI and integration tests.
- **Scope:** Changed: `src/features/hud/ActiveMissions.jsx`, `src/features/missions/MissionBoardPanel.jsx`, `src/features/missions/MissionCompleteNotifier.jsx`, `src/game/constants.js`, `src/game/state/game-coordinator.js`, `src/game/state/game-state.d.ts`, `src/game/state/managers/mission.js`, `src/game/state/state-validators.js`, `src/game/utils/credits.js`, plus the changed tests and docs. Adjacent (traced from changed symbols): `src/game/state/managers/outcome.js` (calls `failMissionsDueToCargoLoss`/`failMissionById` → `failMission`), `src/game/state/capabilities.js` (capabilities used by `MissionManager`), `src/game/mission-generator.js` and `src/game/state/managers/debt.js` (set `giverSystem`), `src/hooks/useStarData.js` (new use in `ActiveMissions`), `src/game/utils/string-utils.js` (`formatCredits`).
- **Raw findings:** 7 (before verification)
- **Verified findings:** 2 (after verification)
- **Filtered out:** 5. None rejected as false positives; all 5 were duplicates merged into I1 and S1.
- **Out-of-scope findings:** 0 (Critical: 0, Important: 0, Suggestion: 0)
- **Out-of-scope additions:** 0
- **Backlog:** 0 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`)
- **Steering files consulted:** CLAUDE.md, DEVELOPMENT.md, paad/config/paad.md
- **Intent sources consulted:** `docs/plans/2026-12-05-job-abandon-penalty-design.md`, `docs/plans/2026-12-05-job-abandon-penalty.md`, `paad/adrs/0013-failed-job-bans-the-giving-board.md`, recent commit messages
- **Verifier warnings:** none
