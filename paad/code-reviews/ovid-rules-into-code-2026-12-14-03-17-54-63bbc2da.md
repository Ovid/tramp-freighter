# Agentic Code Review: ovid/rules-into-code

* **Date:** 2026-12-14 03:17:54
* **Model:** claude-opus-5-5
* **PAAD version:** 2.1.0
* **Branch:** ovid/rules-into-code -> main
* **Commit:** 63bbc2dae7b117d87845111598c991d2aec21309
* **Files changed:** 121 | **Lines changed:** +4208 / -331
* **Diff size category:** Large

## Executive Summary

The game-code changes are sound:

- The `advanceQuest` and `acceptFavor` gates hold, and both earlier review items about them (I2 and S1) are fixed.
- `LOAD_FAILED` is emitted on every failed-load path.
- TitleScreen now reads its values during render.
- The specialists ran the related tests: 495 pass, and `tsc` exits 0.

The weak spot is the new lock tests in `tests/unit/source-rule-locks.test.js`. Their scanners are narrower than the rules CLAUDE.md and DEVELOPMENT.md now call "tested". The two Important findings are:

- **The `.d.ts` `any` check:** it misses most ways of writing `any`.
- **The property-tag title check:** it is a substring match, so ten npc-foundation tags with the wrong case pass today.

Confidence in the review is high: specialists confirmed several findings by running the scanners against sample input.

## Critical Issues

None found.

## Important Issues

### [I1] `dtsAny` misses most ways `any` is written in a `.d.ts`
- **File:** `tests/unit/source-rule-locks.test.js:135` (the scan over `src/**/*.d.ts` is at `:335`)
- **Bug:** The pattern is `/:\s*any\b|\bany\s*\[\]|<\s*any\s*>/`. It does not flag any of these:
  - `Record<string, any>`
  - `=> any`
  - `string | any`
  - `type X = any`
  - `[any, number]`

  The unit case at `:160` passes only because its line also contains `any[]`.
- **Impact:** `CLAUDE.md:49` says "Don't type with `any` (tested)", but `game-state.d.ts` or `globals.d.ts` could gain these forms and the test would stay green. No current `.d.ts` file uses one. Design section 4.3 only asked for `: any`, so the code matches the design but not the CLAUDE.md claim.
- **Suggested fix:** Blank out comments and string literals, then test `/\bany\b/`, as `jsdocAny` already does. Add unit cases for each form above. The alternative is to narrow the CLAUDE.md wording.
- **Confidence:** High (85)
- **Found by:** Logic & Correctness B, Error Handling B, Spec Compliance B (`claude-opus-5-5`)

### [I2] The spec-form title check is a substring match, so ten wrong-case npc-foundation tags pass
- **File:** `tests/unit/source-rule-locks.test.js:220`
- **Bug:** The check is `` design.includes(`Property ${n}: ${title}`) ``, which matches the text anywhere in `design.md`. For example:
  - The heading is `### Property 10: Dialogue Choice Filtering` (`.kiro/specs/npc-foundation/design.md:260`).
  - The tag is `Property 10: Dialogue choice filtering` (`tests/property/dialogue-choice-filtering.property.test.js:4`).
  - The tag matches the lowercase Testing Strategy bullet at `design.md:385` instead of the heading.

  The same happens for nine more tags:
  - dialogue-flag-idempotence
  - dialogue-flag-timing
  - dialogue-navigation
  - dialogue-reputation-timing
  - interaction-count
  - npc-location-filtering
  - reputation-clamping
  - smooth-talker-quirk
  - trust-modifier

  A shortened title such as `Property 3: Save` would also pass.
- **Impact:** `DEVELOPMENT.md:560` requires the title "exactly as in design.md". Commit 684f21a2 says the case mismatches were fixed. The lock's own "rejects wrong case" test only passes because its fixture design holds a single heading, so the test gives false confidence.
- **Suggested fix:** Compare the tag against whole `Property N: <title>` heading lines, with `#`, `**` and list markers stripped. Then correct the ten titles.
- **Confidence:** High (80)
- **Found by:** Logic & Correctness B, Contract & Integration B (`claude-opus-5-5`)

## Suggestions

