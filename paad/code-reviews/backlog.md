# Out-of-Scope Findings Backlog

> **These items were flagged by `/agentic-review` as out of scope for the branch
> on which they were found.** They may be stale, may already have been fixed by other
> means, may no longer apply after refactors, or may simply have been judged not worth
> addressing. Verify each entry against the current code before acting on it. Entries
> are removed only when explicitly addressed — no automatic cleanup.

---

## `c1734541` — migrateFromV5ToV6 guards NPC storedCargo with a null check instead of listOrEmpty
- **File (at first sighting):** `src/game/state/state-validators.js:1286`
- **Symbol:** `migrateFromV5ToV6`
- **Bug class:** Spec Compliance
- **Description:** The 5.0 to 6.0 migration collects NPC stored stacks with `npcStates.flatMap((npc) => npc?.storedCargo ?? [])`, while the neighbouring `ship.cargo` and `ship.hiddenCargo` spreads use `listOrEmpty`. A truthy non-array `storedCargo` is pushed through `flatMap` as a single element and passed to `scaleCreditFields`. That does no harm, and validation then refuses the save by name, but it contradicts the stated rule that migrations skip entries of the wrong type.
- **Suggested fix:** Use `npcStates.flatMap((npc) => listOrEmpty(npc?.storedCargo))` and add a save-stack-checks case for a 5.0.0 save whose `storedCargo` is not a list.
- **Confidence:** Medium
- **Found by:** Spec Compliance (`claude-opus-5-5`)
- **First seen:** 2026-12-07 on branch `ovid/architecture` at `28788ae1`
- **Last seen:** 2026-12-07 on branch `ovid/architecture` at `28788ae1`
- **Severity:** Suggestion
