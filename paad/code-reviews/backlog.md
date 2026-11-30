# Out-of-Scope Findings Backlog

> **These items were flagged by `/agentic-review` as out of scope for the branch
> on which they were found.** They may be stale, may already have been fixed by other
> means, may no longer apply after refactors, or may simply have been judged not worth
> addressing. Verify each entry against the current code before acting on it. Entries
> are removed only when explicitly addressed — no automatic cleanup.

---

## `9c18fb92` — DangerWarningDialog keeps a hand-written default factions object
- **File (at first sighting):** `src/features/danger/DangerWarningDialog.jsx:61`
- **Symbol:** `DangerWarningDialog`
- **Bug class:** Contract
- **Description:** Before FACTION_REP_CHANGED fires, the dialog falls back to a literal { authorities: 0, traders: 0, outlaws: 0, civilians: 0 }. The canonical default shape now lives in createDefaultFactions() (state-validators.js), built from FACTION_CONFIG. Values agree today; the copy will drift if factions or their initial values change. Overlaps docs/backlog.md "Danger warning hand-builds a partial game state".
- **Suggested fix:** Use factions || createDefaultFactions(), or replace the hand-built state with a coordinator getter such as previewEncounterChances(systemId).
- **Confidence:** Medium
- **Found by:** Contract & Integration (`claude-opus-5-5`)
- **First seen:** 2026-11-30 on branch `ovid/dead-or-duplicated` at `b2b001b`
- **Last seen:** 2026-11-30 on branch `ovid/dead-or-duplicated` at `b2b001b`
- **Severity:** Suggestion
