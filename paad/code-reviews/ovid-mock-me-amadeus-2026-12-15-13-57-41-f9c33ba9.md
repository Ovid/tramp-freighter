# Agentic Code Review: ovid/mock-me-amadeus

* **Date:** 2026-12-15 13:57:41
* **Model:** Opus 5.5 (claude-opus-5-5)
* **PAAD version:** 2.1.0
* **Branch:** ovid/mock-me-amadeus -> main
* **Commit:** f9c33ba9e9942c13cb55594169f853af01a48f1d
* **Files changed:** 61 | **Lines changed:** +2389 / -1364
* **Diff size category:** Large

## Executive Summary

This is a second review of the branch. All five findings from the earlier review (I1, S1–S4) are fixed, and specialists in both partitions checked each fix independently. Every changed test passes, including in shuffled order: 507 tests in partition A and 221 in partition B. Nothing reaches Critical or Important. The seven Suggestions are:
- three tests that still don't test what their names say;
- one helper file left with no callers;
- two latent gaps in the lock's guarantees;
- one plan doc that has drifted from the shipped code.

Confidence is high.

## Critical Issues

None found.

## Important Issues

None found.

## Suggestions

- **[S1]** `tests/mock-odds.js:9`: dead file. This branch removed all five importers of `realOddsGetters`, which builds CombatManager, NegotiationManager and InspectionManager from a hand-rolled capabilities object. That is exactly the kind of fake-coordinator shim this branch retires. knip scans only `src/**`, so nothing will flag it, and its capability shape will drift. Delete it. (Contract B; `claude-opus-5-5`; confidence 85)
- **[S2]** `tests/unit/combat-panel.test.jsx:191-196`: the test "should show combat modifiers when upgrades are present" renders with `upgrades: []` and `quirks: []` and asserts that the section is absent. The old comment blamed the mock setup, which this branch removed, but the vacuous check stayed. `CombatPanel.jsx:248` renders the section only when `combatItems.length > 0`, so nothing tests the present path. Fix: set a combat upgrade or quirk on `game.state.ship`, assert the section is shown, and rename the absent case. (Contract B + Logic B; `claude-opus-5-5`; confidence 65)
- **[S3]** `tests/unit/MissionCompleteNotifier.test.jsx:124-132`: "after claiming, shows what is still completable once missions change" passes even if the `MISSIONS_CHANGED` re-read never runs. `handleComplete` already moves to m2, and the re-read returns `[m2]`, so "Carry Grain" shows either way. The blind spot predates this branch, but the branch rewrote these lines. Fix: make the list after the emit return a new mission and assert its title, or assert that the `getCompletableMissions` call count rose. (Error Handling B; `claude-opus-5-5`; confidence 65)
- **[S4]** `tests/unit/no-internal-mocks.test.js:50-57`: in `withoutComments`, the template-string alternative doesn't exclude `\n`. A backtick inside a regex literal (``/`/``) therefore opens a false template across lines. A `/*` inside a later real template then blanks code up to the next `*/`, and that can hide a `vi.mock` of `src/`. The verifier reproduced this with a copy of the regex. The `ponytail:` note says a false string runs "at most to the end of its line", which is wrong for templates. The gap is latent: no current file triggers it. Fix: correct the note and add a fixture. Optionally, also flag any `vi.mock` that appears in the raw text but not in the stripped text. (Logic A; `claude-opus-5-5`; confidence 62)
- **[S5]** `tests/unit/no-internal-mocks.test.js:483-485` ("LEGACY only shrinks"): the check pins only `LEGACY_TARGET_COUNT`, so a single change can convert one legacy file and add a new internal mock elsewhere. The count stays the same and every check passes. `docs/plans/2026-12-15-no-internal-mocks-design.md:80-85` says "a new entry needs a second, visible edit" and `DEVELOPMENT.md:590-592` says the list "only shrinks"; neither holds for a swap. Fix: pin the allowed set itself (a frozen snapshot, with LEGACY required to be a subset of it), or reword both docs. (Contract A; `claude-opus-5-5`; confidence 60)
- **[S6]** `tests/integration/mission-completion-dialog.integration.test.jsx:31-41` (also `:59`): spies give full fake implementations to `completeMission`, `getCompletableMissions` and `calculateTradeWithholding`. That goes beyond the "force one answer" rule (`DEVELOPMENT.md:584-585`, plan:746-747), and real state can supply a completable mission. Because the real `completeMission` never runs, `MISSIONS_CHANGED` is never emitted, and the notifier's `useInGameEvent` subscription is never tested. Separately, `mockReturnValue([])` at `:59` is never reset; it is harmless only because that test runs last. Fix: build a real completable delivery mission, drop at least the first two spies, and use `mockReturnValueOnce` for the empty case. (Spec A; `claude-opus-5-5`; confidence 66)
- **[S7]** `docs/plans/2026-12-15-no-internal-mocks.md:117` (also the Task 5 block, about `:764-788`): the plan still shows the comment stripper as it was before the S1 fix, with the old ponytail note. Its lock block also lacks the `test.include` pin test. Anyone rebuilding from the plan would bring back the earlier bypass. Fix: update the blocks, or add a note that the live test file supersedes them. (Spec A; `claude-opus-5-5`; confidence 60)

## Review Metadata

- **Agents dispatched:** Logic & Correctness: findings (2) [A: 1, B: 1]; Error Handling & Edge Cases: findings (1) [A: 0, B: 1]; Contract & Integration: findings (3) [A: 1, B: 2]; Concurrency & State: findings (0) [A: 0, B: 0]; Security: bailed: security no-boundary [A and B]; Spec Compliance: findings (2) [A: 2, B: 0]. The diff is Large, so each lens ran as 2 instances (12 dispatches). Partition A: docs, CLAUDE.md, DEVELOPMENT.md, paad/, `tests/unit/no-internal-mocks.test.js`, `tests/react-test-utils.jsx`, `vitest.config.js`, `tests/integration/*`, `tests/property/*`. Partition B: `tests/unit/*` except the lock test.
- **Scope:** the 61 changed files, plus adjacent files traced from the changed tests' imports: `tests/test-utils.js`, `tests/react-test-utils.jsx`, `tests/setup.js`, `tests/setup-three-mock.js`, `tests/mock-odds.js` (its former importers changed), `vitest.config.js`, and the `src/` modules under test (contexts, App.jsx, `engine/scene.js`, game-coordinator.js and managers, the danger/navigation/missions/hud/finance/cargo/achievements/settings/npc panels, `useGameEvent` hooks, event-names.js).
- **Raw findings:** 8 (before verification)
- **Verified findings:** 7 (after verification)
- **Filtered out:** 1 (a duplicate: Logic B's combat-panel finding was merged into S2; nothing was rejected)
- **Out-of-scope findings:** 0 (Critical: 0, Important: 0, Suggestion: 0)
- **Out-of-scope additions:** 0
- **Backlog:** 0 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`)
- **Steering files consulted:** CLAUDE.md, DEVELOPMENT.md, paad/config/paad.md
- **Intent sources consulted:** docs/plans/2026-12-15-no-internal-mocks-design.md, docs/plans/2026-12-15-no-internal-mocks.md, paad/adrs/0017-no-internal-mocks.md, the previous review (paad/code-reviews/ovid-mock-me-amadeus-2026-12-15-13-36-42-2674a08.md), recent commit messages, branch name
- **Verifier warnings:** none
