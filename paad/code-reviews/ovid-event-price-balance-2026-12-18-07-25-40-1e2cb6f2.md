# Agentic Code Review: ovid/event-price-balance

* **Date:** 2026-12-18 07:25:40
* **Model:** Claude Opus 5.5 (`claude-opus-5-5`)
* **PAAD version:** 2.1.0
* **Branch:** ovid/event-price-balance -> main
* **Commit:** 1e2cb6f22094173d0bcb012514c8a01dc81540bf
* **Files changed:** 64 | **Lines changed:** +869 / -271 (review artifacts under `paad/` excluded)
* **Diff size category:** Large

## Executive Summary

This is a second pass over the branch after the fixes for the review at cba4f337. Those fixes hold. Reviewers confirmed I1, I2 and S1–S13 in the code, and their targeted test runs passed. Nothing new is Critical or Important. The nine Suggestions fall into three groups:
- Three ways past the "collected unseen" and Escape fixes (S1, S2).
- Two places where restricted cargo is counted per stack rather than per good (S3, S4).
- Four stale docs, specs or translations the branch should have updated alongside its changes (S5–S8, S9).

## Critical Issues

None found.

## Important Issues

None found.

## Suggestions

All found by `claude-opus-5-5`. Each is marked **new** (caused by this branch) or **pre-existing** (made visible or left incomplete by it).

- **[S1]** `src/features/missions/MissionCompleteNotifier.jsx:76-82, 158` (`handleCollect`; with `src/hooks/useFocusTrap.js:39-42`, `src/components/Modal.jsx:94-96`): Collect Payment can be triggered by an input the player meant for something else, so the job is paid with its summary never shown.
  - **New:** since "Later" was removed, Collect is the window's only focusable control and gets initial focus. A second Enter on Dock, or a held Enter, lands on Collect. On `main` it landed on Later, which was harmless.
  - **Pre-existing:** with two or more jobs, a double-click on Collect pays the second job. The `e.detail < 2` guard only covers the backdrop.
  - **Fix:** in `handleCollect`, ignore a pointer click with `detail > 1`, or any activation within a short window of a job appearing. Alternatively, open with focus on a non-actionable element (the dialog itself, or the title with `tabIndex={-1}`).
  - Not tried in a real browser: whether a held Enter's repeat keydowns click the newly focused button.
  - Medium. Concurrency & State, Error Handling & Edge Cases.
- **[S2]** `src/components/Modal.jsx:54-61` (`handleEscape`; with `src/hooks/useClickOutside.js:44-61`): holding Escape collects every remaining job unseen, then undocks.
  - Neither listener checks `event.repeat`. After the last job the overlay is gone, so the next repeat reaches StationMenu, which undocks.
  - **New:** Escape collecting a job. **Pre-existing:** the undock; prior I2 fixed it for a single press only.
  - **Fix:** return early on `event.repeat` in Modal's and DangerWarningDialog's Escape handlers, and in useClickOutside's Escape path.
  - Medium. Error Handling & Edge Cases.
- **[S3]** `src/features/danger/DangerWarningDialog.jsx:80-83, 278-292` vs `src/features/navigation/SystemPanel.jsx:381-386`: the Jump Warning lists a restricted good once per cargo stack, while the new system panel lists it once per good.
  - Stacks split by buy price and buy system, so two electronics stacks show "Electronics" twice in one place and once in the other. The two copies of this logic also subscribe to different events.
  - **Pre-existing** per-stack list, made visible by the new panel (cba4f337).
  - **Fix:** add one shared helper, "restricted goods at destination, one per good", and use it in both components.
  - Medium. Contract & Integration.
- **[S4]** `src/game/state/managers/danger.js:266-269` (`countRestrictedGoods`): the inspection chance adds 10% per restricted stack, not per restricted good, which contradicts its JSDoc and `constants.js:966`.
  - The same good bought at two prices adds 20%. The new panel shows that percentage beside a list that names the good once.
  - **Pre-existing.**
  - **Fix:** count `new Set(stacks.map((s) => s.good)).size`, or document per-stack counting as intended.
  - Medium. Contract & Integration.
- **[S5]** `docs/plans/2026-12-01-cole-favors-and-tier-6-art-design.md:146-149`: the "Edge cases" bullet still says `generateFavorMission` needs `r === 1` and that the offer waits until the player docks elsewhere. Both are now false.
  - The branch rewrote step 2 and line 164 for I1 but missed this bullet. **New.**
  - **Fix:** say that destinations are picked within the deadline less `DEADLINE_BUFFER_DAYS`, and that `retargetPendingFavor` picks a new one at the next dock if the old one is the arrival system or out of reach.
  - High. Spec Compliance.
- **[S6]** `docs/plans/2026-03-12-economic-events-redesign-design.md:34-50` and `src/game/game-trading.js:342-346` (`getEventPrice` docblock): both still describe a 1.5× premium and "guaranteed profit".
  - 9c04c8b1 set 1.1, and surplus now lowers event prices. **New.**
  - **Fix:** update the doc. In the docblock, say the guarantee holds before the player's own sales.
  - Medium. Spec Compliance.
