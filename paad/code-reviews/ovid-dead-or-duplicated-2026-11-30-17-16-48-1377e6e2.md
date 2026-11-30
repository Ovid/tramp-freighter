# Agentic Code Review: ovid/dead-or-duplicated

* **Date:** 2026-11-30 17:16:48
* **Model:** claude-opus-5-5
* **PAAD version:** 2.1.0
* **Branch:** ovid/dead-or-duplicated -> main
* **Commit:** 1377e6e2cfc641b85fcfa0243a7daf8bdb0c12cc
* **Files changed:** 91 | **Lines changed:** +1669 / -1922
* **Diff size category:** Large

## Executive Summary

The branch is clean at the correctness level: four lenses (Logic, Error Handling, Concurrency, Security) traced every consolidation against the code it replaced and found no behaviour regressions, and the full test suite passes (587 files / 5187 tests). Every surviving finding is a Suggestion: places where the dedup report (I3, I10, S1, S5) was implemented only partly, one leftover dead capability, and two `docs/backlog.md` entries the branch made stale. Confidence is high that nothing here breaks play.

## Critical Issues

None found.

## Important Issues

None found.

## Suggestions

- **[S1]** `src/game/state/state-validators.js:1026` — dialogue subtree is still filled only when missing (`if (!state.dialogue)`), not merged per key like factions/dangerFlags/stats/narrativeEvents; I10 and commit 4a7b0f05 claim all five. Same pattern in migrations at :744, :781, :812. Fix: `state.dialogue = { ...createDefaultDialogueState(), ...state.dialogue }`, or reword the commit/report. (Spec Compliance, `claude-opus-5-5`, Medium) **Decision (pushback):** fix `:1026` with the per-key merge plus a test. The migration copies need no change: `addStateDefaults` runs after the migration chain (`game-coordinator.js:687`).
- **[S2]** `src/game/utils/npc-loans.js:13` — `getLoanStatus` shipped as a free util returning `{amount, daysRemaining, dueSoon, defaulted}`, imported directly by seven dialogue files, with no `dueToday`; each file re-derives "due today" as `daysRemaining <= 0`, the duplication I3 aimed to remove. Correct today (loans clear on day 31). Fix: add `dueToday: daysRemaining === 0` and branch on it, or record as an intended deviation. (Spec Compliance ×2, `claude-opus-5-5`, Medium) **Decision (pushback):** add `dueToday: daysRemaining <= 0` (not `=== 0`, which would print "-N days left" for a negative value) and have the seven files branch on `loan.dueToday`. Same dialogue, one rule. Test first: day 30 says "due today", and a day inside the reminder window says "due in N days".
- **[S3]** `src/game/game-trading.js:344-391` — `TradingSystem.calculateCargoValue`/`calculateCargoTotals`, a copy S1 names, was not moved to `cargoValue`/`tradeCargoUsed`; it still throws on a missing `buyPrice` and the cargo manifest's total goes through it. Latent (validator repairs `buyPrice`). Fix: use the shared helpers, or document the keep. (Spec Compliance, `claude-opus-5-5`, Medium) **Decision (pushback):** the manifest uses `cargoValue` for the total and a missing-price-as-0 row value; delete `calculateCargoValue`/`calculateCargoTotals` and their tests. Their `totalCapacityUsed` is read nowhere in `src`. Tests to remove: the `TradingSystem` cases in `tests/unit/game-trading.test.js` and `tests/unit/trading-system-validators.test.js`. Keep `tests/unit/danger-manager-coverage.test.js`: it tests DangerManager's own `calculateCargoValue` wrapper, which stays.
- **[S4]** `docs/backlog.md:400-411` — "The game trusts the discount the panel passes in" describes panel code commit 7c0d654e deleted, and its open remainder is the new entry at :634. Fix: delete it or merge into :634. (Spec Compliance ×2, `claude-opus-5-5`, Medium) **Decision (pushback):** entry deleted; :634 covers the remainder. Done.
- **[S5]** `docs/backlog.md:606-608` — entry still cites `refuelUtils.calculateRefuelCost`, deleted in 7c0d654e; the refuel half is resolved by `validateRefuel().cost`. Fix: drop that sentence, keep the jump-fuel part. (Contract & Integration, `claude-opus-5-5`, Medium) **Decision (pushback):** `refuelUtils` sentence dropped, jump-fuel part kept. Done.
- **[S6]** `src/game/state/game-coordinator.js:410` (+ `src/game/state/capabilities.js:394`) — MissionManager is still injected `getVisitedSystems` and the typedef lists it, but 81c51d29 removed its only reads. Fix: remove from both. (Contract & Integration, `claude-opus-5-5`, Medium) **Decision (pushback):** remove both lines.
- **[S7]** `src/features/hud/ShipStatus.jsx:32-34` (also DistressCallPanel, MechanicalFailurePanel, DangerWarningDialog, CombatPanel, PirateEncounterPanel) — bdd38fc3 deleted `UI_CONFIG.DEFAULT_VALUES.SHIP_CONDITION`/`FUEL` but the `?? 100` literals S5 complained about remain. Fix: point them at one constant, or record S5 as limited to cargo capacity. (Spec Compliance, `claude-opus-5-5`, Medium) **Decision (pushback):** no code change; the dedup S5 fix was limited to cargo capacity. `MobileHUD.jsx:19-21` also has the literals. Verified that the fallbacks never fire in play (all read `state.ship.*` via `useGameEvent`; load rejects non-numbers and fills missing condition with `CONDITION_BOUNDS.MAX`), and 100 matches the game's own load repair.

