# Out-of-Scope Findings Backlog

> **These items were flagged by `/agentic-review` as out of scope for the branch
> on which they were found.** They may be stale, may already have been fixed by other
> means, may no longer apply after refactors, or may simply have been judged not worth
> addressing. Verify each entry against the current code before acting on it. Entries
> are removed only when explicitly addressed — no automatic cleanup.

---

## `ee8e21a7` — Dev Admin fuel setter caps at 100, ignoring Extended Tank capacity
- **File (at first sighting):** `src/features/dev-admin/DevAdminPanel.jsx:242`
- **Symbol:** `handleSetFuel`
- **Bug class:** Logic
- **Description:** handleSetFuel only calls game.setFuel when amount is between 0 and 100, and the fuel input has max="100". With the Extended Fuel Tank fitted (capacity 150), StateManager.updateFuel accepts up to getFuelCapacity(), but Dev Admin silently ignores values 101-150 and gives no feedback. Predates the label change from "Fuel (%):" to "Fuel:". Sibling of the Repair All setFuel(100) entry in docs/backlog.md.
- **Suggested fix:** Read capacity with useGameEvent(EVENT_NAMES.FUEL_CAPACITY_CHANGED) and use it for the guard and the input max, or drop the UI bound and let updateFuel validate. Apply the same capacity to handleRepairAll.
- **Confidence:** Medium
- **Found by:** Logic & Correctness, Error Handling, Contract & Integration, Spec Compliance (`claude-opus-5-5`)
- **First seen:** 2026-12-05 on branch `ovid/fuel-units` at `a6a0ce9`
- **Last seen:** 2026-12-05 on branch `ovid/fuel-units` at `a6a0ce9`
- **Severity:** Suggestion