- **[S1]** `tests/unit/source-rule-locks.test.js:91-92`: `JSDOC_TYPE_TAG` leaves out several tags TypeScript reads as types:
  - `@extends`, `@augments` and `@implements`
  - `@this` and `@enum`
  - `@arg`, `@argument` and `@callback`

  So `@extends {React.Component<any>}` gets past the lock. `@extends` is already used in `src`, for example `DevPanelPreview.jsx:44`. Add these tags to the alternation, plus a unit case. Medium (70). Found by Logic & Correctness B and Error Handling B.
- **[S2]** `tests/unit/source-rule-locks.test.js:232-249`: the `Validates: Requirements` list is only checked for existence, but `DEVELOPMENT.md:560` says it must match the property's own list. These tags disagree with their designs:
  - `app-view-modes`, Properties 26–29
  - `starmap-scene-initialization`, Property 16 (adds 14.5)
  - `inspection-outcomes`, Property 7 (adds 5.9)
  - `zone-specific-encounter-rates`, Property 2 (drops 1.7–1.9)

  Compare each tag with the design's `**Validates:**` line, or weaken the DEVELOPMENT.md wording. Medium (68). Found by Logic & Correctness B and Contract & Integration B.
- **[S3]** `tests/unit/source-rule-locks.test.js:52`: `taskNumbers` (`/\btask\s*#?\d+/i`) misses "Tasks 3-5", "tasks 4 and 5" and "task-3". Use `/\btasks?\s*[#:-]?\s*\d+/i` and add test cases. Medium (65). Found by Error Handling B.
- **[S4]** `tests/unit/source-rule-locks.test.js:259-262`: the plan-form anchor check treats `#` lines inside fenced code blocks as headings. All 18 current anchors are real headings. Skip lines between fence markers. Medium (60). Found by Logic & Correctness B.
- **[S5]** `src/game/state/managers/quest-manager.js:274-279` vs `:137-139`: `advanceQuest` still refuses when `completedDay != null`, a guard the design keeps for legacy saves, but `canAdvanceQuest` doesn't test it. On an old or hand-edited save the check and the action disagree, which is the rule this branch adds. The property test never generates a `completedDay`. Add `completedDay == null` to `canAdvanceQuest`. Medium (60). Found by Logic & Correctness A.
- **[S6]** `src/game/data/dialogue/tanaka-dialogue.js:38-40, 105-168`: the gate was copied, not moved as design `:151` says. The dialogue still builds `hasClaimedStageRewards && canStartQuestStage(N)` itself, and `game-dialogue.js:108-115` doesn't expose `canAdvanceQuest`. If the two copies drift apart, the dialogue offers a choice that `advanceQuest` refuses. Expose `canAdvanceQuest` and use it there, or reword the design. Medium (60). Found by Contract & Integration A and Spec Compliance A.
- **[S7]** `src/game/state/managers/debt.js:482-492`: `acceptFavor` copies the destination rule instead of calling `canOfferColeFavor`, against the design's "Each action calls its own check first" (`:101-102`). The property test keeps the two copies in step. Call the capability wired at `game-coordinator.js:560`, or reword the rule to "agrees with". Medium (60). Found by Spec Compliance A.
- **[S8]** `.kiro/specs/npc-benefits/design.md:432-442`: the new Properties 14 and 15 went into a legacy `.kiro` spec. The plan (`:1574`) and AGENTS.md:139 send new rules to `docs/plans/`. `tasks.md` has no entries for either property, and Property 15 cites Requirements 2.2 and 3.5–3.7, which are about recording data, not initial state. Move both to a `docs/plans` heading, or record why they belong in the spec. Medium (65). Found by Spec Compliance B.
- **[S9]** `src/features/title-screen/TitleScreen.jsx:32-36`: the comment "A failed Continue is the only thing that changes these" is false. A save from another tab changes `hasSavedGame()`, and `SAVES_SUSPENDED` isn't subscribed. `handleNewGame` can then skip the overwrite confirmation. This isn't a regression: the old `useState` copy was just as stale. Fix the comment and re-read `game.hasSavedGame()` inside `handleNewGame`. Medium (60). Found by Concurrency & State A.

## Out-of-Scope Additions

> **Handoff instructions for any agent processing this report:** The entries below are code this branch added that the spec did not promise. They may be legitimate "while I'm here" fixes for issues exposed by this work, or scope creep that should live in a separate PR. Do **not** assume they should stay on this branch, and do **not** assume they should be reverted. Present them to the user **as a single batched ask**: "These M additions weren't promised by the spec — keep, split into a separate PR, or revert?" The user decides per item.
>
> Out-of-scope additions are flagged for this PR only — they do not persist to either backlog.

