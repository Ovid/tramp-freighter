# Out-of-Scope Findings Backlog

> **These items were flagged by `/agentic-review` as out of scope for the branch
> on which they were found.** They may be stale, may already have been fixed by other
> means, may no longer apply after refactors, or may simply have been judged not worth
> addressing. Verify each entry against the current code before acting on it. Entries
> are removed only when explicitly addressed — no automatic cleanup.

---

## `0f59a4ec` — Fuel units shown with a percent sign across the game
- **File (at first sighting):** `src/features/danger/CombatPanel.jsx:331`
- **Symbol:** `<file-scope>`
- **Bug class:** Contract
- **Description:** Fuel is stored in units (capacity 150 with the Extended Fuel Tank), but fuel gauges and fuel costs on many screens print the unit count with a "%" sign. Deferred from the `ovid/effects` review (finding S2): changing the unit the player sees touches every fuel display at once. Full site list in `docs/backlog.md`, "Fuel costs read as percent but are units".
- **Suggested fix:** Pick one player-facing unit and apply it at the calculation layer for every site in one change.
- **Confidence:** High
- **Found by:** Spec Compliance (`claude-opus-5-5`)
- **First seen:** 2026-12-02 on branch `ovid/effects` at `039fdc41`
- **Last seen:** 2026-12-02 on branch `ovid/effects` at `039fdc41`
- **Severity:** Suggestion
