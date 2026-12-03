# Agentic Code Review: ovid/improved-typing

* **Date:** 2026-12-03 00:28:53
* **Model:** claude-opus-5-5
* **PAAD version:** 2.1.0
* **Branch:** ovid/improved-typing -> main
* **Commit:** f78c4bf2cddae46f8b93cbb74d22713c3b5e886a
* **Files changed:** 213 | **Lines changed:** +4940 / -1953
* **Diff size category:** Large

## Executive Summary

The typing work is sound at runtime. `npm run typecheck` is clean, all 5024 tests pass, and almost every new `throw` replaces a TypeError the old code would have hit anyway. The highest-severity finding is Important. The load path still carries raw save data typed as `any`, which contradicts the `RawSave` rule this branch adds to CLAUDE.md. The remaining findings are latent or need a corrupt save to trigger:
- a throw-after-mutation in `NarrativeEventPanel`;
- d.ts shapes that claim fields always exist when the validator does not guarantee them;
- silent fallbacks and leftover `any` types, against the branch's own CLAUDE.md rules.

Confidence is high that nothing here breaks normal play.

## Critical Issues

None found.

## Important Issues

### [I1] Raw save data still reaches restoreState typed as `any`
- **File:** `src/game/state/capabilities.js:655` (also `src/game/state/save-load.js:45`, `src/game/state/managers/save-load.js:160`)
- **Bug:** `SaveLoadManagerCapabilities.restoreState` is typed `(rawState: any) => ...`. Both `loadGame` functions return bare `Object`, which checkJs reads as `any`. `GameCoordinator.restoreState` (game-coordinator.js:733) is typed `RawSave`, but the parsed JSON reaches it through two `any` layers.
- **Impact:** The CLAUDE.md rule this branch adds, "Raw save data is `RawSave`, never `GameState`, until validated", is unenforced at the one boundary it names. tsc cannot catch an unvalidated read of the parsed save. There is no runtime defect today.
- **Suggested fix:** Change three types:
  - save-load.js `loadGame` → `@returns {unknown}` (or `RawSave|null`).
  - The `restoreState` capability → `(rawState: RawSave) => ...`.
  - `SaveLoadManager.loadGame` → `GameState|null`.
- **Confidence:** High
- **Found by:** Spec Compliance (`claude-opus-5-5`)

## Suggestions

- **[S1]** `src/features/narrative/NarrativeEventPanel.jsx:83-87`: the new non-narrative-chain `throw` in `handleChoice` runs after `applyEncounterOutcome`, flags, `markEventFired`, `setEventCooldown` and `markDirty`. The panel stays mounted, so each further click re-applies the choice's costs and rewards. Only bad authored data triggers it. Fix: resolve and check `authored` at the top of `handleChoice`, before any mutation. (Concurrency & State, Error Handling, Logic & Correctness, `claude-opus-5-5`)
- **[S2]** `src/game/state/game-state.d.ts:44`: `PlayerState.finance` is declared required. The validator accepts it absent (state-validators.js:566), `addStateDefaults` never creates it, and `DebtManager.getFinance` creates it lazily, so the type hides a real null case. Fix: `finance?: Finance`, or create it in `addStateDefaults`. (Contract & Integration, `claude-opus-5-5`)
- **[S3]** `src/game/state/game-state.d.ts:271-287`: `QuestState.data` and every `Preferences` key are typed required. The validator accepts partial records and `addStateDefaults` fills only whole missing objects, so a partial save loads typed as complete; quest-manager.js dereferences `data` unguarded. Fix: fill per-field defaults in `addStateDefaults`, or make the fields optional. (Contract & Integration, `claude-opus-5-5`)
- **[S4]** `src/hooks/useGameEvent.js:29,44`: the new `@returns` gives mapped events a non-null type, but `extractStateForEvent` returns null before a game starts. Unmapped events are `any` through a `/** @type {any} */` cast. Fix: `ReturnType<…>|null` for mapped events, `unknown` for unmapped. (Contract & Integration, `claude-opus-5-5`)
- **[S5]** `src/features/dev-admin/DevPanelPreview.jsx:17-19`: `PANEL_COMPONENTS` erases panel prop types, and the mocks in `panelPreviewData.js` have drifted from the real payloads (string severity, no `threatLevel`, no id or type). The string-severity branch at MechanicalFailurePanel.jsx:469 is reachable only from the preview. Dev-only. Fix: type the preview entries against the panels' props, or give the mocks real shapes. (Contract & Integration, `claude-opus-5-5`)
- **[S6]** `src/game/state/managers/mission.js:325-329`: `calculatePassengerPayment` throws on missing `rewards.credits` after `completeMission` has already moved the mission to completed (lines 182-195). With a corrupt save, the mission completes with no event and no `markDirty`; on main it completed with NaN pay. Fix: compute `grossCredits` before the splice. (Error Handling, `claude-opus-5-5`)
- **[S7]** `src/game/utils/mission-deadlines.js:36-38`: `daysUntilDeadline` now throws during the HUD render (ActiveMissions.jsx:73) when `deadlineDay` is missing, and the top-level ErrorBoundary replaces the whole UI. `partitionExpiredMissions` treats a missing deadline as "never expires", so the two helpers disagree. Corrupt or old save only. Fix: reject such missions in validation, or don't throw from a helper that runs during render. (Error Handling, `claude-opus-5-5`)
- **[S8]** `src/features/station/PanelContainer.jsx:76`, `src/features/dev-admin/DevAdminPanel.jsx:696`, `src/features/dialogue/DialoguePanel.jsx:113,121-123`: silent null fallbacks were added for strictNullChecks, against the branch's own rule "don't add a silent fallback". The DialoguePanel comment "blank renders as nothing" is false: NotificationContainer still renders "✓" and a dismiss button. Fix: throw a named error, as the other `requireX` sites do, and correct the comment. (Error Handling, Spec Compliance, `claude-opus-5-5`)
- **[S9]** `src/game/state/capabilities.js:74` and 20 other `emit` typedefs (`data?: any`), plus:
  - `{Function|null}` in game-navigation.js:88,284 and game-animation.js:474,588;
  - bare `{Object}` in managers/dialogue.js:97,128 and managers/distress.js:71;
  - `@returns {any}` in ship-effects.js:158.

  These contradict the new rule "Don't type with any, bare Object or bare Array". Fix: use `unknown` or per-event payload types, or soften the rule. (Spec Compliance, `claude-opus-5-5`)