## Out-of-Scope Additions

> **Handoff instructions for any agent processing this report:** The entries below are code this branch added that the spec did not promise. They may be legitimate "while I'm here" fixes for issues exposed by this work, or scope creep that should live in a separate PR. Do **not** assume they should stay on this branch, and do **not** assume they should be reverted. Present them to the user **as a single batched ask**: "These M additions weren't promised by the spec — keep, split into a separate PR, or revert?" The user decides per item.
>
> Out-of-scope additions are flagged for this PR only — they do not persist to either backlog.

### [OOSA1] checkLoanDefaults skips loans held by NPC ids no longer in ALL_NPCS
- **File:** `src/game/state/managers/npc.js:650-652`
- **Addition:** `if (!ALL_NPCS.some(...)) continue;` before the default path. Needed because `modifyRepRaw` throws for unknown ids, but S7 said "keep the default rules exactly": on main such a loan was defaulted and cleared; now the `loanAmount`/`loanDay` record stays in the save forever. Disclosed in dbfa1c57. Option: keep the skip but still clear the loan fields.
- **Suggested intent source:** dedup report (S7) and commit messages
- **Confidence:** Medium
- **Found by:** Spec Compliance (`claude-opus-5-5`)
- **Decision (pushback):** keep the skip, and clear `loanAmount`/`loanDay` before `continue`, with a test.

### [OOSA2] Negotiation requirement notes renamed `.condition-text` → `.requirement-text`
- **File:** `css/panel/negotiation.css:368`; `src/features/danger/NegotiationPanel.jsx:247,293`
- **Addition:** UAT visual fix (commit ceaea2a0) with a test; not in the dedup report. Side effect: the HUD's `.condition-text` no longer picks up the negotiation rule's colour.
- **Suggested intent source:** dedup report and commit messages
- **Confidence:** High
- **Found by:** Spec Compliance (`claude-opus-5-5`)
- **Decision (pushback):** keep. The old global rule leaked onto the HUD (`negotiation.css` loads after `hud.css`); the HUD now gets its own `#ffffff` back.

