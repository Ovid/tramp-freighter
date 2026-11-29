# Agentic Code Review: ovid/architecture

* **Date:** 2026-11-29 11:31:08
* **Model:** claude-opus-5-5
* **PAAD version:** 2.1.0
* **Branch:** ovid/architecture -> main
* **Commit:** 02dafb9c7d1bf83886f7782d7fee115ee8b6128d
* **Files changed:** 56 | **Lines changed:** +1725 / -245
* **Diff size category:** Large

## Executive Summary

The production side of the F-20 change is clean. Every producer and consumer of the renamed failure fields (`reason` / `code`) was traced and agrees, `buyGood` charges the same locked price the panel shows, and the full suite passes (535 files, 5070 tests). Every in-scope finding is a Suggestion: stale docs, and tests that the rename left weaker than they look or that cannot fail. The one Important finding is pre-existing and out of scope: loan dialogue choices fail silently. Confidence is high that the branch has no behavioural regression.

## Critical Issues

None found.

## Important Issues

None found.

## Suggestions

- **[S1]** `DEVELOPMENT.md:168`: Bridge Pattern step 3 still says "The hook bumps local state". `useGameEvent` is now `useSyncExternalStore` over a per-event store, and the doc leaves out the copied first value and the shallow re-read limit. `src/hooks/useGameEvent.js:15` JSDoc says "Updates local state" too. *(Spec Compliance; also Concurrency, Contract, Logic. Medium.)*
- **[S2]** `src/hooks/useGameAction.js:30`: the `@example` still shows `buyGood('electronics', 10, 150)`. The price argument is now ignored, so the example teaches the caller-controlled price that F-20 removed. Change it to `buyGood('electronics', 10)`. *(Contract; also Logic, Spec. High.)*
- **[S3]** `tests/integration/state-ownership-safety-net.integration.test.js:277-284`: `view(r)` compares `{success, message, warning}`. Failures now carry `reason`, so both sides show `message: undefined` and facade-vs-engine failure text is no longer compared. Add `reason` to `view`. *(Contract. Medium.)*
- **[S4]** `tests/unit/dialogue-action-errors.test.js:28-31`: the mock failure still returns `message`, so the test runs the `'Unknown error'` path and only checks that the warning contains "action failed". Return `reason` and assert it is the warn call's second argument. *(Logic; also Contract. Medium.)*
- **[S5]** `src/features/dialogue/DialoguePanel.jsx:116` and `src/features/repair/RepairPanel.jsx:130`: no test renders a real failure `reason` in either panel. The only picker-failure test throws and so shows the fallback, and nothing matches "Free repair failed". If either panel read the wrong field again, every test would still pass. Add one storage-full picker test and one refused-free-repair test. *(Logic; also Contract, Spec. Medium.)*
- **[S6]** `tests/unit/finance-boundary-tests.test.js:62` (also 69, 81, 95): the tests buy `'water'`, which is not a commodity, and plant `currentSystemPrices.water = 10` to get past the new no-price guard, so they pass on a state production can never reach. Use `'grain'`. *(Logic. Medium.)*
- **[S7]** `paad/architecture-reviews/2026-11-27-tramp-freighter-architecture-report.md:450`: the F-20 status says the frozen safety net's expected values are unchanged. `jump-execution-safety-net.integration.test.js:68` actually went from `{success: true, error: null}` to `{success: true}`, which drops a key rather than renaming it. The same change is in `navigation-manager-jump.test.js:38` and `navigation-ux.integration.test.jsx:115`. Reword the status, or keep `reason: null` on success. *(Contract; also Spec. Medium.)*
- **[S8]** `tests/integration/save-load-compat-safety-net.integration.test.js:124-135`: the stage-0 check loops over `Object.values(loaded.quests)`. If quests load as `{}`, the loop runs zero times, against the test's own comment. Also assert that the quest IDs are present. *(Error Handling. Medium.)*
- **[S9]** `tests/integration/use-game-event-safety-net.integration.test.jsx:73-84`: the "after unmount" test cannot catch a missing unsubscribe. React 18 neither re-renders nor warns on updates to an unmounted fiber. Spy on `game.unsubscribe`, or count the listeners. *(Error Handling. Medium; confirming it would need a code change.)*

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

