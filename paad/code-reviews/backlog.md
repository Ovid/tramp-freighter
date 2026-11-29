# Out-of-Scope Findings Backlog

> **These items were flagged by `/agentic-review` as out of scope for the branch
> on which they were found.** They may be stale, may already have been fixed by other
> means, may no longer apply after refactors, or may simply have been judged not worth
> addressing. Verify each entry against the current code before acting on it. Entries
> are removed only when explicitly addressed — no automatic cleanup.

---

## `39c95467` — sellGood trusts the caller-supplied sale price while buyGood reads the locked market price
- **File (at first sighting):** `src/game/state/managers/trading.js:101`
- **Symbol:** `sellGood`
- **Bug class:** Logic
- **Description:**
  ```text
  sellGood(stackIndex, quantity, salePrice) credits quantity * salePrice after only a Number.isFinite check. buyGood now reads the locked currentSystemPrices itself so the charge is never a caller's number. The only producer (TradePanel) passes the locked price today, so this is an asymmetric-trust invariant hole: a future caller or stale render could credit an arbitrary amount, and the UI lookup and manager lookup can drift.
  ```
- **Suggested fix:**
  ```text
  Drop the salePrice parameter and read getCurrentSystemPrices()[stack.good] inside sellGood, mirroring buyGood; update useTradeActions, the coordinator facade and TradePanel callers.
  ```
- **Confidence:** Medium
- **Found by:** Logic & Correctness (`claude-opus-5-5`), Contract & Integration (`claude-opus-5-5`)
- **First seen:** 2026-11-29 on branch `ovid/architecture` at `02dafb9c`
- **Last seen:** 2026-11-29 on branch `ovid/architecture` at `02dafb9c`
- **Severity:** Suggestion
