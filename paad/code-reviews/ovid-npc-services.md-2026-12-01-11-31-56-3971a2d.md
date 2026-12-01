# Agentic Code Review: ovid/npc-services.md

* **Date:** 2026-12-01 11:31:56
* **Model:** claude-opus-5-5
* **PAAD version:** 2.1.0
* **Branch:** ovid/npc-services.md -> main
* **Commit:** 3971a2dd86eea6600399e28066253389649ca510
* **Files changed:** 43 | **Lines changed:** +3061 / -85
* **Diff size category:** Large

## Executive Summary

The NPC services work (docking fees, Cole's interest discount, Zara's import bonus, Okonkwo's arrival gift, jettison) is solid. Every specialist found the core paths, including arrival flag handling, fee math, seeding and save defaults, to be correct. The one Important issue is a reputation farm in Cole's debt rules. It predates this branch, but this branch makes it matter: Cole's reputation now lowers interest. Borrowing and repaying (or paying in small chunks) earns Cole reputation without limit. The docking-fee shortfall adds one more way into the same loop. The rest are Suggestions, mostly sibling divergences around the new `buySystem` and sale-price rules and one jettison UI bug. Confidence is high: every finding was confirmed by reading the code. A pushback pass (see "Pushback revisions" below) corrected I1, removed S3 and merged S7 into S5.

## Critical Issues

None found.

## Important Issues

### [I1] Cole's reputation can be farmed through repayment, borrowing and the debt-cleared bonus
- **Status:** pre-existing, but fix it on this branch. This branch's interest discount makes farmed rep worth more, and the docking-fee shortfall adds another way into the loop. Decision recorded in `paad/adrs/0006-cole-repayment-rep-per-500-repaid.md`.
- **File:** `src/game/state/managers/debt.js`: `makePayment` (:293-340), `borrow` (:160-205); also `chargeStationFee` (:522-533) and `outcome.js:95-102` (fines), which both reopen a zero debt.
- **Bug:** three rep rules have no limit:
  - Every payment that brings debt to 0 grants `REP_DEBT_CLEARED_BONUS` (+15) (`debt.js:326-331`). No once-only guard exists.
  - Every payment grants `Math.max(1, floor(amount / REP_PER_CREDIT_DIVISOR))` (`debt.js:319-322`). The floor of 1 rewards splitting: ₡10,000 paid as 100 × ₡100 gives about +100, as 10 × ₡1000 about +20. The comment at `debt.js:313` ("splitting … gains nothing") is true for heat only.
  - Every `borrow()` grants `REP_BORROW_BONUS` (+1) (`debt.js:199`), with no cooldown.
- **Farms:**
  - Borrow ₡100 (`MIN_DRAW`, always available, `getMaxDraw` ≥ 200), repay at once: +17 for a ₡10 early-repayment fee. Clearing resets heat to 0, so no heat builds. Finance is open at every station (`StationMenu.jsx:125`).
  - A docking-fee shortfall or a fine can reopen the debt at no extra cost and lead into the same +15.
  - Paying real debt in ₡100 clicks: +1 per click at no extra cost.
- **Impact:** Cole goes from −20 to Family (20% interest discount, `TIER_DISCOUNTS`) cheaply. Rep is clamped to [−100, 100] with no rate limit (`npc.js:259-262`).
- **Fix:**
  - Payment rep comes from cumulative `totalRepaid`: `floor(newTotal / 500) − floor(oldTotal / 500)`. Splitting earns nothing extra, and no new saved field is needed.
  - `REP_DEBT_CLEARED_BONUS` is granted once per game, behind a saved `finance` flag that the save validator defaults (to `true` for saves with `totalRepaid > 0` and debt 0 already, else `false`).
  - `borrow()` grants no rep.
  - Tests: split vs. lump payment give equal rep; a second payoff gives no bonus; a borrow-repay cycle gives no net rep beyond the ₡500 rule.
- **Not bugs (corrected by pushback):**
  - Stale `lastInterestDay`/`nextCheckpoint` after a fee reopens debt are a deliberate known edge (`docs/plans/2026-12-01-npc-services.md:1394`). The early interest is at most about ₡1.
  - The reopened debt's first checkpoint does not penalise: `madePayments` is always true, because the clearing payment raised `totalRepaid` after the last checkpoint ran (`debt.js:392-400`).
- **Confidence:** High (verified by pushback)
- **Found by:** Logic & Correctness, Error Handling & Edge Cases (`claude-opus-5-5`); scope corrected in pushback

## Suggestions

- **[S1]** `src/game/state/managers/outcome.js:189-194`: `mergeSalvage` merges on good + `buyPrice` + not `missionId` and ignores `buySystem`. That breaks ADR 0005, and parts salvaged at Luyten's Star that join an earlier salvage stack earn Zara's import bonus (in the reverse order, imported units lose it). The file is untouched, but it was promoted to in-scope because this branch's import bonus makes the divergence matter. Fix: add `item.buySystem === state.player.currentSystem` to the `findIndex`. (Logic, Error Handling, Contract, Spec Compliance; 72)
- **[S2]** `src/game/state/managers/npc.js:475-479`: in `giveOkonkwoGift`, `qty = Math.min(size, getCargoRemaining())` can go negative when a −5 cargo upgrade sits on a full hold. Only `qty === 0` picks `NO_ROOM`, so the player sees a "Take this…" gift line when nothing was given. Fix: `Math.max(0, …)` or `qty <= 0`. (Error Handling; 72)
- **[S4]** `src/features/trade/TradePanel.jsx:414-415`: the hidden-cargo list still computes profit from `currentSystemPrices[stack.good]`, while the regular list now uses `getSalePrice(index)`. Imported hidden stacks at Luyten's Star therefore show less than they earn once moved. Fix: use one stack-based sale-price helper for both lists, or drop profit from the hidden list. (Logic, Contract; 62)
- **[S5]** `src/features/cargo/CargoManifestPanel.jsx:156` (row key), `:28-29` (per-control state): rows are keyed by index, and each `JettisonControl` holds its own `open`/`qty` state. Two forms can be open at once. A fully jettisoned stack is removed from the array (`game-trading.js:495-500`), so later rows shift up. An open form further down then belongs to a different row, with its typed qty kept, and confirming it throws away units of a good the player didn't pick (an over-large qty is refused, `ship.js:679-681`). Only the row heading shows the change: the form has no visible good name, only an `aria-label` (`:72-98`). **This also covers former S7** (focus loss): jettisoning the last row, emptying the Hidden section (`:305`), or a mission stack shifting into the slot (no control for `missionId`, `:188`) unmounts the focused control, and focus drops to the body. After a non-last full removal, focus lands on a button for a different good. Fix (one change): the panel holds a single open row as `{hidden, index, good}`. Only one form is open at a time. After any full-stack removal, or when no Jettison control remains at that index, the panel focuses its heading (`tabIndex={-1}` plus a ref, the pattern in `SystemPanel.jsx:72, 111-114, 219`). Tests must re-render with changed cargo, because the current test mocks `jettisonCargo` (`cargo-manifest-panel.test.jsx:41-44`). They should cover the last row removed, the Hidden section emptied, a mission stack shifting in, and a second form not opening. Unsettled: if `good|buyPrice|buySystem|missionId` is unique per row, keying by it would fix the shift at the source. (Error Handling; 62, raised to Important-adjacent by pushback: real cargo loss)
- **[S6]** `src/features/cargo/CargoManifestPanel.jsx:139`: "Total Value" sums only `cargo`, so it is less than the visible per-row values whenever the new Hidden compartment list is non-empty. Fix: `cargoValue([...cargo, ...hiddenCargo])`, or label the total as regular cargo only. (Logic; 60)

## Pushback revisions (2026-12-01)

A `/paad:pushback` pass checked each finding against the code.

- **I1:** rewritten. The stale-timer and missed-checkpoint claims were wrong (see "Not bugs" under I1). The real defect is the pre-existing rep farm across three rules. The author chose to fix it on this branch (not the backlog), using cumulative per-₡500 payment rep. Recorded as ADR 0006.
- **S3:** removed. Father Okonkwo has no `hidden` flag (`npc-data.js:208-211`), so `getNPCsAtSystem` and the system check agree for every save. With no reachable consequence, it isn't a finding.
- **S5/S7:** merged into S5 with one fix. Pushback found that the form's jump is visible only through the row heading, not the form (so S5 is not downgraded), and that S7 also fires when a mission stack shifts into the row.
- **S1, S2, S4, S6:** confirmed as written. S2 can happen because `cargoCapacity: -5` upgrades don't check that the hold fits.
- **Backlog:** nothing added. All findings are to be fixed on this branch.

## Review Metadata

- **Agents dispatched:** Logic & Correctness — findings (5, A:2 B:3); Error Handling & Edge Cases — findings (5, A:3 B:2); Contract & Integration — findings (3, A:2 B:1); Concurrency & State — findings (0, both instances clean); Security — bailed: no-boundary (both instances); Spec Compliance — findings (4, A:2 B:2)
- **Partitioning:** Large diff, 2 instances per lens (12 dispatches). A = game layer (`src/game/**`, `src/hooks/**`, their tests). B = UI layer (`src/App.jsx`, `src/features/**`, `css/panel/cargo-manifest.css`, their tests), with the called game-layer functions as context. Each specialist read its partition's diff from a file rather than inline.
- **Scope:** 43 changed files plus adjacent files from tracing: `src/game/state/managers/npc.js` (getServiceDiscount/getBestServiceDiscount, NPC storage transfer), `src/hooks/useNPCActions.js`, `src/hooks/useGameAction.js` (other `dock()` caller), `src/game/state/game-coordinator.js` (dock/addToCargoArray/updateHiddenCargo facades), `src/game/game-trading.js` (addCargoStack/removeFromCargoStack), `src/features/dev-admin/DevAdminPanel.jsx` (addToCargoArray caller), `src/game/state/event-state-map.js`, `src/game/state/managers/danger.js`, `src/game/utils/seeded-random.js`, `src/game/state/managers/save-load.js`, `src/features/refuel/RefuelPanel.jsx` and `src/features/repair/RepairPanel.jsx` (sibling discount users)
- **Raw findings:** 17 (before verification)
- **Verified findings:** 8 (after verification); 6 after pushback (S3 removed, S7 merged into S5)
- **Filtered out:** 9. Five were merged duplicates: salvage ×4 → 1, debt ×2 → 1, hidden-list price ×2 → 1. Four were rejected:
  - The jettison default of 1 is a deliberate UAT change (3971a2dd).
  - The Finance goodwill wording and the JSX rounding match the plan verbatim.
  - The Finance base rate with a relative "−10%" is the display the design asks for.
  - The deprecated `TradingSystem.addCargoStack` has no `src` callers.
- **Out-of-scope findings:** 0 (Critical: 0, Important: 0, Suggestion: 0)
- **Out-of-scope additions:** 0
- **Backlog:** 0 new entries added, 0 re-confirmed. Per `paad/config/paad.md`, the backlog of record is `docs/backlog.md`; `paad/code-reviews/backlog.md` is header-only.
- **Steering files consulted:** CLAUDE.md, DEVELOPMENT.md, paad/config/paad.md
- **Intent sources consulted:** docs/plans/2026-11-30-npc-services-design.md, docs/plans/2026-12-01-npc-services.md, paad/adrs/0005-cargo-stacks-merge-only-within-one-buy-system.md, recent commit messages (main..HEAD)
- **Verifier warnings:** none
