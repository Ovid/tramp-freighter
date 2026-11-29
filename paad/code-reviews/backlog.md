# Out-of-Scope Findings Backlog

> **These items were flagged by `/agentic-review` as out of scope for the branch
> on which they were found.** They may be stale, may already have been fixed by other
> means, may no longer apply after refactors, or may simply have been judged not worth
> addressing. Verify each entry against the current code before acting on it. Entries
> are removed only when explicitly addressed — no automatic cleanup.

---

## `5e631642` — validateSell accepts fractional or NaN quantity and non-integer stackIndex
- **File (at first sighting):** `src/game/state/managers/trading.js:143`
- **Symbol:** `validateSell`
- **Bug class:** Logic
- **Description:**
```text
validateSell only guards quantity with quantity &lt;= 0, so a fractional quantity (sellGood(0, 0.5) leaves 9.5 units) or NaN (NaN written into credits) passes. stackIndex is range-checked but not checked as a whole number, so a non-integer index makes cargo[stackIndex] undefined and the check throws on stack.missionId instead of refusing. validateBuy already requires a positive whole number. Pre-existing in main's sellGood; panels never send these values.
```
- **Suggested fix:**
```text
Reuse the positive-whole-number check (Number.isInteger and &gt; 0) for quantity and stackIndex, and refuse when cargo[stackIndex] is missing.
```
- **Confidence:** Medium
- **Found by:** Logic & Correctness, Spec Compliance (`claude-opus-5-5`)
- **First seen:** 2026-11-29 on branch `ovid/architecture` at `184f5ee1`
- **Last seen:** 2026-11-29 on branch `ovid/architecture` at `184f5ee1`
- **Severity:** Suggestion