## Out-of-Scope Additions

> **Handoff instructions for any agent processing this report:** The entries below are code this branch added that the spec did not promise. They may be legitimate "while I'm here" fixes for issues exposed by this work, or scope creep that should live in a separate PR. Do **not** assume they should stay on this branch, and do **not** assume they should be reverted. Present them to the user **as a single batched ask**: "These M additions weren't promised by the spec — keep, split into a separate PR, or revert?" The user decides per item.
>
> Out-of-scope additions are flagged for this PR only — they do not persist to either backlog.

### [OOSA1] Leftover ESLint glob for a deleted script
- **File:** `eslint.config.mjs:202`
- **Addition:** `'scripts/*.mjs'` was added for `scripts/typecheck-strict.mjs`, which b06c1d54 later deleted. The glob now matches nothing. Remove it.
- **Suggested intent source:** commit messages, branch name
- **Confidence:** Medium
- **Found by:** Spec Compliance (`claude-opus-5-5`)

### [OOSA2] Panel accent-bar visual redesign
- **File:** `css/hud.css:1` (plus 11 more CSS files; commit 298623e1)
- **Addition:** Removes the vertical accent bars and restyles urgent HUD missions. A player-visible UI change on a typing branch.
- **Suggested intent source:** commit messages, branch name
- **Confidence:** High
- **Found by:** Spec Compliance (`claude-opus-5-5`)

### [OOSA3] Info toasts recoloured to solid amber
- **File:** `css/notification.css:1` (commit a4f7ff6f)
- **Addition:** The info toast palette changes from sky blue to solid amber.
- **Suggested intent source:** commit messages, branch name
- **Confidence:** High
- **Found by:** Spec Compliance (`claude-opus-5-5`)

### [OOSA4] Exotic-matter miss toast loses the odds hint
- **File:** `src/App.jsx:222` (commit 49e9e436)
- **Addition:** The failed-scan toast now says only "Scanner: No exotic matter here." The test and the UAT doc were updated to match. A gameplay text change.
- **Suggested intent source:** commit messages, branch name
- **Confidence:** High
- **Found by:** Spec Compliance (`claude-opus-5-5`)

### [OOSA5] UAT skill behaviour and backlog/UAT doc churn
- **File:** `.claude/skills/ovid-uat/SKILL.md:1`, `paad/config/backlog.md:1`, plus docs/backlog.md, notes/uat.md and uat/2026-12-02-uat-retirement-notes.md
- **Addition:** The UAT skill now records out-of-scope findings to docs/backlog.md. The paad config names a second backlog file. Large backlog and UAT-log churn.
- **Suggested intent source:** commit messages, branch name
- **Confidence:** Medium
- **Found by:** Spec Compliance (`claude-opus-5-5`)

## Review Metadata

- **Agents dispatched:** Logic & Correctness: findings (1) · Error Handling & Edge Cases: findings (4) · Contract & Integration: findings (5) · Concurrency & State: findings (1) · Security: bailed: no-boundary · Spec Compliance: findings (9). Each lens ran as 2 partitioned instances (A = `src/game/**`, B = everything else): 12 dispatches in total.
- **Scope:** 213 changed files, plus 97 adjacent test files that import changed `src/` modules (traced by module-basename import grep; list at Phase 1 manifest). Docs, uat and notes files were read by Spec Compliance only.
- **Raw findings:** 20 (before verification)
- **Verified findings:** 15 (after verification)
- **Filtered out:** 5. Four were duplicates: three NarrativeEventPanel reports became one, two ESLint glob reports became one, and the DialoguePanel `?? ''` report was folded into S8. One was rejected: stale encounter-type names in transform-outcome.test.js, which the tests' assertions don't depend on and which this branch didn't touch.
- **Out-of-scope findings:** 0 (Critical: 0, Important: 0, Suggestion: 0)
- **Out-of-scope additions:** 5
- **Backlog:** 0 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`; `docs/backlog.md` per paad config)
- **Steering files consulted:** CLAUDE.md, DEVELOPMENT.md, paad/config/paad.md. CLAUDE.md's new `### Types` rules (no `any`, no bare `Object`; `RawSave` until validated; no silent fallbacks) are stated as already true, but the branch's own code does not meet them yet (I1, S4, S8, S9).
- **Intent sources consulted:** recent commit messages, branch name, CLAUDE.md Types section (no PR description, no plan doc)
- **Verifier warnings:** none
