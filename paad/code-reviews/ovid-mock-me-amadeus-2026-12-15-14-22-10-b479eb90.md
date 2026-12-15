# Agentic Code Review: ovid/mock-me-amadeus

* **Date:** 2026-12-15 14:22:10
* **Model:** Opus 5.5 (claude-opus-5-5)
* **PAAD version:** 2.1.0
* **Branch:** ovid/mock-me-amadeus -> main
* **Commit:** b479eb90ed008d5db6fb95d209dd3a750603faa1
* **Files changed:** 65 | **Lines changed:** +2501 / -1653
* **Diff size category:** Large

## Executive Summary

This is the third review of the branch. Specialists in both partitions confirmed that the earlier review's S1–S7 fixes are correct, with one gap: S5 reworded DEVELOPMENT.md and the design doc's Ratchet paragraph, but not the ADR. All changed tests pass, in shuffled order too. Nothing reaches Critical or Important.

The five in-scope Suggestions:
- One doc claim the S5 fix missed (the ADR).
- Two latent gaps in the lock's parser and resolver.
- Two places where spies still do more than force one answer.

One pre-existing test-fixture drift went to the backlog. Confidence is high.

## Critical Issues

None found.

## Important Issues

None found.

## Suggestions

- **[S1]** `paad/adrs/0017-no-internal-mocks.md:22-23` (also `docs/plans/2026-12-15-no-internal-mocks-design.md:78-79`, and the test name at `tests/unit/no-internal-mocks.test.js:511`): both docs still say that the pinned `LEGACY_TARGET_COUNT` means "the list only shrinks". S5 withdrew that claim in DEVELOPMENT.md, the design doc's Ratchet paragraph and the lock's comment: the count catches net growth only, not a swap. Fix: reword both lines to match DEVELOPMENT.md. Optionally rename the test to "LEGACY never grows". (Logic A + Spec A; `claude-opus-5-5`; confidence 62)
- **[S2]** `tests/unit/no-internal-mocks.test.js:50-61, 84-90`: `withoutComments` doesn't recognise regex literals, so a regex such as `/src\/*/`, or one containing a backtick, can open a false block comment. The fallback check catches a hidden mock only when the `vi.mock`/`vi.doMock` call starts its line. So `beforeEach(() => vi.doMock('../../src/x.js'))` placed after such a regex passes the lock. The gap is latent: no current file triggers it. Fix: in the fallback, match every raw `\bvi\.(?:mock|doMock)\(` that is missing from `kept`, skipping only matches after `//` on the same line or on comment lines. Update the `ponytail:` note to match. (Error Handling A; `claude-opus-5-5`; confidence 60)
- **[S3]** `tests/unit/no-internal-mocks.test.js:29-30` (`basePath`): the lock resolves a root-relative mock path such as `'/src/x.js'` against the filesystem root, but Vite resolves it against the project root. The mock is still rejected, but the lock reports it as "resolves to no file" instead of as an internal mock, which sends the author looking for a missing file. Fix: resolve a path that starts with `/` with `join(process.cwd(), target)`, and add a `resolveTarget` case for it. (Contract A; `claude-opus-5-5`; confidence 60)
- **[S4]** `tests/unit/finance-panel.test.jsx:52-57` and `tests/unit/passenger-completion-display.test.jsx:39-41`: three spies go beyond "forcing one answer":
  - `quoteDebtPayment` gets a branching fake, which carried over unchanged from main's hook mock;
  - `getDebtPaymentFee` is forced to 0;
  - `calculateTradeWithholding` gets a fake implementation.

  As a result, the Pay/Pay All tier tests run against a copy of `quotePayment` that leaves out `debt.js:271-307` (the debt cap, the insufficient-credits branch and the fee shrink). Commit 287bd3c0 removed the same pattern from the integration test. Fix: drop the spies. The real fee is already 0 while `finance.lastBorrowDay` is null, and the real withholding is 0 when `game.state.player.debt = 0`. (Spec B; `claude-opus-5-5`; confidence 62)
- **[S5]** `tests/unit/passenger-board-display.test.jsx:48`: `refreshMissionBoard` is stubbed to a no-op so that the mount-time refresh can't replace the test's jobs. The real method already returns early when `boardLastRefresh === currentDay` (`mission.js:630-632`). Because of the stub, the panel's mount path never runs in these 11 tests. Fix: remove the spy, and set `game.state.missions.boardLastRefresh = Math.floor(game.state.player.daysElapsed)` next to each board assignment. (Spec B; `claude-opus-5-5`; confidence 60)

