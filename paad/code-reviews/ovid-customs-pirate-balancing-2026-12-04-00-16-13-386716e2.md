# Agentic Code Review: ovid/customs-pirate-balancing

* **Date:** 2026-12-04 00:16:13
* **Model:** claude-opus-5-5
* **PAAD version:** 2.1.0
* **Branch:** ovid/customs-pirate-balancing -> main
* **Commit:** 386716e2b2bb97d1db14f770ff93c25c1e1b4a79
* **Files changed:** 26 | **Lines changed:** +1752 / -590
* **Diff size category:** Large

## Executive Summary

The black-market fence feature is solid. It follows the design and plan closely, prices are recomputed server-side at click time, mission and locally-bought cargo are excluded, deleted helpers have no remaining callers, and typecheck plus the fence/inspection tests pass. No Critical or Important issues were found. The five Suggestions are small: a display mismatch on authority cost near the −100 floor, a missing debt clause in the fence receipt, a float rounding shortfall of up to 1 credit per unit in the fence price, and two spec/test-plan documents left inconsistent with the new behaviour. Three out-of-scope additions need a keep/split/revert decision, chiefly the hidden-cargo inspection rebalance (commit 5cdb4173).

## Critical Issues

None found.

## Important Issues

None found.

## Suggestions

- **[S1]** `src/game/state/managers/trading.js:279-296` (`fenceGood`): near authority −100, `modifyFactionRep` clamps, but `fenceGood` returns and the UI shows the full quoted `authorityCost` (e.g. at −99, fencing 50 shows "−10 Authorities" but standing drops 1). Return the before/after delta or cap the quote at `current - FACTION_CONFIG.MIN`. Found by Logic (B), Error Handling (A, B), Spec Compliance (A) (`claude-opus-5-5`). Confidence: Medium.
- **[S2]** `src/features/trade/TradePanel.jsx:190-201` (`handleFenceStack`): the fence receipt copies the sell receipt's withholding text but drops " (does not reduce your debt)". Add the suffix, or share one formatter with `handleSellStack` (:175-184). Found by Logic (B), Contract (B), Spec Compliance (B) (`claude-opus-5-5`). Confidence: Medium.
- **[S3]** `src/game/utils/black-market.js:10-15` / `trading.js:266`: `Math.floor(price * multiplier)` with a float multiplier sometimes lands 1 credit below the design formula. 752 of 300,000 (standing, price) pairs are affected, e.g. standing 15 at price 25 gives 32 instead of 33. Tests use the same float expression, so they miss it. Use integer hundredths or an epsilon. Found by Logic (A) (`claude-opus-5-5`). Confidence: Medium.
- **[S4]** `.kiro/specs/danger-system/requirements.md:223`: Requirement 11.11 still says normal sale of restricted goods is prevented where illegal. That contradicts the code (`validateSell` has no restriction check), the new design.md:490 text, and the edited Property 16. Rewrite 11.11 or mark it superseded. Found by Contract (B), Spec Compliance (B) (`claude-opus-5-5`). Confidence: High.
- **[S5]** `notes/danger-system-manual-testing-plan.md:253-269, 591-593`: section 12 and the traceability rows still describe the deleted 1.5x premium and the black-market contact pricing. They also map 11.10/11.12 to their old meanings. Rewrite them for fence sales. Found by Contract (B) (`claude-opus-5-5`). Confidence: Medium.

## Out-of-Scope Additions

> **Handoff instructions for any agent processing this report:** The entries below are code this branch added that the spec did not promise. They may be legitimate "while I'm here" fixes for issues exposed by this work, or scope creep that should live in a separate PR. Do **not** assume they should stay on this branch, and do **not** assume they should be reverted. Present them to the user **as a single batched ask**: "These M additions weren't promised by the spec — keep, split into a separate PR, or revert?" The user decides per item.
>
> Out-of-scope additions are flagged for this PR only — they do not persist to either backlog.