#### [OOSI1] Loan repay/request dialogue choices fail silently — backlog id: `df40e249`
- **File:** `src/game/game-dialogue.js:366-377`, reached from `repay_loan` / `request_loan` in `src/game/data/dialogue/*.js` (e.g. `zara-osman.js:244-256`)
- **Bug:** When a choice's action returns `{success: false, reason}`, `selectChoice` blocks the repGain and calls `console.warn`, but still returns `success: true` with no `warning`. The repay choice is gated only on `loanAmount > 0`. With fewer than 500 credits, `repayLoan` returns "Insufficient credits", the NPC thanks the player, and the loan stays unpaid.
- **Impact:** The player reasonably thinks the debt is cleared, and gets no feedback that it isn't.
- **Suggested fix:** Set `warning = actionResult.reason` on action failure (`DialoguePanel` already shows `result.warning`), and/or gate the repay choice on credits.
- **Confidence:** Medium
- **Found by:** Error Handling & Edge Cases (`claude-opus-5-5`)
- **Backlog status:** new

Classification note: line 377 is touched, but only to rename the logged field to match its producer. The silent failure predates the branch, so it was demoted under the cosmetic-touch rule.

### Out-of-Scope Suggestions

- **[OOSS1]** `src/game/state/managers/trading.js:101`: `sellGood` still credits the caller-supplied `salePrice`, while `buyGood` now reads the locked price itself. This is not a live bug, because TradePanel passes the locked price, but the trust is asymmetric: the next caller could open the hole. Backlog id: `39c95467` (new). *(Logic & Correctness, Contract & Integration; `claude-opus-5-5`)*

## Review Metadata

- **Agents dispatched:** 12 dispatches (2 instances per lens; partition A = `src/` diff, partition B = tests/docs diff)
  - Logic & Correctness: findings (A 2, B 6)
  - Error Handling & Edge Cases: findings (A 1, B 2)
  - Contract & Integration: findings (A 2, B 7)
  - Concurrency & State: findings (A 0, B 1)
  - Security: bailed: no-boundary (A and B)
  - Spec Compliance: findings (A 2, B 4)
- **Scope:** the 56 changed files, plus these adjacent files traced in Phase 1 step 6 (callers and callees of the changed functions):
  - `src/game/data/dialogue/*.js` (loan actions read in `selectChoice`)
  - `src/game/state/managers/event-system.js` (subscribe/unsubscribe for `useGameEvent`)
  - `src/game/constants.js` `EVENT_STATE_MAP`
  - `src/hooks/useGameAction.js` (`buyGood` doc example)
  - `src/hooks/useNavigationActions.js`
  - `src/context/GameContext.jsx`
  - the 39 `useGameEvent` consumers under `src/features`
  - `DEVELOPMENT.md`
  - sibling tests `tests/unit/dialogue-action-errors.test.js`, `tests/integration/state-ownership-safety-net.integration.test.js`, `tests/integration/dialogue-storage-picker.integration.test.jsx`
- **Raw findings:** 27 (before verification)
- **Verified findings:** 11 (after verification)
- **Filtered out:** 16. 13 were merged duplicates. 3 were rejected:
  - the subscribe gap being only partly closed is a disclosed tradeoff, not a defect;
  - clicking a disabled buy button is redundant, not misleading;
  - the `game-flow` ore price recomputation equals the locked price deterministically.
  The never-emitted `INTELLIGENCE_CHANGED` event is already in `docs/backlog.md`.
- **Out-of-scope findings:** 2 (Critical: 0, Important: 1, Suggestion: 1)
- **Out-of-scope additions:** 0
- **Backlog:** 2 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`; also mirrored to `docs/backlog.md` per `paad/config/paad.md`)
- **Steering files consulted:** CLAUDE.md, DEVELOPMENT.md, paad/config/paad.md
- **Intent sources consulted:** recent commit messages (6ce62212, 33489eda, 02dafb9c), F-20 section of `paad/architecture-reviews/2026-11-27-tramp-freighter-architecture-report.md`, `paad/logs/rethink.md`, `docs/backlog.md` diff, branch name
- **Verifier warnings:** none
- **Orchestrator notes:** the Verifier's minted backlog IDs did not match the specified hash. The IDs were recomputed as `sha1(file + symbol + bug-class + first-seen-date)`. The Verifier was given the orchestrator's condensed copies of each specialist report, not the raw text.
