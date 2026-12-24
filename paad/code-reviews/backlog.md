# Out-of-Scope Findings Backlog

> **These items were flagged by `/agentic-review` as out of scope for the branch
> on which they were found.** They may be stale, may already have been fixed by other
> means, may no longer apply after refactors, or may simply have been judged not worth
> addressing. Verify each entry against the current code before acting on it. Entries
> are removed only when explicitly addressed — no automatic cleanup.

---

## `9b72cf89` — The dialogue engine's overview documents signatures that omit the required game argument
- **File (at first sighting):** `src/game/game-dialogue.js:10`
- **Symbol:** `<file-scope>`
- **Bug class:** Spec Compliance
- **Description:**
```text
The @fileoverview documents showDialogue(npcId, nodeId) and selectChoice(npcId, choice). The real functions also need the dialogue API as their third argument (game) and read it at once, so a call written from the overview throws. It also lists the file's functions, integration points, and error handling, which CLAUDE.md's Style rule forbids.
```
- **Suggested fix:**
```text
Replace the overview with: "Runs NPC conversations: works out what an NPC says and which replies the player may choose, and applies the reply chosen. DialogueManager holds the current conversation."
```
- **Confidence:** Medium
- **Found by:** Spec Compliance (`claude-opus-5-6`)
- **First seen:** 2026-12-24 on branch `ovid/fileoverview` at `04cc2d3a`
- **Last seen:** 2026-12-24 on branch `ovid/fileoverview` at `04cc2d3a`
- **Severity:** Suggestion
