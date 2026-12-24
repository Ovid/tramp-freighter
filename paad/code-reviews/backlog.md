# Out-of-Scope Findings Backlog

> **These items were flagged by `/agentic-review` as out of scope for the branch
> on which they were found.** They may be stale, may already have been fixed by other
> means, may no longer apply after refactors, or may simply have been judged not worth
> addressing. Verify each entry against the current code before acting on it. Entries
> are removed only when explicitly addressed — no automatic cleanup.

---

## `d0a11d47` — A kidnapping closes a job board without telling the player
- **File (at first sighting):** `src/game/state/managers/mission.js:709`
- **Symbol:** `failMissionById`
- **Bug class:** Logic
- **Description:**
```text
failMissionById drops the bannedFrom that failMission returns and queues no pendingFailureNotices entry, unlike the missed-deadline and lost-cargo paths. The player loses the board for 30 days and learns it only by opening the board.
```
- **Suggested fix:**
```text
Queue a notice with bannedFrom and a kidnapped flag, add the flag to the notice type, and give StationMenu its own message for it in en, es, and fr. The existing late and cargoLost texts would both be wrong.
```
- **Confidence:** High
- **Found by:** Logic & Correctness A (82), Logic & Correctness B (80), Contract & Integration A (88) (`claude-opus-5-6`)
- **First seen:** 2026-12-24 on branch `ovid/comments` at `e14af53c`
- **Last seen:** 2026-12-24 on branch `ovid/comments` at `e14af53c`
- **Severity:** Suggestion