## Out of Scope

> **Handoff instructions for any agent processing this report:** The findings below are
> pre-existing bugs that this branch did not cause or worsen. Do **not** assume they
> should be fixed on this branch, and do **not** assume they should be skipped.
> Instead, present them to the user **batched by tier**: one ask for all out-of-scope
> Critical findings, one ask for all Important, one for Suggestions. For each tier, the
> user decides which (if any) to address. When you fix an out-of-scope finding, remove
> its entry from the backlog that holds it by ID — `paad/code-reviews/backlog.md`, or
> `paad/security/backlog.md` when this is the security report.

### Out-of-Scope Critical

None found.

### Out-of-Scope Important

None found.

### Out-of-Scope Suggestions

- **[OOSS1]** `tests/unit/finance-panel.test.jsx:19-31` (`makeDebtInfo`), backlog id: `4a89acbc` (new). The stubbed `getDebtInfo` result has no `nextCheckpoint`, `heat`, `heatTier` or `earlyRepaymentFeeRate`, and `FinancePanel.jsx:96,149,178` reads all four. So every test with debt above zero renders "Next check-in: NaN days" and "undefined (undefined/100)", and none shows the early-repayment warning. The tests still pass because nothing asserts those rows. This predates the branch: main served the same object through a hook mock. Fix: build the stub from the real result, `({ ...game.debtManager.getDebtInfo(), ...overrides })`, or drop the default spy. (Contract B; `claude-opus-5-5`; confidence 60)

## Review Metadata

- **Agents dispatched:** Logic & Correctness: findings (1) [A: 1, B: 0]; Error Handling & Edge Cases: findings (1) [A: 1, B: 0]; Contract & Integration: findings (2) [A: 1, B: 1]; Concurrency & State: findings (0) [A: 0, B: 0]; Security: bailed: security no-boundary [A and B]; Spec Compliance: findings (3) [A: 1, B: 2]. The diff is Large, so each lens ran as 2 instances (12 dispatches).
  - Partition A: docs, CLAUDE.md, DEVELOPMENT.md, paad/, `tests/unit/no-internal-mocks.test.js`, `tests/react-test-utils.jsx`, `vitest.config.js`, `tests/integration/*`, `tests/property/*`, and the deleted helpers.
  - Partition B: `tests/unit/*` except the lock test.
- **Scope:** the 65 changed files, plus adjacent files traced from the changed tests' imports and the lock's resolver:
  - test support and config: `tests/test-utils.js`, `tests/react-test-utils.jsx`, `tests/setup.js`, `vitest.config.js`, `vite.config.js`, `shared-config.js`;
  - the `src/` modules under test: `src/context/StarmapContext.jsx`, `src/game/state/game-coordinator.js`, `src/game/state/managers/debt.js`, `src/game/state/managers/mission.js`, `src/features/finance/FinancePanel.jsx`, `src/features/missions/*`, the danger/navigation/hud/cargo/npc panels, and the `useGameEvent` hooks.
- **Raw findings:** 7 (before verification)
- **Verified findings:** 6 (after verification)
- **Filtered out:** 1 (a duplicate: Spec A's ADR finding was merged into S1; nothing was rejected)
- **Out-of-scope findings:** 1 (Critical: 0, Important: 0, Suggestion: 1)
- **Out-of-scope additions:** 0
- **Backlog:** 1 new entry added, 0 re-confirmed (see `paad/code-reviews/backlog.md`; also recorded in `docs/backlog.md` per `paad/config/paad.md`)
- **Steering files consulted:** CLAUDE.md, DEVELOPMENT.md, paad/config/paad.md, paad/config/agentic-review.md
- **Intent sources consulted:** docs/plans/2026-12-15-no-internal-mocks-design.md, docs/plans/2026-12-15-no-internal-mocks.md, paad/adrs/0017-no-internal-mocks.md, the previous reviews (paad/code-reviews/ovid-mock-me-amadeus-2026-12-15-13-36-42-2674a08.md and -13-57-41-f9c33ba9.md), recent commit messages, branch name
- **Verifier warnings:** none
