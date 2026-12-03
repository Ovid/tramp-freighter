# Agentic Code Review: ovid/job-failures

* **Date:** 2026-12-03 13:16:38
* **Model:** claude-opus-5-5
* **PAAD version:** 2.1.0
* **Branch:** ovid/job-failures -> main
* **Commit:** bac5406d3104c2f31d2dba1f3a8f0f0c5582a208
* **Files changed:** 29 | **Lines changed:** +1857 / -89
* **Diff size category:** Large (~640 of those lines are code and tests; the rest are plan, design, ADR and log docs)

## Executive Summary

The branch is solid. Rounding is the same everywhere: the pirate tribute check, the Dump Cargo warning and the cargo actually lost all use `percentLossUnits`. Every caller passes the new arguments to `hasTradeCargo` and `hasMissionCargo`. No path can leave a job short without failing it in the same synchronous call. The only verified finding is Important: one line of player dialogue was not reworded. It still says "I don't have cargo" in the new cases where the hold has job cargo, or too little trade cargo for the pirates to take.

## Critical Issues

None found.

## Important Issues

### [I1] Accept Demand dialogue still claims "I don't have cargo" for job-cargo and small holds
- **File:** `src/features/danger/NegotiationPanel.jsx:350`
- **Bug:** The Accept Demand line shows `"I don't have cargo, but I can pay in credits..."` whenever `hasTradeCargo` is false. On main, that meant an empty hold. On this branch, `hasTradeCargoFor(cargo, demandPercent)` (line 68) is also false for a hold carrying only job cargo, and for a hold whose trade stacks are too small to lose one unit. The line itself is untouched, but the branch changed the condition that decides when it shows. The panel's description at line 95 was reworded to "too little trade cargo", so the panel now contradicts itself.
- **Impact:** A player with a full hold of job cargo hears their character say they have no cargo. Design Change 1 explicitly asks for this "no cargo" text in the panels to be reworded. Plan Task 5's grep (`no trade cargo\|No cargo to plunder`) could not match this string, which is why it was missed. PirateEncounterPanel has no equivalent stale string: both of its strings were reworded.
- **Suggested fix:** Reword it so it doesn't claim an empty hold, e.g. `'"Nothing aboard worth your while, but I can pay in credits..."'`. Add a NegotiationPanel case for a job-only hold to `tests/unit/negotiation-job-cargo-text.test.jsx`, which today covers that hold only on PirateEncounterPanel.
- **Confidence:** High
- **Found by:** Spec Compliance (`claude-opus-5-5`)

## Suggestions

None found.

## Review Metadata

- **Agents dispatched:** Logic & Correctness: findings (0) ×2; Error Handling & Edge Cases: findings (0) ×2; Contract & Integration: findings (0) ×2; Concurrency & State: A bailed: no-surface, B findings (0); Security: A bailed: no-boundary, B findings (0); Spec Compliance: A findings (1), B findings (0). Large-diff partitioning: 12 dispatches. Partition A = danger UI + negotiation/combat managers + constants and their tests. Partition B = outcome, mission, state-validators, cargo-space, game-state.d.ts, docs/backlog.md and their tests. Both Spec Compliance instances read the full design, plan and ADR.
- **Scope:** the 29 changed files, plus adjacent files traced from callers and callees (Phase 1 step 6): `src/features/danger/transformOutcome.js` (consumes `cargoPercent`); `src/game/state/managers/debt.js`, `src/game/mission-generator.js`, `src/game/data/cole-missions.js`, `src/features/hud/ActiveMissions.jsx`, `src/features/missions/MissionBoardPanel.jsx` (produce or read `missionCargo`)
- **Raw findings:** 1 (before verification)
- **Verified findings:** 1 (after verification)
- **Filtered out:** 0
- **Out-of-scope findings:** 0 (Critical: 0, Important: 0, Suggestion: 0)
- **Out-of-scope additions:** 0
- **Backlog:** 0 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`)
- **Steering files consulted:** CLAUDE.md, DEVELOPMENT.md, paad/config/paad.md
- **Intent sources consulted:** docs/plans/2026-12-03-job-cargo-pirate-loss-design.md, docs/plans/2026-12-03-job-cargo-pirate-loss-plan.md, paad/adrs/0010-pirates-spare-job-cargo-player-choices-do-not.md, recent commit messages, branch name
- **Verifier warnings:** none
