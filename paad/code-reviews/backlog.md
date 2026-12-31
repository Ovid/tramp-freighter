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

## `42607116` — The test that rumors depend on the game seed can't fail
- **File (at first sighting):** `tests/unit/rolls-use-game-seed.test.js:104`
- **Symbol:** `<file-scope>`
- **Bug class:** Logic
- **Description:**
```text
"the broker's rumour" puts one rumor per game seed in a Set and expects more than one. generateRumor() returns a new object each time, so the Set always holds one entry per seed, and a rumor that ignored the game seed would pass. The test is not listed in paad/test-roadmap/test-suite-analysis.md.
```
- **Suggested fix:**
```text
Compare the content: new Set(rumours.map((rumor) => JSON.stringify(rumor))).
```
- **Confidence:** High
- **Found by:** Verifier (`claude-opus-5-6`)
- **First seen:** 2026-12-31 on branch `ovid/test-roadmap` at `338436af`
- **Last seen:** 2026-12-31 on branch `ovid/test-roadmap` at `338436af`
- **Severity:** Suggestion
