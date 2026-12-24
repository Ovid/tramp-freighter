# Out-of-Scope Findings Backlog

> **These items were flagged by `/agentic-review` as out of scope for the branch
> on which they were found.** They may be stale, may already have been fixed by other
> means, may no longer apply after refactors, or may simply have been judged not worth
> addressing. Verify each entry against the current code before acting on it. Entries
> are removed only when explicitly addressed — no automatic cleanup.

---

## `aefd929b` — OutcomeCapabilities says every mutator goes through the coordinator facade, but three do not
- **File (at first sighting):** `src/game/state/managers/outcome.js:21`
- **Symbol:** `<file-scope>`
- **Bug class:** Logic
- **Description:**
```text
The typedef's doc says every mutator routes through the GameCoordinator facade. updateFuel, updateCredits, and updateDebt are wired straight to their managers, because the facade's copies throw outside a dev build. The comment beside the wiring in game-coordinator.js says so. Changing the wiring to match the typedef would make outcomes throw partway through in production.
```
- **Suggested fix:**
```text
Delete the sentence from the typedef. The comment above new OutcomeManager in game-coordinator.js already states the rule and its exception.
```
- **Confidence:** High
- **Found by:** Logic & Correctness, Contract & Integration (`claude-opus-5-6`)
- **First seen:** 2026-12-24 on branch `ovid/comments` at `d2d8504d`
- **Last seen:** 2026-12-24 on branch `ovid/comments` at `d2d8504d`
- **Severity:** Suggestion

## `1e03d60d` — Two docs/backlog.md entries describe problems that are already fixed
- **File (at first sighting):** `docs/backlog.md:654`
- **Symbol:** `<file-scope>`
- **Bug class:** Contract
- **Description:**
```text
The entry on numeric React keys in App's main element was fixed by 636bec1a, which prefixed both keys. The second paragraph of the entry on the event bus skipping a subscriber says event-system.js points to constants.js for new events, but its warning names event-names.js.
```
- **Suggested fix:**
```text
Delete the numeric React keys entry, and the paragraph of the event bus entry that begins "The same file's comment and warning text". Keep the rest of the event bus entry.
```
- **Confidence:** High
- **Found by:** Contract & Integration (`claude-opus-5-6`)
- **First seen:** 2026-12-24 on branch `ovid/comments` at `d2d8504d`
- **Last seen:** 2026-12-24 on branch `ovid/comments` at `d2d8504d`
- **Severity:** Suggestion
