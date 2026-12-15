# Agentic Code Review: ovid/mock-me-amadeus

* **Date:** 2026-12-15 14:44:05
* **Model:** Opus 5.5 (claude-opus-5-5)
* **PAAD version:** 2.1.0
* **Branch:** ovid/mock-me-amadeus -> main
* **Commit:** a04b221ce1617db2e53e2af814531de9ef8eccb8
* **Files changed:** 66 | **Lines changed:** +2627 / -1682
* **Diff size category:** Large

## Executive Summary

This is the fourth review of the branch. The fixes for the last review's S1–S5 and OOSS1 are correct and complete. Specialists in both partitions checked them, and all changed tests pass: 220 in partition B, and about 500 across the lock, integration and property tests in partition A.

Nothing reaches Critical or Important. Six Suggestions remain:
- Four are latent gaps in the lock test (`tests/unit/no-internal-mocks.test.js`). The strongest is that the scene-mock spread check accepts a commented-out or discarded spread (confidence 72).
- One is a misnamed `SIRIUS` constant.
- One is a spy the plan says should go.

Two out-of-scope additions need a keep, split or revert decision. At the user's request, every finding is treated as in scope; by blame, all six bug findings were in scope anyway. Confidence is high.

## Critical Issues

None found.

## Important Issues

None found.

## Suggestions

- **[S1]** `tests/unit/no-internal-mocks.test.js:19-22, 103`: `spreadsOriginal(callText(text, index))` runs on raw text that still has its comments. Its unanchored `[\s\S]*` accepts `...(await <param>())` anywhere in the factory, so a scene mock that replaces the whole module passes the lock if:
  - the spread line is commented out, or
  - the spread goes into an unused local and the factory returns `{ initScene: vi.fn() }`.

  Both inputs were confirmed in node. Fix:
  - Pass `withoutComments(text)` to `callText`; it keeps offsets.
  - Require the spread to open the returned object.
  - Add both inputs as rejection tests.

  (Logic A; `claude-opus-5-5`; confidence 72)
- **[S2]** `tests/unit/no-internal-mocks.test.js:67` (`mockCalls` regex): nothing has to follow the string literal, so `vi.mock('@hook' + 's/useGameEvent', …)` yields the target `'@hook'`. That target is classified as a package and skipped, so a FORBIDDEN mock passes. Confirmed in node. Fix:
  - Add `(?=\s*[,)])` after the literal, so the mock is reported as non-literal.
  - Add a case to the "gives null" test.

  (Logic A; `claude-opus-5-5`; confidence 65)
- **[S3]** `tests/integration/mission-completion-dialog.integration.test.jsx:7`: `const SIRIUS = 5`, but on the real starmap system 5 is Wolf 359 and Sirius A is id 7 (`star-data.js:77-82`). The fixture title says "Sirius A". The test passes because it only compares ids. Fix: set it to `7`, as other tests do with `SIRIUS_A = 7`, or look the id up by name. (Logic A + Contract A; `claude-opus-5-5`; confidence 60)
- **[S4]** `tests/unit/no-internal-mocks.test.js:29-30` (`basePath`): every `/`-prefixed target is joined onto cwd. Vite falls back to an absolute filesystem path when the target is not root-relative (`node_modules/vite/dist/node/chunks/dep-BK3b2jBa.js:46119-46124, 46171-46173`). So an absolute `…/src/x.js` mock is internal under Vite, but the lock reports "resolves to no file". It still fails closed, but with a misleading message. Fix: try `join(cwd, target)` first, and fall back to the raw `target` if that file exists. (Error Handling A; `claude-opus-5-5`; confidence 60)
- **[S5]** `tests/unit/no-internal-mocks.test.js:289-296` (`testFiles`, `f !== SELF`): the lock never scans its own file, but Vitest runs it. A real `vi.mock` of `src/` added there would go unchecked, while the design says the lock scans "each file under `tests/`". Fix: scan SELF from `const SELF` onward, or separately assert that it has no `vi.mock(`/`vi.doMock(` outside string literals. (Spec A; `claude-opus-5-5`; confidence 60)
- **[S6]** `tests/integration/active-missions-hud.integration.test.jsx:73-81`: the `previewAbandonMission` spy copies main's mocked answer. The real preview gives the same `bannedFrom: 0`, because `delivery_001` has `giverSystem: 0`. `ActiveMissions.jsx` puts the fee term before the ban term, and the assertion is unanchored. Plan Task 7 allows a spy only where the real state can't give the answer. Fix: drop the spy and assert on the real message. (Spec A; `claude-opus-5-5`; confidence 60)

## Out-of-Scope Additions

