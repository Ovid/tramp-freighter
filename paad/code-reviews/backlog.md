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

## `20c598fe` — A save with a passenger job that has no satisfactionWeights loads, then jumps and patches throw
- **File (at first sighting):** `src/game/state/save-structure.js:593`
- **Symbol:** `isValidMissions`
- **Bug class:** Error Handling
- **Description:**
```text
isValidMissions checks a job's text, deadline day, and reward names, but not the passenger fields that MissionManager.updatePassengerSatisfaction reads. A save whose active passenger job lacks satisfactionWeights loads, and then an emergency patch, or a jump with low life support, throws a TypeError. Since the undo added on ovid/architecture, each retry throws again. It needs a damaged or edited save: the game has always written the weights.
```
- **Suggested fix:**
```text
For each active and board job that has a passenger, require a numeric satisfaction and a plain-object satisfactionWeights whose values are numbers. Two fixtures in state-structure-rejections.test.js then need weights. Consider the same check for a pending Cole favor's passenger.
```
- **Confidence:** High
- **Found by:** Error Handling & Edge Cases (`claude-opus-5-6`)
- **First seen:** 2026-12-25 on branch `ovid/architecture` at `6992e7ca`
- **Last seen:** 2026-12-25 on branch `ovid/architecture` at `6992e7ca`
- **Severity:** Suggestion
