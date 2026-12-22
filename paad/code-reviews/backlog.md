# Out-of-Scope Findings Backlog

> **These items were flagged by `/agentic-review` as out of scope for the branch
> on which they were found.** They may be stale, may already have been fixed by other
> means, may no longer apply after refactors, or may simply have been judged not worth
> addressing. Verify each entry against the current code before acting on it. Entries
> are removed only when explicitly addressed — no automatic cleanup.

---

## `f65cf9ee` — Crash messages for panels are drawn behind the star map or station screen
- **File (at first sighting):** `src/components/ErrorBoundary.jsx:33`
- **Symbol:** `ErrorFallback`
- **Bug class:** Error Handling
- **Description:**
```text
The shared crash fallback is an unpositioned block in normal flow. The star map container is absolutely positioned at z-index 1 with an opaque canvas, and the docked screen is fixed and opaque, so either one paints over it. When a station panel, the system panel, or a narrative event throws, the player sees no message and no Close or Reload button. Main has the same fault through the map canvas.
```
- **Suggested fix:**
```text
In ErrorBoundary.module.css, give .fallback position: relative and z-index: var(--z-panel).
```
- **Confidence:** High
- **Found by:** Verifier, from Error Handling & Edge Cases (`claude-opus-5-6`)
- **First seen:** 2026-12-22 on branch `ovid/redesign` at `1d04f383`
- **Last seen:** 2026-12-22 on branch `ovid/redesign` at `1d04f383`
- **Severity:** Suggestion
