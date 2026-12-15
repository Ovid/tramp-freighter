# Out-of-Scope Findings Backlog

> **These items were flagged by `/agentic-review` as out of scope for the branch
> on which they were found.** They may be stale, may already have been fixed by other
> means, may no longer apply after refactors, or may simply have been judged not worth
> addressing. Verify each entry against the current code before acting on it. Entries
> are removed only when explicitly addressed — no automatic cleanup.

---



## `4a89acbc` — finance-panel test stubs getDebtInfo with a partial shape, panel renders NaN and undefined
- **File (at first sighting):** `tests/unit/finance-panel.test.jsx:19`
- **Symbol:** `makeDebtInfo`
- **Bug class:** Contract
- **Description:** makeDebtInfo returns a getDebtInfo shape without nextCheckpoint, heat, heatTier and earlyRepaymentFeeRate. The real DebtManager.getDebtInfo returns them and FinancePanel.jsx reads them (lines 96, 149, 178), so every test with debt above zero renders "Next check-in: NaN days" and "undefined (undefined/100)", and none shows the early-repayment warning. The tests pass because nothing asserts those rows, and the stub can drift from the real contract unnoticed. Predates the branch (main served the same object through a hook mock).
- **Suggested fix:** Build the stub from the real return value, `({ ...game.debtManager.getDebtInfo(), ...overrides })`, or drop the default getDebtInfo spy and set debt state on game.state.
- **Confidence:** Medium
- **Found by:** Contract & Integration (`claude-opus-5-5`)
- **First seen:** 2026-12-15 on branch `ovid/mock-me-amadeus` at `b479eb90`
- **Last seen:** 2026-12-15 on branch `ovid/mock-me-amadeus` at `b479eb90`
- **Severity:** Suggestion
