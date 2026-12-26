# Out-of-Scope Findings Backlog

> **These items were flagged by `/agentic-review` as out of scope for the branch
> on which they were found.** They may be stale, may already have been fixed by other
> means, may no longer apply after refactors, or may simply have been judged not worth
> addressing. Verify each entry against the current code before acting on it. Entries
> are removed only when explicitly addressed — no automatic cleanup.

---

## `df5da7bc` — The "daily" economic event chance is rolled once per jump, not once per day
- **File (at first sighting):** `src/game/state/managers/time.js:49`
- **Symbol:** `TimeManager.updateTime`
- **Bug class:** Logic
- **Description:**
```text
updateTime(newDays) calls rollEconomicEvents(newDays) once however many days passed, and jumps and delays advance several days in one call. The chance is documented as "Daily chance per eligible system", and updateEvents says "Call it once a day". So events depend on jump length: at the 2026-12-25 chances, daily rolls give about 193 mining strikes per 300 days, and one roll every 4 days about 50. The chances were tuned with per-jump rolls.
```
- **Suggested fix:**
```text
Roll each day from oldDays + 1 to newDays, then lower the chances with make balance. Do it together with the one-event-per-type break in updateEvents, so the retune happens once. If per-jump rolling is intended, correct the two comments instead.
```
- **Confidence:** High
- **Found by:** Logic & Correctness (`claude-opus-5-6`)
- **First seen:** 2026-12-25 on branch `ovid/uat` at `e95cfb48`
- **Last seen:** 2026-12-25 on branch `ovid/uat` at `e95cfb48`
- **Severity:** Suggestion

## `09d7a36c` — An NPC reputation outside every tier loads, then throws when the tier is read
- **File (at first sighting):** `src/game/state/save-structure.js:331`
- **Symbol:** `findStructureProblem`
- **Bug class:** Logic
- **Description:**
```text
The loader checks only that an NPC's rep is a finite number. getRepTier (managers/npc.js) throws for a value in no tier: outside -100 to 100, or a fraction between two tiers such as -9.5. With cole_sol.rep at 1000 and debt owed, updateTime throws once interest is due, so jumps are undone until that rep changes or the debt is cleared. Needs an edited save, or one from the two hours on 2025-12-16 when rep was not rounded.
```
- **Suggested fix:**
```text
Round each NPC's rep and clamp it to REPUTATION_BOUNDS when a save loads, rather than refusing the save. Test 1000, -1e300, and -9.5 for cole_sol with debt owed, past the interest day.
```
- **Confidence:** Medium
- **Found by:** Logic & Correctness (`claude-opus-5-6`)
- **First seen:** 2026-12-26 on branch `ovid/architecture-2026-12-26` at `68b3d4c3`
- **Last seen:** 2026-12-26 on branch `ovid/architecture-2026-12-26` at `68b3d4c3`
- **Severity:** Suggestion