### [OOSA3] Starmap colours wormhole lines once the scene is built
- **File:** `src/features/navigation/StarMapCanvas.jsx:306-307`
- **Addition:** extra `updateConnectionColors(game)` after scene construction to fix mount-order colouring on a loaded game (commit 4bacab83). I1 asked only for `previewJump` colours and extra deps. (The same commit's `getCurrentSystem().id` fix corrects a bug this branch introduced in 9748a1cf and is in scope.)
- **Suggested intent source:** dedup report (I1) and commit messages
- **Confidence:** Medium
- **Found by:** Spec Compliance (`claude-opus-5-5`)
- **Decision (pushback):** keep. Main had the same mount-order gap, so this fixes an existing bug.

## Review Metadata

- **Agents dispatched:** Logic & Correctness — clean (0) ×2; Error Handling & Edge Cases — clean (0) ×2; Contract & Integration — findings (3); Concurrency & State — clean (0) ×2; Security — clean (0) (A), bailed: no-boundary (B); Spec Compliance — findings (11). Large diff: each lens partitioned into 2 instances (A = `src/game/state/`, B = rest of `src/game`, `src/features`, `src/hooks`, `css`) — 12 dispatches.
- **Scope:** 91 changed files, plus adjacent files traced one level from changed exports: `src/features/ship-status/ShipStatusPanel.jsx`, `src/features/navigation/SystemPanel.jsx`, `src/game/state/managers/navigation.js`, `src/hooks/useJumpValidation.js` (previewJump / getUpgradeDefinition callers); `src/game/state/capabilities.js`, `src/game/state/managers/quest-manager.js`, `src/game/state/managers/dialogue.js` (modifyRepRaw callers); `src/game/state/managers/outcome.js`, `src/game/state/managers/trading.js`, `src/features/cargo-storage/CargoStoragePicker.jsx`, `src/hooks/useTradeActions.js` (getCargoRemaining callers).
- **Raw findings:** 14 (before verification)
- **Verified findings:** 10 (after verification: 7 in-scope, 3 out-of-scope additions)
- **Filtered out:** 4 — 2 merged duplicates (loan-status shape, stale backlog :400, each reported by both Spec Compliance partitions); 2 rejected: core-system check copies (S9 explicitly deferred a shared module), validator's ALL_UPGRADES table (I6's defect is fixed; drift speculative).
- **Out-of-scope findings:** 0 (Critical: 0, Important: 0, Suggestion: 0)
- **Out-of-scope additions:** 3
- **Backlog:** 0 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`)
- **Steering files consulted:** CLAUDE.md, DEVELOPMENT.md, paad/config/paad.md
- **Intent sources consulted:** `paad/dedup-reviews/ovid-dead-or-duplicated-2026-11-30-14-49-06-ba89fbc.md`, recent commit messages, branch name, `docs/backlog.md` and `notes/uat.md` diffs
- **Verifier warnings:** none

## Pushback Notes (2026-11-30)

Every finding was checked against the code at 1377e6e2; none was dropped. `npm test` re-run: 587 files / 5187 tests pass.

- **Corrections:** S1 needs only `:1026`. S2's suggested `=== 0` would regress a negative-days edge case, so use `<= 0`. S3 also leaves a dead `totalCapacityUsed`. S7 missed `MobileHUD.jsx`, and its "one constant" fix would name dead code. OOSA2's "side effect" removes a style leak.
- **Still to implement on this branch:** S1, S2, S3, S6, OOSA1 (clear loan fields).
- **Done in docs:** S4, S5 (`docs/backlog.md`).
- **No change:** S7, OOSA2, OOSA3.


## Implementation (2026-11-30)

- S1: 04b9dd3d. S2: 195540ef. S3: 49940cad. S6: 4d0f0251. OOSA1: 0dc2138a.
- S3 wider check: `NegotiationPanel.jsx`'s local `calculateCargoValue` estimates market value, not cost basis, so it is not a copy; `DangerManager.calculateCargoValue` already delegates to `cargoValue`.
- `make all` and `npm run all` pass: 588 files / 5160 tests (S3 removed the deleted methods' tests).