### [OOSA1] Architecture report and five unrelated backlog entries
- **File:** `paad/architecture-reviews/2026-12-12-tramp-freighter-architecture-report.md` (+578), `docs/backlog.md:1317-1374`
- **Addition:** Commit 956afafc adds the full architecture report and five backlog entries outside rules-into-code:
  - A failed save write isn't retried on page close.
  - An upgrade reward the player already owns is lost.
  - Danger panels use silent `??` fallbacks.
  - The refuel discount tests always skip.
  - `FINANCE_CHANGED` exposes the live `pendingFavor`.
- **Suggested intent source:** `docs/plans/2026-12-13-rules-into-code-design.md` (Background cites the report but does not promise it)
- **Confidence:** Medium (60)
- **Found by:** Spec Compliance B (`claude-opus-5-5`)

### [OOSA2] Old Cole debt design's lien steps were rewritten, not just given a heading
- **File:** `docs/plans/2026-02-21-cole-debt-system-design.md:85-89`
- **Addition:** Old lien steps 3–4 (cap the cut at the debt, reduce the debt by the cut) were deleted, and a "Debt invariants" heading was added. The retag step allowed adding a short heading only. The edit matches the current code (`debt.js:381-385`), and commit 684f21a2 discloses it.
- **Suggested intent source:** `docs/plans/2026-12-13-rules-into-code-design.md` (Retag, third bullet)
- **Confidence:** Medium (60)
- **Found by:** Spec Compliance B (`claude-opus-5-5`)

## Review Metadata

- **Agents dispatched:** two instances of each lens, partitioned for a large diff, 12 dispatches in total.
  - Partition A: `src/`, `eslint.config.mjs`, `tests/test-utils.js`, the integration tests and fixtures, `check-matches-action`, and the quest-manager, save-load, load-failed, title-screen and cole-favor unit tests.
  - Partition B: everything else, namely the lock tests, the property-test retags, the `.kiro` specs, `docs/`, CLAUDE.md, AGENTS.md, DEVELOPMENT.md and `paad/`.

  Results by lens:
  - Logic & Correctness: findings (A: 1, B: 5)
  - Error Handling & Edge Cases: findings (A: 0, B: 3)
  - Contract & Integration: findings (A: 1, B: 2)
  - Concurrency & State: findings (A: 1); B bailed: no-surface
  - Security: findings (A: 0); B bailed: no-boundary
  - Spec Compliance: findings (A: 2, B: 4)
- **Scope:** the 121 changed files, plus adjacent files traced one level out from the changed symbols (`advanceQuest`, `canAdvanceQuest`, `acceptFavor`, `loadGame`, `LOAD_FAILED`, `useGameEvents`, `hasSavedGame`, `getLoadError`, `completedDay`, `isQuestComplete`, `Callback`, `StarmapApi`):
  - `src/game/data/dialogue/tanaka-dialogue.js`
  - `src/game/game-dialogue.js`
  - `src/game/state/managers/dialogue.js`
  - `src/game/state/save-load.js`
  - `src/game/state/state-validators.js`
  - `src/game/state/game-state.d.ts`
  - `src/hooks/useQuestActions.js`
  - `src/context/StarmapContext.jsx`
  - `src/game/state/event-state-map.js`
  - `src/main.jsx`
  - `src/game/state/managers/mission.js`
  - `src/game/state/capabilities.js`
  - `package.json`
- **Raw findings:** 19 (before verification)
- **Verified findings:** 13 (11 in scope, 2 out-of-scope additions)
- **Filtered out:** 6, all merged as duplicates: the `dtsAny` gap ×3, the JSDoc tags ×2, the substring title ×2, the requirements list ×2, and the dialogue gate ×2.
- **Out-of-scope findings:** 0 (Critical: 0, Important: 0, Suggestion: 0)
- **Out-of-scope additions:** 2
- **Backlog:** 0 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`)
- **Steering files consulted:** CLAUDE.md, AGENTS.md, DEVELOPMENT.md, paad/config/paad.md
- **Intent sources consulted:** `docs/plans/2026-12-13-rules-into-code-design.md`, `docs/plans/2026-12-13-rules-into-code.md`, `paad/adrs/0016-quest-victory-is-the-pavonis-flag.md`, recent commit messages, branch name, prior review `paad/code-reviews/ovid-rules-into-code-2026-12-13-12-02-59-5e7a8467.md`
- **Verifier warnings:** none