- **[S7]** `tests/property/inspection-outcomes.property.test.js:292-323`, with `.kiro/specs/danger-system/tasks.md:146`: task 10.1 says Property 7 tests that a failed flee is fined and then inspected. The property never exercises that.
  - The input is `fc.constant(0)` and the seed is fixed, so only one branch ever runs.
  - `createTestGameState(gameState)` builds a new object that is then thrown away, so the cargo it sets up is never applied.
  - Unit tests in `inspection-flee-costs.test.js` do cover the behaviour.
  - **Pre-existing** placeholder; the branch added the task wording and the assertion.
  - **Fix:** generate the roll and call `resolveInspectionFlee` with restricted cargo, or point the task at the unit tests.
  - Medium. Spec Compliance.
- **[S8]** `.kiro/specs/danger-system/design.md:357-386`: the `INSPECTION_CONFIG` block has no `FLEE` entry, and its credit values are a tenth of the real ones (1000/2000/500/1500, against 10000/20000/5000/15000 in `constants.js:1111-1134`).
  - **Pre-existing,** made worse: the branch added `FLEE.BASE_CHANCE` and `FAILURE_FINE` and edited Property 7 in this same file.
  - **Fix:** add the FLEE block and correct the scale.
  - Medium. Spec Compliance.
- **[S9]** `src/i18n/locales/fr/game-ship.js:121` (`game.ship.effect.evasiveChance`): f7316b3f changed the English to "Chance to outrun pirates or customs". The French still reads « Chance d’évitement », so French players aren't told the effect also applies to customs.
  - **New.**
  - **Fix:** « Chance de semer les pirates ou la douane : {value, number, ::sign-except-zero} % ».
  - High. Language (fr).

## Review Metadata

- **Agents dispatched:** Large diff, so each lens ran as two instances (A: game logic, specs, docs and their tests; B: UI, hooks, i18n and their tests), plus one language reviewer. 13 dispatches.
  - Logic & Correctness: findings (0: A 0, B 0)
  - Error Handling & Edge Cases: findings (2: A 0, B 2)
  - Contract & Integration: findings (2: A 0, B 2)
  - Concurrency & State: findings (1: A 0, B 1)
  - Security: bailed: no-boundary (A and B)
  - Spec Compliance: findings (4: A 4, B 0)
  - Language (fr): findings (2). It read the entries this diff changed.
- **Partitioning:**
  - A: `src/game`, `.kiro/specs/danger-system`, `docs`, `notes`, `uat`, `tests/fixtures`, `tests/property`, and the game-side unit tests.
  - B: `src/components`, `src/features`, `src/hooks`, `src/i18n/locales`, and their tests.
- **Scope ruling:** the user asked for everything to be treated as in scope. Every finding is listed here, pre-existing ones included and marked as such. No out-of-scope additions were sought, and the backlog was not touched.
- **Scope:** 64 changed files, plus adjacent files traced from symbols in the diff:
  - `src/hooks/useFocusTrap.js` and `src/hooks/useClickOutside.js`: `isTopFocusTrap` and Escape handling.
  - `src/features/station/StationMenu.jsx` and `src/features/station/PanelContainer.jsx`: document keydown listeners.
  - `src/features/narrative/NarrativeEventPanel.jsx` and `src/game/state/managers/outcome.js`: callers of `favorRefusal`.
  - `src/game/game-information-broker.js`, `src/game/state/managers/{trading,time,initialization}.js` and `src/game/state/state-validators.js`: callers of `calculatePrice`.
  - `src/game/state/managers/danger.js` and `src/hooks/useDangerZone.js`: the inspection chance.
  - `src/game/data/cole-missions.js`, `src/game/utils/wormhole-graph.js` and `src/game/state/managers/navigation.js`: favor destinations and jump ordering.
  - `src/features/achievements/StatsSection.jsx` and `src/i18n/locales/{en,fr}/achievements.js`.
  - `src/game/event-names.js`, `src/game/state/game-state.d.ts` and `src/game/state/event-state-map.js`.
  - `src/i18n/locales/{en,fr}/game-ship.js`.
- **Test runs (by reviewers, read-only):**
  - `npm run typecheck` passes.
  - Targeted files all pass:
    - Partition A: `cole-favor-offer`, `cole-favor-missions`, `inspection-flee-costs`, `inspection-manager`, `inspection-outcomes` property, `game-trading`, `danger-edge-cases`.
    - Partition B: the six changed test files.
  - The full suite and `make all` were not run.
- **Raw findings:** 11 (before verification)
- **Verified findings:** 9 (after verification), all in scope
- **Filtered out:** 2. One merged into S1, one rejected. Reasons are in `paad/logs/agentic-review.md`.
- **Out-of-scope findings:** 0 (Critical: 0, Important: 0, Suggestion: 0)
- **Out-of-scope additions:** 0 (not sought; see the scope ruling)
- **Backlog:** 0 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`)
- **Steering files consulted:** CLAUDE.md, DEVELOPMENT.md, paad/config/paad.md, paad/config/agentic-review.md
- **Intent sources consulted:** commit messages (15), .kiro/specs/danger-system/, docs/backlog.md, docs/plans/2026-12-01-cole-favors-and-tier-6-art-design.md, docs/plans/2026-03-12-economic-events-redesign-design.md, docs/plans/2026-12-15-i18n-design.md, the prior review at cba4f337. No PR is open.
- **Verifier warnings:** none
