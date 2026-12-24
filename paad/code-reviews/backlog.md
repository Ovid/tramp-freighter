# Out-of-Scope Findings Backlog

> **These items were flagged by `/agentic-review` as out of scope for the branch
> on which they were found.** They may be stale, may already have been fixed by other
> means, may no longer apply after refactors, or may simply have been judged not worth
> addressing. Verify each entry against the current code before acting on it. Entries
> are removed only when explicitly addressed — no automatic cleanup.

---

## `8ef1a0b5` — A held Enter on New Game submits the ship-naming dialog before the player sees it
- **File (at first sighting):** `src/features/title-screen/ShipNamingDialog.jsx:47`
- **Symbol:** `handleKeyDown`
- **Bug class:** Error Handling
- **Description:**
```text
The name field submits on every Enter keydown and does not check event.repeat. Enter on New Game (or on OK in the confirmation) opens this dialog and focuses the field, so the first repeat of a held key submits the empty name. The ship is called Serendipity, the story goes unread, and the ship cannot be renamed later. useFocusTrap only calls preventDefault() on the repeats, which does not stop a handler that acts on keydown itself. main behaves the same.
```
- **Suggested fix:**
```text
In handleKeyDown, submit only when e.key === 'Enter' && !e.repeat. Add a test that presses Enter on New Game, sends a repeat to the focused field, and expects the dialog to stay open.
```
- **Confidence:** High
- **Found by:** Error Handling & Edge Cases, Contract & Integration (`claude-opus-5-6`)
- **First seen:** 2026-12-24 on branch `ovid/matrix` at `1c316980`
- **Last seen:** 2026-12-24 on branch `ovid/matrix` at `1c316980`
- **Severity:** Suggestion
