# Agentic Code Review: ovid/test-roadmap

* **Date:** 2026-12-31 16:15:27
* **Model:** claude-opus-5-6
* **PAAD version:** 2.1.0
* **Branch:** ovid/test-roadmap -> main
* **Commit:** e2c5bf59cc0a2c78bc6371b86bd2ced373db8f5a
* **Files changed:** 26 | **Lines changed:** +1122 / -605
* **Diff size category:** Large

## Executive Summary

Phases 4, 5, and 6 of the test roadmap do what they set out to do, with no change to the game's code and no lost coverage found from the deleted tests. There is one problem to fix on this branch: the new books-balance test never buys tritium or electronics, so two of the six goods never enter its ledger. Confidence is high: the gap was reproduced in a scratch copy, and the fix was tried there.

## Critical Issues

None found.

## Important Issues

None found.

## Suggestions

- **[S1]** `tests/property/books-balance.property.test.js:287`: the `buy` action can never buy tritium or electronics, and the test doesn't notice. Details and the fix are below. (High; Error Handling & Edge Cases, `claude-opus-5-6`)

### Details for S1

`buy` takes both the good and the quantity from `n`. The good is `n % 6`, and `aroundLimit` (line 240) chooses the kind of quantity by `n % 3`, so each good always gets the same kind:

| Goods | Quantity asked for |
|---|---|
| grain, parts | 1 to 20 |
| ore, medicine | exactly the free space, or 1 when the hold is full |
| tritium, electronics | one more than the free space, or 1 when the hold is full |

The game refuses any purchase that doesn't fit, so tritium and electronics are refused every time. The check at the end that everything happened still passes, because buying any other good counts as `buy`.

Tritium is the only good restricted across dangerous zones, and electronics the only one restricted across safe zones. So `fence` never succeeds in a dangerous zone, or in a safe zone outside the core systems. In those places, `seizure` never takes the player's own goods from the regular hold. A bookkeeping bug limited to those goods or zones would pass.

Suggested fix, in three places:

```js
// in buy: other digits than aroundLimit's, or each good gets one kind of amount
const good = pick(COMMODITY_TYPES, Math.floor(n / 3));

// in buy, after move(...)
books.seen.add(good);

// in the required list at the end
...COMMODITY_TYPES,
```

Tried in a scratch copy. With only the last two changes, the test fails. With all three, it passed 25 runs of 25.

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

- **[OOSS1]** `docs/plans/2026-02-21-cole-debt-system-design.md:150`, backlog id `4db7f278` (new): "Debt invariants" says that Cole's cut of a sale is `ceil(revenue × lien rate)`. Since b740159d (2026-12-21) it is taken from the profit, never below 0, and `docs/balance-log.md` records the change. `cole-debt.property.test.js` cites this section as the rule it checks, so a reader could take the correct code for a bug. Fix: say `ceil(profit × lien rate)` for a sale, and `ceil(pay × lien rate)` for a job. The same formula at lines 82-86 is part of the original design, so changing it is optional. (Medium; Spec Compliance, `claude-opus-5-6`)

## Review Metadata

- **Agents dispatched:** two instances of each lens (12), each with half of the diff. Half A was the property tests, `tests/random-play.js`, the encounter, repair, refuel, and cannibalize tests, and the documents. Half B was the job, job board, and passenger tests.
  - Logic & Correctness: A findings (0), B findings (0)
  - Error Handling & Edge Cases: A findings (1), B findings (0)
  - Contract & Integration: A findings (0), B findings (0)
  - Concurrency & State: A findings (0), B findings (0)
  - Security: A bailed: no-boundary, B bailed: no-boundary
  - Spec Compliance: A findings (1), B findings (0)
  - Language (all): NOT DISPATCHED: the developer asked to skip them, and this diff changes no catalog
  - Verifier: one instance
- **Scope:** all 26 changed files. Adjacent files, traced from what the tests call:
  - `src/game/state/game-coordinator.js`, `src/game/mission-generator.js`, `src/game/game-trading.js`, `src/game/utils/` `credits.js`, `restricted-goods.js`, and `src/game/constants/` `missions.js`, `npcs.js`, `economy.js`, `ship.js`, `navigation.js`
  - Managers: `mission.js`, `debt.js`, `trading.js`, `outcome.js`, `ship.js`, `ship-loss.js`, `repair.js`, `refuel.js`, `npc.js`, `npc-favors.js`, `navigation.js`, `time.js`, `events.js`, `danger.js`, `encounter-trigger.js`, `inspection.js`
  - Tests: `tests/test-utils.js`, and the tests that import `tests/random-play.js`
- **Checks run:** the 19 changed test files that still exist pass (306 tests). The unchanged books-balance test passed 100 runs of 100, so no random failure was seen. `make all` was not run. The roadmap's "all caught" claims were not re-run.
- **Raw findings:** 2 (before verification)
- **Verified findings:** 2 (after verification)
- **Filtered out:** 0. The verifier dropped one part of each finding; see `paad/logs/agentic-review.md`.
- **Out-of-scope findings:** 1 (Critical: 0, Important: 0, Suggestion: 1)
- **Out-of-scope additions:** 0
- **Backlog:** 1 new entry added, 0 re-confirmed (see `paad/code-reviews/backlog.md`). Also added to `docs/backlog.md`.
- **Steering files consulted:** `CLAUDE.md`, `DEVELOPMENT.md` (testing parts), `paad/config/paad.md`, `paad/config/agentic-review.md`, `paad/config/test-roadmap.md`
- **Intent sources consulted:** the Decisions and Phases 4 to 6 of `paad/test-roadmap/test-roadmap.md`, rules R4 to R7 and weak tests W25 to W48 in `test-suite-analysis.md`, F1 in `test-roadmap-findings.md`, `docs/plans/2026-02-21-cole-debt-system-design.md`, and the branch's commit messages
- **Verifier warnings:** none
