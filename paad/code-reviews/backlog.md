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

## `d2d183e3` — A star map re-render test runs close to its 5-second limit
- **File (at first sighting):** `tests/property/starmap-scene-initialization.property.test.jsx:124`
- **Symbol:** `<file-scope>`
- **Bug class:** Concurrency
- **Description:**
```text
"should not re-initialize scene on component re-render" does 100 asynchronous runs with real sleeps (10 ms, then 5 ms per re-render) under Vitest's default 5000 ms timeout. It took 3608 ms and 4751 ms with little else running, so it may time out under coverage load. Not yet seen failing.
```
- **Suggested fix:**
```text
Remove both setTimeout sleeps. render and rerender already flush the effect that sets up the scene. A copy without them passes in 326 ms.
```
- **Confidence:** High
- **Found by:** Concurrency & State (`claude-opus-5-6`)
- **First seen:** 2026-12-31 on branch `ovid/test-roadmap` at `8a35cc99`
- **Last seen:** 2026-12-31 on branch `ovid/test-roadmap` at `8a35cc99`
- **Severity:** Suggestion
