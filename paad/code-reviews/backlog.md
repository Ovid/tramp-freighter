# Out-of-Scope Findings Backlog

> **These items were flagged by `/agentic-review` as out of scope for the branch
> on which they were found.** They may be stale, may already have been fixed by other
> means, may no longer apply after refactors, or may simply have been judged not worth
> addressing. Verify each entry against the current code before acting on it. Entries
> are removed only when explicitly addressed — no automatic cleanup.

---

## `df075cb9` — Capability doc says applyTradeWithholding takes the lien, but it only computes and counts it
- **File (at first sighting):** `src/game/state/managers/trading.js:46`
- **Symbol:** `<file-scope>`
- **Bug class:** Contract
- **Description:**
```text
The TradingCapabilities doc says applyTradeWithholding "Takes Cole's lien from the credits it is charged on". DebtManager.applyWithholding only returns { withheld } and adds to the creditsWithheld stat; _completeSale and the job payout in mission.js subtract it themselves. Someone trusting the doc could credit full revenue on a new kind of sale, or drop the subtraction as a double charge.
```
- **Suggested fix:**
```text
Change the description to: Returns Cole's cut of `liened` and counts it in the stats; the caller takes the money
```
- **Confidence:** Medium
- **Found by:** Contract & Integration (`claude-opus-5-6`)
- **First seen:** 2026-12-24 on branch `ovid/comments` at `e1846185`
- **Last seen:** 2026-12-24 on branch `ovid/comments` at `e1846185`
- **Severity:** Suggestion
