# Out-of-Scope Findings Backlog

> **These items were flagged by `/agentic-review` as out of scope for the branch
> on which they were found.** They may be stale, may already have been fixed by other
> means, may no longer apply after refactors, or may simply have been judged not worth
> addressing. Verify each entry against the current code before acting on it. Entries
> are removed only when explicitly addressed — no automatic cleanup.

---

## `4ce957f8` — Every distress call shows "Unknown Emergency" as its type
- **File (at first sighting):** `src/game/state/managers/distress.js:61`
- **Symbol:** `buildDistressCall`
- **Bug class:** Logic
- **Description:**
```text
buildDistressCall() always sends type 'civilian_distress', but danger.distress.callType has options only for mechanical, medical, pirate, navigation, and general. Every call falls to 'other' and shows "Unknown Emergency", in every language. The five named types are never generated.
```
- **Suggested fix:**
```text
In every catalog, rename the unused 'general' option to 'civilian_distress' and drop the other unused options. In DistressCallPanel.jsx, use distressCall.type without the 'general' fallback. Then remove the note in docs/npcs.md and the entry in docs/backlog.md.
```
- **Confidence:** High
- **Found by:** Spec Compliance (`claude-opus-5-6`)
- **First seen:** 2026-12-22 on branch `ovid/spanish` at `08022596`
- **Last seen:** 2026-12-22 on branch `ovid/spanish` at `08022596`
- **Severity:** Suggestion

## `b309a9d5` — docs/npcs.md blames formatCallType(), which no longer exists
- **File (at first sighting):** `docs/npcs.md:552`
- **Symbol:** `<file-scope>`
- **Bug class:** Spec Compliance
- **Description:**
```text
"Inconsistencies Found" item 1 blames formatCallType() in DistressCallPanel.jsx for the "Unknown Emergency" label. Commit 5581a98d replaced that function with the catalog message danger.distress.callType. The fault itself is still real (see 4ce957f8).
```
- **Suggested fix:**
```text
Delete the note when 4ce957f8 is fixed. Until then, say that danger.distress.callType has no civilian_distress option in any catalog, and drop the formatCallType() reference.
```
- **Confidence:** Medium
- **Found by:** Spec Compliance (`claude-opus-5-6`)
- **First seen:** 2026-12-22 on branch `ovid/spanish` at `08022596`
- **Last seen:** 2026-12-22 on branch `ovid/spanish` at `08022596`
- **Severity:** Suggestion