### [OOSA1] Found hidden cargo now adds its authority penalty instead of replacing other changes
- **File:** `src/game/state/managers/inspection.js:152-153`
- **Addition:** Commit 5cdb4173 changes `authorityRepChange =` to `+=` for `HIDDEN_CARGO`. A Cooperate inspection that finds hidden cargo now applies the cooperation gain, plus any restricted-goods penalty, plus −20, instead of a flat −20. The tests in `tests/unit/inspection-manager.test.js` and `tests/property/inspection-outcomes.property.test.js` were updated to match, and the matching `docs/backlog.md` entry was removed. The fix matches what the Cooperate preview in `InspectionPanel.jsx` already showed, but `requirements.md:221` (11.9) and the fence design's "−20 authorities" premise still read as a fixed −20.
- **Suggested intent source:** docs/plans/2026-12-03-black-market-fence-design.md, -plan.md, and the branch's commit messages
- **Confidence:** High
- **Found by:** Spec Compliance (A, B) (`claude-opus-5-5`)

### [OOSA2] Two new docs/backlog.md entries not called for by the fence design
- **File:** `docs/backlog.md:1081-1106`
- **Addition:** "Intel Offer copy promises effects the resolver never applies" and "Inspection severity treats any cargo as restricted", both rethink findings disclosed in commit f46c3a36.
- **Suggested intent source:** fence design's "Docs to update" list (removals only)
- **Confidence:** Medium
- **Found by:** Spec Compliance (B) (`claude-opus-5-5`)

### [OOSA3] New rethink-log entries
- **File:** `paad/logs/rethink.md:840-884`
- **Addition:** Three process-log entries; not code.
- **Suggested intent source:** fence design and plan
- **Confidence:** Medium
- **Found by:** Spec Compliance (B) (`claude-opus-5-5`)

## Review Metadata

- **Agents dispatched:** Logic & Correctness: findings (3, partitions A+B); Error Handling & Edge Cases: findings (2, A+B); Contract & Integration: findings (4, B; A clean); Concurrency & State: bailed: concurrency-state no-surface (A), clean (B); Security: bailed: security no-boundary (A and B); Spec Compliance: findings (7, A+B). Large diff, so each lens ran as 2 instances: A = game logic (trading.js, black-market.js, constants.js, capabilities.js, game-coordinator.js, inspection.js and their tests, including the deleted test files); B = UI/hooks/CSS/docs (TradePanel.jsx, trade.css, useTradeActions.js, UI tests, .kiro specs, docs/backlog.md, plan/design docs, paad/logs/rethink.md). 12 dispatches total.
- **Scope:** 26 changed files, plus adjacent files traced one level: `src/game/state/managers/danger.js` (`modifyFactionRep`/`getFactionRep` implementation, `RESTRICTED_GOODS_CONFIG` user); `src/features/danger/inspectionUtils.js` (restricted-good badge predicate used by TradePanel); `src/game/game-trading.js` (`TradingSystem` callee); `src/game/state/managers/base-manager.js`; `src/game/state/game-state.d.ts` (`CargoStack` shape); `src/features/danger/InspectionPanel.jsx` (Cooperate preview, for the inspection change); `notes/danger-system-manual-testing-plan.md` (found by a specialist as a consumer of the redefined requirements).
- **Raw findings:** 16 (before verification)
- **Verified findings:** 8 (after verification)
- **Filtered out:** 8. Seven were duplicates merged into S1, S2, S4 and OOSA1. One was rejected: the restriction rule is kept in three copies (`TradingManager.isGoodRestricted`, `isGoodRestrictedInZone`, `DangerManager._buildRestrictedList`), but this is pre-existing duplication and causes no current divergence on the fence path.
- **Out-of-scope findings:** 0 (Critical: 0, Important: 0, Suggestion: 0)
- **Out-of-scope additions:** 3
- **Backlog:** 0 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`)
- **Steering files consulted:** CLAUDE.md, DEVELOPMENT.md, paad/config/paad.md
- **Intent sources consulted:** docs/plans/2026-12-03-black-market-fence-design.md, docs/plans/2026-12-03-black-market-fence-plan.md, recent commit messages, branch name, .kiro/specs/danger-system/*
- **Verifier warnings:** none
