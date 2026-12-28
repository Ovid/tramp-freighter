# Agentic Code Review: ovid/consequences

* **Date:** 2026-12-28 18:56:59
* **Model:** claude-opus-5-6
* **PAAD version:** 2.1.0
* **Branch:** ovid/consequences -> main
* **Commit:** d95bed305161b0deddf42d5a4aaf9fcb020a213b
* **Files changed:** 188 | **Lines changed:** +5500 / -1369
* **Diff size category:** Large

## Executive Summary

Nothing critical or important was found. This is the second review of the branch: the fixes made after the first one (at d9960d71) are right, and the rules for losing, rescuing, billing, and deleting held up again under every lens. Four small, in-scope suggestions remain: a rounding mismatch at 20%, prices that go stale during the rescue, a wrong event reading in the balance harness, and one Spanish line.

## Critical Issues

None found.

## Important Issues

None found.

## Suggestions

All found by `claude-opus-5-6`.

- **[S1]** `src/game/state/managers/navigation.js:180` (`#forecastWear`), `src/features/navigation/SystemPanel.jsx:78-86`: the jump screen calls a system critical at a rounded 20%, but the wear rule (`src/game/game-navigation.js:17-21`) and the repair checks (`src/game/state/managers/repair.js:301-309, 366, 375, 398, 435`) compare the raw condition. Above 20 and below 20.5, a broke captain is told that the system is critical and must confirm the jump, while the free patch is refused as "not critically damaged". Confirmed at 20.25. It needs a quirk or an upgrade to occur, and is rare. Use one shared check on `Math.round(condition)` everywhere, and correct Task 2 of the plan, which says "unrounded". Medium; Contract & Integration B, Spec Compliance A (Contract)
- **[S2]** `src/game/state/managers/ship-loss.js:154` (`#passDays`): the prices locked on arrival stay locked through the rescue's 21 days, while `dock()` (`navigation.js:378-390`) records the new day's prices in price knowledge. Market Data and Trade then disagree until Trade is opened (they differed in 100 of 100 forced rescues), and Trade can show an event's banner without its prices, or the reverse. Holding arrival prices is the documented rule, so this is a rules decision: lock the prices again after the rescue's days, or say in the spec that they hold. ADR 0020's list of ways that days pass without a jump needs the rescue either way. Medium; Logic & Correctness B (Logic)
- **[S3]** `tests/balance/harness.js:190`: `pricedUnder` is read after `executeJump`, which now also runs the 21-day rescue, so an event that ended meanwhile is missed and its prices are remembered as the station's normal ones. It happened in 3 of 30 `rescued` careers and moves the payoff day in two of them; the band still passes. Set it in a `JUMP_COMPLETED` subscription, then run `make balance` and correct the `rescued` row in `docs/balance-log.md`. High; Logic & Correctness B (Logic)
- **[S4]** `src/i18n/locales/es/ship-loss.js:36` (`shipLoss.bill.defaulted`): "Te lo hizo: {npc}" reads as "{npc} did it to you", not as the lender. "No devolviste a tiempo tu préstamo. Prestamista: {npc}." Medium; Language (es) (Translation)

## Out-of-Scope Additions

> **Handoff instructions for any agent processing this report:** The entries below are code this branch added that the spec did not promise. They may be legitimate "while I'm here" fixes for issues exposed by this work, or scope creep that should live in a separate PR. Do **not** assume they should stay on this branch, and do **not** assume they should be reverted. Present them to the user **as a single batched ask**: "These M additions weren't promised by the spec — keep, split into a separate PR, or revert?" The user decides per item.
>
> Out-of-scope additions are flagged for this PR only — they do not persist to either backlog.

### [OOSA1] The save loader refuses a job whose destination is not a number
- **File:** `src/game/state/save-structure.js:842-843` (`hasUsableTerms`)
- **Addition:** Commit 797ff248 refuses a saved job whose `requirements.destination` is present but not a number. The last review listed the same item, also as OOSA1; it is repeated because the code is still here.
- **Suggested intent source:** the design spec and the plan
- **Confidence:** High
- **Found by:** Spec Compliance A (`claude-opus-5-6`)
- **Bug class:** Spec Compliance

## Review Metadata

- **Agents dispatched:** two instances of each lens (A: game rules, state, saves, and their tests; B: screens, text, styles, balance harness, docs, and their tests), one per language, and a verifier
  - Logic & Correctness: findings (A 0, B 2)
  - Error Handling & Edge Cases: findings (A 0, B 0)
  - Contract & Integration: findings (A 0, B 1)
  - Concurrency & State: findings (A 0, B 0); B did not read the unit tests after `encounter-choice-risks`
  - Security: findings (A 0, B 0); B scanned the seven translated catalogs and the tests for patterns and did not read them line by line
  - Spec Compliance: findings (A 2, B 0)
  - Language (de): findings (0)
  - Language (es): findings (1)
  - Language (fr): findings (0)
  - Language (id): findings (0)
  - Language (ja): findings (0)
  - Language (pt-BR): findings (0)
  - Language (zh-Hans): findings (0)
- **Scope:** the 188 changed files, except the earlier review and the logs under `paad/`, and these adjacent files (callers and callees of the changed code): `src/features/danger/{DistressCallPanel,MechanicalFailurePanel,OutcomePanel}.jsx`, `src/features/station/StationMenu.jsx`, `src/components/Modal.jsx`, `src/hooks/{useJumpValidation,useGameEvent}.js`, `src/persistence-lifecycle.js`, `src/game/engine/wormholes.js`, `src/game/utils/standing.js`, `src/game/state/managers/{combat,inspection,time,encounter-trigger,event-engine,npc-favors,repair,base-manager,state}.js`
- **Raw findings:** 6 (before verification)
- **Verified findings:** 5 (after verification)
- **Filtered out:** 1, merged into S1. None rejected outright; S2 was rejected in part (see `paad/logs/agentic-review.md`)
- **Out-of-scope findings:** 0 (Critical: 0, Important: 0, Suggestion: 0)
- **Out-of-scope additions:** 1
- **Backlog:** 0 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`)
- **Steering files consulted:** `CLAUDE.md`, `DEVELOPMENT.md`, `paad/config/paad.md`, `paad/config/agentic-review.md`
- **Intent sources consulted:** `docs/superpowers/specs/2026-12-28-ship-loss-design.md`, `docs/superpowers/plans/2026-12-28-ship-loss.md`, ADRs 0021 and 0022, commit messages
- **Verifier warnings:** none
