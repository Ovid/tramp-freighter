# Out-of-Scope Findings Backlog

> **These items were flagged by `/agentic-review` as out of scope for the branch
> on which they were found.** They may be stale, may already have been fixed by other
> means, may no longer apply after refactors, or may simply have been judged not worth
> addressing. Verify each entry against the current code before acting on it. Entries
> are removed only when explicitly addressed — no automatic cleanup.

---


## `5e5bb5db` — Dead Math.random mocks remain in tip-pool-membership property test
- **File (at first sighting):** `tests/property/tip-pool-membership.property.test.js:47`
- **Symbol:** `<file-scope>`
- **Bug class:** Spec Compliance
- **Description:** The property test mocks Math.random "for deterministic behavior" in four places (lines ~47-49, 94-96, 141-143, 200-202), but NPCManager.getTip selects tips with SeededRandom and never calls Math.random, so the mock and its generated randomValue have no effect. Same pattern F-25 removed from tip-availability-rules.property.test.js.
- **Suggested fix:** Remove the four Math.random mock/restore blocks and the unused fc.float randomValue generator; assertions stay unchanged.
- **Confidence:** Medium
- **Found by:** Spec Compliance (`claude-opus-5-5`)
- **First seen:** 2026-12-10 on branch `ovid/architecture` at `3aeec3ec`
- **Last seen:** 2026-12-10 on branch `ovid/architecture` at `3aeec3ec`
- **Severity:** Suggestion