> **Handoff instructions for any agent processing this report:** The entries below are code this branch added that the spec did not promise. They may be legitimate "while I'm here" fixes for issues exposed by this work, or scope creep that should live in a separate PR. Do **not** assume they should stay on this branch, and do **not** assume they should be reverted. Present them to the user **as a single batched ask**: "These M additions weren't promised by the spec — keep, split into a separate PR, or revert?" The user decides per item.
>
> Out-of-scope additions are flagged for this PR only — they do not persist to either backlog.

### [OOSA1] Unused `tests/setup-three-mock.js` deleted
- **File:** `tests/setup-three-mock.js` (deleted in d6a4e149), and DEVELOPMENT.md's tree listing and troubleshooting step
- **Addition:**
  - The branch deletes a global `window.THREE` stub that nothing imported. It has nothing to do with `vi.mock` of `src/`, and neither the design nor the plan lists it.
  - Stale references remain at `notes/ship-reticle-implementation.md:52` and `paad/architecture-reviews/2026-05-03-17-51-19-tramp-freighter-architecture-report.md:119`. Both are historical documents.
- **Suggested intent source:** docs/plans/2026-12-15-no-internal-mocks-design.md, docs/plans/2026-12-15-no-internal-mocks.md
- **Confidence:** High
- **Found by:** Spec Compliance (`claude-opus-5-5`)

### [OOSA2] `starmap` option on `createWrapper` and an exported `noopStarmap`
- **File:** `tests/react-test-utils.jsx:35-52`, DEVELOPMENT.md (Mocks section)
- **Addition:** `createWrapper` gains a `starmap` option that wraps children in `StarmapProvider`, and `noopStarmap` is now exported. The design and plan don't promise either, but both support converting the files that mocked StarmapContext. `noopStarmap` matches the `StarmapApi` typedef.
- **Suggested intent source:** docs/plans/2026-12-15-no-internal-mocks.md (Task 8 DEVELOPMENT.md text)
- **Confidence:** Medium
- **Found by:** Spec Compliance (`claude-opus-5-5`)

## Review Metadata

- **Agents dispatched:** each lens ran as 2 instances, A and B, because the diff is Large (12 dispatches).
  - Logic & Correctness: findings (3) [A: 3, B: 0]
  - Error Handling & Edge Cases: findings (1) [A: 1, B: 0]
  - Contract & Integration: findings (1) [A: 1, B: 0]
  - Concurrency & State: findings (0) [A: 0, B: 0]
  - Security: bailed: security no-boundary [A and B]
  - Spec Compliance: findings (4) [A: 4, B: 0]
  - Partition A: docs, CLAUDE.md, DEVELOPMENT.md, paad/, `tests/unit/no-internal-mocks.test.js`, `tests/react-test-utils.jsx`, `vitest.config.js`, `tests/integration/*`, `tests/property/*`, and the deleted helpers.
  - Partition B: `tests/unit/*` except the lock test.
- **Scope:** the 66 changed files, plus adjacent files traced from the changed tests' imports and the lock's resolver:
  - test support and config: `tests/test-utils.js`, `tests/setup.js`, `vite.config.js`, `shared-config.js`;
  - `src/context/StarmapContext.jsx`, `src/game/state/game-coordinator.js`, `src/game/state/managers/debt.js`, `src/game/state/managers/mission.js`, `src/game/state/managers/save-load.js`, `src/game/data/star-data.js`;
  - `src/features/finance/FinancePanel.jsx`, `src/features/missions/*`, `src/features/hud/ActiveMissions.jsx`, and the danger, navigation, HUD, cargo and NPC components and hooks the changed tests render.
- **Raw findings:** 9 (before verification)
- **Verified findings:** 8 (after verification)
- **Filtered out:** 1 (a duplicate: Contract A's `SIRIUS` finding was merged into S3; nothing was rejected)
- **Out-of-scope findings:** 0 (Critical: 0, Important: 0, Suggestion: 0). The user asked for all findings to be treated as in scope; by blame, all six bug findings were in scope anyway.
- **Out-of-scope additions:** 2
- **Backlog:** 0 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`; nothing added to `docs/backlog.md` per `paad/config/paad.md`)
- **Steering files consulted:** CLAUDE.md, DEVELOPMENT.md, paad/config/paad.md, paad/config/agentic-review.md
- **Intent sources consulted:**
  - docs/plans/2026-12-15-no-internal-mocks-design.md
  - docs/plans/2026-12-15-no-internal-mocks.md
  - paad/adrs/0017-no-internal-mocks.md
  - the three earlier reviews of this branch
  - recent commit messages and the branch name
- **Verifier warnings:** none
