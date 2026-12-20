# Out-of-Scope Findings Backlog

> **These items were flagged by `/agentic-review` as out of scope for the branch
> on which they were found.** They may be stale, may already have been fixed by other
> means, may no longer apply after refactors, or may simply have been judged not worth
> addressing. Verify each entry against the current code before acting on it. Entries
> are removed only when explicitly addressed — no automatic cleanup.

---

## `c0007ef2` — DEVELOPMENT.md names a Dev Admin clear-save button that does not exist
- **File (at first sighting):** `DEVELOPMENT.md:303`
- **Symbol:** `<file-scope>`
- **Bug class:** Logic
- **Description:** Step 3 of "Wiping a save during development" says the Dev Admin panel (gear icon) has a clear-save button. DevAdminPanel.jsx has no such control (only Clear All Cargo), and nothing in src removes the save key or clears localStorage. Developers are sent to a control that does not exist.
- **Suggested fix:** Remove the clear-save button sentence and keep the requireDevBuild text, or add a dev-only button that removes both the save key and the rejected-save key.
- **Confidence:** High
- **Found by:** Logic & Correctness (`claude-opus-5-5`), Spec Compliance (`claude-opus-5-5`)
- **First seen:** 2026-12-20 on branch `ovid/architecture` at `1e56945b`
- **Last seen:** 2026-12-20 on branch `ovid/architecture` at `1e56945b`
- **Severity:** Suggestion
